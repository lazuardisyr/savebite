# SaveBite — Global Surplus Food Rescue & Real-Time Distribution Platform

**SaveBite** adalah aplikasi web *multi-user* berbasis arsitektur modern yang menjembatani mitra bisnis kuliner (restoran, kafe, toko roti) dengan panti asuhan maupun komunitas prasejahtera untuk menyelamatkan surplus pangan layak konsumsi sebelum melewati batas kedaluwarsa. Sistem ini dilengkapi pemetaan jaringan distribusi Kota Surabaya secara interaktif serta optimasi rute penjemputan dan pengantaran kurir secara *real-time*.

Proyek ini dikembangkan untuk memenuhi Tugas Proyek Akhir mata kuliah **Struktur Data**, Program Studi **S1 Pendidikan Teknologi Informasi, Fakultas Teknik, Universitas Negeri Surabaya (UNESA)**.

- **Live Production App:** [https://savebite-nine.vercel.app](https://savebite-nine.vercel.app)
- **Source Code Repository:** [https://github.com/lazuardisyr/savebite](https://github.com/lazuardisyr/savebite)
- **Kontribusi Tujuan Pembangunan Berkelanjutan (SDGs):**
  - **SDG 2 (*Zero Hunger* / Tanpa Kelaparan):** Mempercepat penyaluran pangan bergizi layak konsumsi kepada panti asuhan dan kelompok rentan secara tepat sasaran.
  - **SDG 12 (*Responsible Consumption and Production* / Konsumsi dan Produksi yang Bertanggung Jawab):** Menekan timbulan limbah makanan (*food waste*) perkotaan melalui manajemen stok berbasis tenggat kedaluwarsa.

> **Catatan Etika & Ruang Lingkup Data:** Titik koordinat jaringan restoran, hub distribusi, dan panti asuhan di Kota Surabaya diselaraskan dari data terbuka geospasial OpenStreetMap dan geometri jalur jalan raya OSRM. Seluruh akun pengguna, transaksi donasi, dan riwayat klaim merupakan data simulasi terstruktur untuk keperluan pengujian algoritma struktur data serta menjaga privasi sesuai etika profesi teknologi informasi.

---

## Anggota Kelompok & Pembimbing

| No | Nama Mahasiswa | NIM |
| :--- | :--- | :--- |
| 1 | Wafa Kasyifa Al Izza | `25050974099` |
| 2 | Adena Fitria Nadya Jasmine | `25050974092` |
| 3 | Lazuardi Syahrul Ramadhan | `25050974088` |

**Dosen Pengampu:** `Muhammad Sonhaji Akbar, S.Pd., M.Kom.`

---

## Arsitektur 6 Struktur Data Murni (`src/lib/dsa/`)

Seluruh konsep struktur data diimplementasikan secara eksplisit menggunakan TypeScript sebagai modul mandiri (*Abstract Data Type*) tanpa mengganti logika inti dengan fungsi bawaan array (`.sort()`, `.filter()`, `.reverse()`) maupun pengurutan SQL (`ORDER BY`), serta dilengkapi pencatatan waktu eksekusi (`performance.now()`) untuk evaluasi performa:

| No | Konsep Struktur Data | Modul & Kelas (`src/lib/dsa/`) | Implementasi dalam Alur Bisnis SaveBite | Kompleksitas Waktu (Big-O) |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Priority Queue (Min-Heap)** | `priority-queue.ts` (`ClaimPriorityQueue`) | Mengatur antrean klaim paket makanan berdasarkan prioritas waktu kedaluwarsa terdekat (`expiresAt`) serta urutan waktu masuk (`claimedAt`). | `enqueue` / `dequeue`: $O(\log n)$<br>`peek`: $O(1)$ |
| 2 | **Doubly Linked List** | `linked-list.ts` (`FoodLinkedList`) | Mengelola daftar dinamis paket surplus makanan aktif yang terus bertambah dan berkurang saat transaksi berlangsung. | `insert` / `delete` node: $O(1)$<br>`find` / `traverse`: $O(n)$ |
| 3 | **Stack (LIFO)** | `stack.ts` (`ActivityStack`) | Menyimpan tumpukan riwayat transaksi mitra donor untuk fitur *Undo Last Action* (pembatalan input atau koreksi stok terakhir). | `push` / `pop` / `peek`: $O(1)$ |
| 4 | **N-ary Tree** | `tree.ts` (`DistributionTree`) | Menyusun hierarki distribusi pangan 4 tingkat (`Kota Surabaya` $\rightarrow$ `Kecamatan` $\rightarrow$ `Kelurahan` $\rightarrow$ `Kategori Pangan`). | `insertNode`: $O(1)$<br>`findNode` / `getSubtree`: $O(n)$ |
| 5 | **Rekursif** | `recursion.ts` (`countTotalPortionsRecursive`, `searchCategoryRecursive`) | Menelusuri seluruh sub-cabang *DistributionTree* secara berulang untuk mengakumulasi total porsi tersedia dan pencarian bertingkat. | Waktu: $O(n)$<br>Ruang (*Call Stack*): $O(h)$ |
| 6 | **Weighted Graph & Dijkstra** | `graph-dijkstra.ts` (`DistributionGraph`) | Memodelkan jaringan titik lokasi donor, hub, dan penerima di Surabaya berbobot jarak (km) guna menghitung rute penjemputan dan pengantaran tercepat. | `dijkstra` (Min-Heap): $O((V + E) \log V)$ |

---

## Ekosistem Multi-Peran & Fitur Aplikasi

1. **Portal Autentikasi Split-Screen & Bilingual (`EN` / `ID`):**
   - Menyediakan pemilihan peran interaktif (`DONOR`, `RECIPIENT`, `COURIER_ADMIN`) dengan alur login & pendaftaran manual (kredensial uji standar: `donor@gmail.com`, `recipient@gmail.com`, `courier@gmail.com` dengan kata sandi `12345678`), pengalih bahasa instan Inggris–Indonesia (`EN` / `ID`), serta *live countdown timer* kedaluwarsa dengan *auto-refresh demo window*.
2. **Mitra Donatur (`DONOR`):**
   - Formulir pencatatan surplus pangan (nama paket, jumlah porsi, kategori, batas jam kedaluwarsa, serta input URL gambar opsional dengan *auto-fallback* visual kategori), manajemen stok aktif via *Doubly Linked List*, dan tombol *Undo Last Action* berbasis *LIFO Stack*.
3. **Penerima Manfaat (`RECIPIENT`):**
   - Eksplorasi ketersediaan makanan berdasarkan hierarki wilayah & kategori (*N-ary Tree* + akumulasi porsi rekursif), dilengkapi mekanisme klaim yang otomatis masuk ke antrean prioritas (*Min-Heap Priority Queue*).
4. **Pusat Kendali Kurir & Logistik (`COURIER_ADMIN`):**
   - Pemrosesan antrean klaim paling mendesak (`dequeue()`), kalkulasi jalur tercepat antar titik di Kota Surabaya menggunakan *Graph Dijkstra*, serta visualisasi peta interaktif **Leaflet + OSRM** lengkap dengan simulasi pergerakan kurir (*Play / Pause / Reset*).
5. **Laboratorium Struktur Data & Benchmark (`/dsa-lab`):**
   - Visualisasi interaktif ke-6 struktur data secara langsung di layar serta *Algorithm Benchmark Runner* ($N = 50, 200, 1000$ data simulasi) dengan fitur ekspor **CSV & JSON** untuk kebutuhan analisis artikel ilmiah.

---

## Panduan Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js** versi 20 LTS atau lebih baru & **npm**.
- Instance database **PostgreSQL** (lokal maupun *cloud* seperti Neon).

### Langkah Menjalankan
```bash
# 1. Clone repositori dan masuk ke direktori proyek
git clone https://github.com/lazuardisyr/savebite.git
cd savebite

# 2. Instal seluruh dependensi
npm install

# 3. Salin konfigurasi environment dan isi DATABASE_URL PostgreSQL Anda
cp .env.example .env

# 4. Sinkronkan skema Prisma dan isi data awal (akun demo & koordinat Surabaya)
npx prisma generate
npx prisma db push
npx prisma db seed

# 5. Jalankan unit test untuk memverifikasi 6 modul struktur data
npx tsx src/lib/dsa/dsa.test.ts

# 6. Jalankan server pengembangan lokal
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## Matriks Skenario Pengujian Terverifikasi

| Skenario Pengujian | Modul Terkait | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- |
| Input 2 paket pangan baru -> klik Undo Last Action | `FoodLinkedList` & `ActivityStack` | Paket kedua dibatalkan sesuai prinsip LIFO (`pop()`), stok tersinkron ulang di database. | Terverifikasi |
| Klaim 2 paket dengan selisih jam basi berbeda | `ClaimPriorityQueue` | Paket dengan waktu kedaluwarsa paling dekat menempati posisi teratas (*root* Min-Heap) saat di-`dequeue()`. | Terverifikasi |
| Filter wilayah kecamatan hingga kategori makanan | `DistributionTree` & `recursion.ts` | Fungsi rekursif menjumlahkan total porsi dari seluruh simpul daun ke simpul induk secara akurat. | Terverifikasi |
| Kalkulasi rute penjemputan Restoran -> Panti Asuhan | `DistributionGraph` (`dijkstra`) | Sistem menemukan urutan simpul dengan total jarak (km) terpendek dan menggambar rute kurir di peta Surabaya. | Terverifikasi |
| Uji beban simulasi dataset $N = 50, 200, 1000$ | `/dsa-lab` Benchmark Runner | Waktu eksekusi (`ms`) tercatat konsisten dengan pertumbuhan kompleksitas Big-O dan berhasil diunduh ke CSV/JSON. | Terverifikasi |

---

## Tumpukan Teknologi & Sumber Data

- **Frontend & Framework:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Lenis.
- **Pemetaan & Routing:** Leaflet.js, OpenStreetMap Tiles, Open Source Routing Machine (OSRM), formula Haversine.
- **Backend & Database:** Next.js Route Handlers, Prisma ORM, PostgreSQL (Neon Serverless).
