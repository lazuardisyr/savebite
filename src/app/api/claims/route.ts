import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { ensureFreshDemoData } from '@/lib/demo-data';
import { ClaimPriorityQueue } from '@/lib/dsa/priority-queue';

export async function GET() {
  try {
    await ensureFreshDemoData();

    const rawClaims = await prisma.claimQueue.findMany({
      where: { status: 'QUEUED' },
      include: {
        foodItem: { include: { locationNode: true } },
        recipient: { select: { id: true, name: true, email: true } },
      },
    });

    const pq = new ClaimPriorityQueue();
    const start = performance.now();
    for (const c of rawClaims) {
      pq.enqueue({
        id: c.id,
        foodItemId: c.foodItemId,
        recipientId: c.recipientId,
        portions: c.foodItem.portions,
        expiresAt: c.foodItem.expiresAt.getTime(),
        claimedAt: c.createdAt.getTime(),
      });
    }

    const ordered: Array<{
      id: string;
      foodItemId: string;
      foodTitle: string;
      category: string;
      portions: number;
      expiresAt: string;
      recipientName: string;
      locationName: string;
      priorityScore: number;
    }> = [];

    const claimMap = new Map(rawClaims.map((c) => [c.id, c]));
    while (pq.size > 0) {
      const next = pq.dequeue().result;
      if (next) {
        const full = claimMap.get(next.id);
        if (full) {
          ordered.push({
            id: full.id,
            foodItemId: full.foodItemId,
            foodTitle: full.foodItem.title,
            category: full.foodItem.category,
            portions: full.foodItem.portions,
            expiresAt: full.foodItem.expiresAt.toISOString(),
            recipientName: full.recipient.name,
            locationName: full.foodItem.locationNode?.name ?? '-',
            priorityScore: full.priorityScore,
          });
        }
      }
    }
    const execTimeMs = Number((performance.now() - start).toFixed(4));

    return NextResponse.json({
      claims: ordered,
      dsaMetrics: {
        queueSize: ordered.length,
        execTimeMs,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load claim queue' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { foodItemId } = body as { foodItemId?: string };
    if (!foodItemId) {
      return NextResponse.json({ error: 'foodItemId required' }, { status: 400 });
    }

    const foodItem = await prisma.foodItem.findUnique({ where: { id: foodItemId } });
    if (!foodItem || foodItem.status !== 'AVAILABLE') {
      return NextResponse.json({ error: 'Food item is not available' }, { status: 409 });
    }

    const pq = new ClaimPriorityQueue();
    const now = Date.now();
    const enq = pq.enqueue({
      id: `clm_${now}`,
      foodItemId: foodItem.id,
      recipientId: user.id,
      portions: foodItem.portions,
      expiresAt: foodItem.expiresAt.getTime(),
      claimedAt: now,
    });

    const claim = await prisma.claimQueue.create({
      data: {
        foodItemId: foodItem.id,
        recipientId: user.id,
        priorityScore: foodItem.expiresAt.getTime(),
        status: 'QUEUED',
      },
    });

    await prisma.foodItem.update({
      where: { id: foodItem.id },
      data: { status: 'CLAIMED' },
    });

    return NextResponse.json({
      claim,
      dsaMetrics: {
        enqueueMs: Number(enq.durationMs.toFixed(4)),
      },
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to claim food item' }, { status: 500 });
  }
}
