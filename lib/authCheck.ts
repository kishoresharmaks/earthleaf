import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

function getJwtSecret(): string {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  const g = globalThis as unknown as { __earthLeafJwtSecret?: string };
  if (!g.__earthLeafJwtSecret) {
    console.warn('SECURITY WARNING: JWT_SECRET is not set in environment; using ephemeral process secret.');
    g.__earthLeafJwtSecret = crypto.randomBytes(32).toString('hex');
  }
  return g.__earthLeafJwtSecret;
}

export function signAdminToken(username: string = 'admin'): string {
  return jwt.sign({ role: 'admin', user: username }, getJwtSecret(), {
    expiresIn: '1d',
  });
}

export function verifyAdminToken(token?: string | null): boolean {
  if (!token) return false;

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as any;
    return Boolean(decoded && decoded.role === 'admin' && decoded.user);
  } catch {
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
