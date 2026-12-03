# Operations Runbook — Panduan Operasional Sistem Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-OPS-001` |
| **Versi** | `3.0` (SRE Gold Standard + Synthetic Monitoring & Viral FinOps) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Operasional** | AMATAMA.INC Engineering & Support (`amatama.inc@gmail.com`) |
| **Penulis** | Site Reliability Engineer (SRE) |
| **Reviewer** | Engineering Lead, Product Owner |
| **Referensi Silang** | [API Spec](../08-API-Specification/API-Specification.md) · [Deployment Plan](../12-Deployment-Plan/Deployment-Plan.md) · [DRP](../14-DRP/DRP-Disaster-Recovery-Plan.md) · [User Manual](../16-User-Manual-and-Support-Guide/User-Manual-and-Support-Guide.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Panduan operasional awal dan 6 playbook insiden dasar. |
| `2.0` | `2026-12-03` | SRE `SEV-1..4`, SLI/Alerting thresholds, perintah diagnostik, SOP rotasi secret, jadwal berkala. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Setup Synthetic Uptime Monitoring Gratis/Murah** (UptimeRobot/BetterStack), **Prosedur Proaktif Deteksi Perubahan Skema JSON Meta**, **Panduan FinOps Lonjakan Viral**, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Beban Operasional Ultra-Ringan (`[PRODUCTION]`):** Tanpa database server, rutinitas harian berfokus pada kotak masuk tiket `amatama.inc@gmail.com`, PR Dependabot mingguan, dan skor Speed Insights.
2. **Kesenjangan Monitoring Proaktif:** Saat ini belum ada *external uptime ping* otomatis yang mengirim notifikasi Telegram/Email dalam 1 menit saat situs down; setup **UptimeRobot / BetterStack (Free Tier)** langsung menutup celah ini dalam 10 menit (`P0`).
3. **Risiko Operasional #1:** Perubahan struktur JSON ekspor Instagram oleh Meta atau lonjakan tiket *"hasil 0"* saat trafik viral; diatasi melalui *Monthly Real-ZIP Canary Check* dan *HTML-ZIP Auto-Detector*.
4. **FinOps Viral Safety:** Pemantauan ambang kuota Free Tier (Cloudflare KV 1k writes/hari, Resend 100 email/hari, Vercel Bandwidth/Invocations) mencegah tagihan tak terduga maupun layanan berhenti mendadak saat konten Followins viral di TikTok/Reels.

---

## Daftar Isi
1. [Matriks Severity SRE (`SEV-1`..`SEV-4`) & Eskalasi](#1-matriks-severity-sre-sev-1sev-4--eskalasi)
2. [Synthetic Uptime Monitoring & Threshold Alerting](#2-synthetic-uptime-monitoring--threshold-alerting)
3. [Playbook Penanganan Insiden (`PB-01`..`PB-06`)](#3-playbook-penanganan-insiden-pb-01pb-06)
4. [Prosedur Proaktif Deteksi Perubahan JSON Meta & Panduan FinOps Viral](#4-prosedur-proaktif-deteksi-perubahan-json-meta--panduan-finops-viral)
5. [SOP Rotasi Secret & Jadwal Perawatan Berkala](#5-sop-rotasi-secret--jadwal-perawatan-berkala)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Matriks Severity SRE (`SEV-1`..`SEV-4`) & Eskalasi

```mermaid
flowchart TD
    INC["Insiden Terdeteksi\n(Uptime Alert / Tiket / Speed Insights)"] --> TRI{"Triage Dampak"}
    TRI -->|"Web/Android Down Total\natau Kebocoran Secret"| S1["SEV-1 Critical\nAck < 15m · Resolusi < 1j\nEskalasi: Founder + Eng Lead"]
    TRI -->|"Turnstile / Parser IG\nGagal Massal"| S2["SEV-2 High\nAck < 30m · Resolusi < 4j\nEskalasi: Eng Lead"]
    TRI -->|"Resend Error / False 429 /\nBug Browser Spesifik"| S3["SEV-3 Medium\nAck < 4j · Resolusi < 24j\nEskalasi: Eng / Support"]
    TRI -->|"Typo / Minor UI /\nPertanyaan Individu"| S4["SEV-4 Low\nAck < 24j · Resolusi < 3 Hari\nEskalasi: Support"]
    S1 & S2 --> PM["Wajib Post-Mortem <= 48j (DRP §5)"]
```

*(Selaras batas atas klausul refund **48 jam** pada `/terms`: target resolusi `SEV-1` dijaga $< 1$ jam dan maksimal keras $< 4$ jam.)*

---

## 2. Synthetic Uptime Monitoring & Threshold Alerting

### 2.1 Konfigurasi Synthetic Monitoring (Gratis — UptimeRobot / BetterStack) `[RECOMMENDED UPGRADE — P0]`
Pasang 3 monitor HTTP setiap **5 menit** dengan alert ke **Email `amatama.inc@gmail.com` + Telegram/WhatsApp**:
1. **Monitor Utama:** `GET https://followins.my.id/` — wajib HTTP `200`, mengandung kata `"FOLLOWINS"`, latensi $< 3.000$ ms.
2. **Monitor SEO & PWA:** `GET https://followins.my.id/manifest.webmanifest` — wajib HTTP `200`.
3. **Monitor SSL Expiry:** Alert otomatis **14 hari** sebelum sertifikat TLS kedaluwarsa.

### 2.2 Threshold Alerting Layanan
- **Web 5xx:** Warning $> 1\%$ (5 menit); Kritis $> 5\%$ atau downtime $> 2$ menit.
- **Core Web Vitals (p75):** Warning LCP $> 2,5\text{s}$ / INP $> 200\text{ms}$ / CLS $> 0,1$; Kritis LCP $> 4,0\text{s}$.
- **Turnstile Solve Rate:** Warning $< 85\%$; Kritis $< 60\%$.
- **Resend Kuota & Delivery:** Warning kuota $> 80\%$ atau bounce $> 5\%$; Kritis API `401`/`429`.

---

## 3. Playbook Penanganan Insiden (`PB-01`..`PB-06`)

| ID | Insiden & Severity | Perintah Diagnostik Kunci | Aksi Mitigasi Utama |
|---|---|---|---|
| **PB-01** | CAPTCHA Turnstile Gagal (`SEV-2`) | `curl -s -X POST https://challenges.cloudflare.com/turnstile/v0/siteverify -H "Content-Type: application/json" -d '{"secret":"TEST","response":"TEST"}'` + cek log `verifyTurnstile.ts` | Pastikan `TURNSTILE_SECRET_KEY` terpasang dan hostname produksi terdaftar pada `siteKey` di Cloudflare. |
| **PB-02** | Tiket Bantuan Gagal Kirim (`SEV-3`) | `nslookup -type=TXT followins.app` + cek log `submitTicket.ts` (`MOCK EMAIL SEND`) & Resend Logs | Set `RESEND_API_KEY`, verifikasi SPF/DKIM `followins.app`, cek kuota 100 email/hari. |
| **PB-03** | False-Positive `HTTP 429` (`SEV-3`) | `curl -i https://followins.my.id/` + cek metrik `RATE_LIMIT_KV` | Pulih otomatis $\le 120\text{s}$; naikkan `LIMIT` di `middleware.ts` bila NAT kampus/kantor sering terkena. |
| **PB-04** | Parser Hasil 0/0 (`SEV-2`) | Konfirmasi format **JSON vs HTML** ke user; periksa daftar nama file dalam ZIP sampel | Jika Meta ubah skema JSON, buat `hotfix/ig-parser-schema` pada `src/utils/instagramParser.ts`. |
| **PB-05** | Riwayat Hilang / Storage Penuh (`SEV-4`) | Cek DevTools $\rightarrow$ Application $\rightarrow$ LocalStorage (~5 MB) & `FollowinsDB` | Edukasi penyimpanan lokal; arahkan pakai `AccountSwitcher` (`IndexedDB`) & selesaikan `FollowinsDB v2`. |
| **PB-06** | Android Layar Putih (`SEV-1`) | `curl -I https://followins.my.id/` + cek SSL & DNS | Pulihkan web (DRP Skenario A); Android WebView pulih otomatis tanpa update APK. |

---

## 4. Prosedur Proaktif Deteksi Perubahan JSON Meta & Panduan FinOps Viral

### 4.1 Monthly Real-ZIP Canary Check (Proaktif)
Setiap **tanggal 1 setiap bulan**, salah satu anggota tim melakukan permintaan ekspor resmi Instagram (format JSON) pada akun uji AMATAMA.INC, mengunggahnya ke produksi, dan memastikan: (1) `ownerUsername` terdeteksi, (2) `followers`, `following`, `pendingRequests`, `timeline`, dan `oldestFollowers` terisi akurat. Jika struktur berubah, patch dirilis sebelum laporan massal masuk!

### 4.2 Panduan FinOps Saat Trafik Meledak Viral (10k $\rightarrow$ 100k Kunjungan/Hari)
| Layanan | Batas Free Tier | Pemicu Upgrade Aman | Kontrol Biaya (*Spend Cap*) |
|---|---|---|---|
| **Vercel** | 100 GB Bandwidth / 100k Invocations (Hobby) | Mencapai **70% kuota** | Aktifkan *Spend Management Alert* di Vercel Dashboard; pastikan aset `public/` terkompresi optimal. |
| **Cloudflare KV** | **1.000 writes/hari** (Free) | Trafik > 800 kunjungan/hari | Ganti IP rate limiting KV ke **Cloudflare WAF Rate Limiting Rule** (gratis di dashboard DNS) sebelum naik paket Paid! |
| **Resend** | 100 email/hari · 3.000/bulan (Free) | Tiket > 70/hari | Aktifkan *HTML-ZIP Detector* + *Turnstile di ContactSupportModal* agar spam/tiket berulang turun drastis. |

---

## 5. SOP Rotasi Secret & Jadwal Perawatan Berkala
- **Rotasi Secret (Tiap 6–12 bulan / Insiden `< 15m`):** Buat key baru di Resend/Cloudflare $\rightarrow$ update env hosting $\rightarrow$ redeploy $\rightarrow$ uji fungsional $\rightarrow$ *revoke* key lama.
- **Jadwal:** Harian (Inbox `amatama.inc@gmail.com` & error logs) · Mingguan (Merge Dependabot & cek Speed Insights) · Bulanan (*Real-ZIP Canary Check* & kuota FinOps) · Kuartalan (Audit `TD-01..10` & Lighthouse) · Semesteran (DR Drill).

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Operasional | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Aktifkan Synthetic Uptime Monitoring (UptimeRobot/BetterStack Free):** Deteksi downtime dalam 5 menit + alert Telegram/Email sebelum pengguna komplain. | Sangat Tinggi | Sangat Rendah (15 menit) | Segera |
| `[RECOMMENDED UPGRADE — P1]` | **Pindahkan IP Rate Limit ke Cloudflare WAF Native Rule:** Menghindari habisnya kuota 1.000 KV writes/hari saat situs viral. | Tinggi | Sangat Rendah (30 menit) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Aktifkan Spend Caps & Kuota Alert di Vercel/Cloudflare/Resend:** Melindungi margin operasional saat lonjakan trafik organik tak terduga. | Sedang | Sangat Rendah (30 menit) | `v0.2.0` |
