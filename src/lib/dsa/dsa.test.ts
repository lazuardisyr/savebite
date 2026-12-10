import assert from "node:assert/strict";
import { ClaimPriorityQueue } from "./priority-queue";
import { FoodLinkedList } from "./linked-list";
import { ActivityStack } from "./stack";
import { DistributionTree } from "./tree";
import { countTotalPortionsRecursive, searchCategoryRecursive } from "./recursion";
import { DistributionGraph } from "./graph-dijkstra";

// 1. Priority Queue
{
  const pq = new ClaimPriorityQueue();
  assert.equal(pq.dequeue().result, null);
  assert.equal(pq.peek().result, null);

  const e1 = pq.enqueue({ id: "c1", foodItemId: "f1", recipientId: "r1", expiresAt: 3000, claimedAt: 100, portions: 5 });
  const e2 = pq.enqueue({ id: "c2", foodItemId: "f2", recipientId: "r2", expiresAt: 1000, claimedAt: 200, portions: 3 });
  const e3 = pq.enqueue({ id: "c3", foodItemId: "f3", recipientId: "r3", expiresAt: 1000, claimedAt: 150, portions: 2 });

  assert.ok(e1.durationMs >= 0 && e2.durationMs >= 0 && e3.durationMs >= 0);
  assert.equal(pq.size, 3);
  assert.equal(pq.peek().result?.id, "c3"); // same expiresAt=1000, earlier claimedAt=150
  assert.equal(pq.toArray().result.length, 3);

  assert.equal(pq.dequeue().result?.id, "c3");
  assert.equal(pq.dequeue().result?.id, "c2");
  assert.equal(pq.dequeue().result?.id, "c1");
  assert.equal(pq.size, 0);
}

// 2. Doubly Linked List
{
  const list = new FoodLinkedList();
  list.insert({ id: "f1", title: "Bread", category: "Bakery", portions: 10, expiresAt: 5000 });
  list.insert({ id: "f2", title: "Rice Box", category: "Cooked", portions: 20, expiresAt: 4000 });
  list.insert({ id: "f3", title: "Apples", category: "Produce", portions: 15, expiresAt: 9000 });

  assert.equal(list.size, 3);
  assert.equal(list.find("f2").result?.title, "Rice Box");
  assert.equal(list.find("missing").result, null);

  assert.equal(list.delete("f2").result, true);
  assert.equal(list.delete("missing").result, false);
  assert.equal(list.size, 2);

  const traversed = list.traverse();
  assert.deepEqual(
    traversed.result.map((x) => x.id),
    ["f1", "f3"]
  );
  assert.ok(traversed.durationMs >= 0);
}

// 3. Stack
{
  const stack = new ActivityStack();
  assert.equal(stack.pop().result, null);

  stack.push({ id: "a1", actionType: "CREATE_FOOD", targetId: "f1", timestamp: 100 });
  stack.push({ id: "a2", actionType: "CLAIM_FOOD", targetId: "f1", previousPortions: 10, timestamp: 200 });

  assert.equal(stack.size, 2);
  assert.equal(stack.peek().result?.id, "a2");
  assert.deepEqual(
    stack.toArray().result.map((x) => x.id),
    ["a2", "a1"]
  );

  const popped = stack.pop();
  assert.equal(popped.result?.id, "a2");
  assert.ok(popped.durationMs >= 0);
  assert.equal(stack.size, 1);
}

// 4. Tree + 5. Recursion
{
  const tree = new DistributionTree();
  assert.equal(tree.insertNode("root", { id: "city-jkt", name: "Jakarta", level: "CITY", portions: 0 }).result, true);
  assert.equal(tree.insertNode("city-jkt", { id: "dist-sel", name: "Jakarta Selatan", level: "DISTRICT", portions: 0 }).result, true);
  assert.equal(tree.insertNode("dist-sel", { id: "sub-kby", name: "Kebayoran Baru", level: "SUBDISTRICT", portions: 0 }).result, true);
  assert.equal(tree.insertNode("sub-kby", { id: "cat-bakery-1", name: "Bakery", level: "CATEGORY", portions: 12 }).result, true);
  assert.equal(tree.insertNode("sub-kby", { id: "cat-cooked-1", name: "Cooked", level: "CATEGORY", portions: 25 }).result, true);
  assert.equal(tree.insertNode("missing-parent", { id: "x", name: "X", level: "CITY", portions: 0 }).result, false);

  const subtree = tree.getSubtree("dist-sel");
  assert.ok(subtree.result !== null);
  assert.equal(tree.findNode("cat-bakery-1").result?.portions, 12);

  const total = countTotalPortionsRecursive(tree.root);
  assert.equal(total.result, 37);
  assert.ok(total.durationMs >= 0);

  const bakeryMatches = searchCategoryRecursive(tree.root, "bakery");
  assert.equal(bakeryMatches.result.length, 1);
  assert.equal(bakeryMatches.result[0].id, "cat-bakery-1");
  assert.ok(bakeryMatches.durationMs >= 0);

  // category lookup must ignore case and surrounding whitespace
  assert.equal(searchCategoryRecursive(tree.root, "  BAKERY  ").result.length, 1);
  assert.equal(searchCategoryRecursive(tree.root, "Cooked ").result.length, 1);
}

// 6. Graph + Dijkstra
{
  const graph = new DistributionGraph();
  graph.addVertex("donor-1");
  graph.addVertex("hub-1");
  graph.addVertex("hub-2");
  graph.addVertex("recipient-1");
  graph.addVertex("isolated");

  graph.addEdge("donor-1", "hub-1", 4);
  graph.addEdge("donor-1", "hub-2", 10);
  graph.addEdge("hub-1", "hub-2", 2);
  graph.addEdge("hub-1", "recipient-1", 8);
  graph.addEdge("hub-2", "recipient-1", 3);

  const res = graph.dijkstra("donor-1", "recipient-1");
  assert.equal(res.result.reachable, true);
  assert.equal(res.result.distance, 9); // donor-1 -> hub-1 (4) -> hub-2 (2) -> recipient-1 (3) = 9
  assert.deepEqual(res.result.path, ["donor-1", "hub-1", "hub-2", "recipient-1"]);
  assert.ok(res.durationMs >= 0);

  const unreachable = graph.dijkstra("donor-1", "isolated");
  assert.equal(unreachable.result.reachable, false);
  assert.equal(unreachable.result.distance, Infinity);
  assert.deepEqual(unreachable.result.path, []);
}

console.log("All 6 DSA module tests passed.");
