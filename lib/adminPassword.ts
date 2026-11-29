import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import Settings from '@/models/Settings';

/**
 * Verify whether the provided password matches the active admin password.
 * Checks MongoDB Settings.adminPasswordHash first; falls back to process.env.ADMIN_PASSWORD.
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password || typeof password !== 'string') return false;

  try {
    await connectToDatabase();
    const settings = await Settings.findOne({ key: 'global' })
      .select('+adminPasswordHash')
      .lean();

    if (settings && (settings as any).adminPasswordHash) {
      const hash = (settings as any).adminPasswordHash;
      if (typeof hash === 'string' && (hash.startsWith('$2a$') || hash.startsWith('$2b$'))) {
        const matches = await bcrypt.compare(password, hash);
        if (matches) return true;
        return false;
      }
      if (hash === password) {
        return true;
      }
      return false;
    }
  } catch (error) {
    console.error('Error querying adminPasswordHash from DB, checking ENV fallback:', error);
  }

  // Fallback to environment variable (fail closed if unconfigured)
  const envPass = process.env.ADMIN_PASSWORD;
  if (!envPass) return false;
  return password === envPass;
}

/**
 * Set and hash a new admin password in MongoDB Settings.
 */
export async function setAdminPassword(newPassword: string): Promise<void> {
  if (!newPassword || newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters');
  }

  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash(newPassword, saltRounds);

  await connectToDatabase();
  await Settings.findOneAndUpdate(
    { key: 'global' },
    { $set: { adminPasswordHash } },
    { upsert: true, new: true }
  );
}

/**
 * Reset admin password to default by clearing adminPasswordHash in DB.
 */
export async function resetAdminPasswordToDefault(): Promise<void> {
  await connectToDatabase();
  await Settings.findOneAndUpdate(
    { key: 'global' },
    { $set: { adminPasswordHash: '' } },
    { upsert: true, new: true }
  );
}
