# Deployment Plan — Strategi Implementasi & Deployment Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-DEP-001` |
| **Versi** | `3.0` (Gold Standard — CI/CD, Staged Rollout, & Play Store Approval Guide) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC DevOps & Engineering |
| **Penulis** | Principal Release Engineer |
| **Reviewer** | Engineering Lead, Security Lead |
| **Referensi Silang** | [TDD](../10-TDD/TDD-Technical-Design-Document.md) · [Test Plan](../11-Test-Plan/Test-Plan.md) · [Operations Runbook](../13-Operations-Runbook/Operations-Runbook.md) · [DRP](../14-DRP/DRP-Disaster-Recovery-Plan.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Alur CI/CD, checklist pra/pasca-deployment, dan rollback awal. |
| `2.0` | `2026-12-03` | Diagram CI/CD, Matriks Env, Android AAB signing, verifikasi DNS/Turnstile, & Rollback SLA. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Strategi Staged Rollout & Feature Flags** (Payment & AdSense), snippet CI `Playwright + npm audit`, **Panduan Lolos Review Google Play Store**, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Single-Pipeline Multi-Platform (`[PRODUCTION]`):** Merge ke `main` setelah lulus GitHub Actions (`Gitleaks` + `ESLint` + `Next Build`) otomatis memperbarui Web, PWA (`/sw.js`), dan Android WebView (`https://followins.my.id`) secara *zero-downtime*.
2. **Kesenjangan CI Gate (`TD-03`):** Pipeline saat ini belum menyertakan Playwright E2E maupun `npm audit --audit-level=high`; penambahan keduanya hanya membutuhkan 15 baris YAML.
3. **Peluncuran Komersial Aman:** Aktivasi QRIS Payment Gateway dan Google AdSense wajib dikontrol oleh **Feature Flags** berbasis environment (`NEXT_PUBLIC_ENABLE_PAYMENTS`, `NEXT_PUBLIC_ENABLE_ADS`) agar bisa dimatikan seketika tanpa redeploy kode jika terjadi gangguan.
4. **Kesiapan Google Play Store:** Membutuhkan *Play App Signing*, `cleartext: false` (`TD-06`), *Data Safety Form* sinkron dengan `/privacy`, serta *Closed Testing* 12 tester (kebijakan akun developer personal Google Play).

---

## Daftar Isi
1. [Arsitektur CI/CD & Matriks Environment Variables](#1-arsitektur-cicd--matriks-environment-variables)
2. [Prasyarat Infrastruktur & Prosedur Deployment Web/PWA/Android](#2-prasyarat-infrastruktur--prosedur-deployment-webpwaandroid)
3. [Strategi Staged Rollout & Feature Flags (`v1.0.0`)](#3-strategi-staged-rollout--feature-flags-v100)
4. [Panduan Lolos Review Google Play Store (`app.followins.mobile`)](#4-panduan-lolos-review-google-play-store-appfollowinsmobile)
5. [Post-Deployment Smoke Test & Rollback Runbook](#5-post-deployment-smoke-test--rollback-runbook)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Arsitektur CI/CD & Matriks Environment Variables `[PRODUCTION]`

```mermaid
flowchart LR
    DEV["Branch feat/* / fix/* / hotfix/*\n+ Dependabot Mingguan"] -->|PR ke main| CI
    subgraph CI["GitHub Actions (.github/workflows/ci.yml)"]
        J1["secret-scan: Gitleaks v2"]
        J2["build (Node 20): npm ci -> lint -> build"]
        J3["[UPGRADE P0] e2e + npm audit"]
    end
    CI -->|Merge main| HOST["Hosting Zero-Downtime\n(Vercel / Cloudflare)"]
    HOST --> LIVE["https://followins.my.id\n(Web + PWA + Android WebView)"]
```

| Variabel | Local (`.env.local`) | Preview PR | Production (`followins.my.id`) |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Auto Preview URL | `https://followins.my.id` |
| `TURNSTILE_SECRET_KEY` | Cloudflare Test Secret | Staging Secret | **Production Secret** |
| `RESEND_API_KEY` | Kosong (*mock*) / Test | Test / Kosong | **Production Key (`re_...`)** |
| `RATE_LIMIT_KV` | Absen (*fail-open*) | Opsional | **CF KV Binding** |
| `NEXT_PUBLIC_ENABLE_PAYMENTS` *(v1.0)* | `false` | `true` (Sandbox) | `true` (bertahap saat Go-Live) |

---

## 2. Prasyarat Infrastruktur & Prosedur Deployment Web/PWA/Android
- **Prasyarat Domain:** SSL/TLS 1.3 aktif, Turnstile `siteKey` mencakup seluruh hostname produksi, DNS **SPF/DKIM/DMARC** domain `followins.app` berstatus *Verified* di Resend.
- **Deploy Web & PWA:** Jalankan `npm ci && npm run lint && npm run build && npm run test:e2e` lokal $\rightarrow$ buka PR ke `main` $\rightarrow$ verifikasi CI & Preview URL $\rightarrow$ merge ke `main`.
- **Deploy Android AAB (hanya saat perubahan native):** Ubah `cleartext: false` (`capacitor.config.ts`), naikkan `versionCode`/`versionName` & aktifkan `minifyEnabled true` (`android/app/build.gradle`), jalankan `npx cap sync android`, lalu build signed `.aab` via Android Studio / `./gradlew bundleRelease`.

---

## 3. Strategi Staged Rollout & Feature Flags (`v1.0.0`) `[RECOMMENDED UPGRADE — P1]`
1. **Tahap 1 — Dark Launch / Sandbox (Preview):** Uji transaksi QRIS Midtrans/Xendit Sandbox, webhook HMAC, dan `LICENSE_KV` end-to-end dengan `NEXT_PUBLIC_ENABLE_PAYMENTS=true` hanya di Preview.
2. **Tahap 2 — Canary Production (10% / Soft Launch 48 Jam):** Aktifkan pembayaran nyata di produksi, lakukan transaksi uang asli Rp 25.000 & Rp 50.000 oleh tim internal, verifikasi email lisensi Resend & rekonsiliasi saldo gateway.
3. **Tahap 3 — Full Public Launch + AdSense:** Aktifkan `NEXT_PUBLIC_ENABLE_ADS=true` beserta banner Cookie Consent (CMP) secara bertahap sambil memantau Core Web Vitals & rasio konversi.

---

## 4. Panduan Lolos Review Google Play Store (`app.followins.mobile`)
Untuk menghindari penolakan umum aplikasi *WebView Wrapper*:
- [ ] **Kepatuhan Merek Dagang:** Jangan memakai logo Instagram atau nama *"Instagram"* di awal judul app; tegaskan non-afiliasi dengan Meta Platforms, Inc. di deskripsi Play Store.
- [ ] **Keamanan Jaringan:** Wajib `cleartext: false` (`TD-06`) dan izin minimal (saat ini sudah sangat baik: hanya `android.permission.INTERNET`).
- [ ] **Nilai Tambah Mobile:** Pastikan fungsi *Native Share/Download PDF*, *File Picker ZIP*, *Offline Error Screen* (halaman ramah jika tanpa internet — tidak menampilkan default Chrome `ERR_INTERNET_DISCONNECTED`), dan tombol *Hardware Back* berjalan mulus.
- [ ] **Data Safety Form & Privacy Policy:** Tautkan `https://followins.my.id/privacy` yang sudah diperbarui (`CG-01`), dan deklarasikan secara jujur penggunaan Vercel Analytics, Cloudflare Turnstile, serta Resend.
- [ ] **Play App Signing & Staged Rollout:** Aktifkan *Google Play App Signing* dan rilis bertahap `20% -> 50% -> 100%`.

---

## 5. Post-Deployment Smoke Test & Rollback Runbook
- **Smoke Test (10 Menit Pertama):** `curl -I https://followins.my.id/` (`200`, tanpa `X-Powered-By`), `/.env` = `404`, `/robots.txt` + `/sitemap.xml` + `/manifest.webmanifest` + `/sw.js` = `200`, uji Demo Mode $\rightarrow$ `/dashboard`, uji Turnstile, uji tiket Resend, dan cek Vercel Analytics.
- **Rollback SLA:**
  - Web/PWA: **Instant Rollback** via Vercel/Cloudflare Dashboard (**< 2 menit**) diikuti `git revert` (**< 10 menit**).
  - Android: **Halt Rollout** di Google Play Console (**< 5 menit**).

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Deployment | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Tambahkan Playwright E2E + `npm audit --audit-level=high` di `ci.yml` (`TD-03`):** Menutup celah regresi dan CVE dependensi secara otomatis. | Sangat Tinggi | Sangat Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Android Play Store Hardening (`cleartext: false`, `minifyEnabled true`, Offline Fallback Page):** Memastikan kelolosan review Play Store pada pengajuan pertama. | Tinggi | Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Feature Flags Env untuk Payments & AdSense:** Memungkinkan *kill-switch* instan tanpa redeploy kode saat terjadi gangguan gateway/iklan. | Tinggi | Sangat Rendah (0,25 hari) | `v1.0.0` |
