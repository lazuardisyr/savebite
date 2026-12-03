import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const nodes = await prisma.locationNode.findMany();
    const edges = await prisma.routeEdge.findMany();
    return NextResponse.json({ nodes, edges });
  } catch {
    return NextResponse.json({ error: 'Failed to load locations' }, { status: 500 });
  }
}
