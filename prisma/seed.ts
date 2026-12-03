import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';

const prisma = new PrismaClient();

function hashPassword(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const radius = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * radius * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

type NodeKey =
  | 'd1'
  | 'd2'
  | 'd3'
  | 'd4'
  | 'd5'
  | 'd6'
  | 'd7'
  | 'd8'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'r5'
  | 'r6'
  | 'r7';

const LOCATIONS: Record<
  NodeKey,
  {
    name: string;
    type: 'DONOR' | 'HUB' | 'RECIPIENT';
    district: string;
    subdistrict: string;
    lat: number;
    lng: number;
  }
> = {
  d1: {
    name: 'UNESA Ketintang Kitchen',
    type: 'DONOR',
    district: 'Gayungan',
    subdistrict: 'Ketintang',
    lat: -7.3126,
    lng: 112.7269,
  },
  d2: {
    name: 'Kafe Kayu Manis Darmo',
    type: 'DONOR',
    district: 'Wonokromo',
    subdistrict: 'Darmo',
    lat: -7.2891,
    lng: 112.7386,
  },
  d3: {
    name: 'Tunjungan Plaza Bakery',
    type: 'DONOR',
    district: 'Genteng',
    subdistrict: 'Tunjungan',
    lat: -7.2627,
    lng: 112.7382,
  },
  d4: {
    name: 'Gubeng Roastery',
    type: 'DONOR',
    district: 'Gubeng',
    subdistrict: 'Airlangga',
    lat: -7.2653,
    lng: 112.7519,
  },
  d5: {
    name: 'Dapur Rungkut Industri',
    type: 'DONOR',
    district: 'Rungkut',
    subdistrict: 'Kali Rungkut',
    lat: -7.3152,
    lng: 112.7742,
  },
  d6: {
    name: 'Pakuwon Bakery',
    type: 'DONOR',
    district: 'Wiyung',
    subdistrict: 'Lontar',
    lat: -7.2821,
    lng: 112.7954,
  },
  d7: {
    name: 'Ondomohen Pastry',
    type: 'DONOR',
    district: 'Genteng',
    subdistrict: 'Ondomohen',
    lat: -7.269,
    lng: 112.7442,
  },
  d8: {
    name: 'Jemursari Kitchen',
    type: 'DONOR',
    district: 'Wonocolo',
    subdistrict: 'Jemursari',
    lat: -7.3181,
    lng: 112.7422,
  },
  h1: {
    name: 'SaveBite Central Hub · Wonokromo',
    type: 'HUB',
    district: 'Wonokromo',
    subdistrict: 'Sawunggaling',
    lat: -7.2995,
    lng: 112.7371,
  },
  h2: {
    name: 'SaveBite East Hub · Sukolilo',
    type: 'HUB',
    district: 'Sukolilo',
    subdistrict: 'Keputih',
    lat: -7.2866,
    lng: 112.7929,
  },
  h3: {
    name: 'SaveBite South Hub · Rungkut',
    type: 'HUB',
    district: 'Rungkut',
    subdistrict: 'Kedung Baruk',
    lat: -7.318,
    lng: 112.766,
  },
  r1: {
    name: 'Panti Asuhan Harapan · Rungkut',
    type: 'RECIPIENT',
    district: 'Rungkut',
    subdistrict: 'Kali Rungkut',
    lat: -7.3245,
    lng: 112.7775,
  },
  r2: {
    name: 'Panti Asuhan Harapan · Darmo',
    type: 'RECIPIENT',
    district: 'Wonokromo',
    subdistrict: 'Darmo',
    lat: -7.2966,
    lng: 112.7333,
  },
  r3: {
    name: 'Komunitas Pangan Kenjeran',
    type: 'RECIPIENT',
    district: 'Kenjeran',
    subdistrict: 'Bulak',
    lat: -7.2395,
    lng: 112.7865,
  },
  r4: {
    name: 'Panti Asuhan ITS Sukolilo',
    type: 'RECIPIENT',
    district: 'Sukolilo',
    subdistrict: 'Keputih',
    lat: -7.2816,
    lng: 112.7945,
  },
  r5: {
    name: 'Panti Asuhan Airlangga',
    type: 'RECIPIENT',
    district: 'Gubeng',
    subdistrict: 'Airlangga',
    lat: -7.2688,
    lng: 112.7492,
  },
  r6: {
    name: 'Panti Asuhan Simokerto',
    type: 'RECIPIENT',
    district: 'Simokerto',
    subdistrict: 'Kapasan',
    lat: -7.244,
    lng: 112.748,
  },
  r7: {
    name: 'Komunitas Tambaksari',
    type: 'RECIPIENT',
    district: 'Tambaksari',
    subdistrict: 'Pacar Keling',
    lat: -7.2501,
    lng: 112.7555,
  },
};

// Weighted road network used by Graph + Dijkstra. Weights are estimated
// straight-line distances between the real Surabaya coordinates above.
const EDGE_PAIRS: Array<[NodeKey, NodeKey]> = [
  ['d1', 'h1'],
  ['d1', 'd8'],
  ['d1', 'h3'],
  ['d1', 'r2'],
  ['d2', 'h1'],
  ['d2', 'r2'],
  ['d2', 'r5'],
  ['d3', 'h1'],
  ['d3', 'd4'],
  ['d3', 'd7'],
  ['d3', 'r6'],
  ['d4', 'h1'],
  ['d4', 'r5'],
  ['d4', 'r6'],
  ['d5', 'h3'],
  ['d5', 'r1'],
  ['d5', 'd8'],
  ['d5', 'r7'],
  ['d6', 'h2'],
  ['d7', 'h1'],
  ['d7', 'd3'],
  ['d7', 'r6'],
  ['d8', 'h1'],
  ['d8', 'h3'],
  ['d8', 'r2'],
  ['h1', 'h3'],
  ['h1', 'h2'],
  ['h2', 'h3'],
  ['h2', 'r4'],
  ['h2', 'r3'],
  ['h2', 'r5'],
  ['h2', 'r6'],
  ['h2', 'r7'],
  ['h3', 'r1'],
  ['h3', 'r7'],
  ['h3', 'r2'],
  ['r3', 'r6'],
  ['r7', 'r6'],
  ['r5', 'r6'],
];

async function main() {
  // Clean existing data in dependency order
  await prisma.claimQueue.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.foodItem.deleteMany();
  await prisma.routeEdge.deleteMany();
  await prisma.user.deleteMany();
  await prisma.locationNode.deleteMany();

  // 1. Real Surabaya distribution nodes
  const created = {} as Record<NodeKey, { id: string; lat: number; lng: number }>;
  for (const key of Object.keys(LOCATIONS) as NodeKey[]) {
    const location = LOCATIONS[key];
    const node = await prisma.locationNode.create({
      data: {
        name: location.name,
        type: location.type,
        city: 'Surabaya',
        district: location.district,
        subdistrict: location.subdistrict,
        lat: location.lat,
        lng: location.lng,
      },
    });
    created[key] = { id: node.id, lat: node.lat, lng: node.lng };
  }

  // 2. Weighted, bidirectional route edges
  const edges: Array<{
    fromNodeId: string;
    toNodeId: string;
    distanceKm: number;
    travelMinutes: number;
  }> = [];

  for (const [fromKey, toKey] of EDGE_PAIRS) {
    const from = created[fromKey];
    const to = created[toKey];
    const distanceKm = Number(haversineKm(from, to).toFixed(2));
    const travelMinutes = Math.max(2, Math.round(distanceKm * 2.5));
    edges.push(
      { fromNodeId: from.id, toNodeId: to.id, distanceKm, travelMinutes },
      { fromNodeId: to.id, toNodeId: from.id, distanceKm, travelMinutes }
    );
  }
  await prisma.routeEdge.createMany({ data: edges });

  // 3. Seeded roles for the three-role demo
  const donor = await prisma.user.create({
    data: {
      name: 'Bistro Nusantara',
      email: 'donor@savebite.local',
      passwordHash: hashPassword('savebite123'),
      role: 'DONOR',
      locationNodeId: created.d1.id,
    },
  });

  const recipient = await prisma.user.create({
    data: {
      name: 'Panti Asuhan Harapan',
      email: 'recipient@savebite.local',
      passwordHash: hashPassword('savebite123'),
      role: 'RECIPIENT',
      locationNodeId: created.r1.id,
    },
  });

  const courierAdmin = await prisma.user.create({
    data: {
      name: 'SaveBite Dispatch',
      email: 'courier@savebite.local',
      passwordHash: hashPassword('savebite123'),
      role: 'COURIER_ADMIN',
      locationNodeId: created.h1.id,
    },
  });

  // 4. Active surplus packages across real Surabaya donor nodes
  const now = Date.now();
  const expires = (hours: number) => new Date(now + hours * 60 * 60 * 1000);

  const item1 = await prisma.foodItem.create({
    data: {
      title: 'Artisan Sourdough & Croissant Box',
      category: 'Bakery',
      portions: 24,
      expiresAt: expires(2),
      status: 'AVAILABLE',
      donorId: donor.id,
      locationNodeId: created.d1.id,
    },
  });

  await prisma.foodItem.createMany({
    data: [
      {
        title: 'Nasi Kotak Ayam Bakar Darmo',
        category: 'Cooked Meals',
        portions: 40,
        expiresAt: expires(4),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d2.id,
      },
      {
        title: 'Butter Croissant Tray Tunjungan',
        category: 'Pastry',
        portions: 16,
        expiresAt: expires(3),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d3.id,
      },
      {
        title: 'Cold Brew & Buttermilk Bottles',
        category: 'Beverages',
        portions: 22,
        expiresAt: expires(5),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d4.id,
      },
      {
        title: 'Sayur Lodeh & Nasi Rungkut',
        category: 'Cooked Meals',
        portions: 35,
        expiresAt: expires(6),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d5.id,
      },
      {
        title: 'Tropical Fruit Crates Pakuwon',
        category: 'Produce',
        portions: 28,
        expiresAt: expires(10),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d6.id,
      },
      {
        title: 'Ondomohen Sourdough Day Batch',
        category: 'Bakery',
        portions: 20,
        expiresAt: expires(4),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d7.id,
      },
      {
        title: 'Spinach & Cheese Pastry Tray',
        category: 'Pastry',
        portions: 14,
        expiresAt: expires(3),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d8.id,
      },
      {
        title: 'UHT Milk & Yogurt Cartons',
        category: 'Dairy',
        portions: 30,
        expiresAt: expires(12),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d2.id,
      },
      {
        title: 'Fresh Seasonal Fruit Packs',
        category: 'Produce',
        portions: 18,
        expiresAt: expires(8),
        status: 'AVAILABLE',
        donorId: donor.id,
        locationNodeId: created.d1.id,
      },
    ],
  });

  // 5. Seed one priority claim + dispatch audit log
  await prisma.claimQueue.create({
    data: {
      foodItemId: item1.id,
      recipientId: recipient.id,
      priorityScore: item1.expiresAt.getTime(),
      status: 'QUEUED',
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: courierAdmin.id,
      actionType: 'SYSTEM_SEED',
      payloadJson: JSON.stringify({
        seededAt: new Date().toISOString(),
        roles: 3,
        nodes: Object.keys(LOCATIONS).length,
        edges: edges.length,
      }),
    },
  });

  console.log(
    `Seed completed: 3 users, ${Object.keys(LOCATIONS).length} Surabaya nodes, ${edges.length} directed route edges, 10 food items.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
