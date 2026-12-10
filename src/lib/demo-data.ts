import { prisma } from '@/lib/prisma';

// Demo packages get a staggered rescue window so every page always has a
// countdown to show: one urgent (< 1 h), then progressively calmer ones.
const DEMO_OFFSETS_HOURS = [0.75, 2, 4, 6, 10];

export async function ensureFreshDemoData(): Promise<void> {
  const now = Date.now();
  const freshAvailable = await prisma.foodItem.count({
    where: { status: 'AVAILABLE', expiresAt: { gt: new Date(now) } },
  });
  if (freshAvailable > 0) return;

  const donor = await prisma.user.findUnique({ where: { email: 'donor@gmail.com' } });
  if (!donor) return;

  const seedItems = await prisma.foodItem.findMany({
    where: { donorId: donor.id },
    orderBy: { createdAt: 'asc' },
  });
  if (seedItems.length === 0) return;

  await prisma.$transaction(
    seedItems.map((item, index) =>
      prisma.foodItem.update({
        where: { id: item.id },
        data: {
          status: 'AVAILABLE',
          expiresAt: new Date(
            now + DEMO_OFFSETS_HOURS[index % DEMO_OFFSETS_HOURS.length] * 60 * 60 * 1000
          ),
        },
      })
    )
  );

  const queuedClaims = await prisma.claimQueue.count({ where: { status: 'QUEUED' } });
  if (queuedClaims > 0) return;

  const recipient = await prisma.user.findUnique({ where: { email: 'recipient@gmail.com' } });
  if (!recipient) return;

  await prisma.claimQueue.create({
    data: {
      foodItemId: seedItems[0].id,
      recipientId: recipient.id,
      priorityScore: now + DEMO_OFFSETS_HOURS[0] * 60 * 60 * 1000,
      status: 'QUEUED',
    },
  });
}
