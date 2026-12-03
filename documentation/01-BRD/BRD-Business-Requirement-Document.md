# Business Requirement Document (BRD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-BRD-001` |
| **Versi** | `3.0` (Gold Standard — Production Baseline + Mainstream Growth Blueprint) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Proyek** | AMATAMA.INC |
| **Penulis** | Principal Software Architect & Senior Product & Growth Strategist |
| **Reviewer** | Founder (AMATAMA.INC), Security & Privacy Lead, Lead UX Designer |
| **Referensi Silang** | [PRD](../02-PRD/PRD-Product-Requirement-Document.md) · [SRS](../03-SRS/SRS-Software-Requirement-Specification.md) · [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) · [Release Notes](../18-Release-Notes-and-Changelog/Release-Notes-and-Changelog.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Penyusunan awal BRD *as-built* berdasarkan kode produksi Followins v0.1.0. |
| `2.0` | `2026-12-03` | Penambahan BMC, Unit Economics, SWOT, Risk Register (`RSK-01..06`), Stakeholder RACI, dan KPI baseline/target. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, Analisis Kompetitor, Strategi Go-To-Market (GTM) Indonesia & Global, Proyeksi Finansial & Breakeven, Trust & Brand Credibility Plan, serta Rekomendasi Upgrade Terprioritas (`P0/P1/P2`). |

---

## Executive Summary
1. **Posisi Unik di Pasar:** Followins memecahkan ketakutan terbesar pengguna Instagram—akun terkena *banned* akibat aplikasi pelacak yang meminta *password*—dengan arsitektur **100% Client-Side ZIP Processing** (`[PRODUCTION]`).
2. **Struktur Biaya Ultra-Ramping:** Karena tidak ada database pengguna maupun pemrosesan file di server, margin kotor paket berbayar diproyeksikan mencapai **97–99%**, dengan titik impas (*breakeven*) sangat rendah (< 15 transaksi/bulan untuk menutup domain dan layanan pendukung).
3. **Kesenjangan Komersial Saat Ini:** Sistem pembayaran (`PaywallModal.tsx`) dan iklan (`DummyAd.tsx`) masih berstatus `[SIMULATED/MOCK]`, sehingga aktivasi **QRIS Midtrans/Xendit + Lisensi KV** menjadi prioritas bisnis #1 (`P0`).
4. **Kunci Adopsi Khalayak Ramai:** Mengurangi friksi teknis pengguna awam saat mengekspor file `.zip` Instagram (khususnya mencegah kesalahan format HTML vs JSON) dan membangun *Trust Signals* (halaman legal akurat, transparansi open-network proof, serta kartu hasil *shareable*) adalah pengungkit terbesar pertumbuhan organik.

---

## Daftar Isi
1. [Latar Belakang & Analisis Kompetitor](#1-latar-belakang--analisis-kompetitor)
2. [Tujuan Bisnis & KPI Terukur](#2-tujuan-bisnis--kpi-terukur)
3. [Business Model Canvas, Unit Economics, & Proyeksi Breakeven](#3-business-model-canvas-unit-economics--proyeksi-breakeven)
4. [Strategi Go-To-Market (GTM) & Trust Credibility Plan](#4-strategi-go-to-market-gtm--trust-credibility-plan)
5. [Pemangku Kepentingan & Matriks RACI](#5-pemangku-kepentingan--matriks-raci)
6. [Ruang Lingkup Bisnis & Kebutuhan Bisnis (`BR-01`..`BR-08`)](#6-ruang-lingkup-bisnis--kebutuhan-bisnis-br-01br-08)
7. [Analisis SWOT & Risk Register (`RSK-01`..`RSK-06`)](#7-analisis-swot--risk-register-rsk-01rsk-06)
8. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#8-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Latar Belakang & Analisis Kompetitor

### 1.1 Masalah Pasar & Posisi Kompetitif Followins
| Dimensi | Aplikasi Pelacak Tradisional (Login IG) | Ekstensi Browser Scraper | **Followins (`[PRODUCTION]`)** |
|---|---|---|---|
| **Keamanan Akun IG** | Rawan banned/checkpoint Meta | Sedang–tinggi (rate-limit akun) | **100% Aman (Zero-Login, pakai ZIP resmi Meta)** |
| **Privasi Data** | Data dikirim ke server pihak ketiga | Berjalan di sesi login aktif | **100% Client-Side (0 byte ke server)** |
| **Model Harga** | Langganan Rp 50k–150k/bulan | Freemium / berbayar USD | **Gratis + Beli Putus Rp 25k + Pro Rp 50k/tahun** |
| **Dukungan Agensi B2B** | Terbatas | Tidak ada PDF / CRM | **Multi-Akun IndexedDB + Mini CRM + Ekspor PDF A4** |
| **Friksi Awal Pengguna** | Rendah (login langsung) | Sedang (hanya desktop) | **Menengah** (perlu unduh ZIP dari Instagram — fokus utama optimasi UX) |

---

## 2. Tujuan Bisnis & KPI Terukur

| ID | Tujuan Bisnis | Terhubung ke | Metrik KPI | Baseline | Target (6 Bln Pasca-v1.0) |
|---|---|---|---|---|---|
| **BO-01** | Analitik Instagram 100% privat tanpa login & 0 byte data ZIP ke server. | `BR-01`, `NFR-PRV-01` | Insiden kebocoran data; payload ZIP ke server. | 0 / 0 byte | **0 insiden / 0 byte** |
| **BO-02** | Akuisisi organik tinggi lewat SEO dwibahasa (ID/EN) & *Live Demo Mode*. | `BR-02`, `BR-03` | `Landing_Viewed` bulanan & rasio aktivasi `Dashboard_Viewed`. | Tahap awal | $\ge 25.000$ sesi/bln; aktivasi $\ge 35\%$ |
| **BO-03** | Aliran pendapatan Freemium berlapis (Iklan IAB, Trakteer, Premium, Premium+). | `BR-04`, `BR-08` | Conversion rate berbayar; eCPM iklan; pemulihan AdBlock. | `[SIMULATED/MOCK]` | Konversi $\ge 2,5\%$; AdBlock recovery $\ge 10\%$ |
| **BO-04** | Biaya infrastruktur mendekati nol & Core Web Vitals unggul. | `BR-01`, `NFR-PRF-01` | Biaya infra per 10k MAU; LCP / INP / CLS. | Tier gratis | $< \text{Rp } 300\text{rb}$/10k MAU; LCP $< 2,5\text{s}$ |
| **BO-05** | Melayani segmen B2C (kasual/kreator) dan B2B (agensi multi-akun). | `BR-05`, `BR-06` | Pengguna $\ge 2$ akun di IndexedDB & ekspor PDF. | Fitur aktif | $\ge 15\%$ pengguna Pro aktif multi-akun & PDF |
| **BO-06** | Kepatuhan UU PDP/Google Play & ketersediaan jauh di atas batas refund 48 jam (`/terms`). | `BR-07`, `NFR-REL-01` | Uptime bulanan; max outage; SLA respon tiket. | Serverless | Uptime $\ge 99,5\%$; Max outage $< 4$ jam; Tiket $< 24$ jam |

---

## 3. Business Model Canvas, Unit Economics, & Proyeksi Breakeven

```mermaid
flowchart LR
    KP["Key Partners\n• Vercel · Cloudflare · Resend\n• Midtrans/Xendit [BACKLOG]\n• Google AdSense & Trakteer"]
    KA["Key Activities\n• Parser JSON IG & Web Worker\n• SEO & Edukasi Pengguna Awam\n• Anti-Bot & Lisensi KV"]
    VP["Value Propositions\n• 100% Privat Tanpa Password\n• Mini CRM + Multi-Akun + PDF\n• Model Beli Putus Rp 25k"]
    CS["Customer Segments\n• Kasual IG (B2C)\n• Kreator / Influencer\n• Social Media Agency (B2B)"]
    RS["Revenue Streams\n• Premium Rp 25k/akun [SIMULATED/MOCK]\n• Premium+ Rp 50k/thn [SIMULATED/MOCK]\n• AdSense IAB [SIMULATED/MOCK]\n• Trakteer [PRODUCTION]"]

    KP --> KA --> VP --> CS --> RS
```

### 3.1 Proyeksi Unit Economics & Breakeven Sederhana (Fase Komersial v1.0)
- **Estimasi Biaya Tetap Bulanan (Skala Awal $\le 25.000$ MAU):**
  - Domain (`.my.id` + `.app`): ~Rp 30.000/bulan (amortisasi tahunan)
  - Vercel / Cloudflare / Resend (Free–Pro awal): Rp 0 – Rp 350.000/bulan
  - **Total Biaya Tetap:** ~**Rp 380.000/bulan**.
- **Margin Kontribusi per Transaksi:**
  - **Premium (Rp 25.000):** Setelah fee QRIS (~0,7% = Rp 175) $\rightarrow$ Margin bersih **Rp 24.825 (99,3%)**.
  - **Premium+ (Rp 50.000/thn):** Setelah fee QRIS (~Rp 350) $\rightarrow$ Margin bersih **Rp 49.650 (99,3%)**.
- **Titik Impas (*Breakeven Point*):** Hanya **16 transaksi Premium** atau **8 transaksi Premium+ per bulan** (di luar pendapatan iklan AdSense dan donasi Trakteer).

---

## 4. Strategi Go-To-Market (GTM) & Trust Credibility Plan

### 4.1 Kanal Akuisisi Khalayak Ramai (Indonesia & Global)
1. **SEO Intent-Driven (`[PRODUCTION]` + Upgrade):** Memperluas 25 kata kunci eksisting di `layout.tsx` dengan halaman/artikel panduan ringan (*"Cara Cek Unfollowers IG Tanpa Login 2026"*, *"Kenapa Data IG Harus Format JSON"*).
2. **Konten Organik Video Pendek (TikTok / IG Reels / YouTube Shorts):** Tutorial visual 15–30 detik menunjukkan proses aman tanpa password + demo fitur *Kutu Loncat*.
3. **Loop Viral Organik (`[BACKLOG]`):** Fitur *Followins Wrapped / Account Grade Card* (kartu statistik agregat tanpa membocorkan username sensitif) bertanda watermark halus `followins.my.id`.
4. **Komunitas Kreator & Agensi B2B:** Menawarkan paket **Premium+ (Rp 50k/tahun)** dengan ekspor PDF rapi sebagai alat audit rutin Social Media Manager.

### 4.2 Trust & Brand Credibility Plan
Untuk meyakinkan khalayak non-teknis yang skeptis terhadap aplikasi analitik IG:
- **Bukti Privasi Visual (*Zero-Network Proof*):** Tambahkan indikator/penjelasan singkat *"Bisa dipakai saat mode pesawat setelah halaman terbuka — bukti 0 data dikirim ke server"*.
- **Konsistensi Legal & Harga:** Tutup segera `TD-08` (ketidaksinkronan klaim PDF gratis di `PricingSection.tsx`) dan `TD-09` (halaman `/privacy` menyebut Midtrans padahal masih simulasi).
- **Social Proof Terverifikasi:** Tampilkan statistik agregat transparan (mis. jumlah audit lokal atau testimoni nyata pengguna setelah peluncuran komersial).

---

## 5. Pemangku Kepentingan & Matriks RACI

| Aktivitas | Founder / PO | Engineering Lead | Security / QA | Customer Support |
|---|:---:|:---:|:---:|:---:|
| Visi produk, harga, GTM, & keputusan legal | **A / R** | C | C | I |
| Pengembangan fitur, parser IG, & rilis Web/Android | A | **R** | C | I |
| Audit keamanan OWASP/UU PDP, Gitleaks, & E2E | A | C | **R** | I |
| Penanganan tiket `amatama.inc@gmail.com` | I | C | I | **A / R** |
| Eksekusi Rollback & Disaster Recovery | A | **R** | C | I |

---

## 6. Ruang Lingkup Bisnis & Kebutuhan Bisnis (`BR-01`..`BR-08`)

| ID | Kebutuhan Bisnis | Prioritas | Status Aktual | Terhubung ke |
|---|---|---|---|---|
| **BR-01** | Seluruh pengolahan arsip `.zip` wajib 100% di sisi klien (0 byte ke server). | Must Have | `[PRODUCTION]` | `BO-01`, `FR-PAR-01`, `NFR-PRV-01` |
| **BR-02** | Dukungan dwibahasa (ID/EN) & optimasi SEO penuh (`sitemap`, `robots`, OG). | Must Have | `[PRODUCTION]` | `BO-02`, `FR-SYS-02`, `FR-SYS-05` |
| **BR-03** | *Live Demo Mode* instan tanpa unggah ZIP untuk konversi pengunjung baru. | Must Have | `[PRODUCTION]` | `BO-02`, `US-02`, `FR-SYS-06` |
| **BR-04** | Monetisasi Freemium (Free/Premium/Premium+), slot iklan IAB, & donasi Trakteer. | Must Have | `[PRODUCTION]` + `[SIMULATED/MOCK]` | `BO-03`, `FR-CRM-03..06` |
| **BR-05** | Mini CRM, deteksi historis (*Kutu Loncat*), & multi-akun lokal (`IndexedDB`). | Must Have | `[PRODUCTION]` | `BO-05`, `FR-HIS-01..04`, `FR-CRM-01..02` |
| **BR-06** | Ekspor laporan PDF A4 sisi klien untuk kebutuhan dokumentasi & B2B. | Should Have | `[PRODUCTION]` | `BO-05`, `FR-PDF-01..03` |
| **BR-07** | Perlindungan anti-bot/spam, dukungan dalam aplikasi (Resend), & kepatuhan legal. | Must Have | `[PRODUCTION]` | `BO-06`, `FR-UPL-01..03`, `FR-SYS-01` |
| **BR-08** | Telemetri kunjungan & Web Vitals anonim (`Vercel Analytics` & `Speed Insights`). | Should Have | `[PRODUCTION]` | `BO-02`, `BO-04`, `FR-SYS-04` |

---

## 7. Analisis SWOT & Risk Register (`RSK-01`..`RSK-06`)

| ID | Risiko | L | I | Skor | Owner | Mitigasi |
|---|---|---:|---:|---:|---|---|
| **RSK-01** | Perubahan format JSON ekspor Instagram oleh Meta. | 3 | 5 | **15** | Eng Lead | Parser rekursif fleksibel + uji ZIP bulanan (Runbook §5). |
| **RSK-02** | Pendapatan tertunda karena pembayaran `PaywallModal` masih simulasi. | 5 | 4 | **20** | Founder/PO | Jadwalkan Sprint `v1.0.0` integrasi QRIS Midtrans/Xendit (`TD-02`). |
| **RSK-03** | Bypass paywall client-side via DevTools/`localStorage`. | 4 | 3 | **12** | Security | Pindah ke lisensi server Cloudflare KV + AES-GCM (`TD-02`). |
| **RSK-04** | Ketidakcocokan teks legal (`/privacy`, `/terms`) & harga (`PricingSection` vs PDF). | 4 | 3 | **12** | PO & Eng | Selaraskan teks pada rilis `v0.2.0` (`TD-08`, `TD-09`, `CG-01`). |
| **RSK-05** | Penurunan pendapatan iklan akibat AdBlocker. | 4 | 3 | **12** | PO | `AdBlockDetector` persuasif + Trakteer + dorong upgrade Premium+. |
| **RSK-06** | Friksi tinggi pengguna awam salah mengunduh format HTML atau freeze di HP mid-range. | 4 | 4 | **16** | PO & Eng | Detektor otomatis ZIP HTML + tutorial GIF + Web Worker (`TD-01`). |

---

## 8. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Bisnis & Pertumbuhan | Impact | Effort | Target Rilis |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Integrasi Payment Gateway QRIS Nyata (Midtrans/Xendit) + Lisensi KV (`TD-02`):** Mengubah simulasi Tahap 4 menjadi mesin pendapatan otomatis 24/7. | Sangat Tinggi | Tinggi (3–5 hari) | `v1.0.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Sinkronisasi Klaim Produk & Legal (`TD-08`, `TD-09`):** Menyamakan klaim PDF gratis di `PricingSection.tsx` & menyelaraskan `/privacy` serta `/terms` agar 100% kredibel di mata publik & Google Play. | Tinggi | Sangat Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Program Adopsi Khalayak (Tutorial Video 15 Detik + Landing SEO Artikel):** Menurunkan *drop-off* pengguna awam saat tahap ekspor data dari Instagram. | Tinggi | Rendah (1–2 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Keseimbangan Pengalaman Iklan:** Kurangi kepadatan slot iklan pada `LoadingScreen.tsx` (saat ini hingga 8 kontainer di desktop) agar memenuhi kebijakan *Better Ads Standards* Google AdSense. | Tinggi | Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P2]` | **Viral Growth Loop (*Account Grade* & *Followins Wrapped*):** Mendorong pembagian organik ke IG Story/TikTok untuk menekan biaya akuisisi (CAC $\approx 0$). | Tinggi | Sedang (3–4 hari) | `v2.0.0` |
