# Followins: Implementation Plan (IMPLEMENTATION_PLAN.md)

Rencana eksekusi langkah demi langkah untuk membangun Minimum Viable Product (MVP) Followins.

## Tahap 1: Setup Proyek & Infrastruktur Dasar
- [x] Inisialisasi `create-next-app` dengan TypeScript dan Tailwind CSS.
- [x] Standardisasi Environment & Version Control: Tambahkan konfigurasi `.env.local`, `.env.example`, dan `.gitignore`.
- [x] Instal library tambahan: `jszip`, `recharts`, `lucide-react`, `framer-motion`.
- [x] Atur tema global (*light mode* by default) di `tailwind.config.ts`.

## Tahap 2: Core Logic (Pengolahan Data Client-Side)
- [x] Buat file utilitas `src/utils/instagramParser.ts`.
- [x] Tulis fungsi membaca Buffer ZIP menggunakan `JSZip` dan perluas parser untuk mendeteksi data tambahan (nama profil, riwayat permintaan *follow*, pengikut terlama).
- [x] Tulis logika **Fuzzy Search** untuk menemukan file bereksistensi `.json` yang mengandung kata `followers` dan `following` tanpa bergantung pada *path* folder yang kaku.
- [x] Tulis fungsi algoritma himpunan (Set) untuk mencari Unfollowers, Fans, dan Mutuals.

## Tahap 3: Halaman Upload & Dashboard UI
- [x] Buat komponen `ZipUploader.tsx` di halaman utama (Drag & Drop UI + Tombol khusus Mobile).
- [x] Hubungkan uploader dengan `instagramParser.ts`.
- [x] Tambahkan fitur "Live Demo" untuk menampilkan contoh hasil analisis tanpa perlu mengunggah file.
- [x] Peningkatan Landing Page: Tambahkan komponen informatif (`Features.tsx`, `HowItWorks.tsx`, `FAQ.tsx`, `PrivacySection.tsx`).
- [x] Tambahkan `HistoryWidget.tsx` untuk menampilkan riwayat upload terakhir dari `LocalStorage` agar pengguna tidak perlu memproses ulang data.
- **`/dashboard` (Hasil Analisis):**
- [x] Buat halaman `/dashboard` yang menerima hasil data JSON.
- [x] Peningkatan Dashboard Analytics: Tambahkan Toggle **Public/Private Mode** untuk mengubah gaya bahasa analitik, pendeteksi Unfollowers Baru & "Kutu Loncat" (berubah istilah menjadi "Mencurigakan" jika Private), daftar Pengikut Setia (Loyal Followers), Permintaan Menggantung (Pending Requests), dan Skor Kesehatan Akun (Account Health Ratio).
- [x] Implementasikan `MetricCards.tsx` (Jumlah followers/unfollowers).
- [x] Implementasikan `GrowthChart.tsx` dan fitur visualisasi lainnya (Cohort, Seasonality Radar, dll).
- [x] **Filter Rentang Waktu Kustom:** Fitur mode "Custom Range" terintegrasi di dalam *Growth Chart* untuk menganalisis perkembangan akun di rentang bulan yang spesifik.
- [x] Implementasikan `UserTable.tsx` (Menampilkan maksimal 250 akun yang dipilih secara **acak** untuk versi gratis).
- [x] Peningkatan *UserTable* (Mini CRM): Tambahkan tab **Mutuals** (Saling Follow), fitur Label/Tagging akun berwarna, Bulk Actions, fungsi Pencarian (Search), dan Penyortiran (Sort).
- [x] **Manajemen Multi-Akun:** Integrasikan `IndexedDB` dan buat komponen `AccountSwitcher.tsx` agar pengguna dapat menyimpan dan beralih riwayat analisis beberapa akun Instagram sekaligus tanpa perlu *upload* ulang ZIP.
- [x] Refaktor *Paywall*: Pindahkan logika pemotongan array (slice data) ke komponen induk (`page.tsx`) agar keamanan terjamin dan mempermudah render.
- [x] **Refaktorisasi & Clean Code:** Ekstraksi logika filter ke custom hook `useUserFilter.ts`, pecah komponen besar menjadi bagian modular (`UserListItem.tsx`, `ChartContainer.tsx`, `LegalPageLayout.tsx`).
- [x] **Fluid Typography & Responsive UI:** Terapkan fungsi `clamp()` di `globals.css` untuk memastikan ukuran teks beradaptasi secara mulus di berbagai perangkat tanpa *breakpoint* kaku, meningkatkan *Premium Feel*.
- [x] **Mobile UX Optimization:** Penyesuaian antarmuka dinamis pada *mobile* (contoh: *Growth Chart* berubah dari *grouped* menjadi *stacked bar*), penambahan *Floating Action Button (FAB)* panduan khusus di layar kecil, serta fitur *Clean Header* yang menyembunyikan navigasi saat mode *Dashboard* aktif.
- [x] **Optimasi Performa (Pagination):** Terapkan Pagination pada `UserTable.tsx` (menampilkan 20 akun per halaman) untuk mencegah *lag* saat merender ribuan elemen DOM (*Performance Boost*).
- [x] **Animasi Interaktif (Framer Motion):** Mengintegrasikan `framer-motion` di `page.tsx` untuk menghadirkan efek transisi *fade-in* dan *scroll-triggered animations* pada hero banner dan komponen widget, menghidupkan antarmuka agar tidak statis.

