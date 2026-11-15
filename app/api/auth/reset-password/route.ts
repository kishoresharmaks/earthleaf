import { NextResponse } from 'next/server';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { verifyAdminPassword, resetAdminPasswordToDefault } from '@/lib/adminPassword';

export async function POST(request: Request) {
  const isAuth = isAuthenticatedAdmin(request);
  if (!isAuth) {
    return unauthenticatedResponse();
  }

  try {
    const body = await request.json();
    const { currentPassword } = body;

    if (!currentPassword) {
      return NextResponse.json(
        { success: false, message: 'Current admin password is required to reset to default.' },
        { status: 400 }
      );
    }

    const isCurrentValid = await verifyAdminPassword(currentPassword);
    if (!isCurrentValid) {
      return NextResponse.json(
        { success: false, message: 'Current password is incorrect.' },
        { status: 400 }
      );
    }

    await resetAdminPasswordToDefault();

    return NextResponse.json({
      success: true,
      message: 'Admin password has been reset to the default environment configuration.',
    });
  } catch (error: any) {
    console.error('Error resetting admin password:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to reset admin password.' },
      { status: 500 }
    );
  }
}
