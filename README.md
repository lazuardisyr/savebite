# SaveBite — Global Surplus Food Rescue & Distribution Platform

SaveBite is a surplus food rescue and distribution platform connecting food businesses (restaurants, bakeries, cafes) with local communities and orphanages.

- **SDG 2 (Zero Hunger)**: Redirects edible surplus meals to vulnerable communities before spoilage.
- **SDG 12 (Responsible Consumption and Production)**: Reduces commercial food waste through expiry-prioritized distribution and real-time tracking.

Built as a Data Structures final project (**S1 Pendidikan Teknologi Informasi**) with explicit, from-scratch TypeScript implementations of 6 core Data Structures & Algorithms in `src/lib/dsa/` (zero reliance on built-in `.sort()`, `.filter()`, `.reverse()`, or SQL `ORDER BY` for core DSA operations).

---

## Tech Stack

- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS (Editorial Culinary Theme)
- **Database**: Prisma ORM + SQLite (`prisma/dev.db`)
- **Testing & Tooling**: `tsx`, `tsc`, `eslint`

---

## Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Push Prisma schema to SQLite & seed demo data
npx prisma db push
npx prisma db seed

# 3. Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Seeded Demo Accounts

| Role | Email | Password | Dashboard |
| :--- | :--- | :--- | :--- |
| `DONOR` | `donor@savebite.id` | `savebite123` | `/donor` |
| `RECIPIENT` | `recipient@savebite.id` | `savebite123` | `/recipient` |
| `COURIER_ADMIN` | `courier@savebite.id` | `savebite123` | `/courier` |

---

## 6 Core Data Structures & Algorithms (`src/lib/dsa/`)

| # | Module | File | Time Complexity | Space Complexity | Domain Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Min-Heap Priority Queue** | `priority-queue.ts` | `O(log n)` enqueue/dequeue, `O(1)` peek | `O(n)` | Prioritizes food claims by nearest expiration timestamp & claim time |
| 2 | **Doubly Linked List** | `linked-list.ts` | `O(1)` head/tail insert, `O(n)` search/delete | `O(n)` | Manages dynamic active food stock & distribution cart |
| 3 | **LIFO Stack** | `stack.ts` | `O(1)` push/pop/peek | `O(n)` | Tracks donor/admin activity log & powers instant Undo |
| 4 | **N-ary Distribution Tree** | `tree.ts` | `O(V)` traversal, `O(h)` insert | `O(V)` | Models `City -> District -> Subdistrict -> Food Category` hierarchy |
| 5 | **Recursive Traversal** | `recursion.ts` | `O(V)` | `O(h)` call stack | Aggregates total available portions & searches multi-level categories |
| 6 | **Weighted Graph + Dijkstra** | `graph-dijkstra.ts` | `O((V + E) log V)` | `O(V + E)` | Computes shortest/fastest pickup & delivery routes across Surabaya |

Interactive visualizers and empirical `performance.now()` benchmarks (`N = 50, 200, 1000` with CSV/JSON export) are available at `/dsa-lab`.

---

## Verification

```bash
# Run all 6 DSA unit tests
npx tsx src/lib/dsa/dsa.test.ts

# Type-check TypeScript
npx tsc --noEmit

# Production build
npm run build
```
