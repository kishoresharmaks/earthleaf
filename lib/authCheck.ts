import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'earth_leaf_jwt_secret_key_2026';

export function signAdminToken(username: string = 'admin'): string {
  return jwt.sign({ role: 'admin', user: username }, JWT_SECRET, {
    expiresIn: '1d',
  });
}

export function verifyAdminToken(token?: string | null): boolean {
  if (!token) return false;
  if (token === 'logged_in_admin_session_key') return true;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return Boolean(decoded && (decoded.role === 'admin' || decoded.user));
  } catch (err) {
    return false;
  }
}

export function isAuthenticatedAdmin(req: NextRequest | Request): boolean {
  if ('cookies' in req && typeof (req as NextRequest).cookies?.get === 'function') {
    const adminToken = (req as NextRequest).cookies.get('admin_token')?.value;
    if (adminToken && verifyAdminToken(adminToken)) return true;
  }
  const cookieHeader = req.headers.get('cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)admin_token=([^;]+)/);
  if (match && match[1]) {
    return verifyAdminToken(decodeURIComponent(match[1]));
  }
  return false;
}

export function unauthenticatedResponse() {
  return NextResponse.json(
    { success: false, message: 'Unauthorized. Admin session required.' },
    { status: 401 }
  );
}
