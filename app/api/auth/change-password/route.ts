import { NextResponse } from 'next/server';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { verifyAdminPassword, setAdminPassword } from '@/lib/adminPassword';

export async function POST(request: Request) {
  const isAuth = isAuthenticatedAdmin(request);
  if (!isAuth) {
    return unauthenticatedResponse();
  }

  try {
    const body = await request.json();
    const { currentPassword, newPassword, confirmPassword } = body;

    if (!currentPassword) {
      return NextResponse.json(
        { success: false, message: 'Current password is required.' },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== 'string') {
      return NextResponse.json(
        { success: false, message: 'New password is required.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: 'New password and confirm password do not match.' },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { success: false, message: 'New password must be different from current password.' },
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

    await setAdminPassword(newPassword);

    return NextResponse.json({
      success: true,
      message: 'Admin password updated successfully.',
    });
  } catch (error: any) {
    console.error('Error changing admin password:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update admin password.' },
      { status: 500 }
    );
  }
}
