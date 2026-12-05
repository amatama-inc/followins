# Followins: Design Document (DESIGN.md)

## 1. Visi Produk
Followins adalah alat pelacak pengikut Instagram yang 100% berbasis privasi (Client-Side) dan menggunakan file ekspor resmi Instagram (.zip) untuk akurasi mutlak tanpa perlu login akun.

## 2. Tema Visual (UI/UX)
- **Tema Utama:** Dukungan Dual Theme (Light & Dark Mode) via setelan lokal `ThemeContext`. Desainnya mengusung sentuhan minimalis, bayangan halus (soft shadow), dan *whitespace* yang lega layaknya aplikasi premium modern.
- **Warna Aksen:** Palet elegan berbasis `Zinc` (abu-abu gelap) untuk kerangka utama, dikombinasikan dengan aksen warna solid (Emerald, Amber, Blue, Pink) untuk tombol dan indikator status.
- **Tipografi Fluid:** *Inter* atau *Geist* (Modern, bersih, mudah dibaca) didukung oleh sistem **Fluid Typography** (menggunakan fungsi CSS `clamp()`) di `globals.css`. Ini memastikan teks dapat membesar/mengecil secara otomatis dan proporsional mengikuti lebar layar pengguna tanpa pergeseran tata letak (*layout shift*) yang mengganggu.
- **Animasi & Interaksi Tingkat Lanjut:** Menggunakan library **Framer Motion** untuk menyajikan *micro-animations* dan efek transisi UI yang kompleks. Komponen *Landing Page* kini dibekali fitur kelas atas: *Infinite Scrolling Marquee* dengan kemampuan *Drag-to-Scroll* pada area Fitur Utama, dan *Auto-Cycling Accordion* di area Privasi yang akan membuka-tutup sendiri layaknya *slideshow* otomatis hingga diinterupsi oleh pengguna. Ini meningkatkan retensi visual secara drastis.
- **Mobile Optimization:** Antarmuka dioptimalkan secara khusus untuk perangkat seluler. Contohnya: grafik batang *Growth Chart* berubah bentuk secara adaptif (*stacked* di *mobile*, *grouped* di laptop), penambahan tombol *Floating Action Button* (FAB) bantuan/tutorial melayang khusus di layar kecil, serta penyembunyian navigasi *Header* (*Clean Header*) saat masuk ke mode *Dashboard* agar ruang layar ponsel lebih lega.
- **Aset Visual & Branding:** Penggunaan gambar latar estetik (`cloud-bg.jpg`, `3d-zip.jpg`) dan pola grid CSS generatif (`linear-gradient`) untuk memberikan kesan 3D dan kedalaman (*depth*) pada area *hero* dan kartu fitur. Identitas merek diperkuat melalui injeksi `logo.png` secara konsisten pada `Header.tsx`, `Footer.tsx`, dan generator ekspor `FollowinsReportPDF.tsx`, serta penyertaan *signature* atribusi "A PROJECT BY AMATAMA.INC" pada *footer*.

## 3. Arsitektur Folder & Komponen Utama (`/src`)
Struktur proyek dipecah secara modular berdasarkan ranah fungsionalitasnya:

### Komponen UI (`/src/components`)
- **`/layout` (Kerangka Utama):**
  - `Header.tsx` (Bilah navigasi atas), `Footer.tsx` (Bilah bawah), dan `LegalPageLayout.tsx` (Pembungkus halaman statis `/terms` & `/privacy`).
- **`/landing` (Halaman Depan):**
  - `HomeClient.tsx` (Orkestrator *client-side* halaman utama yang menghubungkan Landing Page dan Dashboard).
  - Elemen informasi & konversi: `Features.tsx`, `HowItWorks.tsx`, `FAQ.tsx`, `PrivacySection.tsx`, dan `PricingSection.tsx` (Tabel Multi-Tier Premium). Komponen `LoyalFollowers.tsx` dan `MutualStats.tsx` juga ditempatkan di sini.
- **`/ui` (Mesin & Antarmuka Inti):**
  - **`ZipUploader.tsx` & Live Demo:** Area *Drag & Drop* ZIP Instagram dengan perlindungan Turnstile dan deteksi ukuran/format.
  - **`LoadingScreen.tsx`:** Animasi ekstraksi ZIP bergaya "Terminal Hacker" (Framer Motion).
  - **`UserTable.tsx` & `UserListItem.tsx`:** Tabel canggih (Mini CRM) dengan 3 Tab (Unfollowers, Fans, Mutuals), fitur *Search*, pelabelan warna, dan pagination 20 item. Daftar dipotong dan disembunyikan via *Skeleton Dummy* bagi pengguna gratis.
  - **`CustomSelect.tsx`:** Komponen *combobox/listbox* aksesibel kustom pengganti `<select>` bawaan peramban, mendukung navigasi keyboard penuh (Panah, Home/End, Escape, Typeahead) dan atribut ARIA.
- **`/dashboard` (Panel Analitik & Metrik):**
  - **`DashboardView.tsx`:** Kontainer utama antarmuka analitik terpisah dari halaman depan.
  - **`Account Mode Toggle`:** Menyesuaikan secara dinamis terminologi UI berdasarkan jenis akun (Publik/Privat).
  - **`HistoryWidget.tsx`:** Menampilkan riwayat analisis lama bergaya *Terminal Hacker*.
  - Modul angka seperti `MetricCards.tsx`, `AccountHealthRatio.tsx` (*gauge*), `NewUnfollowersAlert.tsx` (pendeteksi kutu loncat), dan `PendingRequests.tsx`.
