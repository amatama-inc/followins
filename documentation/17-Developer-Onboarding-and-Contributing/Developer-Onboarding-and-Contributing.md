# Developer Onboarding & Engineering Playbook — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-DEV-001` |
| **Versi** | `3.0` (Gold Standard — Cross-OS Engineering Playbook & Good First Issues) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect |
| **Reviewer** | Engineering Lead, Senior Frontend Engineer |
| **Referensi Silang** | [LLD](../06-LLD/LLD-Low-Level-Design.md) · [TDD](../10-TDD/TDD-Technical-Design-Document.md) · [Test Plan](../11-Test-Plan/Test-Plan.md) · [Git Conventions](../../docs/GIT_CONVENTIONS.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `2.0` | `2026-12-03` | Rilis perdana panduan onboarding 30 menit, aturan Next.js 16 + React 19, dan PR Checklist. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Architecture Quick-Map**, **Cross-OS Command Cheatsheet** (PowerShell/macOS/Linux), **Panduan Debugging Lokal (`IndexedDB`, SW, Turnstile)**, daftar **"Good First Issues"** dari `TD-01..10`, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Onboarding Cepat (< 30 Menit):** Engineer baru cukup memasang Node.js `20.x`, menyalin template `.env.local` UTF-8, lalu menjalankan `npm ci && npm run dev` — tanpa perlu setup database lokal, Docker, atau server backend terpisah.
2. **Aturan Emas Codebase:** Hormati `AGENTS.md` (rujuk `node_modules/next/dist/docs/` untuk API Next.js 16), jaga **0 byte transmisi ZIP**, gunakan `obfuscate()` pada daftar username baru, dan pastikan `npm run lint`, `npm run build`, serta `npm run test:e2e` hijau sebelum PR.
3. **Siap Berkontribusi Hari Pertama:** Bagian 5 menyediakan daftar **Good First Issues** terkurasi langsung dari `TD-01`..`TD-10` lengkap dengan lokasi file dan baris kode.
4. **Lintas OS Tanpa Friksi:** Menyediakan cheatsheet perintah untuk Windows PowerShell, Git Bash, macOS, dan Linux (mengatasi kendala `rm -rf .next` di `cmd.exe`).

---

## Daftar Isi
1. [Alur Onboarding & Architecture Quick-Map](#1-alur-onboarding--architecture-quick-map)
2. [Cross-OS Command Cheatsheet (Windows / macOS / Linux)](#2-cross-os-command-cheatsheet-windows--macos--linux)
3. [Standar Kode Next.js 16, React 19, i18n, & Android Capacitor](#3-standar-kode-nextjs-16-react-19-i18n--android-capacitor)
4. [Panduan Debugging Lokal (`IndexedDB`, Service Worker, Turnstile, Resend)](#4-panduan-debugging-lokal-indexeddb-service-worker-turnstile-resend)
5. [Daftar "Good First Issues" untuk Developer Baru & PR Checklist](#5-daftar-good-first-issues-untuk-developer-baru--pr-checklist)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Alur Onboarding & Architecture Quick-Map

```mermaid
flowchart LR
    A["1. Node 20 + npm ci +\n.env.local (UTF-8)"] --> B["2. npm run dev\n(localhost:3000)"]
    B --> C["3. Uji Demo Mode &\nnpm run test:e2e"]
    C --> D["4. Pahami 4 File Kunci:\npage.tsx · instagramParser.ts\nindexedDB.ts · middleware.ts"]
    D --> E["5. Ambil Good First Issue\n-> Branch feat/* -> PR main"]
```

| Ingin Mengubah Apa? | Mulai dari File Ini |
|---|---|
| Logika parsing ZIP Instagram & kalkulasi metrik | `src/utils/instagramParser.ts` |
| State machine Landing $\leftrightarrow$ Loading $\leftrightarrow$ Dashboard | `src/app/page.tsx` |
| Tabel Mini CRM, filter, label warna, & batas 250/100 klik | `src/components/ui/UserTable.tsx`, `UserListItem.tsx`, `src/hooks/useUserFilter.ts`, `src/utils/labelColors.ts` |
| Penyimpanan multi-akun & riwayat lokal | `src/utils/indexedDB.ts` & `src/utils/storage.ts` |
| Verifikasi Turnstile, Email Support, & Rate Limit Edge | `src/app/actions/verifyTurnstile.ts`, `submitTicket.ts`, `src/middleware.ts` |
| Teks Bahasa Indonesia & Inggris (~150 key/bahasa) | `src/i18n/dictionaries.ts` & `LanguageContext.tsx` |
| Konfigurasi Android Capacitor & WebView URL | `capacitor.config.ts`, `android/app/build.gradle`, `AndroidManifest.xml` |

---

## 2. Cross-OS Command Cheatsheet (Windows / macOS / Linux)

| Tugas | Windows (PowerShell / Git Bash) | macOS / Linux |
|---|---|---|
| Instal dependensi bersih | `npm ci` | `npm ci` |
| Jalankan dev server | `npm run dev` | `npm run dev` |
| Build produksi bersih | `Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue; npx next build` *(PowerShell)* atau `npm run build` *(Git Bash)* | `npm run build` |
| Lint & Type Check | `npm run lint; npx tsc --noEmit` | `npm run lint && npx tsc --noEmit` |
| Instal & jalankan Playwright | `npx playwright install chromium; npm run test:e2e` | `npx playwright install chromium && npm run test:e2e` |
| Sinkronisasi & buka Android | `npx cap sync android; npx cap open android` | `npx cap sync android && npx cap open android` |

---

## 3. Standar Kode Next.js 16, React 19, i18n, & Android Capacitor
- Rujuk `node_modules/next/dist/docs/` sebelum memakai API Next.js 16 baru (`AGENTS.md`).
- Jaga `strict: true` (`tsconfig.json`), alias `@/*`, `"use client"` + guard `typeof window !== 'undefined'`, `next/dynamic` untuk widget berat, dan **0 transmisi data ZIP ke server**.
- Setiap key baru di `src/i18n/dictionaries.ts` wajib ditambahkan serentak di blok `id` dan `en`.
- Android emulator mengarah sementara ke `http://10.0.2.2:3000` (jangan di-commit ke `main`!).

---

## 4. Panduan Debugging Lokal (`IndexedDB`, Service Worker, Turnstile, Resend)
- **Debug `IndexedDB` & `LocalStorage`:** Chrome DevTools $\rightarrow$ *Application* $\rightarrow$ *IndexedDB* $\rightarrow$ `FollowinsDB` $\rightarrow$ `AccountScans` (untuk melihat/menghapus record uji) dan *Local Storage* (untuk menguji reset `followins_unlocked_accounts`, `followins_premium_plus`, atau kuota `btoa("f_limit_...")`).
- **Debug Service Worker (`/sw.js`):** Chrome DevTools $\rightarrow$ *Application* $\rightarrow$ *Service Workers* $\rightarrow$ centang *Update on reload* saat memodifikasi `public/sw.js`.
- **Debug Turnstile Lokal:** Isi `.env.local` dengan Cloudflare Always-Pass Secret (`1x0000000000000000000000000000000AA`); jika widget gagal di `localhost`, pastikan `siteKey` Cloudflare mendukung `localhost` atau gunakan Always-Pass Test Site Key (`1x00000000000000000000AA`) via env.
- **Debug Resend Support Modal:** Kosongkan `RESEND_API_KEY` di `.env.local` untuk melihat payload email tercetak rapi pada terminal `npm run dev` (`--- MOCK EMAIL SEND ---`).

---

## 5. Daftar "Good First Issues" untuk Developer Baru & PR Checklist

| Issue | Referensi | File Target | Estimasi |
|---|---|---|---:|
| Perbaiki indeks history terbaru (`parsed[parsed.length - 1]`) & 2 teks hardcoded PDF | `TD-05` | `HistoryWidget.tsx:23`, `FollowinsReportPDF.tsx:405,454` | 1 jam |
| Lokalisasi dialog hapus akun & bersihkan `localStorage` saat akun dihapus | `CG-04` | `AccountSwitcher.tsx:43` | 1 jam |
| Rapikan `.env.example` ke UTF-8 + pindahkan `siteKey` Turnstile ke env | `TD-04` | `.env.example`, `ZipUploader.tsx:217` | 1 jam |
| Pindahkan `.custom-scrollbar` dari `<style dangerouslySetInnerHTML>` ke `globals.css` | `NFR-UPG-01` | `PendingRequests.tsx:70`, `globals.css` | 30 menit |
| Optimasi diffing `newUnfollowers` & `kutuLoncat` dari `Array.includes` ke `Set` | `TD-10` | `src/app/page.tsx:331–335` | 30 menit |

**PR Gate Wajib:** `npm run lint` = 0 error · `npm run build` = sukses · `npm run test:e2e` = 100% pass · Gitleaks hijau · Teruji di Dark Mode, ID/EN, & 360px · Dokumen di `documentation/` ikut diperbarui bila ada perubahan kontrak.

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Developer Experience (DX) | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Rapikan `.env.example` & Skrip Build Cross-OS (`TD-04`):** Menghilangkan hambatan pertama developer Windows/macOS saat clone repo. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Tambahkan Pre-Commit Hook (Husky + lint-staged) & Pull Request Template (`.github/pull_request_template.md`):** Menegakkan standar *Conventional Commits* & checklist QA secara otomatis. | Sedang | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Sediakan Generator Fixture ZIP Uji Lokal (`scripts/create-sample-zip.mjs`):** Memudahkan developer menguji parser dengan 100 / 10.000 / 50.000 akun sintetis dalam 1 perintah. | Tinggi | Rendah (0,5 hari) | `v0.2.0` |
