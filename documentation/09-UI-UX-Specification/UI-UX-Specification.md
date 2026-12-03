# UI/UX Specification — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-UIUX-001` |
| **Versi** | `3.0` (Gold Standard — Design System + UX Friction & CRO Audit) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Design & Frontend |
| **Penulis** | Lead UX Designer & Frontend Architect |
| **Reviewer** | Product Owner, Frontend Lead |
| **Referensi Silang** | [PRD](../02-PRD/PRD-Product-Requirement-Document.md) · [LLD](../06-LLD/LLD-Low-Level-Design.md) · [User Manual](../16-User-Manual-and-Support-Guide/User-Manual-and-Support-Guide.md) · [Arsip Design Lama](../../docs/DESIGN.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Spesifikasi warna, tipografi fluid, dan urutan layar awal. |
| `2.0` | `2026-12-03` | 12 Fluid Typography tokens, Dark Mode overrides, Screen Map, Responsive Matrix, UI States, & Audit WCAG 2.1 AA. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Audit UX Friction & Conversion Rate Optimization (CRO)** berbasis temuan kode nyata (`alert()`/`confirm()`, kepadatan iklan `LoadingScreen`, kontras & fokus keyboard), dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Identitas Visual Kuat (`[PRODUCTION]`):** Kombinasi *Swiss Clean Utility* (`Zinc` + `Geist`) dengan aksen *Developer Terminal* (`uploader.sh` & `LoadingScreen`) dan 12 token *Fluid Typography* (`clamp()`) memberikan kesan modern dan tepercaya di Light & Dark Mode.
2. **Temuan UX Friction Nyata:** Terdapat **10 panggilan `alert()`/`confirm()` bawaan browser** (`ZipUploader.tsx` 9×, `PDFDownloadModal.tsx` 1×, `AccountSwitcher.tsx` 1× berbahasa Inggris hardcoded) yang merusak kesan premium aplikasi modern di mata khalayak ramai.
3. **Keseimbangan Iklan vs Pengalaman Pengguna:** `LoadingScreen.tsx` menampilkan hingga 8 kontainer iklan di desktop dan 4 di mobile; pemangkasan unit iklan menjadi 2–3 slot bersih akan menurunkan *bounce rate* dan menjaga kepatuhan *Better Ads Standards* Google AdSense.
4. **Peningkatan Aksesibilitas & CRO:** Penambahan *Toast Notification*, modal edukasi ZIP HTML, *focus trap* + tombol `Escape` pada semua modal, serta dukungan `prefers-reduced-motion` akan meningkatkan kenyamanan pengguna secara signifikan.

---

## Daftar Isi
1. [Design Tokens (`src/app/globals.css`) & Label CRM](#1-design-tokens-srcappglobalscss--label-crm)
2. [Peta Layar & Matriks Adaptasi Responsif](#2-peta-layar--matriks-adaptasi-responsif)
3. [Matriks UI States, i18n, & Print Stylesheet](#3-matriks-ui-states-i18n--print-stylesheet)
4. [Audit UX Friction & Conversion Rate Optimization (CRO)](#4-audit-ux-friction--conversion-rate-optimization-cro)
5. [Audit Aksesibilitas (WCAG 2.1 AA)](#5-audit-aksesibilitas-wcag-21-aa)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Design Tokens (`src/app/globals.css`) & Label CRM `[PRODUCTION]`
- **Palet Warna:** Light (`#f8fafc` canvas, `#ffffff` card, `#e4e4e7` border, `#18181b` text) $\leftrightarrow$ Dark `.dark` (`#09090b`, `#18181b`, `#27272a`, `#f4f4f5`). Aksen: `teal-600/400` (Brand/Pro), `emerald-500/400` (Terminal/Sehat), `rose-500` (Alert), `blue/indigo` (Demo/Mutuals), `amber-500` (Donasi/Kuota).
- **12 Fluid Typography Tokens (`@theme inline`):** `--text-fluid-h1` (`2rem..3.5rem`), `h2`, `h3`, `h4`, `h5`, `subtitle`, `p`, `sm`, `metric`, `metric-compact`, `widget-title`, `widget-desc` memakai `Geist` & `Geist Mono`.
- **Warna Label CRM (`labelColors.ts`):** `teman/friend/kampus` $\rightarrow$ Biru; `keluarga/family` $\rightarrow$ Ungu; `abaikan/ignore` $\rightarrow$ Abu-abu; `unfollow/sudah/hapus` $\rightarrow$ Rose; lainnya $\rightarrow$ Teal.

---

## 2. Peta Layar & Matriks Adaptasi Responsif `[PRODUCTION]`

```mermaid
flowchart TD
    ROOT["/ Landing (status='idle')\nHero + ZipUploader + HistoryWidget +\nHowItWorks + Features + Privacy + Pricing + FAQ +\nFAB (Kopi & Tutorial)"]
    LOAD["/ LoadingScreen (status='loading')\nTerminal 16 baris + Tombol Lanjutkan"]
    DASH["/dashboard (status='done')\nClean Header + Mode Publik/Private +\nAlert + 11 Widget/Grafik + Mini CRM"]
    LEG["/privacy & /terms\n(LegalPageLayout)"]
    MOD["Modals: PaywallModal (Portal) · PDFDownloadModal ·\nContactSupportModal · AdBlockDetector"]

    ROOT --> LOAD --> DASH
    DASH -->|"Back/Reset"| ROOT
    DASH -->|"Switch Account"| LOAD
    ROOT & DASH --> LEG & MOD
```

- **Adaptasi Responsif Kunci:**
  - `Header`: nav links tampil mulai `md`, padding `100px` di `lg`.
  - `PricingSection`: horizontal snap auto-carousel 3,5 detik di `< 768px`, grid 2–3 kolom di `md`/`lg`.
  - `GrowthChart`: *stacked bar* di `< 768px` atau mode `custom`; *grouped bar* di desktop.
  - `CohortChart`: *grouped bar* khusus tablet (`768–1023px`); *stacked bar* di mobile & desktop; paginasi 10 tahun.
  - `UserTable`: 1/2/3/4 kolom (`<640`/`sm`/`lg`/`xl`), 20 item/halaman, *in-feed ad* setiap 5 baris.
  - `Sidebar Ad (300×600)`: hanya tampil di `xl` (`1280px+`).

---

## 3. Matriks UI States, i18n, & Print Stylesheet `[PRODUCTION]`
- **Bahasa (`LanguageContext`):** Default `id`, switch real-time `en`, format ringkas (`rb/jt/mlr` vs `K/M/B`), terminologi *Public* vs *Private Mode* (*Fans* $\leftrightarrow$ *Penyusup/Lurkers*, *Kutu Loncat* $\leftrightarrow$ *Mencurigakan*).
- **Print Stylesheet:** `print:hidden` pada Header, Footer, FAB, Demo Banner, tombol aksi, dan Sidebar Ad; `print-color-adjust: exact` menjaga akurasi warna.

---

## 4. Audit UX Friction & Conversion Rate Optimization (CRO)

| Lokasi Kode | Temuan Friksi UX / CRO | Dampak ke Khalayak Ramai | Solusi Desain Target |
|---|---|---|---|
| `ZipUploader.tsx` (9 baris `alert`), `PDFDownloadModal.tsx:49` | Menggunakan `window.alert()` standar browser yang memblokir tab dan terlihat seperti web lama. | Menurunkan persepsi profesionalisme & kepercayaan privasi. | Ganti dengan komponen **Toast / Inline Error Banner** berikon + tombol aksi (*Coba Lagi* / *Lihat Panduan*). |
| `AccountSwitcher.tsx:43` | `confirm('Delete this account data from device?')` hardcoded bahasa Inggris & native popup. | Membingungkan pengguna Bahasa Indonesia & terasa kasar. | Ganti dengan **Custom Confirm Modal** dwibahasa (`Hapus data @user dari perangkat ini?`). |
| `LoadingScreen.tsx` (L49–52, 58–60, 120–134) | Merender hingga **8 kotak iklan** di desktop (4 di mobile) dalam 1 layar loading. | Risiko penolakan Google AdSense (*Ad-to-Content Ratio*) & kesan spammy. | Kurangi menjadi maksimal **1 Banner Atas + 1 Interstitial Tengah** (mobile) dan **+1 Sidebar** (desktop). |
| `HowItWorks.tsx` (L7–28) | 4 kartu teks statis tanpa pratinjau visual menu Instagram. | Pengguna awam sering salah memilih format HTML dan menyerah. | Tambahkan tab/modal **Video/GIF 15 Detik** + badge besar **"WAJIB PILIH FORMAT: JSON"**. |
| `UserTable.tsx` & `PaywallModal.tsx` | Pengguna gratis harus menebak hasil setelah klik `Unlock All` karena simulasi belum menampilkan preview keunggulan Pro secara visual. | Konversi ke Premium+ kurang optimal. | Tambahkan perbandingan visual singkat *"Sebelum vs Sesudah Upgrade"* & jaminan *"1× Bayar, Tanpa Langganan Bulanan"*. |

---

## 5. Audit Aksesibilitas (WCAG 2.1 AA)
- **Sudah Baik:** Kontras teks utama $> 12:1$ (AAA), `<label htmlFor>` pada `ContactSupportModal`, `title`/`aria-label` pada ikon Header & FAB, *Enter/Escape* pada inline tag editor `UserListItem`.
- **Perlu Ditingkatkan (`NFR-UPG-02`):** Tambahkan `role="dialog" aria-modal="true"`, *focus trap*, tombol `Escape` penutup pada `PaywallModal`, `ContactSupportModal`, `PDFDownloadModal`, dan `AdBlockDetector`; tambahkan `aria-label` pada tombol `X` semua modal; dukung `@media (prefers-reduced-motion: reduce)` pada `Features.tsx` marquee & Framer Motion.

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade UI/UX & CRO | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Sistem Toast & Inline Error + Modal Edukasi ZIP HTML:** Menghilangkan 10 `alert()`/`confirm()` kasar dan menyelamatkan pengguna awam yang salah format HTML. | Sangat Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Penyetelan Kepadatan Iklan (`LoadingScreen.tsx`):** Menyelaraskan rasio iklan-konten agar lolos review Google AdSense & nyaman dilihat. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Aksesibilitas Modal & Reduced Motion (`NFR-UPG-02`):** `role="dialog"`, *focus trap*, `Escape` close, `aria-label`, dan `prefers-reduced-motion`. | Sedang | Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Visual Tutorial GIF/Video 15 Detik di `HowItWorks.tsx`:** Menurunkan *drop-off* pengunjung baru sebelum tahap unggah ZIP. | Tinggi | Rendah (1 hari) | `v0.2.0` |
