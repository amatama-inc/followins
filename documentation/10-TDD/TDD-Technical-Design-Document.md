# Technical Design Document (TDD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-TDD-001` |
| **Versi** | `3.0` (Gold Standard — Engineering Blueprint & Sprint Execution Plan) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect |
| **Reviewer** | Engineering Lead, Mobile Lead, Security Engineer |
| **Referensi Silang** | [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [LLD](../06-LLD/LLD-Low-Level-Design.md) · [DDD](../07-DDD/DDD-Database-Design-Document.md) · [API Spec](../08-API-Specification/API-Specification.md) · [Release Notes](../18-Release-Notes-and-Changelog/Release-Notes-and-Changelog.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Ringkasan tech stack, env, dan 7 utang teknis awal. |
| `2.0` | `2026-12-03` | Build/bundling Next.js 16, Hydration Boundaries React 19, Android Gradle/Manifest, & `TD-01..10`. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Sprint Implementation Blueprint & Dependency Graph** penyelesaian `TD-01..10`, konfigurasi Play Store Hardening (R8 + `cleartext: false`), dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Stack Modern & Sehat (`[PRODUCTION]`):** Next.js `16.3.0`, React `19.2.8`, TypeScript `5` (`strict: true`), Tailwind CSS `4`, ESLint `9` flat-config, dan Capacitor `8.5.0` terkonfigurasi rapi dengan 13 *dynamic lazy chunks*.
2. **10 Utang Teknis Terpetakan Presisi (`TD-01`..`TD-10`):** Seluruh temuan telah diklasifikasikan beserta dependensi eksekusi ke dalam **Sprint 1 (Quick Wins `v0.2.0`, ~3 hari)** dan **Sprint 2 (Commercial `v1.0.0`, ~5 hari)**.
3. **Kesiapan Google Play Store:** Membutuhkan 2 perubahan konfigurasi native kecil (`cleartext: false` di `capacitor.config.ts` dan `minifyEnabled true` di `android/app/build.gradle`) sebelum unggah AAB produksi.
4. **Kesiapan Skala HP Menengah:** Isolasi `JSZip` ke Web Worker (`TD-01`) + *Anti-Zip Bomb Guard* (`TD-07`) + optimasi diffing `Set` (`TD-10`) memastikan aplikasi tetap mulus pada perangkat RAM 4 GB.

---

## Daftar Isi
1. [Stack, Compiler, Build, & Hydration Boundaries](#1-stack-compiler-build--hydration-boundaries)
2. [Konfigurasi Environment Variables & Hardening Android](#2-konfigurasi-environment-variables--hardening-android)
3. [Technical Debt Register Lengkap (`TD-01`..`TD-10`)](#3-technical-debt-register-lengkap-td-01td-10)
4. [Sprint Implementation Blueprint & Dependency Graph](#4-sprint-implementation-blueprint--dependency-graph)
5. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#5-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Stack, Compiler, Build, & Hydration Boundaries `[PRODUCTION]`
- **Core:** `next ^16.3.0`, `react ^19.2.8`, `jszip ^3.10.1`, `recharts ^3.10.1`, `@react-pdf/renderer ^4.6.1`, `framer-motion ^13.1.0`, `@fingerprintjs/fingerprintjs ^5.2.0`, `@marsidev/react-turnstile ^1.6.0`, `resend ^6.25.0`, `@vercel/analytics ^2.0.1`, `@vercel/speed-insights ^2.0.0`, `@capacitor/android ^8.5.0`, `@playwright/test ^1.62.1`.
- **Compiler & Lint:** `tsconfig.json` (`strict: true`, `target: ES2017`, `paths: @/* -> ./src/*`); `eslint.config.mjs` (`core-web-vitals` + `typescript`).
- **Build Script:** `rm -rf .next && next build` (catatan: pertimbangkan `rimraf` atau `node -e "fs.rmSync('.next',{recursive:true,force:true})"` agar 100% lintas OS Windows/Linux).
- **Hydration Safety:** `ThemeProvider` & `PaywallModal` dijaga state `mounted`; `HistoryWidget` & `PDFDownloadModal` di-load dengan `dynamic(..., { ssr: false })`.

---

## 2. Konfigurasi Environment Variables & Hardening Android

### 2.1 Environment Variables
- `NEXT_PUBLIC_SITE_URL` (fallback `https://followins.vercel.app`), `NEXT_PUBLIC_APP_URL`, `TURNSTILE_SECRET_KEY` (Server Only), `RESEND_API_KEY` (Server Only), `RATE_LIMIT_KV` (CF Binding).
- **Hardening Env (`TD-04`):** Pindahkan `siteKey="0x4AAAAAAEaSQ1s_octgwSi7"` dari `ZipUploader.tsx:217` ke `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY` dan perbaiki encoding UTF-16 rusak pada `.env.example`.

### 2.2 Konfigurasi Target Android Play Store (`TD-06`)
- **`capacitor.config.ts`:** Ubah `cleartext: true` $\rightarrow$ `cleartext: false` (karena URL produksi `https://followins.my.id` sudah HTTPS).
- **`android/app/build.gradle`:** Naikkan `versionCode` & `versionName`, serta aktifkan `minifyEnabled true` + `shrinkResources true` pada `buildTypes.release` untuk mengecilkan ukuran AAB dan mengobfuskasi kode wrapper Java/Kotlin via R8.

---

## 3. Technical Debt Register Lengkap (`TD-01`..`TD-10`)

| ID | Area | Ringkasan Temuan Aktual | Prioritas | Effort | Target |
|---|---|---|---:|---:|---|
| **TD-01** | Performa | `parseInstagramZip()` berjalan di *main thread*. | Tinggi | 1–2 hari | `v0.2.0` |
| **TD-02** | Monetisasi & Keamanan | `PaywallModal` simulasi; `XOR_KEY` statis; status unlock di `localStorage`. | **Kritis** | 3–5 hari | `v1.0.0` |
| **TD-03** | CI/CD QA | `.github/workflows/ci.yml` belum menjalankan Playwright E2E & `npm audit`. | Tinggi | 0,5 hari | `v0.2.0` |
| **TD-04** | Env & Config | `.env.example` rusak UTF-16 & tanpa `TURNSTILE_SECRET_KEY`; `siteKey` hardcode. | Sedang | 0,5 hari | `v0.2.0` |
| **TD-05** | Bug Minor | `HistoryWidget.tsx:23` baca `parsed[0]`; `FollowinsReportPDF.tsx:405,454` hardcode teks. | Tinggi | 0,5 hari | `v0.2.0` |
| **TD-06** | Android | `cleartext: true` di Capacitor & `minifyEnabled false` di Gradle release. | Sedang | 0,5 hari | `v0.2.0` |
| **TD-07** | Keamanan RAM | Belum ada guard ukuran *uncompressed* (*Anti-Zip Bomb*) di parser. | Sedang | 0,5 hari | `v0.2.0` |
| **TD-08** | Produk | `PricingSection.tsx:102` bilang Free tanpa PDF, padahal `PDFDownloadModal` izinkan 250 baris. | Tinggi | 0,25 hari | `v0.2.0` |
| **TD-09** | Legal | `/privacy` & `/terms` sudah sebut Midtrans & belum sebut IndexedDB/Turnstile/Resend. | Sedang | 0,5 hari | `v0.2.0` |
| **TD-10** | Algoritma & Kuota | `page.tsx:331–335` diffing $O(N^2)$ `Array.includes`; `saveLastScanData` tanpa `try/catch`. | Sedang | 0,5 hari | `v0.2.0` |

---

## 4. Sprint Implementation Blueprint & Dependency Graph

```mermaid
flowchart LR
    subgraph SP1["Sprint 1: Hardening & Quick Wins (v0.2.0 — ~4 Hari)"]
        T58["TD-05 + TD-08 + TD-09\nFix Bug, Pricing, & Legal"]
        T43["TD-04 + TD-03\nClean Env + Playwright CI"]
        T17["TD-07 + TD-10 + HTML Detector\nParser Safety & O(N) Diff"]
        TWW["TD-01 + FollowinsDB v2\nWeb Worker + IndexedDB v2"]
        T6["TD-06 + Security Headers\nAndroid & next.config.ts"]
        T17 --> TWW
    end
    subgraph SP2["Sprint 2: Commercial Go-Live (v1.0.0 — ~5 Hari)"]
        T2A["TD-02a: /api/checkout &\n/api/webhooks/payment (QRIS)"]
        T2B["TD-02b: LICENSE_KV &\nAES-256-GCM Decryption"]
        TAD["AdSense Live + Cookie CMP"]
        T2A --> T2B --> TAD
    end
    TWW --> T2B
    T6 --> T2A
```

---

## 5. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Teknis | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Eksekusi Sprint 1 Quick Wins (`TD-05`, `TD-08`, `TD-09`, `TD-04`, `TD-03`):** Memperbaiki seluruh bug & inkonsistensi nyata dalam < 2 hari kerja. | Sangat Tinggi | Rendah | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Eksekusi Sprint 2 Commercial Security (`TD-02`):** QRIS + HMAC Webhook + `LICENSE_KV` + Web Crypto AES-256-GCM. | Sangat Tinggi | Tinggi | `v1.0.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Parser Web Worker + Anti-Zip Bomb + Diffing `Set` (`TD-01`, `TD-07`, `TD-10`):** Menjamin kelancaran di HP RAM 4 GB untuk akun 50k–100k followers. | Tinggi | Sedang | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Cross-OS Build Script:** Ganti `rm -rf .next` di `package.json` dengan skrip Node portabel agar developer Windows/macOS/Linux bebas error `cmd`. | Sedang | Sangat Rendah | `v0.2.0` |
