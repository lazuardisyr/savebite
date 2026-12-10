import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { ensureFreshDemoData } from '@/lib/demo-data';
import { FoodLinkedList } from '@/lib/dsa/linked-list';
import { DistributionTree, type HierarchyNode } from '@/lib/dsa/tree';
import { countTotalPortionsRecursive, searchCategoryRecursive } from '@/lib/dsa/recursion';
import { ActivityStack } from '@/lib/dsa/stack';

function collectCategoryNodeIds(node: HierarchyNode, out: Set<string>): void {
  if (node.level === 'CATEGORY') out.add(node.id);
  for (const child of node.children) collectCategoryNodeIds(child, out);
}

function itemCategoryNodeId(item: {
  category: string;
  locationNode: { city: string; district: string; subdistrict: string } | null;
}): string | null {
  if (!item.locationNode) return null;
  return `cat:sub:${item.locationNode.city}:${item.locationNode.district}:${item.locationNode.subdistrict}:${item.category}`;
}

export async function GET(req: NextRequest) {
  try {
    const categoryFilter = req.nextUrl.searchParams.get('category')?.trim() || null;
    const nodeFilter = req.nextUrl.searchParams.get('node')?.trim() || null;

    await ensureFreshDemoData();

    const rawItems = await prisma.foodItem.findMany({
      include: {
        locationNode: true,
        donor: { select: { id: true, name: true } },
      },
    });

    // 1. Doubly Linked List for active food items
    const list = new FoodLinkedList();
    for (const item of rawItems) {
      list.insert({
        id: item.id,
        title: item.title,
        category: item.category,
        portions: item.portions,
        expiresAt: item.expiresAt.getTime(),
      });
    }
    const listTraversal = list.traverse();

    // 2. N-ary Tree: City -> District -> Subdistrict -> Food Category
    const tree = new DistributionTree();
    const treeStart = performance.now();
    const insertedIds = new Set<string>(['root']);

    for (const item of rawItems) {
      if (item.status === 'AVAILABLE' && item.locationNode) {
        const cityId = `city:${item.locationNode.city}`;
        const distId = `dist:${item.locationNode.city}:${item.locationNode.district}`;
        const subId = `sub:${item.locationNode.city}:${item.locationNode.district}:${item.locationNode.subdistrict}`;
        const catId = `cat:${subId}:${item.category}`;

        if (!insertedIds.has(cityId)) {
          tree.insertNode('root', { id: cityId, name: item.locationNode.city, level: 'CITY', portions: 0 });
          insertedIds.add(cityId);
        }
        if (!insertedIds.has(distId)) {
          tree.insertNode(cityId, { id: distId, name: item.locationNode.district, level: 'DISTRICT', portions: 0 });
          insertedIds.add(distId);
        }
        if (!insertedIds.has(subId)) {
          tree.insertNode(distId, { id: subId, name: item.locationNode.subdistrict, level: 'SUBDISTRICT', portions: 0 });
          insertedIds.add(subId);
        }
        if (!insertedIds.has(catId)) {
          tree.insertNode(subId, { id: catId, name: item.category, level: 'CATEGORY', portions: item.portions });
          insertedIds.add(catId);
        } else {
          // Add portions to existing category node
          const addPortions = (node: typeof tree.root) => {
            if (node.id === catId) {
              node.portions += item.portions;
              return true;
            }
            for (const c of node.children) {
              if (addPortions(c)) return true;
            }
            return false;
          };
          addPortions(tree.root);
        }
      }
    }
    const treeBuildMs = performance.now() - treeStart;

    // 3. Recursive portion aggregation & hierarchical filtering
    const totalAvailablePortions = countTotalPortionsRecursive(tree.root);
    let categorySearch: {
      query: string;
      result: HierarchyNode[];
      foodItemIds: string[];
      durationMs: number;
    } | null = null;
    let subtreeSearch: {
      nodeId: string;
      name: string | null;
      level: string | null;
      foodItemIds: string[];
      durationMs: number;
    } | null = null;
    let matchedIds: string[] | null = null;

    if (categoryFilter) {
      const search = searchCategoryRecursive(tree.root, categoryFilter);
      const categoryNodeIds = new Set(search.result.map((node) => node.id));
      matchedIds = rawItems
        .filter(
          (item) =>
            item.status === 'AVAILABLE' &&
            categoryNodeIds.has(itemCategoryNodeId(item) ?? '')
        )
        .map((item) => item.id);
      categorySearch = {
        query: categoryFilter,
        result: search.result,
        foodItemIds: matchedIds,
        durationMs: Number(search.durationMs.toFixed(4)),
      };
    }

    if (nodeFilter) {
      const subtree = tree.getSubtree(nodeFilter);
      const leafIds = new Set<string>();
      if (subtree.result) collectCategoryNodeIds(subtree.result, leafIds);
      const subtreeIds = rawItems
        .filter(
          (item) =>
            item.status === 'AVAILABLE' && leafIds.has(itemCategoryNodeId(item) ?? '')
        )
        .map((item) => item.id);
      const subtreeIdSet = new Set(subtreeIds);
      matchedIds = matchedIds
        ? matchedIds.filter((id) => subtreeIdSet.has(id))
        : subtreeIds;
      subtreeSearch = {
        nodeId: nodeFilter,
        name: subtree.result?.name ?? null,
        level: subtree.result?.level ?? null,
        foodItemIds: subtreeIds,
        durationMs: Number(subtree.durationMs.toFixed(4)),
      };
    }

    return NextResponse.json({
      items: rawItems,
      linkedListMetrics: {
        size: list.size,
        execTimeMs: Number(listTraversal.durationMs.toFixed(4)),
      },
      tree: tree.root,
      treeMetrics: {
        treeBuildMs: Number(treeBuildMs.toFixed(4)),
        totalAvailablePortions: totalAvailablePortions.result,
        recursionExecMs: Number(totalAvailablePortions.durationMs.toFixed(4)),
        categorySearch,
        subtreeSearch,
        matchedIds,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load food data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, category, imageUrl, portions, expiresInHours } = body as {
      title?: string;
      category?: string;
      imageUrl?: string;
      portions?: number;
      expiresInHours?: number;
    };

    if (!title || !category || !portions || portions <= 0) {
      return NextResponse.json({ error: 'Invalid food item payload' }, { status: 400 });
    }

    let locationNodeId = user.locationNodeId;
    if (!locationNodeId) {
      const fallbackLoc = await prisma.locationNode.findFirst({ where: { type: 'DONOR' } });
      locationNodeId = fallbackLoc?.id ?? null;
    }
    if (!locationNodeId) {
      return NextResponse.json({ error: 'No location node available' }, { status: 400 });
    }

    const hours = expiresInHours && expiresInHours > 0 ? expiresInHours : 6;
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

    const created = await prisma.foodItem.create({
      data: {
        title,
        category,
        imageUrl: imageUrl?.trim() || null,
        portions: Number(portions),
        expiresAt,
        status: 'AVAILABLE',
        donorId: user.id,
        locationNodeId,
      },
    });

    // Push to ActivityStack & persist to ActivityLog
    const stack = new ActivityStack();
    const stackRes = stack.push({
      id: `act_${Date.now()}`,
      actionType: 'CREATE_FOOD',
      targetId: created.id,
      timestamp: Date.now(),
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        actionType: 'CREATE_FOOD',
        payloadJson: JSON.stringify({ foodItemId: created.id, title: created.title }),
      },
    });

    return NextResponse.json({
      item: created,
      dsaMetrics: {
        stackPushMs: Number(stackRes.durationMs.toFixed(4)),
      },
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create food item' }, { status: 500 });
  }
}
