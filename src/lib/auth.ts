import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'DONOR' | 'RECIPIENT' | 'COURIER_ADMIN';
  locationNodeId: string | null;
}

const COOKIE_NAME = 'savebite_session';

export function hashPassword(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as SessionUser;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const store = await cookies();
  const encoded = Buffer.from(JSON.stringify(user), 'utf8').toString('base64url');
  store.set(COOKIE_NAME, encoded, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
