import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DistributionGraph } from '@/lib/dsa/graph-dijkstra';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromNodeId, toNodeId } = body as { fromNodeId?: string; toNodeId?: string };

    if (!fromNodeId || !toNodeId) {
      return NextResponse.json({ error: 'fromNodeId and toNodeId required' }, { status: 400 });
    }

    const nodes = await prisma.locationNode.findMany();
    const edges = await prisma.routeEdge.findMany();

    const graph = new DistributionGraph();
    for (const n of nodes) {
      graph.addVertex(n.id);
    }
    for (const e of edges) {
      graph.addEdge(e.fromNodeId, e.toNodeId, e.distanceKm, true);
    }

    const timed = graph.dijkstra(fromNodeId, toNodeId);
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const pathNodes = timed.result.path.map((id) => nodeMap.get(id)).filter(Boolean);

    // Estimate travel minutes (~2.5 min per km in city traffic)
    const totalDistanceKm = Number(timed.result.distance.toFixed(2));
    const totalTravelMinutes = Math.round(totalDistanceKm * 2.5);

    return NextResponse.json({
      reachable: timed.result.reachable,
      pathNodes,
      totalDistanceKm,
      totalTravelMinutes,
      execTimeMs: Number(timed.durationMs.toFixed(4)),
    });
  } catch {
    return NextResponse.json({ error: 'Dijkstra calculation failed' }, { status: 500 });
  }
}
