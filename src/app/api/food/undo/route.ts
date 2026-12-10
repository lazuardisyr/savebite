import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { ActivityStack } from '@/lib/dsa/stack';

export async function POST() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const logs = await prisma.activityLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    });

    if (logs.length === 0) {
      return NextResponse.json({ error: 'Nothing to undo' }, { status: 404 });
    }

    const stack = new ActivityStack();
    for (const log of logs) {
      const parsed = JSON.parse(log.payloadJson) as { foodItemId?: string };
      stack.push({
        id: log.id,
        actionType: log.actionType as 'CREATE_FOOD' | 'CLAIM_FOOD' | 'ADJUST_STOCK' | 'CANCEL_CLAIM',
        targetId: parsed.foodItemId ?? '',
        timestamp: log.createdAt.getTime(),
      });
    }

    const popped = stack.pop();
    if (!popped.result) {
      return NextResponse.json({ error: 'Stack is empty' }, { status: 404 });
    }

    const action = popped.result;
    if (action.actionType === 'CREATE_FOOD' && action.targetId) {
      await prisma.claimQueue.deleteMany({ where: { foodItemId: action.targetId } });
      await prisma.foodItem.deleteMany({ where: { id: action.targetId } });
    }

    await prisma.activityLog.delete({ where: { id: action.id } });

    return NextResponse.json({
      undone: action,
      dsaMetrics: {
        stackPopMs: Number(popped.durationMs.toFixed(4)),
        remainingStackSize: stack.size,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Undo failed' }, { status: 500 });
  }
}
