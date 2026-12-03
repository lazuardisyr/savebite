import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ClaimPriorityQueue } from '@/lib/dsa/priority-queue';

export async function POST() {
  try {
    const rawClaims = await prisma.claimQueue.findMany({
      where: { status: 'QUEUED' },
      include: {
        foodItem: true,
        recipient: { select: { id: true, name: true } },
      },
    });

    if (rawClaims.length === 0) {
      return NextResponse.json({ error: 'Claim queue is empty' }, { status: 404 });
    }

    const pq = new ClaimPriorityQueue();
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

    const dequeued = pq.dequeue();
    if (!dequeued.result) {
      return NextResponse.json({ error: 'Queue empty' }, { status: 404 });
    }

    await prisma.claimQueue.update({
      where: { id: dequeued.result.id },
      data: { status: 'ASSIGNED' },
    });

    await prisma.foodItem.update({
      where: { id: dequeued.result.foodItemId },
      data: { status: 'DISTRIBUTED' },
    });

    const matched = rawClaims.find((c) => c.id === dequeued.result?.id);

    return NextResponse.json({
      processed: {
        id: dequeued.result.id,
        foodTitle: matched?.foodItem.title ?? '',
        recipientName: matched?.recipient.name ?? '',
      },
      dsaMetrics: {
        dequeueMs: Number(dequeued.durationMs.toFixed(4)),
        remainingQueueSize: pq.size,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Dequeue failed' }, { status: 500 });
  }
}