## Tahap 4: Sistem Bisnis (Rate Limit & Paywall)
- [x] **Rate Limiting:** Integrasikan `FingerprintJS` untuk mendeteksi ID perangkat (*visitorId*) secara *client-side* dan berikan pembatasan maksimal 20 kali unggah ZIP per bulan per perangkat pada komponen `ZipUploader.tsx`.
- [x] Buat komponen `PaywallModal.tsx` dengan UI *mock-up* pembayaran QRIS.
- [x] **Keamanan Paywall (Anti-F12):** Terapkan pencegahan *Inspect Element* dengan hanya me-render 250 data acak terdekripsi ke DOM, dan sisanya digantikan dengan *Skeleton Dummy Data* hingga pembayaran berhasil. (Dilengkapi dengan enkripsi XOR Cipher + Base64 pada `crypto.ts`).
- [x] **Monetisasi Mikro:** Kunci fitur Sortir Abjad dan batasi klik tautan profil eksternal (maksimal 10 profil unik per hari) di dalam `UserTable` untuk pengguna gratis.
- [x] **Infrastruktur Monetisasi Pasif:** Implementasi komponen `DummyAd.tsx` (*Mockup* UI) untuk menyimulasikan tata letak (*layouting*) Iklan Google AdSense/Affiliate pada posisi strategis: *Sticky Banner* di bawah layar, *In-Feed* (setiap 5 baris di tabel CRM), *Interstitial* di layar *Loading/Extracting*, dan *Sidebar* di Desktop.
- [x] **AdBlock Detector:** Implementasi komponen cerdas `AdBlockDetector.tsx` menggunakan teknik injeksi umpan DOM (*bait*) untuk mendeteksi keberadaan AdBlocker dan memunculkan *pop-up* persuasif donasi kopi/trakteer secara dinamis.

