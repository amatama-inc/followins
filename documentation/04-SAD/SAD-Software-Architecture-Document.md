# Software Architecture Document (SAD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-SAD-001` |
| **Versi** | `3.0` (Gold Standard — C4 Model, arc42, STRIDE, & Target v1.0 Blueprint) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Arsitektur** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect & Staff Security Engineer |
| **Reviewer** | Founder (AMATAMA.INC), Engineering Lead |
| **Referensi Silang** | [BRD](../01-BRD/BRD-Business-Requirement-Document.md) · [SRS](../03-SRS/SRS-Software-Requirement-Specification.md) · [HLD](../05-HLD/HLD-High-Level-Design.md) · [LLD](../06-LLD/LLD-Low-Level-Design.md) · [DDD](../07-DDD/DDD-Database-Design-Document.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Dokumentasi arsitektur awal Followins. |
| `2.0` | `2026-12-03` | Restrukturisasi C4 Model (Context & Container), arc42 Quality Scenarios, STRIDE Threat Model, & 6 ADR. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Target Architecture Blueprint (v1.0 Commercial)** berdampingan dengan MVP, Evaluasi Skalabilitas Viral 100.000 kunjungan/hari, serta Rekomendasi Upgrade Arsitektur (`P0/P1/P2`). |

---

## Executive Summary
1. **Keunggulan Arsitektur Eksisting (`[PRODUCTION]`):** Pola *Client-Heavy + Thin Edge/Serverless* membuat Followins tahan lonjakan trafik secara alami karena beban CPU/RAM parsing ZIP didistribusikan ke perangkat masing-masing pengguna (0 byte arsip ke server).
2. **Kesiapan Lonjakan Viral (100k Kunjungan/Hari):** CDN/Edge hosting melayani aset statis dengan mudah; satu-satunya potensi *bottleneck* saat viral adalah kuota tulis Cloudflare KV (`RATE_LIMIT_KV`), kuota Serverless invocations untuk `verifyTurnstileToken`, dan kuota bulanan Resend.
3. **Celah Keamanan Kritis (`TD-02`):** Model *Anti-F12* saat ini (XOR statis + `localStorage`) memadai untuk MVP, tetapi **wajib** ditingkatkan ke arsitektur **Target v1.0** (AES-256-GCM + validasi lisensi `LICENSE_KV` + webhook QRIS) sebelum menerima pembayaran uang nyata.
4. **Kesiapan HP Menengah (`TD-01`):** Memindahkan `JSZip` ke *Dedicated Web Worker* akan menghilangkan *UI freeze* di perangkat seluler tanpa mengubah arsitektur *Zero-Server-PII*.

---

## Daftar Isi
1. [Architecture Drivers & Constraints](#1-architecture-drivers--constraints)
2. [C4 Arsitektur Aktual (`v0.1.0` — As-Built Production)](#2-c4-arsitektur-aktual-v010--as-built-production)
3. [Target Architecture Blueprint (`v1.0` — Commercial To-Be)](#3-target-architecture-blueprint-v10--commercial-to-be)
4. [Evaluasi Skalabilitas pada Lonjakan Viral (100.000 Kunjungan/Hari)](#4-evaluasi-skalabilitas-pada-lonjakan-viral-100000-kunjunganhari)
5. [Quality Attribute Scenarios & STRIDE Threat Model](#5-quality-attribute-scenarios--stride-threat-model)
6. [Architecture Decision Records (`ADR-001`..`ADR-006`)](#6-architecture-decision-records-adr-001adr-006)
7. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#7-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Architecture Drivers & Constraints
- **Drivers Utama:** (1) *Zero-Knowledge Privacy* (`BO-01`, `NFR-PRV-01`), (2) *Near-Zero Operating Cost* (`BO-04`), (3) *Fail-Open Resilience* (`NFR-REL-02`), (4) *Single Codebase Multi-Platform* (Web, PWA, Android Capacitor 8.5.0).
- **Stack Baseline:** Next.js `16.3.0`, React `19.2.8`, TypeScript `5` (`strict: true`), Tailwind CSS `4`, Node.js `20+`.

---

## 2. C4 Arsitektur Aktual (`v0.1.0` — As-Built Production) `[PRODUCTION]`

```mermaid
flowchart TB
    subgraph Client["Perangkat Pengguna (Browser / PWA / Android Capacitor WebView)"]
        SPA["Next.js React SPA\n(13 Dynamic Chunks + Mini CRM + Recharts)"]
        ENG["Main-Thread Engine\n(JSZip + crypto.ts XOR + @react-pdf/renderer)"]
        IDB[("IndexedDB\nFollowinsDB v1")]
        LS[("LocalStorage &\nSessionStorage")]
        SW["Service Worker /sw.js"]
    end

    subgraph Edge["Vercel / Cloudflare Edge & Serverless"]
        MW["src/middleware.ts\n(IP Rate Limit 60/min)"]
        APP["App Router Pages & SEO Routes\n(/, /dashboard->/, /privacy, /terms)"]
        SA["Server Actions\n(verifyTurnstile, submitTicket)"]
    end

    subgraph Ext["Layanan Eksternal"]
        KV[("Cloudflare KV\nRATE_LIMIT_KV")]
        TS["Cloudflare Turnstile"]
        RS["Resend Email API"]
        VA["Vercel Analytics &\nSpeed Insights"]
    end

    SPA --> ENG --> IDB & LS
    SPA <--> LS
    SPA --> SW
    SPA -- "HTTPS" --> MW <--> KV
    MW --> APP
    SPA -- "Next-Action" --> SA --> TS & RS
    SPA --> VA
```

---

## 3. Target Architecture Blueprint (`v1.0` — Commercial To-Be) `[RECOMMENDED UPGRADE — P0]`

Arsitektur target mempertahankan **0 byte data Instagram di server** sembari menambahkan keamanan komersial, performa *non-blocking*, dan hardening HTTP:

```mermaid
flowchart TB
    subgraph ClientV1["Perangkat Pengguna (Target v1.0)"]
        UI["React 19 SPA + Toast System + CMP Consent"]
        WW["Dedicated Web Worker\n(JSZip + HTML Detector + Anti-Zip Bomb + AES-GCM)"]
        IDB2[("IndexedDB FollowinsDB v2\n(AccountScans + Snapshots + Labels)")]
    end

    subgraph EdgeV1["Edge & Serverless Layer (Target v1.0)"]
        HDR["HTTP Security Headers\n(CSP, HSTS, XFO, nosniff)"]
        MW["Edge Middleware\n(RATE_LIMIT_KV)"]
        API["Commercial REST & Actions\n(/api/checkout, /api/webhooks/payment,\n/api/license/verify, verifyTurnstile, submitTicket)"]
    end

    subgraph CloudV1["Cloud Services"]
        LKV[("Cloudflare LICENSE_KV\n(License + Device Binding <=3)")]
        PG["Midtrans / Xendit QRIS"]
        CF["Cloudflare Turnstile"]
        RS["Resend Email"]
    end

    UI <--> WW --> IDB2
    UI --> HDR --> MW --> API
    API <--> LKV
    API <--> PG
    API --> CF & RS
```

---

## 4. Evaluasi Skalabilitas pada Lonjakan Viral (100.000 Kunjungan/Hari)

Asumsi trafik viral TikTok/IG Reels: **100.000 sesi/hari** ($\approx 70$ kunjungan/menit rata-rata; puncak $5\times \approx 350$ kunjungan/menit) dengan 40% pengguna mengunggah ZIP:

| Komponen | Beban Harian (100k Sesi) | Perilaku di Arsitektur Saat Ini | Risiko & Mitigasi |
|---|---|---|---|
| **Static Assets & SSR HTML** | 100k–300k edge hits | Dilayani CDN Edge Vercel/Cloudflare dengan latensi < 50 ms. | **Aman.** Pantau kuota bandwidth paket Pro/Free. |
| **Parsing ZIP & PDF Generation** | 40k arsip ZIP (~200–800 GB total) | **0 beban server** — diproses 100% di CPU/RAM perangkat user. | **Keunggulan masif** (menghemat ratusan dolar biaya komputasi/egress). |
| **Cloudflare Turnstile + `verifyTurnstileToken`** | 40k panggilan Server Action/hari | Turnstile gratis hingga 1 juta verifikasi/bulan; Serverless Vercel butuh paket Pro jika melewati 100k–1M invocations/bulan. | **Aman**; siapkan monitoring kuota invocations (Runbook FinOps). |
| **Cloudflare KV (`RATE_LIMIT_KV`)** | 100k–300k writes/hari | Free tier Cloudflare KV membatasi **1.000 writes/hari**! Saat viral di Free tier, KV akan error dan masuk *fail-open*. | **Perhatian (`P1`):** Upgrade ke Workers Paid ($5/bln = 1M writes) atau gunakan Cloudflare Native WAF Rate Limiting Rule di dashboard DNS (lebih hemat!). |
| **Resend Support Email** | ~50–200 tiket/hari | Free tier Resend: 100 email/hari (3.000/bulan). | **Perhatian:** Saat viral, pastikan HTML-ZIP Detector aktif agar tiket "hasil 0" tidak membanjiri kuota 100 email/hari! |

---

## 5. Quality Attribute Scenarios & STRIDE Threat Model
- **Quality Attribute Scenarios:** Privasi (`NFR-PRV-01`: 0 byte transmisi ZIP), Performa (`NFR-PRF-01..02`: LCP < 2,5s, 20 DOM/hal), Keamanan (`NFR-SEC-03`: HTTP 429 di Edge < 20 ms), Keandalan (*fail-open* KV/FingerprintJS/localStorage), Modifiability (perubahan skema Meta terisolasi di `instagramParser.ts`).
- **Ringkasan STRIDE:**
  - *Spoofing:* Dimoderasi Turnstile + FingerprintJS + KV IP limit.
  - *Tampering:* Risiko sisa **Tinggi (`TD-02`)** pada `localStorage` paywall $\rightarrow$ ditutup di Target v1.0 (`LICENSE_KV` + AES-GCM).
  - *Repudiation:* Log email Resend (`replyTo`, kategori, timestamp).
  - *Information Disclosure:* Zero-upload ZIP, Gitleaks CI, `poweredByHeader: false`, `/.env` = 404.
  - *Denial of Service:* Risiko sisa **Sedang (`TD-07`)** untuk *Zip Bomb* klien $\rightarrow$ guard 500 MB uncompressed di `v0.2.0`.
  - *Elevation of Privilege:* Risiko sisa **Rendah (`TD-06`)** dari `cleartext: true` di Android $\rightarrow$ ubah ke `false`.

---

## 6. Architecture Decision Records (`ADR-001`..`ADR-006`)
| ID | Keputusan | Trade-off Utama | Status |
|---|---|---|---|
| **ADR-001** | 100% Client-Side ZIP Parsing (`JSZip`) | (+) 0 server PII & biaya nyaris nol; (–) Tergantung RAM/CPU klien (`TD-01` Web Worker). | `[PRODUCTION]` |
| **ADR-002** | Hybrid Storage (`IndexedDB` + `LocalStorage` + `SessionStorage`) | (+) Multi-akun kapasitas besar; (–) Hilang bila *Clear Site Data* (rencana backup JSON `FR-UPG-04`). | `[PRODUCTION]` |
| **ADR-003** | Single-Route SPA (`/` + Rewrite `/dashboard`) | (+) `secureCache` tertutup di module scope; (–) Refresh di `/dashboard` kembali ke `idle`. | `[PRODUCTION]` |
| **ADR-004** | Next.js Server Actions (`verifyTurnstile`, `submitTicket`) | (+) Type-safe & secret terisolasi; (–) Untuk webhook payment eksternal tetap butuh Route Handler `/api/webhooks/payment`. | `[PRODUCTION]` |
| **ADR-005** | Obfuskasi XOR+Base64 & State Slicing 250 | (+) Zero-latency anti-F12 kasual; (–) Wajib migrasi ke AES-GCM + `LICENSE_KV` di `v1.0.0`. | `[PRODUCTION]` |
| **ADR-006** | Capacitor Live Hosted WebView (`https://followins.my.id`) | (+) Update web langsung masuk Android; (–) Butuh koneksi internet saat buka awal. | `[PRODUCTION]` |

---

## 7. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Arsitektur | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Adopsi Target Architecture v1.0 (`LICENSE_KV` + Webhook QRIS + AES-256-GCM):** Menutup celah *Tampering* STRIDE (`TD-02`) dan mengaktifkan monetisasi komersial aman. | Sangat Tinggi | Tinggi | `v1.0.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Tambahkan HTTP Security Headers di `next.config.ts` (`NFR-UPG-01`):** `CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` + pindahkan `<style>` inline dari `PendingRequests.tsx` ke `globals.css`. | Tinggi | Rendah | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Migrasi Parsing ke Dedicated Web Worker (`TD-01`) + Anti-Zip Bomb Guard (`TD-07`):** Menjaga 60 FPS di HP mid-range saat memproses arsip 50–100 MB. | Tinggi | Sedang | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Evaluasi Cloudflare Native WAF Rate Limiting:** Untuk skenario viral 100k kunjungan/hari, memindahkan IP rate limiting ke aturan WAF Cloudflare gratis/native menghemat kuota *write* `RATE_LIMIT_KV`. | Sedang | Rendah | `v0.2.0` |
