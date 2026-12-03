# Pusat Dokumentasi Enterprise — Followins (v3.0 Gold Standard)

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-IDX-001` |
| **Versi Suite Dokumentasi** | `3.0` (Gold Standard — As-Built Production + Actionable Upgrade Blueprint) |
| **Status** | `Approved / Audited 360°` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Proyek** | AMATAMA.INC |
| **Total Cakupan** | `19` File (`README.md` + `18` Folder Standar Enterprise) |
| **Basis Audit** | 100% Terverifikasi terhadap `src/`, `e2e/`, `.github/`, `public/`, `android/`, file konfigurasi root, & riwayat Git produksi |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Pembuatan awal 14 folder standar SDLC. |
| `2.0` | `2026-12-03` | Peningkatan ke standar enterprise (C4, ISO 29148, ISTQB, SRE, NIST SP 800-34) + penambahan 4 folder tata kelola (`15`–`18`). |
| `3.0` | `2026-12-03` | Audit 360° menyeluruh: penambahan Executive Summary & bagian `Rekomendasi Peningkatan & Upgrade (P0/P1/P2)` pada seluruh 18 dokumen, plus **Top 10 Rekomendasi Paling Berdampak** untuk menaikkan kualitas & adopsi publik Followins. |

---

## Executive Summary Audit 360°
1. **Fondasi Produk Sangat Kuat (`[PRODUCTION]`):** Arsitektur **100% Client-Side Privacy-First** (`JSZip`, `IndexedDB`, `@react-pdf/renderer`, Next.js 16, PWA, Android Capacitor) memberi Followins keunggulan privasi mutlak dan margin komersial ~98% dengan biaya server nyaris nol.
2. **Transparansi Status 100% Akurat:** Seluruh fitur diberi label tegas: **`[PRODUCTION]`** (aktif penuh), **`[SIMULATED/MOCK]`** (`PaywallModal` Tahap 4, slot `DummyAd`, fallback mock Resend), **`[BACKLOG]`** (pasca-MVP), dan **`[RECOMMENDED UPGRADE — P0/P1/P2]`** (rekomendasi perbaikan siap eksekusi).
3. **Temuan Utama yang Wajib Segera Ditutup:** Deteksi otomatis ZIP format HTML, penggantian 10 `alert()`/`confirm()` bawaan browser, perbaikan bug `HistoryWidget` & teks PDF (`TD-05`), penyelarasan teks `PricingSection` & halaman `/privacy` (`TD-08`, `TD-09`), HTTP Security Headers, Playwright CI, serta aktivasi QRIS + `LICENSE_KV` (`TD-02`).

---

## Top 10 Rekomendasi Paling Berdampak untuk Aplikasi Followins

Urutan prioritas tertinggi untuk membuat program berjalan lebih cepat, aman, profesional, dan mudah diterima khalayak ramai:

| Rank | Prioritas | Rekomendasi Konkret | Dampak Utama | Effort | Dokumen Rujukan |
|---:|---|---|---|---|---|
| **1** | `P0` | **Smart HTML-ZIP Auto-Detector + Panduan Visual JSON** | Menyelamatkan pengguna awam dari error paling sering (*hasil 0/0* karena salah pilih HTML di Instagram). | 0,5 hari | [02-PRD](./02-PRD/PRD-Product-Requirement-Document.md), [05-HLD](./05-HLD/HLD-High-Level-Design.md) |
| **2** | `P0` | **Integrasi Payment Gateway QRIS (Midtrans/Xendit) + `LICENSE_KV` AES-GCM (`TD-02`)** | Mengaktifkan pendapatan riil 24/7 & menutup celah bypass paywall `localStorage`. | 3–5 hari | [04-SAD](./04-SAD/SAD-Software-Architecture-Document.md), [08-API](./08-API-Specification/API-Specification.md) |
| **3** | `P0` | **Perbaikan Bug & Sinkronisasi Kepercayaan (`TD-05`, `TD-08`, `TD-09`/`CG-01`)** | Memperbaiki `HistoryWidget.tsx:23`, 2 string PDF, menyamakan klaim PDF gratis di `PricingSection`, dan membuat `/privacy` 100% akurat UU PDP. | 0,5 hari | [06-LLD](./06-LLD/LLD-Low-Level-Design.md), [15-SEC](./15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |
| **4** | `P0` | **Ganti 10 `alert()`/`confirm()` dengan Toast & Custom Modal + Banner In-App Browser** | Menghilangkan popup browser kaku, melokalisasi `AccountSwitcher.tsx:43`, dan mencegah gagal unduh PDF di browser internal IG/TikTok. | 1 hari | [09-UI/UX](./09-UI-UX-Specification/UI-UX-Specification.md), [16-USR](./16-User-Manual-and-Support-Guide/User-Manual-and-Support-Guide.md) |
| **5** | `P0` | **HTTP Security Headers (`next.config.ts`) + Android Hardening (`cleartext: false`, `minifyEnabled true`)** | Menaikkan skor keamanan web ke Grade A & memuluskan kelolosan review Google Play Store. | 0,5 hari | [08-API](./08-API-Specification/API-Specification.md), [12-Deploy](./12-Deployment-Plan/Deployment-Plan.md) |
| **6** | `P0` | **Integrasi Playwright E2E + Vitest Parser + `npm audit` ke CI & UptimeRobot Free** | Mencegah regresi parser & mendeteksi downtime dalam 5 menit secara otomatis. | 1 hari | [11-Test](./11-Test-Plan/Test-Plan.md), [13-Runbook](./13-Operations-Runbook/Operations-Runbook.md) |
| **7** | `P1` | **Web Worker `JSZip` (`TD-01`) + Anti-Zip Bomb (`TD-07`) + Diffing `Set` $O(N)$ (`TD-10`)** | Menjaga 60 FPS di HP Android RAM 4 GB untuk arsip besar 50–100 MB tanpa *UI freeze*. | 2 hari | [06-LLD](./06-LLD/LLD-Low-Level-Design.md), [10-TDD](./10-TDD/TDD-Technical-Design-Document.md) |
| **8** | `P1` | **Migrasi ke `FollowinsDB v2` (`IndexedDB`) + Backup `.followins.json` + Bersih Hapus Akun (`CG-04`)** | Menghilangkan `QuotaExceededError` pada akun 50k–100k+ dan memudahkan pindah HP tanpa server cloud. | 1,5 hari | [07-DDD](./07-DDD/DDD-Database-Design-Document.md), [15-SEC](./15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |
| **9** | `P1` | **Tuning Kepadatan Iklan (`LoadingScreen`) + Percepat Switch Account (< 2s) + WAF Rate Limit** | Lolos kebijakan *Better Ads* AdSense, UX agensi jauh lebih gesit, dan aman saat viral 100k kunjungan/hari (bebas limit 1k KV writes). | 0,5 hari | [04-SAD](./04-SAD/SAD-Software-Architecture-Document.md), [09-UI/UX](./09-UI-UX-Specification/UI-UX-Specification.md) |
| **10** | `P2` | **Viral Growth Loop (*Followins Wrapped* 9:16 & *Account Grade* Aman Privasi)** | Memicu pembagian organik di IG Story/TikTok tanpa membocorkan username sensitif (CAC $\approx 0$). | 2–3 hari | [01-BRD](./01-BRD/BRD-Business-Requirement-Document.md), [02-PRD](./02-PRD/PRD-Product-Requirement-Document.md) |

---

## Daftar Lengkap 18 Folder Dokumentasi (Semua v3.0)

| No | Folder | Dokumen | Fokus Upgrade v3.0 | Tautan |
|---:|---|---|---|---|
| 1 | `01-BRD/` | **BRD** — Business Requirement Document | Kompetitor, GTM, Proyeksi Breakeven, Trust Plan | [BRD-Business-Requirement-Document.md](./01-BRD/BRD-Business-Requirement-Document.md) |
| 2 | `02-PRD/` | **PRD** — Product Requirement Document | Audit 5 Friksi Awam, HTML-ZIP Detector, Konsep Wrapped | [PRD-Product-Requirement-Document.md](./02-PRD/PRD-Product-Requirement-Document.md) |
| 3 | `03-SRS/` | **SRS** — Software Requirement Specification | ISO 29148, RTM 18 Folder, Spesifikasi `FR-UPG`/`NFR-UPG` | [SRS-Software-Requirement-Specification.md](./03-SRS/SRS-Software-Requirement-Specification.md) |
| 4 | `04-SAD/` | **SAD** — Software Architecture Document | Target Architecture v1.0, Evaluasi Viral 100k/hari | [SAD-Software-Architecture-Document.md](./04-SAD/SAD-Software-Architecture-Document.md) |
| 5 | `05-HLD/` | **HLD** — High-Level Design | Error & Recovery Flow Awam, Target Payment Sequence | [HLD-High-Level-Design.md](./05-HLD/HLD-High-Level-Design.md) |
| 6 | `06-LLD/` | **LLD** — Low-Level Design | Refactor `page.tsx`, Deduplikasi `ZipUploader`, Fix `TD-05/10` | [LLD-Low-Level-Design.md](./06-LLD/LLD-Low-Level-Design.md) |
| 7 | `07-DDD/` | **DDD** — Database Design Document | Skema `FollowinsDB v2`, Backup `.followins.json`, `LICENSE_KV` | [DDD-Database-Design-Document.md](./07-DDD/DDD-Database-Design-Document.md) |
| 8 | `08-API-Specification/` | **API Specification** | Draft OpenAPI Komersial (`checkout`/`webhook`/`license`), Security Headers | [API-Specification.md](./08-API-Specification/API-Specification.md) |
| 9 | `09-UI-UX-Specification/` | **UI/UX Specification** | Audit UX Friction & CRO (`alert()`, kepadatan iklan, WCAG 2.1 AA) | [UI-UX-Specification.md](./09-UI-UX-Specification/UI-UX-Specification.md) |
| 10 | `10-TDD/` | **TDD** — Technical Design Document | Sprint Implementation Blueprint `TD-01..10` & Android Play Hardening | [TDD-Technical-Design-Document.md](./10-TDD/TDD-Technical-Design-Document.md) |
| 11 | `11-Test-Plan/` | **Test Plan** | Usability Test 5 Orang, Mobile 4GB Matrix, Fixture Unit Test ZIP | [Test-Plan.md](./11-Test-Plan/Test-Plan.md) |
| 12 | `12-Deployment-Plan/` | **Deployment Plan** | Feature Flags Staged Rollout, CI Playwright+Audit, Play Store Guide | [Deployment-Plan.md](./12-Deployment-Plan/Deployment-Plan.md) |
| 13 | `13-Operations-Runbook/` | **Operations Runbook** | Synthetic Monitoring Free, Meta JSON Canary, Viral FinOps | [Operations-Runbook.md](./13-Operations-Runbook/Operations-Runbook.md) |
| 14 | `14-DRP/` | **DRP** — Disaster Recovery Plan | Skenario G Commercial DR (`LICENSE_KV` & Rekonsiliasi Webhook) | [DRP-Disaster-Recovery-Plan.md](./14-DRP/DRP-Disaster-Recovery-Plan.md) |
| 15 | `15-Security-and-Privacy-Compliance/` | **Security & Privacy (SPCD/DPIA)** | Draft Revisi `/privacy` & `/terms`, Play Data Safety, Cookie CMP | [Security-and-Privacy-Compliance.md](./15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |
| 16 | `16-User-Manual-and-Support-Guide/` | **User Manual & Support KB** | Tes 5 Detik JSON vs HTML, Tips Aman IG, 6 Makro L1 Support | [User-Manual-and-Support-Guide.md](./16-User-Manual-and-Support-Guide/User-Manual-and-Support-Guide.md) |
| 17 | `17-Developer-Onboarding-and-Contributing/` | **Developer Onboarding** | Quick-Map, Cross-OS Cheatsheet, Local Debugging, Good First Issues | [Developer-Onboarding-and-Contributing.md](./17-Developer-Onboarding-and-Contributing/Developer-Onboarding-and-Contributing.md) |
| 18 | `18-Release-Notes-and-Changelog/` | **Release Management & Changelog** | Executive Roadmap 3 Gelombang (*Quick Wins*, *Commercial*, *Scale*) | [Release-Notes-and-Changelog.md](./18-Release-Notes-and-Changelog/Release-Notes-and-Changelog.md) |

---

## Master Traceability Overview (18 Folder)

```mermaid
flowchart LR
    G1["01-BRD · 02-PRD · 03-SRS\nStrategi, UX Awam, & RTM"] --> G2["04-SAD · 05-HLD · 06-LLD · 07-DDD\nTarget v1.0, Recovery Flow, Refactor, IDB v2"]
    G2 --> G3["08-API · 09-UI/UX · 10-TDD\nOpenAPI, CRO/WCAG, Sprint TD-01..10"]
    G3 --> G4["11-Test · 12-Deploy · 13-Runbook · 14-DRP\nUsability, Play Store, FinOps, Commercial DR"]
    G4 --> G5["15-SEC · 16-USR · 17-DEV · 18-REL\nUU PDP Draft, 6 Makro, DX, Executive Roadmap"]
```

> [!NOTE]
> Folder arsip pengembangan awal tetap dipertahankan secara utuh tanpa perubahan di [../docs/](../docs/).
