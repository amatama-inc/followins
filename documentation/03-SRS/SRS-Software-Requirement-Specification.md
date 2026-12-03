# Software Requirement Specification (SRS) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-SRS-001` |
| **Versi** | `3.0` (ISO/IEC/IEEE 29148 Gold Standard + To-Be Specs) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Sistem** | AMATAMA.INC |
| **Penulis** | Principal Software Architect & Systems Analyst |
| **Reviewer** | Engineering Lead, Security Engineer, QA Lead |
| **Referensi Silang** | [BRD](../01-BRD/BRD-Business-Requirement-Document.md) · [PRD](../02-PRD/PRD-Product-Requirement-Document.md) · [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) · [User Manual](../16-User-Manual-and-Support-Guide/User-Manual-and-Support-Guide.md) · [Dev Onboarding](../17-Developer-Onboarding-and-Contributing/Developer-Onboarding-and-Contributing.md) · [Release Notes](../18-Release-Notes-and-Changelog/Release-Notes-and-Changelog.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Spesifikasi awal FR & NFR berdasarkan kode produksi. |
| `2.0` | `2026-12-03` | Restrukturisasi ISO/IEC/IEEE 29148 (Input/Proses/Output/Error per FR, SLO/SLI, WCAG 2.1 AA, dan RTM). |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, perluasan RTM mencakup folder `15`–`18`, serta spesifikasi terukur untuk kebutuhan peningkatan (`FR-UPG-01..04` & `NFR-UPG-01..03`: HTML-ZIP Detector, Anti-Zip Bomb, Web Worker, HTTP Security Headers, & WCAG 2.1 AA penuh). |

---

## Executive Summary
1. **Spesifikasi Terverifikasi:** Seluruh **31 Functional Requirements** (`FR-UPL`, `FR-PAR`, `FR-HIS`, `FR-CRM`, `FR-PDF`, `FR-SYS`) dan **21 Non-Functional Requirements** (`NFR-PRV`, `NFR-SEC`, `NFR-PRF`, `NFR-REL`, `NFR-USB`, `NFR-MNT`) dipetakan langsung ke file kode produksi Followins v0.1.0.
2. **Keamanan & Privasi Terukur:** Menetapkan batas nol byte transmisi arsip ZIP (`NFR-PRV-01`), pembatasan IP Edge 60 req/min (`NFR-SEC-03`), dan penonaktifan `X-Powered-By` (`NFR-SEC-01`).
3. **Spesifikasi Target v0.2.0 / v1.0.0:** Menambahkan kontrak kebutuhan formal untuk **Detektor ZIP HTML**, **Anti-Zip Bomb Guard ($\le 500$ MB uncompressed)**, **Web Worker Parsing**, **HTTP Security Headers (CSP/HSTS/XFO)**, dan **WCAG 2.1 AA penuh**.
4. **Traceability Menyeluruh:** RTM diperluas dari `01-BRD` hingga `18-Release-Notes-and-Changelog`.

---

## Daftar Isi
1. [Definisi Matematis & Lingkungan Operasi](#1-definisi-matematis--lingkungan-operasi)
2. [Kebutuhan Fungsional Aktual (`FR-*`)](#2-kebutuhan-fungsional-aktual-fr-)
3. [Kebutuhan Non-Fungsional Aktual (`NFR-*`)](#3-kebutuhan-non-fungsional-aktual-nfr-)
4. [Kebutuhan Antarmuka Eksternal](#4-kebutuhan-antarmuka-eksternal)
5. [Requirements Traceability Matrix (RTM — 18 Folder)](#5-requirements-traceability-matrix-rtm--18-folder)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Definisi Matematis & Lingkungan Operasi
Misalkan $F = \text{followersSet}$ dan $G = \text{followingSet}$:
- $U = G \setminus F$ (*Unfollowers*), $N = F \setminus G$ (*Fans/Lurkers*), $M = G \cap F$ (*Mutuals*)
- $U_{\text{new}} = U_t \setminus U_{t-1}$, $K = \{x \in U_{\text{new}} \mid x \in N_{t-1} \cup M_{t-1}\}$ (*Kutu Loncat / Hit & Run*)
- $H = |F| / |G|$ jika $|G| > 0$, selain itu $|F|$ (*Sehat* jika $H \ge 1.0$)
- **Lingkungan:** Node.js `20+`, Next.js `16.3.0`, React `19.2.8`, TypeScript `5` (`strict: true`), Browser Modern (Chrome/Safari/Firefox/Edge), dan Android Capacitor `8.5.0` (`app.followins.mobile`, izin tunggal `INTERNET`).

---

## 2. Kebutuhan Fungsional Aktual (`FR-*`)

### 2.1 Pengunggahan & Validasi (`FR-UPL`) `[PRODUCTION]`
| ID | Input | Proses & Aturan | Output | Error Handling |
|---|---|---|---|---|
| **FR-UPL-01** | `turnstileToken` | Panggil `verifyTurnstileToken(token)` ke Cloudflare `siteverify` (`TURNSTILE_SECRET_KEY`). | `{ success: true }` | Alert CAPTCHA gagal / wajib selesaikan CAPTCHA. |
| **FR-UPL-02** | `File` | Validasi `size <= 104_857_600` (100 MB) & ekstensi `.zip`. | File lolos | Alert batas 100 MB / `uploadError` + reset input. |
| **FR-UPL-03** | `visitorId` | Dekripsi `localStorage[btoa("f_limit_"+id)]` (XOR 42), cek `month` & `count < 20`, simpan `count + 1`. | `true` | Alert 20/bulan; *fail-open* jika FingerprintJS gagal. |
| **FR-UPL-04** | `file` | Jalankan `parseInstagramZip(file)` + tahan min. `8000` ms di `LoadingScreen`. | `parseCompleted = true` | 16 baris progres tetap tampil tiap 500 ms. |
| **FR-UPL-05** | Klik Lanjutkan | Set `status = 'done'`, `history.pushState('/dashboard')`, `track('Dashboard_Viewed')`. | Dasbor tampil | Analytics dibungkus `try/catch`. |

### 2.2 Ekstraksi & Analitik (`FR-PAR`) `[PRODUCTION]`
- **FR-PAR-01:** Dekompresi `.zip` 100% di RAM klien (`JSZip.loadAsync`, `Promise.all`) tanpa transmisi jaringan.
- **FR-PAR-02:** Pencocokan regex ketat: `/^followers(_\d+)?\.json$/`, `/^following\.json$/`, file profil (`personal|profile|account_information.json`), dan `/^(pending|recent)_follow_requests\.json$/`.
- **FR-PAR-03:** Ekstraksi DFS `extractUsersWithTime()` dari `string_list_data` (`value` $\rightarrow$ `title` $\rightarrow$ `href`), normalisasi `.toLowerCase().trim()`.
- **FR-PAR-04:** Deteksi `ownerUsername` dari JSON profil $\rightarrow$ fallback nama file ZIP $\rightarrow$ fallback `'my_account'`.
- **FR-PAR-05:** Kalkulasi himpunan $U, N, M$, `timeline` (`YYYY-MM`), `cohortData` (`YYYY`), `mutualStats` (`sameDay <= 86400s`), `seasonalityData`, dan top-10 `oldestFollowers`.
- **FR-PAR-06:** Obfuskasi seluruh username keluaran melalui `obfuscate()` (XOR + Base64).
- **FR-PAR-07:** Rendering 11 komponen dasbor/grafik adaptif (`GrowthChart` 3 mode, `CohortChart` 10 thn/hal, `SeasonalityRadar` filter tahun, `PendingRequests` maks 50 tampil, dll.).

### 2.3 Riwayat, Multi-Akun, Mini CRM, PDF, & Sistem (`FR-HIS`, `FR-CRM`, `FR-PDF`, `FR-SYS`)
- **FR-HIS-01..04 `[PRODUCTION]`:** Perbandingan diff terhadap `followins_scan_<user>`, penyimpanan maks 6 entri di `followins_history`, sesi terakhir di `followins_latest_session`, dan CRUD multi-akun di `IndexedDB` (`FollowinsDB` / `AccountScans`) via `AccountSwitcher`.
- **FR-CRM-01..04 `[PRODUCTION]`:** 3 tab CRM, progres beres-beres, pencarian/filter/label warna (`labelColors.ts`), bulk label, paginasi 20 item, pemotongan 250 item + 4 *Skeleton Dummy* gratis, kunci sortir A-Z/Z-A, batas 100 klik profil unik/hari (`sessionStorage`).
- **FR-CRM-05..06 `[SIMULATED/MOCK]` + `[PRODUCTION]`:** `PaywallModal` Portal (`z-[9999]`), event `premium_plus_activated`, 4 slot `DummyAd`, dan `AdBlockDetector` (umpan DOM 500 ms).
- **FR-PDF-01..03 `[PRODUCTION]`:** Modal pemilihan baris (Gratis: 250; Premium: 250 / setengah / semua), generator PDF A4 `@react-pdf/renderer`, unduhan Blob + `URL.revokeObjectURL`.
- **FR-SYS-01..06 `[PRODUCTION]`:** `ContactSupportModal` + `submitTicket` (Resend), `ThemeContext` + `LanguageContext`, `PwaSetup` + `/sw.js` (reminder 30 hari), Vercel Analytics + Speed Insights, SEO metadata/legal routes, dan Live Demo `@demo_user`.

---

## 3. Kebutuhan Non-Fungsional Aktual (`NFR-*`)

| Kategori | ID | Spesifikasi Terukur | Verifikasi |
|---|---|---|---|
| **Privasi** | `NFR-PRV-01..02` | 0 byte ZIP dikirim ke server; hak hapus per akun & total browser. | Network Audit, `TC-05`, `TC-09` |
| **Keamanan** | `NFR-SEC-01..06` | Tanpa `X-Powered-By`; `/.env` & `/api/*` = `404`; KV 60 req/min/IP (`429`); Gitleaks CI; secret terisolasi di Server Actions; XOR+Base64 + slice 250. | `SEC-01..03`, CI Gitleaks, `TC-07`, `TC-14` |
| **Performa** | `NFR-PRF-01..04` | p75 LCP $< 2,5\text{s}$, INP $< 200\text{ms}$, CLS $< 0,1$; 13 lazy chunks; paginasi DOM 20/50/10; batas ZIP 100 MB; `revokeObjectURL`. | Speed Insights, `TC-02`, `TC-10` |
| **Keandalan** | `NFR-REL-01..03` | Uptime $\ge 99,5\%$ (jauh di bawah klausul 48 jam `/terms`); *fail-open* KV/FingerprintJS/localStorage; mock fallback Resend. | Monitoring, Code Audit |
| **Usabilitas** | `NFR-USB-01..03` | Responsif 360–1440px+ (*Fluid Typography*); WCAG 2.1 AA dasar; print stylesheet bersih. | `TC-12`, Lighthouse |
| **Pemeliharaan** | `NFR-MNT-01..03` | TypeScript `strict: true`, ESLint 9 flat-config, Dependabot mingguan, Conventional Commits. | CI Build, PR Gate |

---

## 4. Kebutuhan Antarmuka Eksternal
- **Cloudflare Turnstile** (`POST /turnstile/v0/siteverify`), **Resend API** (`resend` SDK), **Cloudflare KV** (`RATE_LIMIT_KV`), **Vercel Analytics & Speed Insights**, tautan keluar **Instagram** & **Trakteer**, serta **Browser File/Storage APIs** & **Capacitor Android WebView**.

---

## 5. Requirements Traceability Matrix (RTM — 18 Folder)

```mermaid
flowchart LR
    BO["01-BRD\nBO-01..06 · BR-01..08"] --> US["02-PRD\nUS-01..10"]
    US --> FR["03-SRS\nFR & NFR"]
    FR --> ARCH["04-SAD · 05-HLD · 06-LLD\n07-DDD · 08-API · 09-UI/UX · 10-TDD"]
    ARCH --> QA["11-Test-Plan\nE2E · SEC · TC · UT"]
    QA --> OPS["12-Deploy · 13-Runbook · 14-DRP"]
    OPS --> GOV["15-SEC/DPIA · 16-User/Support\n17-Dev Onboarding · 18-Release Notes"]
```

| Domain | BRD / PRD | SRS | Desain & Data | QA | Ops & Governance (`12`–`18`) |
|---|---|---|---|---|---|
| **Zero-Upload Parsing** | `BO-01`, `US-01` | `FR-PAR-01..07`, `NFR-PRV-01` | `ADR-001`, `instagramParser.ts` | `TC-01..02`, `TC-05`, `UT-01..02` | `PB-04` (`13`), DPIA (`15`), Panduan JSON (`16`) |
| **SEO & Demo** | `BO-02`, `US-02`, `US-09` | `FR-SYS-02/05/06`, `NFR-USB-01` | `layout.tsx`, `page.tsx`, `globals.css` | `E2E-01..03`, `TC-12` | Smoke Test (`12`), Quick Start (`16`) |
| **Monetisasi & Paywall** | `BO-03`, `US-08` | `FR-CRM-03..06`, `NFR-SEC-06` | `ADR-005`, `PaywallModal`, `DummyAd` | `TC-07..08`, `TC-13` | `TD-02/08`, `CG-03/05` (`15`), `v1.0.0` (`18`) |
| **CRM, Multi-Akun, PDF** | `BO-05`, `US-03..07` | `FR-HIS-01..04`, `FR-CRM-01..02`, `FR-PDF-01..03` | `ADR-002`, `FollowinsDB`, `FollowinsReportPDF` | `TC-06`, `TC-09..10`, `UT-03..05` | `PB-05` (`13`), `CG-04` (`15`), User Guide (`16`) |
| **Security, Support, SLA** | `BO-04/06`, `US-10` | `FR-UPL-01..03`, `FR-SYS-01/03/04`, `NFR-SEC/REL` | `ADR-004/006`, `middleware.ts`, `actions/` | `SEC-01..03`, `TC-03..04/11/14` | `PB-01..03/06`, `SEV-1..4`, DRP (`14`), OWASP (`15`), Dev (`17`) |

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

Spesifikasi kebutuhan baru yang direkomendasikan untuk diadopsi pada iterasi berikutnya:

| ID Target | Prioritas | Spesifikasi Teknis Upgrade | Impact | Effort | Target |
|---|---|---|---:|---:|---|
| **FR-UPG-01** | `[RECOMMENDED UPGRADE — P0]` | **HTML-ZIP Auto-Detector:** Jika `parseInstagramZip()` menemukan file `followers*.html` / `following.html` tanpa pasangan `.json`, lempar error terstruktur `INVALID_FORMAT_HTML` agar UI menampilkan panduan visual unduh ulang format JSON. | Sangat Tinggi | Sangat Rendah | `v0.2.0` |
| **FR-UPG-02** | `[RECOMMENDED UPGRADE — P0]` | **Anti-Zip Bomb Guard (`TD-07`):** Periksa akumulasi ukuran *uncompressed* seluruh file JSON sebelum `JSON.parse()`; batalkan otomatis jika $> 500$ MB dengan pesan error ramah. | Tinggi | Rendah | `v0.2.0` |
| **FR-UPG-03** | `[RECOMMENDED UPGRADE — P1]` | **Web Worker Parsing (`TD-01`):** Eksekusi `JSZip` & agregasi di *Dedicated Web Worker* agar *main thread* tetap 60 FPS saat memproses ZIP 50–100 MB di HP kelas menengah. | Tinggi | Sedang | `v0.2.0` |
| **NFR-UPG-01** | `[RECOMMENDED UPGRADE — P0]` | **HTTP Security Headers (`next.config.ts`):** Tambahkan `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Content-Security-Policy` bertahap. | Tinggi | Rendah | `v0.2.0` |
| **NFR-UPG-02** | `[RECOMMENDED UPGRADE — P1]` | **WCAG 2.1 AA Penuh:** Tambahkan `role="dialog" aria-modal="true"`, *focus trap*, tombol `Escape` untuk semua modal, `aria-label` tombol tutup `X`, dan dukungan `prefers-reduced-motion`. | Sedang | Rendah | `v0.2.0` |
| **FR-UPG-04** | `[RECOMMENDED UPGRADE — P1]` | **Backup/Restore JSON Lokal Lintas Perangkat:** Izinkan pengguna mengekspor dan mengimpor kembali data label CRM + riwayat `FollowinsDB` sebagai file `.followins.json` lokal. | Sedang | Rendah | `v0.2.0` |
