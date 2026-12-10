import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, role } = body as {
      email?: string;
      password?: string;
      role?: 'DONOR' | 'RECIPIENT' | 'COURIER_ADMIN';
    };

    if (!email || !password || !role) {
      return NextResponse.json(
        { error: 'Email, password, and role required' },
        { status: 400 }
      );
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.passwordHash !== hashPassword(password)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    if (user.role !== role) {
      return NextResponse.json(
        { error: 'Account role does not match the selected role' },
        { status: 403 }
      );
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as 'DONOR' | 'RECIPIENT' | 'COURIER_ADMIN',
      locationNodeId: user.locationNodeId,
    };

    await setSessionCookie(sessionUser);
    return NextResponse.json({ user: sessionUser });
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