## Tahap 5: Standar Produksi, Keamanan, Distribusi & Monetisasi (MVP)
- [x] **Error Handling:** Logika pengecekan ekstensi `.zip` dan batas ukuran 100MB pada `ZipUploader.tsx`.
- [x] **Legal & Support:** Komponen `Footer.tsx` dan halaman statis (`/terms`, `/privacy`).
- [x] **Bilingual (i18n):** Dukungan bahasa Indonesia/Inggris (`LanguageContext.tsx`).
- [x] **Dark Mode:** Dukungan tema Gelap/Terang via `ThemeContext.tsx`.
- [x] **Dukungan Bantuan (In-App Support):** Komponen `ContactSupportModal` untuk mengirim email langsung dari web via Resend.
- [x] **Eksport Laporan PDF Profesional (White-label):** Integrasi `@react-pdf/renderer` untuk mencetak PDF *Client-Side*.
- [x] **Multi-Account Reset:** Fungsi bersihkan *cache* untuk beralih akun tanpa *reload*.
- [x] **Analytics & Tracking:** Integrasi `@vercel/analytics` dan `@vercel/speed-insights`.
- [x] **Server-Side Rate Limiting (Cloudflare KV):** Memblokir IP *spammer* (maks 60 *request*/menit).
- [x] **Anti-Bot (Cloudflare Turnstile):** Tantangan keamanan *CAPTCHA* transparan di `ZipUploader.tsx`.
- [x] **Sistem Monetisasi 2 Pilihan & UI Pricing:** Membangun *Pricing Section* (Premium vs Premium+) dan *Paywall Modal*, mendukung model bisnis langganan dan "Jual Putus".
- [x] **Otomatisasi CI/CD & QA:** Pemindaian keamanan (Gitleaks & `npm audit`), ESLint, TypeScript *typecheck*, pengujian *Unit Test* (Vitest di `src/__tests__/`), dan pengujian E2E (Playwright) di GitHub Actions (`.github/workflows/ci.yml`).
- [x] **Distribusi Multi-Platform:** Dukungan PWA & Aplikasi Mobile Android Native via Capacitor.
- [x] **Optimasi Konversi & SEO:** Metadata terpusat (`src/lib/seo.ts`), generator gambar dinamis (`opengraph-image.tsx`, `twitter-image.tsx`), *Sitemap* dinamis, dan `robots.txt`.
- [x] **Isolasi Komputasi JSZip (Web Worker):** Memindahkan proses ekstraksi file raksasa (JSZip) ke latar belakang (*background thread*) melalui `src/workers/instagramParser.worker.ts` dan `src/utils/parseZipWorker.ts`.
- [x] **Kriptografi API Lisensi Premium:** Implementasi enkripsi Web Crypto AES-256-GCM (`src/utils/aesCrypto.ts`), `src/utils/licenseStore.ts`, dan endpoint `/api/license/verify` yang mengembalikan `decryptionSalt` dengan batas perangkat (1 perangkat Premium, 3 perangkat Premium+) via Cloudflare `LICENSE_KV`.
- [x] **Infrastruktur Payment Gateway QRIS Midtrans (Sandbox/Live Feature Flag):** Implementasi `/api/checkout` (Midtrans `/v2/charge` + Turnstile + mode simulasi) dan `/api/webhooks/payment` (verifikasi SHA-512 `timingSafeEqual`, *idempotency*, pembuatan lisensi otomatis, dan pengiriman email via Resend) yang dikontrol oleh `src/utils/featureFlags.ts`.
- [x] **Proteksi Anti "Zip Bomb" & Deteksi Format HTML:** Batas keamanan ekstraksi 500 MB (`MAX_UNCOMPRESSED_BYTES`, galat `ZIP_BOMB_DETECTED`) serta deteksi arsip HTML (`INVALID_FORMAT_HTML`) yang otomatis memicu panduan 4 langkah di `HtmlFormatModal.tsx`.
- [x] **Peningkatan Aksesibilitas, UX & Arsitektur Modular (v0.2.0):** Pemisahan `DashboardView.tsx` & `HomeClient.tsx`, komponen `CustomSelect.tsx` (pengganti `<select>` bawaan), `useFocusTrap.ts`, `ToastContext.tsx`, `InAppBrowserBanner.tsx`, custom hooks (`useFollowinsSession`, `useZipAnalysis`), dan dataset demo (`src/data/demoDataset.ts`).

## Tahap 6: Peta Jalan Masa Depan (Future Roadmap - Backlog)
*(Sinkronisasi dari PRD Bagian 4: Fitur ditunda untuk iterasi pasca-MVP)*

**Analitik & Manajemen:**
- [ ] Detektor "Ghost Follower".
- [ ] "Super Fans" Leaderboard.

**Monetisasi & Bisnis:**
- [ ] Aktivasi Kredensial Produksi Payment Gateway (Midtrans Live, `NEXT_PUBLIC_ENABLE_PAYMENTS=true`, & *binding* Cloudflare `LICENSE_KV`).

**Infrastruktur & Keamanan:**
- [ ] Otomatisasi Pemasaran Email (Mailing List).
- [ ] Domain Bootstrapping & Migrasi SEO.

**Fitur Lanjutan (Inkubasi Baru):**
- [ ] Fitur "Followins Wrapped" (Generator gambar vertikal untuk IG Story).
- [ ] Sistem Referal / Kode Undangan (Terintegrasi Cloudflare KV).
- [ ] *True Offline Mode* (Penyimpanan statis penuh di *Cache* Service Worker PWA).
- [ ] Fitur "Time-Machine" (Komparasi Historis via IndexedDB).
- [ ] Gamifikasi Skor Akun (Sistem *Scoring Engine*).
- [ ] Arsitektur Parser Modular untuk Multi-Platform (TikTok/X).
- [ ] *Secure Share Link* (Dekripsi *Dashboard* via *URL Hash* Base64).
- [ ] *Smart Auto-Reminder* (PWA Local Push via *Service Worker*).
