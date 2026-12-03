# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

## 5. SaveBite Domain & Data Structure Guardrails

- DILARANG mengganti 6 struktur data wajib dengan fungsi bawaan array (`.sort`, `.filter`, `.reverse`) atau query SQL `ORDER BY`.
- Keenam struktur data berikut WAJIB diimplementasikan secara eksplisit dalam modul TypeScript terpisah di `src/lib/dsa/` (clean, well-commented, memiliki method eksplisit seperti `enqueue`/`dequeue`, `push`/`pop`, `insert`/`delete`/`traverse`, `dijkstra`, dan pelacakan waktu eksekusi `performance.now()`):
  1. **Queue / Priority Queue**: antrean klaim paket makanan berdasarkan waktu kedaluwarsa terdekat & urutan klaim.
  2. **Singly/Doubly Linked List**: pengelolaan daftar dinamis paket makanan aktif/keranjang distribusi yang sering bertambah/berkurang.
  3. **Stack**: riwayat aktivitas & fitur Undo pembatalan klaim atau koreksi stok makanan.
  4. **Tree**: hierarki kategori makanan & tingkatan wilayah distribusi (`City -> District -> Subdistrict -> Food Category`).
  5. **Rekursif**: penelusuran seluruh cabang Tree untuk menghitung total porsi tersedia & pencarian kategori bertingkat.
  6. **Graph**: jaringan titik lokasi restoran/donatur, hub, dan panti asuhan/penerima dengan bobot jarak/waktu tempuh serta algoritma Dijkstra untuk rute penjemputan & pengantaran tercepat.

## 6. Token-Efficient Session Handoff Protocol

- Proyek ini dikerjakan bertahap per Phase di sesi terpisah untuk menghemat token.
- Setiap kali memulai sesi baru, agent WAJIB membaca `CLAUDE.md`, `PRD.md`, `ARCHITECTURE.md`, dan `PROGRESS.md` terlebih dahulu sebelum menyentuh kode.
- Setiap kali selesai mengerjakan 1 Phase, agent WAJIB memperbarui checklist status di `PROGRESS.md` agar sesi berikutnya langsung tahu persis titik lanjutannya tanpa membaca ulang seluruh codebase.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
