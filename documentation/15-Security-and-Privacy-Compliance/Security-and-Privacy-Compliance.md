# Security & Privacy Compliance Document (SPCD / DPIA) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-SEC-001` |
| **Versi** | `3.0` (Gold Standard — OWASP, UU PDP/GDPR DPIA, Draft Legal Fix, & Play Data Safety) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Security & Compliance |
| **Penulis** | Staff Security & Privacy Engineer (DPO) |
| **Reviewer** | Founder (AMATAMA.INC), Principal Software Architect |
| **Referensi Silang** | [BRD](../01-BRD/BRD-Business-Requirement-Document.md) · [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [API Spec](../08-API-Specification/API-Specification.md) · [Deployment Plan](../12-Deployment-Plan/Deployment-Plan.md) · [DRP](../14-DRP/DRP-Disaster-Recovery-Plan.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `2.0` | `2026-12-03` | Rilis perdana OWASP Top 10, DPIA UU PDP/GDPR, Sub-Processor Registry, Patch SLA, & `CG-01..05`. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Draft Pembaruan Teks `/privacy` & `/terms` Siap Pakai (`CG-01`)**, **Checklist Google Play Data Safety Form**, rencana **Cookie Consent (CMP)** sebelum AdSense aktif, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Keunggulan Kepatuhan Alami (`[PRODUCTION]`):** Karena 0 byte arsip `.zip` Instagram dikirim ke server Followins, eksposur kebocoran data massal (*mass data breach*) pada server berada di level paling minimal menurut prinsip *Privacy-by-Design* (UU PDP No. 27/2022 & GDPR Art. 25).
2. **Kesenjangan Kepatuhan Terdekat (`CG-01` / `TD-09`):** Halaman `/privacy` & `/terms` saat ini menyebut Midtrans padahal belum aktif, memakai tanggal dinamis `new Date()`, dan belum menyebutkan `IndexedDB`, `Cloudflare Turnstile`, serta `Resend`. Draft revisi siap pakai tersedia di Bagian 4 dokumen ini.
3. **Kesiapan Google Play Store:** Checklist *Data Safety Form* dan pembersihan total data lokal saat hapus akun (`CG-04`) memastikan pengajuan `app.followins.mobile` lolos peninjauan kebijakan privasi Google Play.
4. **Kesiapan AdSense (`CG-05`):** Sebelum script Google AdSense disuntikkan ke slot `DummyAd`, wajib dipasang banner *Consent Management Platform (CMP)* untuk kepatuhan cookie internasional.

---

## Daftar Isi
1. [Data Boundary Diagram & Pemetaan OWASP Top 10](#1-data-boundary-diagram--pemetaan-owasp-top-10)
2. [DPIA (UU PDP No. 27/2022 & GDPR) & Sub-Processor Registry](#2-dpia-uu-pdp-no-272022--gdpr--sub-processor-registry)
3. [Patch SLA & Responsible Disclosure](#3-patch-sla--responsible-disclosure)
4. [Draft Pembaruan Teks `/privacy` & `/terms` Siap Pakai (`CG-01`)](#4-draft-pembaruan-teks-privacy--terms-siap-pakai-cg-01)
5. [Checklist Google Play Data Safety Form & Rencana Cookie CMP](#5-checklist-google-play-data-safety-form--rencana-cookie-cmp)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Data Boundary Diagram & Pemetaan OWASP Top 10

```mermaid
flowchart LR
    subgraph Client["Zona Klien (100% Lokal — 0 Byte ZIP Keluar)"]
        ZIP["Arsip .zip IG"] --> RAM["RAM (JSZip + PDF Blob)"] <--> ST["IndexedDB + LS + SS"]
    end
    subgraph Edge["Zona Server / Edge (Non-Instagram Metadata)"]
        MW["middleware.ts (IP TTL 120s)"]
        SA["verifyTurnstile & submitTicket"]
    end
    subgraph Sub["Sub-Processors"]
        CF["Cloudflare (Turnstile & KV)"]
        RS["Resend (Support Email)"]
        VC["Vercel (Analytics & Speed Insights)"]
    end
    RAM -. "0 Byte Transmisi" .-x Edge
    Client --> MW & SA
    MW & SA --> CF & RS
    Client --> VC
```

- **Ringkasan OWASP Top 10 (2021):** Aman pada A03 (tanpa SQL), A07 (zero-login), A08 (`npm ci` + Gitleaks), A10 (tanpa SSRF). Fokus peningkatan: **A01/A02** (migrasi paywall ke `LICENSE_KV` + AES-GCM `TD-02` & Android `cleartext: false` `TD-06`), **A04** (Anti-Zip Bomb `TD-07`), **A05** (HTTP Security Headers `NFR-UPG-01` + hapus `<style dangerouslySetInnerHTML>` di `PendingRequests.tsx:70`).

---

## 2. DPIA (UU PDP No. 27/2022 & GDPR) & Sub-Processor Registry
- **Pemrosesan Data:** Arsip `.zip` & daftar username (100% lokal klien — di luar kendali server), `visitorId` FingerprintJS (lokal terobfuskasi, *Legitimate Interest* anti-spam 20/bln), IP (Cloudflare KV 120s), Email tiket (sukarela via Resend ke `amatama.inc@gmail.com`), Telemetri anonim (Vercel Analytics).
- **Sub-Processors Aktif `[PRODUCTION]`:** Vercel Inc., Cloudflare Inc., Resend Inc., FingerprintJS OSS (lokal), Trakteer (tautan eksternal). **Pasca-MVP `[BACKLOG]`:** Midtrans/Xendit & Google AdSense.

---

## 3. Patch SLA & Responsible Disclosure
- **SLA Patch CVSS:** Critical (9.0–10.0) **< 24 jam** · High (7.0–8.9) **< 72 jam** · Medium **< 14 hari** · Low (rilis reguler).
- **Pelaporan Kerentanan:** `amatama.inc@gmail.com` subjek `[Security Disclosure] Followins - <Ringkasan>` (konfirmasi $\le 48$ jam).

---

## 4. Draft Pembaruan Teks `/privacy` & `/terms` Siap Pakai (`CG-01`) `[RECOMMENDED UPGRADE — P0]`

Perubahan konkret yang disarankan diterapkan pada `src/app/privacy/page.tsx` dan `src/app/terms/page.tsx`:
1. **Tanggal Efektif Statis:** Ganti `new Date().toLocaleDateString(...)` menjadi konstanta statis (mis. `const LAST_UPDATED = "3 Desember 2026"`) agar tidak berubah setiap hari secara semu.
2. **Bagian 2 — Penyimpanan Lokal (`/privacy`):** Perluas teks agar akurat menyebutkan **`IndexedDB` (`FollowinsDB`)**, **`LocalStorage`**, dan **`SessionStorage`** beserta petunjuk menghapus per akun lewat menu *Account Switcher* maupun hapus total lewat pengaturan browser.
3. **Bagian 3 — Layanan Pihak Ketiga (`/privacy`):** Cantumkan secara jujur 4 sub-processor aktif: **Vercel Analytics & Speed Insights**, **Cloudflare Turnstile & Edge Security**, **FingerprintJS (lokal browser)**, dan **Resend** (khusus jika pengguna mengirim formulir bantuan). Hapus atau beri label *"Akan diterapkan saat fitur pembayaran komersial aktif"* pada penyebutan **Midtrans** hingga `v1.0.0` resmi live!

---

## 5. Checklist Google Play Data Safety Form & Rencana Cookie CMP
- [ ] **Data Collected:** Deklarasikan *App interactions / Diagnostics* (Vercel Analytics & Speed Insights) dan *Email address* (opsional — hanya bila pengguna mengirim `ContactSupportModal`).
- [ ] **Data NOT Collected:** Tegaskan bahwa file `.zip`, daftar pengikut, dan data Instagram **tidak pernah dikumpulkan atau dikirim ke server**.
- [ ] **Encryption in Transit:** Centang **Ya** (wajib ubah `cleartext: false` di `capacitor.config.ts` terlebih dahulu!).
- [ ] **Deletion Mechanism:** Jelaskan bahwa pengguna dapat menghapus data lokal langsung di aplikasi (*Account Switcher*) dan meminta hapus email tiket melalui `amatama.inc@gmail.com`.
- [ ] **Cookie Consent (CMP — `CG-05`):** Sebelum mengaktifkan iklan Google AdSense pada `DummyAd.tsx`, integrasikan banner persetujuan cookie (Google Funding Choices / CMP bersertifikat IAB TCF v2.2) untuk pengunjung EEA/UK serta transparansi iklan untuk Indonesia.

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Keamanan & Kepatuhan | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Terapkan Draft Revisi `/privacy` & `/terms` (`CG-01` / `TD-09`):** Menjamin 100% kejujuran legal sebelum promosi publik & review Play Store. | Sangat Tinggi | Sangat Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Android `cleartext: false` (`CG-02`) & Hapus Total LocalStorage saat Delete Akun (`CG-04`):** Menutup 2 celah kepatuhan Play Store & UU PDP dalam < 2 jam. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **HTTP Security Headers + Hapus `<style dangerouslySetInnerHTML>` (`NFR-UPG-01`):** Meningkatkan skor audit keamanan eksternal ke Grade A. | Tinggi | Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Integrasi CMP Cookie Banner (`CG-05`):** Wajib tersedia tepat sebelum injeksi script Google AdSense produksi. | Sedang | Rendah (0,5 hari) | `v1.0.0` |
