# PROGRESS — SaveBite

## Phase 0: Environment, Guardrails & Planning
- [x] Verify Node.js (`v24.18.0`) and `npm` (`12.0.2`)
- [x] Update `CLAUDE.md` with SaveBite DSA Guardrails & Session Handoff Protocol
- [x] Sync `CLAUDE.md` to `AGENTS.md`
- [x] Create `PRD.md`, `ARCHITECTURE.md`, and `PROGRESS.md`

## Phase 1: Setup & Database Schema
- [x] Initialize Next.js (App Router, TypeScript, Tailwind CSS)
- [x] Configure Prisma ORM + SQLite (`prisma/schema.prisma`)
- [x] Create seed script (`prisma/seed.ts`) with 3 roles, locations, route edges, and sample food items
- [x] Verify database migration & seed

## Phase 2: 6 Core DSA Modules & Unit Tests
- [x] `src/lib/dsa/priority-queue.ts` (Min-Heap Priority Queue by expiry & claim time)
- [x] `src/lib/dsa/linked-list.ts` (Doubly Linked List for active food/cart)
- [x] `src/lib/dsa/stack.ts` (Stack for activity log & Undo)
- [x] `src/lib/dsa/tree.ts` (N-ary Tree: `City -> District -> Subdistrict -> Food Category`)
- [x] `src/lib/dsa/recursion.ts` (Recursive portion aggregation & multi-level category search)
- [x] `src/lib/dsa/graph-dijkstra.ts` (Weighted Graph + Dijkstra's shortest path)
- [x] Unit tests verifying all 6 modules & `performance.now()` metrics

## Phase 3: Multi-User UI & Bilingual Features
- [x] Editorial Culinary Theme (`#FAF7F2`, `#FFFFFF`, `#E7E2D8`, `#C85A32`, `#231F20`, `#D98A2B`)
- [x] Bilingual `EN`/`ID` i18n dictionary & navbar switcher
- [x] Role-based auth & seeded login (`DONOR`, `RECIPIENT`, `COURIER_ADMIN`)
- [x] Donor, Recipient, and Courier/Admin dashboards wired to DSA modules

## Phase 4: DSA Lab Visualizer & Benchmark Export
- [x] Interactive visualizers for all 6 DSA modules in `/dsa-lab`
- [x] Big-O complexity reference cards (Time & Space)
- [x] Load-test simulator (50, 200, 1000 items) with `performance.now()`
- [x] CSV & JSON export for Sinta journal data

## Phase 5: Editorial Motion & Micro-Interactions
- [x] Global smooth inertia scrolling with `lenis` (`src/components/layout/SmoothScroll.tsx`)
- [x] `AnimatePresence` + `layout` spring animations in Priority Queue, Doubly Linked List, and Stack visualizers
- [x] `pathLength` shortest-path drawing animation in Graph Dijkstra visualizer
- [x] Editorial `staggerChildren` transitions on Donor, Recipient, and `/dsa-lab` benchmark cards
- [x] `whileHover` & `whileTap` micro-interactions on primary buttons

## Phase 6: Hybrid Split-Hero & Long-Scroll Surplus Experience
- [x] Full-bleed split hero: dark `#231F20` editorial panel + ivory auth panel (3 role cards, demo login)
- [x] Homepage long scroll: live surplus feed (priority-queue ordered), Surabaya network preview, 6-module DSA bento, SDG 2/12 footer
- [x] Real Leaflet Surabaya map (`react-leaflet` + OSM tiles, no API key, `dynamic` `ssr:false`)
- [x] OSRM road geometry with straight-line fallback; Dijkstra route rendered in Burnt Terracotta `#C85A32`
- [x] Animated courier pickup→drop-off (Play/Pause/Reset, 0.5×/1×/2× speed, km, ETA, progress)
- [x] Seed 18 real Surabaya network nodes (8 donors, 3 hubs, 7 recipients) + 78 directed `RouteEdge`s
- [x] Densify `/donor`, `/recipient`, `/courier`, `/dsa-lab` with summary stat cards and food imagery
- [x] Verify `npx prisma db push`, `npx prisma db seed`, `npx tsc --noEmit`, `npm run build`
- [x] Browser QA on `/`, `/courier`, `/donor`, `/recipient`, `/dsa-lab`: maps, images, no console errors

## Phase 7: Full-Screen Brand Splash & Logo Integration
- [x] Add `src/components/layout/SplashScreen.tsx` with pure-SVG SaveBite mark (`motion.path` `pathLength` draw, spring node pop, staggered wordmark)
- [x] Session-scoped intro via `savebite_intro_seen` sessionStorage + pre-hydration guard, auto-dismiss at 1.8s with fade/slide-up exit, bottom-right `Skip`
- [x] Add `public/images/savebite-icon.svg`; use it in `Navbar.tsx` and as SVG favicon
- [x] Add `/images/savebite-logo.png` to the homepage login panel and PNG/apple icon metadata in `src/app/layout.tsx`
- [x] Verify `npx tsc --noEmit` and `npm run build` (16/16 routes) pass without errors
- [x] Browser QA: splash draw → exit, one-run-per-session, logo and favicon links, no console errors

## Phase 8: Final UI & Asset Polish
- [x] Extract global editorial `Footer` component (`src/components/layout/Footer.tsx`) with Group 7 credit block — Wafa Kasyifa Al Izza · Adena Fitria Nadya Jasmine · Lazuardi Syahrul Ramadhan, S1 Pendidikan Teknologi Informasi, Universitas Negeri Surabaya
- [x] Mount footer once in `src/app/layout.tsx` for every route; remove duplicate footer markup from homepage
- [x] Add `Image URL (Optional)` field to donor publish form with EN/ID copy and blank-safe hint
- [x] Add optional `FoodItem.imageUrl` column (additive, nullable) + accept/persist URL in `POST /api/food`; run `npx prisma db push` and regenerate client
- [x] Hybrid card imagery: donor URL wins, empty/failed URLs fall back via `onError` to category SVGs on homepage feed, donor stock, and recipient board
- [x] Add sharp local culinary assets `public/images/food/bakery.svg`, `meals.svg`, `produce.svg`, `beverages.svg` in the Editorial Culinary palette
- [x] Apply soft espresso-tinted layered elevation and hover lift to package cards, login panel, Bento stat cards, and `/dsa-lab` visualizer cards
- [x] Verify `npx tsc --noEmit` and `npm run build` pass; end-to-end donor publish with imageUrl returns 201 and persists in `GET /api/food`
- [x] Stop stale Next.js server processes and start a fresh production server on `http://localhost:3000`; no console errors

## Phase 9: Production Deployment Prep (Vercel + Neon PostgreSQL)
- [x] Switch `prisma/schema.prisma` datasource provider to `postgresql` with `url = env("DATABASE_URL")`
- [x] Add `"postinstall": "prisma generate"` to `package.json` for Vercel builds
- [x] Ignore `.env*` and local Prisma SQLite files (`prisma/*.db`, WAL/SHM/journal) in `.gitignore`
- [x] Verify `npx prisma validate` (PostgreSQL URL), `npx tsc --noEmit` (0 errors), and `npm run build` (16 routes, exit 0)
- [ ] Set Neon pooled `DATABASE_URL` in Vercel, import repo, deploy, run `npx prisma db push` + `npx prisma db seed` against Neon


