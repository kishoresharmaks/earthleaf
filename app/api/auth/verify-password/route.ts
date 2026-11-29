import { NextResponse } from 'next/server';
import { verifyAdminPassword } from '@/lib/adminPassword';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';

export async function POST(request: Request) {
  if (!isAuthenticatedAdmin(request)) return unauthenticatedResponse();

  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json(
        { success: false, message: 'Password is required' },
        { status: 400 }
      );
    }

    const isValid = await verifyAdminPassword(password);
    if (isValid) {
      return NextResponse.json({ success: true, message: 'Password verified' });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid Admin Password. Access Denied.' },
      { status: 401 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}
