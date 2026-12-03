# PRD — SaveBite (Global Surplus Food Rescue & Distribution Platform)

## 1. Vision & SDGs Alignment
SaveBite is a production-grade surplus food rescue and distribution platform connecting food businesses with local communities and orphanages.
- **SDG 2 (Zero Hunger)**: Redirects edible surplus meals to vulnerable communities before spoilage.
- **SDG 12 (Responsible Consumption and Production)**: Reduces commercial food waste through expiry-prioritized distribution and real-time tracking.

## 2. Target Academic & Engineering Standard
Built as a final project for **Data Structures (S1 Pendidikan Teknologi Informasi)** with 100% rubric compliance:
- Explicit, from-scratch TypeScript implementations of 6 core Data Structures & Algorithms in `src/lib/dsa/`.
- Zero reliance on built-in `.sort()`, `.filter()`, `.reverse()`, or SQL `ORDER BY` for core DSA operations.
- Execution time tracking (`performance.now()`) and empirical Big-O benchmarking exportable for Sinta journal publication.

## 3. Multi-User Roles & Authentication (Seeded)
1. **`DONOR`** (Restaurant / Cafe / Bakery)
   - Publish surplus food packages with portion counts, category, location, and expiry timestamp.
   - View activity history and trigger **Undo** (cancel/correct stock) powered by **Stack**.
2. **`RECIPIENT`** (Orphanage / Community / Citizen)
   - Browse available food packages using **Tree** hierarchy (`City -> District -> Subdistrict -> Food Category`) and **Recursive** portion aggregation.
   - Claim food packages into a **Priority Queue** ordered by nearest expiry time and claim timestamp.
   - Manage active distribution cart via **Doubly Linked List**.
3. **`COURIER_ADMIN`** (Courier / Platform Admin)
   - Compute optimal pickup and delivery routes across donor, hub, and recipient nodes using **Graph + Dijkstra's Algorithm**.
   - Manage distribution status and access the **DSA Lab & Algorithm Benchmark** dashboard.

## 4. Core Features
- **DSA Lab & Algorithm Benchmark** (`/dsa-lab`):
  - Interactive real-time visualization of all 6 data structures.
  - Displays theoretical Big-O (Time & Space complexity).
  - Load-testing simulator (50, 200, 1000 items) measuring execution time (`ms`).
  - Export benchmark results to **CSV** and **JSON** for Sinta journal figures.
- **Bilingual Support (EN / ID)**:
  - Instant language switcher in the navbar (default: `EN`, full translation: `ID`).

## 5. Non-Functional Requirements
- Responsive, editorial culinary UI (non-green palette, zero AI slop).
- Local zero-config SQLite database via Prisma ORM, ready for PostgreSQL migration.
- Deterministic unit tests for all 6 DSA modules.
