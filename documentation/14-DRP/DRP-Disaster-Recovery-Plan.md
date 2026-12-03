# Disaster Recovery Plan (DRP) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-DRP-001` |
| **Versi** | `3.0` (NIST SP 800-34 Gold Standard + Commercial Payment DR Scenarios) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Rencana** | AMATAMA.INC |
| **Penulis** | Principal Architect & Site Reliability Engineer |
| **Reviewer** | Founder (AMATAMA.INC), Security Lead |
| **Referensi Silang** | [BRD](../01-BRD/BRD-Business-Requirement-Document.md) · [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [DDD](../07-DDD/DDD-Database-Design-Document.md) · [Deployment Plan](../12-Deployment-Plan/Deployment-Plan.md) · [Operations Runbook](../13-Operations-Runbook/Operations-Runbook.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Rencana pemulihan bencana dasar, RTO/RPO, dan 6 skenario awal. |
| `2.0` | `2026-12-03` | Standar NIST SP 800-34: BIA, diagram failover Hosting/DNS, Android Keystore, Post-Mortem, DR Drill. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Skenario G (Commercial DR Pasca-Payment Gateway: pemulihan `LICENSE_KV`, rekonsiliasi webhook Midtrans/Xendit gagal, & SOP penerbitan ulang lisensi manual)**, Matriks Kesiapan Operasional, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Zero Data-Loss untuk Pengguna (`[PRODUCTION]`):** Karena 100% data pengikut diproses dan disimpan lokal di perangkat pengguna, kerusakan total server Followins menghasilkan **RPO = 0 byte kehilangan data Instagram pengguna**.
2. **Target Pemulihan Jauh di Bawah Batas Kontrak:** Target **RTO < 30 menit** (dan MTD 4 jam) memberikan margin keamanan $12\times$ lebih ketat dibandingkan batas klausul *refund* **48 jam** pada `/terms`.
3. **Kesiapan Fase Komersial (`v1.0.0`):** Begitu pembayaran QRIS & `LICENSE_KV` aktif, sistem tidak lagi sepenuhnya *stateless* — v3.0 menambahkan **Skenario G** untuk backup harian `LICENSE_KV` dan rekonsiliasi webhook pembayaran yang gagal agar tidak ada pembeli yang dirugikan.
4. **Aset Paling Tak Tergantikan:** Android Upload Keystore (`.jks`) dan akses 2FA Registrar Domain wajib memiliki cadangan offline terenkripsi terverifikasi tiap 6 bulan.

---

## Daftar Isi
1. [Business Impact Analysis (BIA) & Sasaran RTO/RPO/MTD](#1-business-impact-analysis-bia--sasaran-rtorpomtd)
2. [Alur Failover Hosting & DNS](#2-alur-failover-hosting--dns)
3. [Prosedur Pemulihan Skenario Bencana (Skenario A – G)](#3-prosedur-pemulihan-skenario-bencana-skenario-a--g)
4. [Matriks Kesiapan Operasional & Template Post-Mortem](#4-matriks-kesiapan-operasional--template-post-mortem)
5. [Checklist DR Drill Semesteran](#5-checklist-dr-drill-semesteran)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Business Impact Analysis (BIA) & Sasaran RTO/RPO/MTD

| Komponen / Aset | Tingkat Kritis | RPO | RTO | MTD | Sumber Pemulihan |
|---|---|---|---|---|---|
| **Web & PWA (`followins.my.id`)** | Tier 1 — Kritis | 0 menit | **< 30 menit** | 4 jam *(kontrak 48j)* | GitHub `main` + Vault Env + DNS Cutover |
| **Android App (`app.followins.mobile`)** | Tier 1 — Kritis | 0 menit | **< 30 menit** *(ikut Web)* | 4 jam | Otomatis pulih saat web pulih |
| **Android Keystore (`.jks`)** | Tier 1 — Kritis | 0 | < 1 jam | N/A | 2 Backup offline terenkripsi + Play App Signing |
| **Turnstile Gate** | Tier 1 — Kritis | N/A | < 1 jam | 4 jam | Rotasi/fix Cloudflare atau env fallback sementara |
| **Support Email (Resend)** | Tier 2 — Sedang | Tiket saat outage | < 1 jam | 24 jam | Fallback langsung `amatama.inc@gmail.com` |
| **Commercial `LICENSE_KV` & Orders *(v1.0)*** | Tier 1 — Kritis | **< 15 menit** | **< 1 jam** | 4 jam | Backup snapshot harian + rekonsiliasi API Gateway |

---

## 2. Alur Failover Hosting & DNS

```mermaid
flowchart TD
    DET["Deteksi Outage Hosting Utama\n(> 15 Menit Terkonfirmasi)"] --> PROV["Deploy ke Hosting Cadangan\n(Cloudflare Pages / Netlify / VPS Node 20)"]
    PROV --> ENV["Impor Env Secrets dari Vault Terenkripsi"]
    ENV --> BLD["npm ci && npm run build && npm run start"]
    BLD --> DNS["Cutover DNS A/CNAME followins.my.id\n(TTL 60s)"]
    DNS --> SMOKE["Post-Deploy Smoke Test\n(/, Demo, Turnstile, /.env=404, Android)"]
    SMOKE --> OK["Layanan Pulih (Target RTO < 30 Menit)"]
```

---

## 3. Prosedur Pemulihan Skenario Bencana (Skenario A – G)

- **Skenario A — Outage Hosting Utama (`SEV-1`, RTO < 30m):** Verifikasi status page $\rightarrow$ deploy Git ke hosting cadangan + impor env vault $\rightarrow$ cutover DNS `followins.my.id` $\rightarrow$ *Smoke Test*.
- **Skenario B — Kebocoran Secret / Kompromi Repo (`SEV-1`, RTO < 15m):** Cabut seluruh key bocor (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, token Git/Vercel) $\rightarrow$ rollback produksi ke commit bersih $\rightarrow$ terbitkan key baru $\rightarrow$ audit penuh Gitleaks & wajibkan 2FA.
- **Skenario C — Gangguan Cloudflare KV (`RATE_LIMIT_KV`):** 0 downtime (*fail-open* otomatis); aktifkan WAF Rate Limit di dashboard DNS jika ada DDoS bersamaan.
- **Skenario D — Gangguan Global Cloudflare Turnstile (`SEV-2`, RTO < 1j):** Bila outage global $> 1$ jam, aktifkan *hotfix* env bypass sementara sambil mempertahankan FingerprintJS 20/bln + IP rate limit; pulihkan segera saat Cloudflare normal.
- **Skenario E — Gangguan Resend / Domain Email (`SEV-3`, RTO < 1j):** Cek DNS SPF/DKIM `followins.app`; tampilkan fallback email langsung `amatama.inc@gmail.com`.
- **Skenario F — Kehilangan Android Keystore (`.jks`):** Pulihkan dari backup offline terenkripsi; bila tetap hilang, ajukan *Upload Key Reset* via *Google Play App Signing*.
- **Skenario G — Bencana Fase Komersial (`v1.0.0`: Webhook Gagal / Korupsi `LICENSE_KV`) `[RECOMMENDED UPGRADE — P0]`:**
  1. **Webhook Midtrans/Xendit Gagal Terkirim (Pembeli Sudah Bayar tapi Belum Dapat Lisensi):** Tarik daftar transaksi `settlement` 24 jam terakhir dari Dashboard/API Payment Gateway $\rightarrow$ jalankan skrip rekonsiliasi idempoten untuk mencocokkan `order_id` yang belum ada di `LICENSE_KV` $\rightarrow$ terbitkan kode lisensi & kirim otomatis via Resend ke email pembeli.
  2. **Korupsi / Terhapusnya `LICENSE_KV`:** Pulihkan dari backup snapshot terenkripsi harian (Cloudflare R2 / S3 / Git private backup) dan replay transaksi `settlement` sejak snapshot terakhir dari API Payment Gateway.

---

## 4. Matriks Kesiapan Operasional & Template Post-Mortem

| Elemen Kesiapan | Status Saat Ini | Tindakan Penyempurnaan |
|---|---|---|
| Git & CI/CD Backup | **Siap** (GitHub + lokal) | Tambah release tag SemVer tiap rilis produksi. |
| Vault Env Secrets & DNS Zone Export | **Perlu Verifikasi Berkala** | Ekspor ulang BIND DNS & simpan di Password Manager tim. |
| Android Keystore + Play App Signing | **Wajib Diaktifkan saat Rilis Play** | Simpan di 2 media offline terenkripsi. |
| Automated Backup `LICENSE_KV` | **Direncanakan untuk `v1.0.0`** | Jadwalkan cron ekspor harian terenkripsi ke objek storage. |

**Template Blameless Post-Mortem (Wajib $\le 48$ jam untuk `SEV-1`/`SEV-2`):**
`Judul Insiden` · `Tanggal & Total Durasi` · `Severity` · `Dampak Pengguna` · `Kronologi` · `Root Cause (5 Whys)` · `Action Items Pencegahan (Owner & Deadline)`.

---

## 5. Checklist DR Drill Semesteran (Setiap 6 Bulan)
- [ ] Uji *clean clone + build + deploy* ke staging baru dari vault env (target $< 30$ menit).
- [ ] Uji dekripsi & `keytool -list` pada cadangan Android Keystore `.jks`.
- [ ] Verifikasi 2FA aktif di GitHub, Vercel, Cloudflare, Resend, Registrar Domain, & Google Play Console.
- [ ] Uji *restore* backup `LICENSE_KV` & simulasi rekonsiliasi transaksi (setelah `v1.0.0` live).

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade DRP | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Verifikasi Vault Secrets, DNS Zone Export, & Android Keystore Backup Sekarang:** Menghilangkan *Single Point of Failure* pada aset tak tergantikan. | Sangat Tinggi | Sangat Rendah (1 jam) | Segera |
| `[RECOMMENDED UPGRADE — P0]` | **Skrip Rekonsiliasi Transaksi & Snapshot Harian `LICENSE_KV` (Skenario G):** Wajib ada sebelum transaksi QRIS pertama masuk di `v1.0.0`. | Sangat Tinggi | Rendah (1 hari) | `v1.0.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Siapkan Konfigurasi Fallback Hosting (Dockerfile / Cloudflare Pages Config):** Mempercepat RTO failover dari 30 menit menjadi $< 10$ menit. | Sedang | Rendah (0,5 hari) | `v0.2.0` |
