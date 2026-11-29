import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Settings from '@/models/Settings';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';

export async function GET() {
  try {
    await connectToDatabase();
    let settings = await Settings.findOne({ key: 'global' }).select('-adminPasswordHash').lean();
    if (!settings) {
      const created = await Settings.create({ key: 'global', enableUPI: true, enableCOD: true });
      settings = created.toObject();
    }
    const safeSettings = { ...settings };
    delete (safeSettings as any).adminPasswordHash;

    return NextResponse.json(
      { success: true, data: safeSettings },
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
    const { enableUPI, enableCOD } = body;

    const updateFields: any = {};
    if (typeof enableUPI === 'boolean') updateFields.enableUPI = enableUPI;
    if (typeof enableCOD === 'boolean') updateFields.enableCOD = enableCOD;

    const settings = await Settings.findOneAndUpdate(
      { key: 'global' },
      { $set: updateFields },
      { new: true, upsert: true }
    );

    const safeSettings = settings ? (settings.toObject() as any) : {};
    delete safeSettings.adminPasswordHash;

    return NextResponse.json({ success: true, data: safeSettings });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}
