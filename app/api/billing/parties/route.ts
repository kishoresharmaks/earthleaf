import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Party from '@/models/Party';
import Order from '@/models/Order';
import SaleDocument from '@/models/SaleDocument';
import PurchaseDocument from '@/models/PurchaseDocument';
import PaymentTransaction from '@/models/PaymentTransaction';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { matchStateAndCode } from '@/lib/gstStateCodes';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const search = searchParams.get('search');

    // Auto-sync real customers from active Order & SaleDocument into Party collection
    try {
      const orders = await Order.find({
        isDeleted: { $ne: true },
        customerName: { $nin: ['Walk-in Guest', '', null] },
        customerPhone: { $nin: ['0000000000', '', null] },
      }).lean();

      const saleDocs = await SaleDocument.find({
        isDeleted: { $ne: true },
        customerName: { $nin: ['Walk-in Guest', '', null] },
        customerPhone: { $nin: ['0000000000', '', null] },
      }).lean();

      const customerMap = new Map<string, any>();

      for (const ord of orders) {
        if (ord.customerPhone && ord.customerPhone !== '0000000000' && ord.customerName !== 'Walk-in Guest') {
          const emailVal = (ord.customerEmail || '').trim();
          const isPlaceholderEmail =
            emailVal.toLowerCase() === 'pos@earth leaforganics.com' ||
            emailVal.toLowerCase() === 'pos@earthleaforganics.com';
          customerMap.set(ord.customerPhone.trim(), {
            name: ord.customerName.trim(),
            phone: ord.customerPhone.trim(),
            email: isPlaceholderEmail ? '' : emailVal,
            address: ord.shippingAddress || '',
          });
        }
      }

      for (const doc of saleDocs) {
        if (doc.customerPhone && doc.customerPhone !== '0000000000' && doc.customerName !== 'Walk-in Guest') {
          const emailVal = (doc.customerEmail || '').trim();
          const isPlaceholderEmail =
            emailVal.toLowerCase() === 'pos@earth leaforganics.com' ||
            emailVal.toLowerCase() === 'pos@earthleaforganics.com';
          const stateObj = matchStateAndCode((doc as any).state, (doc as any).gstin);
          customerMap.set(doc.customerPhone.trim(), {
            name: doc.customerName.trim(),
            phone: doc.customerPhone.trim(),
            email: isPlaceholderEmail ? '' : emailVal,
            address: doc.billingAddress || '',
            gstin: (doc as any).gstin || '',
            state: stateObj.formatted,
            stateCode: stateObj.code,
          });
        }
      }

      for (const [phone, cust] of customerMap.entries()) {
        await Party.findOneAndUpdate(
          { phone },
          {
            $setOnInsert: {
              partyType: 'CUSTOMER',
              name: cust.name,
              phone: cust.phone,
              email: cust.email,
              address: cust.address,
              gstin: cust.gstin || '',
              state: cust.state || '',
              stateCode: cust.stateCode || '',
              openingBalance: 0,
              currentBalance: 0,
            },
          },
          { upsert: true, new: true }
        );
      }
    } catch (syncErr) {
      console.error('Party auto-sync warning:', syncErr);
    }

    const query: any = {
      name: { $ne: 'Walk-in Guest' },
      phone: { $ne: '0000000000' },
    };

    if (type && type !== 'ALL') {
      if (type === 'CUSTOMER') {
        query.$or = [{ partyType: 'CUSTOMER' }, { partyType: 'BOTH' }];
      } else if (type === 'VENDOR') {
        query.$or = [{ partyType: 'VENDOR' }, { partyType: 'BOTH' }];
      } else {
        query.partyType = type;
      }
    }

    if (search && search.trim()) {
      const q = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchConditions = [
        { name: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { gstin: { $regex: q, $options: 'i' } },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const rawParties = await Party.find(query).sort({ name: 1 }).lean();

    // Recalculate exact live currentBalance excluding soft-deleted records
    const partiesWithLiveBalance = await Promise.all(
      rawParties.map(async (party: any) => {
        let liveBalance = Number(party.openingBalance || 0);

        if (party.partyType === 'CUSTOMER' || party.partyType === 'BOTH') {
          const saleDocs = await SaleDocument.find({
            isDeleted: { $ne: true },
            status: { $in: ['Active', 'Completed'] },
            $or: [{ partyId: String(party._id) }, { customerPhone: party.phone }],
          }).lean();

          for (const doc of saleDocs) {
            if (doc.docType === 'SALE_INVOICE') {
              liveBalance += Number(doc.balanceAmount || 0);
            } else if (doc.docType === 'SALE_RETURN') {
              liveBalance -= Number(doc.grandTotal || 0);
            }
          }

          const unlinkedPaymentsIn = await PaymentTransaction.find({
            paymentType: 'PAYMENT_IN',
            partyId: String(party._id),
            $or: [{ docId: '' }, { docId: null }, { docId: { $exists: false } }],
          }).lean();

          for (const p of unlinkedPaymentsIn) {
            liveBalance -= Number(p.amount || 0);
          }
        }

        if (party.partyType === 'VENDOR' || party.partyType === 'BOTH') {
          const purDocs = await PurchaseDocument.find({
            status: { $in: ['Active', 'Completed'] },
            $or: [{ vendorId: String(party._id) }, { vendorPhone: party.phone }],
          }).lean();

          for (const doc of purDocs) {
            if (doc.docType === 'PURCHASE_BILL') {
              liveBalance -= Number(doc.balanceAmount || 0);
            } else if (doc.docType === 'PURCHASE_RETURN') {
              liveBalance += Number(doc.grandTotal || 0);
            }
          }

          const unlinkedPaymentsOut = await PaymentTransaction.find({
            paymentType: 'PAYMENT_OUT',
            partyId: String(party._id),
            $or: [{ docId: '' }, { docId: null }, { docId: { $exists: false } }],
          }).lean();

          for (const p of unlinkedPaymentsOut) {
            liveBalance += Number(p.amount || 0);
          }
        }

        const stateObj = matchStateAndCode(party.state, party.gstin);

        return {
          ...party,
          state: party.state || stateObj.formatted,
          stateCode: party.stateCode || stateObj.code,
          currentBalance: liveBalance,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count: partiesWithLiveBalance.length,
      data: partiesWithLiveBalance,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const body = await req.json();

    const {
      partyType = 'CUSTOMER',
      name,
      phone,
      email = '',
      address = '',
      gstin = '',
      openingBalance = 0,
    } = body;

    if (!name || !name.trim() || !phone || !phone.trim()) {
      return NextResponse.json(
        { success: false, message: 'Party name and mobile phone are required.' },
        { status: 400 }
      );
    }

    const validPartyTypes = ['CUSTOMER', 'VENDOR', 'BOTH'];
    const resolvedPartyType = validPartyTypes.includes(partyType) ? partyType : 'CUSTOMER';
    const numOpening = Number(openingBalance || 0);
    const stateObj = matchStateAndCode(body.state, gstin);

    const newParty = await Party.create({
      partyType: resolvedPartyType,
      name: name.trim(),
      phone: phone.trim(),
      email: email ? String(email).trim() : '',
      address: address ? String(address).trim() : '',
      gstin: gstin ? String(gstin).trim().toUpperCase() : '',
      state: stateObj.formatted,
      stateCode: stateObj.code,
      openingBalance: numOpening,
      currentBalance: numOpening,
    });

    return NextResponse.json(
      { success: true, message: 'Party created successfully.', data: newParty },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const body = await req.json();

    const id = body.partyId || body._id || body.id;
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Party ID is required for editing.' },
        { status: 400 }
      );
    }

    const { partyType, name, phone, email, address, gstin, openingBalance } = body;
    if (!name || !name.trim() || !phone || !phone.trim()) {
      return NextResponse.json(
        { success: false, message: 'Party name and mobile phone are required.' },
        { status: 400 }
      );
    }

    const stateObj = matchStateAndCode(body.state, gstin);
    const updateFields: any = {
      name: name.trim(),
      phone: phone.trim(),
      email: email !== undefined ? String(email).trim() : '',
      address: address !== undefined ? String(address).trim() : '',
      gstin: gstin !== undefined ? String(gstin).trim().toUpperCase() : '',
      state: stateObj.formatted,
      stateCode: stateObj.code,
    };

    if (partyType && ['CUSTOMER', 'VENDOR', 'BOTH'].includes(partyType)) {
      updateFields.partyType = partyType;
    }

    if (openingBalance !== undefined) {
      const numOpening = Number(openingBalance || 0);
      updateFields.openingBalance = numOpening;
      const current = await Party.findById(id).lean();
      if (current) {
        const diff = numOpening - (current.openingBalance || 0);
        updateFields.currentBalance = (current.currentBalance || 0) + diff;
      }
    }

    const updatedParty = await Party.findByIdAndUpdate(id, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!updatedParty) {
      return NextResponse.json({ success: false, message: 'Party not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Party updated successfully.',
      data: updatedParty,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, message: 'Party ID required.' }, { status: 400 });
    }

    const deleted = await Party.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Party not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Party deleted successfully.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
