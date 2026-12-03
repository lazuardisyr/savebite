import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, demoRole } = body as {
      email?: string;
      password?: string;
      demoRole?: 'DONOR' | 'RECIPIENT' | 'COURIER_ADMIN';
    };

    let user;
    if (demoRole) {
      user = await prisma.user.findFirst({ where: { role: demoRole } });
      if (!user) {
        return NextResponse.json({ error: 'Demo user not found' }, { status: 404 });
      }
    } else {
      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
      }
      user = await prisma.user.findUnique({ where: { email } });
      if (!user || user.passwordHash !== hashPassword(password)) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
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
