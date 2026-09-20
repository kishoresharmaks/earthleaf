import { NextResponse } from 'next/server';
import { signAdminToken } from '@/lib/authCheck';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    const ADMIN_USER = process.env.ADMIN_USERNAME || 'ntvigneswaran@gmail.com';
    const ADMIN_PASS = process.env.ADMIN_PASSWORD || '6303801082V@';

    if (username === ADMIN_USER && password === ADMIN_PASS) {
      const jwtToken = signAdminToken(username);

      const response = NextResponse.json(
        { success: true, message: 'Authentication successful' },
        { status: 200 }
      );

      // Set cookie for session
      response.cookies.set('admin_token', jwtToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
      });

      await captureServerEvent(request, 'admin_logged_in', {
        authentication_method: 'password',
      }, 'admin-session');

      return response;
    }

    return NextResponse.json(
      { success: false, message: 'Invalid username or password' },
      { status: 401 }
    );
  } catch (error: any) {
    await captureServerException(request, error, 'admin-session');
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}
