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

## 3. Arsitektur Folder & Komponen Utama (`/src/components`)
Struktur proyek telah dipecah secara modular berdasarkan ranah fungsionalitasnya:

- **`/layout` (Kerangka Utama):** 
  - `Header.tsx` (Bilah navigasi atas), `Footer.tsx` (Bilah bawah), dan `LegalPageLayout.tsx` (Pembungkus halaman statis `/terms` & `/privacy`).
- **`/landing` (Halaman Depan):** 
  - Memuat elemen halaman utama seperti `Features.tsx`, `HowItWorks.tsx`, `FAQ.tsx`, `PrivacySection.tsx`, dan `PricingSection.tsx` (Tabel Multi-Tier Premium). Komponen `LoyalFollowers.tsx` dan `MutualStats.tsx` juga diletakkan di sini.
- **`/ui` (Mesin & Antarmuka Inti):**
  - **`ZipUploader.tsx` & Live Demo:** Area *Drag & Drop* ZIP Instagram dengan perlindungan Turnstile.
  - **`LoadingScreen.tsx`:** Animasi ekstraksi ZIP bergaya "Terminal Hacker" (Framer Motion).
  - **`UserTable.tsx`:** Tabel canggih (Mini CRM) dengan 3 Tab (Unfollowers, Fans, Mutuals), fitur *Search*, pelabelan warna, dan pagination 20 item. Daftar dipotong dan disembunyikan via *Skeleton Dummy* bagi pengguna gratis.
- **`/dashboard` (Panel Analitik & Metrik):**
  - **`Account Mode Toggle`:** Menyesuaikan secara dinamis terminologi UI berdasarkan jenis akun (Publik/Privat).
  - **`HistoryWidget.tsx`:** Menampilkan riwayat analisis lama bergaya *Terminal Hacker*.
  - Modul angka seperti `MetricCards.tsx`, `AccountHealthRatio.tsx` (*gauge*), `NewUnfollowersAlert.tsx` (pendeteksi kutu loncat), dan `PendingRequests.tsx`.
- **`/charts` (Visualisasi Data Recharts):**
  - **`ChartContainer.tsx`:** Pembungkus serbaguna untuk standardisasi UI grafik.
  - Berisi `GrowthChart.tsx` (tren), `RelationshipPieChart.tsx` (proporsi pengikut), `CohortChart.tsx` (retensi), dan `SeasonalityRadar.tsx`.
- **`/modals` (Pop-Up Mengambang):**
  - **`PaywallModal.tsx`:** Jendela *upgrade* yang dirender menggunakan `createPortal`.
  - **`ContactSupportModal.tsx`:** Formulir pengaduan `Resend` In-App Support.
- **`/pdf` (Ekspor Dokumen):**
  - **`FollowinsReportPDF.tsx` & `PDFDownloadModal.tsx`:** Mesin generator laporan cetak *White-label* via `@react-pdf/renderer`.
- **`/shared` (Komponen Serbaguna):**
  - **`AccountSwitcher.tsx`:** Antarmuka navigasi (via IndexedDB) untuk beralih profil tanpa muat ulang.
  - Komponen lain seperti `PwaSetup.tsx`, `EmailSupportLink.tsx`, `AdBlockDetector.tsx`, dan `DummyAd.tsx`.
- **`/contexts` & `/i18n`:** Memisahkan *State Management* (seperti `ThemeContext.tsx`) dan sistem multibahasa (`LanguageContext.tsx`).

## 4. Tech Stack & Infrastruktur
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS + Framer Motion (Animasi)
- **Data Parser:** `JSZip`
- **Charts:** `Recharts`
- **PDF Generator:** `@react-pdf/renderer`
- **Device Fingerprinting:** `FingerprintJS`
- **Anti-Bot & Security:** `@marsidev/react-turnstile` (Cloudflare Turnstile)
- **Mobile Native Distribution:** `@capacitor/core` & `@capacitor/android`
- **Email & Support:** API `Resend`
- **Testing & QA:** `Playwright` (E2E Testing)
- **Lokalisasi:** Context API (`LanguageContext.tsx` & `dictionaries.ts`)
- **State & Storage:** LocalStorage (`storage.ts`), IndexedDB, & Custom XOR Cipher + Base64 (`crypto.ts`)
