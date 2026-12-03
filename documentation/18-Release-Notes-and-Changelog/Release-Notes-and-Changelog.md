# Release Management, Versioning & Changelog — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-REL-001` |
| **Versi** | `3.0` (Gold Standard — SemVer History & Executive Product Improvement Roadmap) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Release Management |
| **Penulis** | Release Engineer & Senior Product & Growth Strategist |
| **Reviewer** | Founder (AMATAMA.INC), Engineering Lead |
| **Referensi Silang** | [BRD](../01-BRD/BRD-Business-Requirement-Document.md) · [PRD](../02-PRD/PRD-Product-Requirement-Document.md) · [TDD](../10-TDD/TDD-Technical-Design-Document.md) · [Deployment Plan](../12-Deployment-Plan/Deployment-Plan.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |

### Changelog Dokumen
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `2.0` | `2026-12-03` | Rilis perdana SemVer, baseline versi Web/PWA/Android, histori Git produksi, & Release Train awal. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Executive Product Improvement Roadmap** terbagi 3 gelombang (*Quick Wins 1–3 Hari*, *Commercial Readiness Sprint*, *Scale & Public Adoption Sprint*) dengan skor Impact × Effort, serta Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Baseline Produksi Terverifikasi (`v0.1.0` Web/PWA · `v1.0` Android):** Seluruh fitur inti MVP sudah live dan terekam pada riwayat Git `main` (20 Agustus – 9 September 2026).
2. **Gelombang Quick Wins (1–3 Hari Kerja):** Terdapat 7 perbaikan ber-effort rendah dengan dampak publik sangat tinggi (*HTML-ZIP Detector*, *Fix Bug `TD-05`/`TD-08`/`TD-09`*, *HTTP Security Headers*, *Uptime Monitoring*, *Toast menggantikan 10 `alert()`*, dan *Playwright di CI*).
3. **Gerbang Komersial (`v1.0.0`):** Aktivasi QRIS Midtrans/Xendit + `LICENSE_KV` AES-GCM + AdSense CMP mengubah produk dari MVP menjadi bisnis autopilot bermargin ~98%.
4. **Gelombang Adopsi Masif (`v2.0.0`):** *Followins Wrapped*, *Account Grade*, *Ghost Follower Detector*, dan ekspansi TikTok/X membuka pertumbuhan organik lintas platform.

---

## Daftar Isi
1. [Release Train & Matriks Versi Produksi Aktif](#1-release-train--matriks-versi-produksi-aktif)
2. [Riwayat Rilis Aktual (`v0.1.0` — As-Built Git History)](#2-riwayat-rilis-aktual-v010--as-built-git-history)
3. [Executive Product Improvement Roadmap (3 Gelombang Prioritas)](#3-executive-product-improvement-roadmap-3-gelombang-prioritas)
4. [Release Sign-Off Checklist](#4-release-sign-off-checklist)
5. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#5-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Release Train & Matriks Versi Produksi Aktif

```mermaid
flowchart LR
    V01["v0.1.0 [PRODUCTION]\nMVP Web, PWA, Android,\nMini CRM, Multi-Akun, PDF"]
    QW["Quick Wins (1–3 Hari)\nHTML-ZIP Detector · Fix TD-05/08/09\nToast UI · Security Headers · Uptime"]
    V02["v0.2.0 [PLANNED]\nWeb Worker · FollowinsDB v2\nVitest/Playwright CI · Android Hardening"]
    V10["v1.0.0 [PLANNED]\nQRIS Midtrans/Xendit · LICENSE_KV\nAES-GCM · AdSense + CMP"]
    V20["v2.0.0 [BACKLOG]\nFollowins Wrapped · Account Grade\nGhost Follower · TikTok & X"]

    V01 --> QW --> V02 --> V10 --> V20
```

| Artefak | Versi Aktif | Lokasi | Status |
|---|---|---|---|
| **Followins Web & PWA** | `0.1.0` | `package.json` | `[PRODUCTION]` |
| **Android App (`app.followins.mobile`)** | `1.0` (`versionCode: 1`) | `android/app/build.gradle` | `[PRODUCTION]` |
| **IndexedDB (`FollowinsDB`)** | `v1` | `src/utils/indexedDB.ts` | `[PRODUCTION]` |
| **Enterprise Documentation Suite** | `3.0` | `documentation/` (18 Folder) | `[PRODUCTION]` |

---

## 2. Riwayat Rilis Aktual (`v0.1.0` — As-Built Git History)
- **Analytics, CRM, & Multi-Akun (`743810f`, `f3fd58d`, `5c4c94e`):** Client-side `JSZip` parser, Live Demo `@demo_user`, 11 widget/grafik, Mini CRM 3 tab + paginasi 20, `IndexedDB` (`FollowinsDB`) + `AccountSwitcher`, PDF A4 (`@react-pdf/renderer`).
- **Keamanan, Monetisasi UI, & Edge (`65e9081`, `6fd47d3`, `b66218c`, `328bff1`, `c9b60ed`):** Middleware Cloudflare KV (60 req/min), Server Actions `verifyTurnstile` & `submitTicket` (Resend), `FingerprintJS` 20/bln, `PaywallModal` & `PricingSection` `[SIMULATED/MOCK]`, `DummyAd`, `AdBlockDetector`.
- **Platform, Performa, & SEO (`f180aba`, `6b27910`, `b650272`, `48253ae`, `d126a2a`, `661c283`, `5b8e0ee`):** Vercel Analytics & Speed Insights, 13 dynamic lazy chunks, `/dashboard` rewrite, PWA (`/sw.js` + `manifest.ts`), Android Capacitor (`app.followins.mobile`), modularisasi folder komponen, & CI Gitleaks/Build.

---

## 3. Executive Product Improvement Roadmap (3 Gelombang Prioritas)

### Gelombang 1 — Quick Wins (1–3 Hari Kerja · Impact Tinggi, Effort Rendah) `[RECOMMENDED UPGRADE — P0]`
1. **Smart HTML-ZIP Auto-Detector (`FR-UPG-01`):** Deteksi arsip format `.html` dan tampilkan panduan visual format JSON — menghilangkan keluhan #"hasil 0" paling umum.
2. **Perbaikan Bug & Sinkronisasi Kepercayaan (`TD-05`, `TD-08`, `TD-09` / `CG-01`):** Perbaiki `HistoryWidget.tsx:23` (`parsed[parsed.length-1]`), lokalisasi 2 teks PDF, selaraskan teks *PricingSection*, dan perbarui `/privacy` + `/terms` agar 100% akurat.
3. **Hapus 10 `alert()`/`confirm()` + Banner In-App Browser:** Ganti dialog browser dengan Toast & Confirm Modal dwibahasa; peringatkan pengguna IG/TikTok in-app browser agar membuka di Chrome/Safari.
4. **Hardening Instan (`NFR-UPG-01`, `CG-02`, `CG-04`, `TD-03`, `TD-04`):** Tambah HTTP Security Headers di `next.config.ts`, set Android `cleartext: false`, aktifkan Playwright CI + UptimeRobot Free, dan perbaiki `.env.example`.

### Gelombang 2 — Commercial Readiness Sprint (`v0.2.0` $\rightarrow$ `v1.0.0`, ~1–2 Minggu) `[RECOMMENDED UPGRADE — P0/P1]`
1. **Performa & Skala HP Menengah (`TD-01`, `TD-07`, `TD-10`, `FollowinsDB v2`):** Web Worker `JSZip` + Anti-Zip Bomb guard 500 MB + diffing `Set` $O(N)$ + migrasi `scan`/`labels` ke `IndexedDB` + ekspor/impor backup `.followins.json`.
2. **Monetisasi Komersial Aman (`TD-02` / `CG-03`):** Integrasi QRIS Midtrans/Xendit + `/api/checkout` + webhook HMAC + `LICENSE_KV` + enkripsi AES-256-GCM + skrip rekonsiliasi DRP Skenario G.
3. **AdSense & Play Store Go-Live (`CG-05`, `TD-06`):** Kurangi kepadatan iklan `LoadingScreen`, pasang Cookie Consent (CMP), aktifkan R8 `minifyEnabled true`, dan rilis Android AAB bertahap di Google Play Store.

### Gelombang 3 — Scale & Public Adoption Sprint (`v2.0.0`) `[RECOMMENDED UPGRADE — P2]`
- **Viral Growth Engine:** *Account Grade (S/A/B/C)* & *Followins Wrapped* (PNG 9:16 untuk IG Story/TikTok tanpa bocorkan username orang lain).
- **Retensi & Agensi B2B:** *Ghost Follower Detector*, *Super Fans Leaderboard*, *Time-Machine Multi-Snapshot*, *White-label Logo PDF*, dan ekspansi parser **TikTok** & **X (Twitter)**.

---

## 4. Release Sign-Off Checklist
- [ ] Seluruh gerbang Go/No-Go ([Test Plan §5](../11-Test-Plan/Test-Plan.md)) lulus 100%.
- [ ] Versi `package.json` (+ `android/app/build.gradle` jika ada update native) diperbarui & di-tag SemVer (`git tag -a vX.Y.Z`).
- [ ] Changelog diperbarui dan *Post-Deployment Smoke Test* ([Deployment Plan §5](../12-Deployment-Plan/Deployment-Plan.md)) hijau.

---

## 5. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Manajemen Rilis | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Eksekusi Gelombang 1 Quick Wins terlebih dahulu sebelum promosi massal:** Memastikan kesan pertama pengguna awam profesional dan bebas bug terlihat. | Sangat Tinggi | Rendah (2–3 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Otomatisasi GitHub Releases & SemVer Tagging:** Buat tag `v0.1.0` sekarang sebagai baseline resmi agar *rollback* dan audit versi di masa depan jauh lebih rapi. | Sedang | Sangat Rendah (15 menit) | Segera |
