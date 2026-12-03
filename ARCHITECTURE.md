# ARCHITECTURE — SaveBite

## 1. Tech Stack
- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS (Editorial Culinary Theme)
- **Database**: Prisma ORM + SQLite (`prisma/dev.db`, zero-config local, PostgreSQL-ready)
- **Runtime**: Node.js v24.18.0 (`npm`)

## 2. Prisma Database Schema (`prisma/schema.prisma`)
- `User`: `id`, `name`, `email`, `passwordHash`, `role` (`DONOR` | `RECIPIENT` | `COURIER_ADMIN`), `locationNodeId`, `createdAt`
- `FoodItem`: `id`, `title`, `category`, `portions`, `expiresAt`, `status` (`AVAILABLE` | `CLAIMED` | `DISTRIBUTED`), `donorId`, `locationNodeId`, `createdAt`
- `ClaimQueue`: `id`, `foodItemId`, `recipientId`, `priorityScore`, `status` (`QUEUED` | `ASSIGNED` | `COMPLETED` | `CANCELLED`), `createdAt`
- `ActivityLog`: `id`, `userId`, `actionType`, `payloadJson`, `createdAt` (backed by Stack for Undo)
- `LocationNode`: `id`, `name`, `type` (`DONOR` | `HUB` | `RECIPIENT`), `city`, `district`, `subdistrict`, `lat`, `lng`
- `RouteEdge`: `id`, `fromNodeId`, `toNodeId`, `distanceKm`, `travelMinutes`

## 3. Modular Folder Structure
```text
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── api/                # REST endpoints (auth, food, claims, routes, benchmark)
│   ├── dsa-lab/            # DSA Lab & Algorithm Benchmark page
│   ├── donor/              # Donor dashboard
│   ├── recipient/          # Recipient dashboard
│   └── courier/            # Courier/Admin route & distribution dashboard
├── components/
│   ├── dsa-visualizer/     # Real-time visualizers for Queue, List, Stack, Tree, Graph
│   ├── layout/             # Navbar (with EN/ID switcher), Editorial shells
│   └── ui/                 # Reusable editorial UI primitives
├── lib/
│   ├── dsa/                # 6 explicit TypeScript DSA modules + benchmark runner
│   │   ├── priority-queue.ts
│   │   ├── linked-list.ts
│   │   ├── stack.ts
│   │   ├── tree.ts
│   │   ├── recursion.ts
│   │   └── graph-dijkstra.ts
│   ├── i18n/               # EN / ID dictionaries & context
│   └── prisma.ts           # Prisma client singleton
```

## 4. UI/UX Design System (`@unslop` Editorial Culinary Theme — NON-GREEN)
- **Canvas Background**: Warm Ivory (`#FAF7F2`)
- **Surface / Card**: Crisp White (`#FFFFFF`) with Stone border (`#E7E2D8`)
- **Primary Accent**: Burnt Terracotta (`#C85A32`)
- **Primary Text**: Deep Espresso (`#231F20`)
- **Warning / Urgency Accent**: Mustard Ochre (`#D98A2B`)
- **Typography**: Strong editorial serif/display headings paired with clean sans-serif body and monospace for Big-O/metrics.
- **Anti-Slop Rules**: No standard green eco-themes, no purple/blue gradients, no glossy blobs, no decorative emojis in labels, clean structured spacing.

## 5. Phased Implementation Plan
- **Phase 1**: Project Setup, Prisma Schema & Seed Data (`DONOR`, `RECIPIENT`, `COURIER_ADMIN`, locations, routes, food items).
- **Phase 2**: 6 Core DSA Modules (`src/lib/dsa/*`) + Unit Tests + `performance.now()` instrumentation.
- **Phase 3**: Multi-User UI, Auth, Role Dashboards & Bilingual (`EN`/`ID`) Support.
- **Phase 4**: DSA Lab Visualizer, Load Simulator (50/200/1000 items) & CSV/JSON Benchmark Export.