- **`/charts` (Visualisasi Data Recharts):**
  - **`ChartContainer.tsx`:** Pembungkus serbaguna untuk standardisasi UI grafik.
  - Berisi `GrowthChart.tsx` (tren), `RelationshipPieChart.tsx` (proporsi pengikut), `CohortChart.tsx` (retensi), dan `SeasonalityRadar.tsx`.
- **`/modals` (Pop-Up Mengambang):**
  - **`PaywallModal.tsx`:** Jendela *upgrade* & verifikasi lisensi yang dirender menggunakan `createPortal`.
  - **`ContactSupportModal.tsx`:** Formulir pengaduan `Resend` In-App Support.
  - **`HtmlFormatModal.tsx`:** Modal panduan visual 4 langkah yang muncul otomatis ketika pengguna mengunggah file ZIP berformat HTML alih-alih JSON.
- **`/pdf` (Ekspor Dokumen):**
  - **`FollowinsReportPDF.tsx` & `PDFDownloadModal.tsx`:** Mesin generator laporan cetak *White-label* via `@react-pdf/renderer`.
- **`/shared` (Komponen Serbaguna):**
  - **`AccountSwitcher.tsx`:** Antarmuka navigasi (via IndexedDB) untuk beralih profil tanpa muat ulang.
  - **`InAppBrowserBanner.tsx`:** Banner peringatan otomatis saat web dibuka dari WebView dalam aplikasi (Instagram, Facebook, TikTok, Line) lengkap dengan tombol salin tautan.
  - Komponen lain: `PwaSetup.tsx`, `EmailSupportLink.tsx`, `AdBlockDetector.tsx`, dan `DummyAd.tsx`.

### Modul Pendukung, API, & Arsitektur Lapisan Inti
- **`/src/contexts` & `/src/i18n`:** State global (`ThemeContext.tsx`, `SupportContext.tsx`, `ToastContext.tsx`) dan sistem multibahasa (`LanguageContext.tsx`, `dictionaries.ts`).
- **`/src/hooks`:** Custom hooks modular: `useFollowinsSession.ts`, `useZipAnalysis.ts`, `useUserFilter.ts`, dan `useFocusTrap.ts`.
- **`/src/workers` & `/src/utils`:**
  - `workers/instagramParser.worker.ts` & `utils/parseZipWorker.ts` untuk ekstraksi ZIP di *background thread*.
  - `utils/instagramParser.ts` (Fuzzy JSON search, proteksi Anti-Zip Bomb 500MB, deteksi format HTML).
  - `utils/aesCrypto.ts` (Web Crypto AES-256-GCM + SHA-256) & `utils/crypto.ts` (*fallback* XOR).
  - `utils/licenseStore.ts` (penyimpanan lisensi & order via Cloudflare `LICENSE_KV` + validasi SHA-512), `utils/featureFlags.ts`, `utils/indexedDB.ts`, `utils/storage.ts`, `utils/labelColors.ts`.
- **`/src/data` & `/src/lib`:** Dataset simulasi terpisah (`demoDataset.ts`) serta utilitas SEO & OG Image (`seo.ts`, `ogImage.tsx`).
- **`/src/app/api` & `/src/app/actions`:**
  - API Route Handlers: `/api/checkout` (QRIS Midtrans + mode simulasi), `/api/license/verify` (validasi kode lisensi & *decryption salt*), `/api/webhooks/payment` (webhook settlement + pengiriman lisensi via Resend).
  - Server Actions: `submitTicket.ts` & `verifyTurnstile.ts`.
  - Metadata & SEO dinamis: `opengraph-image.tsx`, `twitter-image.tsx`, `sitemap.ts`, `robots.ts`, `manifest.ts`.

## 4. Tech Stack & Infrastruktur
- **Framework & Runtime:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling & Ikon:** Tailwind CSS v4, Framer Motion (Animasi), Lucide React
- **Data Parser & Komputasi:** `JSZip` dijalankan di *Web Worker* (`instagramParser.worker.ts`)
- **Charts:** `Recharts`
- **PDF Generator:** `@react-pdf/renderer`
- **Device Fingerprinting:** `FingerprintJS`
- **Anti-Bot & Security:** `@marsidev/react-turnstile` (Cloudflare Turnstile), `middleware.ts` (Cloudflare `RATE_LIMIT_KV`), Web Crypto AES-256-GCM (`aesCrypto.ts`)
- **Payment & Licensing:** Midtrans QRIS API (`/api/checkout`, `/api/webhooks/payment`), Cloudflare `LICENSE_KV`, Feature Flags (`featureFlags.ts`)
- **Mobile Native & PWA:** `@capacitor/core`, `@capacitor/android`, PWA Manifest & Service Worker
- **Email & Support:** API `Resend`
- **Analytics & Telemetry:** `@vercel/analytics`, `@vercel/speed-insights`
- **Testing & QA:** `Vitest` (Unit Testing), `Playwright` (E2E Testing), `Gitleaks` (Secret Scanning), `npm audit`
- **Lokalisasi:** Context API (`LanguageContext.tsx` & `dictionaries.ts`)
- **State & Storage:** LocalStorage (`storage.ts`), IndexedDB (`indexedDB.ts`), & Web Crypto AES-256-GCM (`aesCrypto.ts`) dengan *fallback* XOR + Base64 (`crypto.ts`)
