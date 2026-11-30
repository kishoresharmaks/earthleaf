import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Settings from '@/models/Settings';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { peekNextSaleInvoiceNumber } from '@/lib/billingUtils';
import { getEnvCompanyConfig, mergeCompanyProfile } from '@/lib/companyConfig';

export async function GET() {
  try {
    await connectToDatabase();
    let settings = await Settings.findOne({ key: 'global' }).select('-adminPasswordHash').lean();
    if (!settings) {
      const created = await Settings.create({ key: 'global', enableUPI: true, enableCOD: true });
      settings = created.toObject();
    }

    const envDefaults = getEnvCompanyConfig();
    const resolvedCompanyProfile = mergeCompanyProfile(
      envDefaults,
      (settings as any)?.companyProfile
    );

    let nextInvoiceNumber = '';
    try {
      nextInvoiceNumber = await peekNextSaleInvoiceNumber();
    } catch {
      // Ignore preview calculation error if DB is busy
    }

    const safeSettings = { ...settings };
    delete (safeSettings as any).adminPasswordHash;

    return NextResponse.json(
      {
        success: true,
        data: {
          ...safeSettings,
          companyProfile: resolvedCompanyProfile,
          envDefaults,
          nextInvoiceNumber,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isAuthenticatedAdmin(request)) return unauthenticatedResponse();

  try {
    await connectToDatabase();
    const body = await request.json();
    const {
      enableUPI,
      enableCOD,
      startingBillNumber,
      billNumberPrefix,
      useCustomStartingBillNumber,
      startingBillNumberPadLength,
      companyProfile,
    } = body;

    const updateFields: any = {};
    if (typeof enableUPI === 'boolean') updateFields.enableUPI = enableUPI;
    if (typeof enableCOD === 'boolean') updateFields.enableCOD = enableCOD;

    if (typeof useCustomStartingBillNumber === 'boolean') {
      updateFields.useCustomStartingBillNumber = useCustomStartingBillNumber;
    }

    if (startingBillNumber !== undefined) {
      if (startingBillNumber === null || startingBillNumber === '') {
        updateFields.startingBillNumber = null;
        if (useCustomStartingBillNumber === undefined) {
          updateFields.useCustomStartingBillNumber = false;
        }
      } else {
        const parsed = parseInt(String(startingBillNumber).trim(), 10);
        if (!isNaN(parsed) && parsed > 0) {
          updateFields.startingBillNumber = parsed;
          if (useCustomStartingBillNumber === undefined) {
            updateFields.useCustomStartingBillNumber = true;
          }
        }
      }
    }

    if (billNumberPrefix !== undefined) {
      updateFields.billNumberPrefix = String(billNumberPrefix).trim();
    }

    if (startingBillNumberPadLength !== undefined) {
      const pad = parseInt(String(startingBillNumberPadLength), 10);
      updateFields.startingBillNumberPadLength = !isNaN(pad) && pad >= 0 ? pad : 0;
    }

    if (companyProfile && typeof companyProfile === 'object') {
      const cleanProfile: any = {};
      const fields = [
        'name',
        'owner',
        'phone',
        'email',
        'address',
        'state',
        'gstin',
        'fssai',
        'iec',
        'manufacturing',
        'certifications',
        'bankName',
        'bankAccountNo',
        'bankIfsc',
        'bankHolder',
        'upiId',
        'logoUrl',
        'signatureUrl',
        'certificateUrl',
        'certificateTitle',
      ];
      for (const field of fields) {
        if (companyProfile[field] !== undefined) {
          cleanProfile[field] = String(companyProfile[field] || '').trim();
        }
      }
      updateFields.companyProfile = cleanProfile;
    }

    const settings = await Settings.findOneAndUpdate(
      { key: 'global' },
      { $set: updateFields },
      { new: true, upsert: true }
    );

    const envDefaults = getEnvCompanyConfig();
    const safeUpdatedSettings = settings ? (settings.toObject() as any) : {};
    delete safeUpdatedSettings.adminPasswordHash;

    const resolvedCompanyProfile = mergeCompanyProfile(
      envDefaults,
      safeUpdatedSettings?.companyProfile
    );

    let nextInvoiceNumber = '';
    try {
      nextInvoiceNumber = await peekNextSaleInvoiceNumber();
    } catch {
      // preview calculation fallback
    }

    return NextResponse.json({
      success: true,
      data: {
        ...safeUpdatedSettings,
        companyProfile: resolvedCompanyProfile,
        envDefaults,
        nextInvoiceNumber,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}
