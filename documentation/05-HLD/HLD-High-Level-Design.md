# High-Level Design (HLD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-HLD-001` |
| **Versi** | `3.0` (Gold Standard — As-Built Flows + Error Recovery & Payment Target Flows) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect |
| **Reviewer** | Engineering Lead, Lead UX Designer |
| **Referensi Silang** | [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [LLD](../06-LLD/LLD-Low-Level-Design.md) · [DDD](../07-DDD/DDD-Database-Design-Document.md) · [API Spec](../08-API-Specification/API-Specification.md) · [UI/UX Spec](../09-UI-UX-Specification/UI-UX-Specification.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Dokumentasi awal subsistem dan 4 alur dasar. |
| `2.0` | `2026-12-03` | Penambahan State Machine Diagram, Sequence Diagram 7 alur kritis, & Dependency Failure-Mode Matrix. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Error & Recovery Flow untuk Pengguna Awam** (ZIP HTML, file korup, kuota penuh, offline), **Target Payment & License Verification Sequence Diagram (v1.0)**, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **7 Subsistem Terintegrasi Rapi:** Followins memisahkan tanggung jawab menjadi Security Gate, Client Analytics Engine, Local Persistence, Dashboard/Charts, Mini CRM/Monetization, PDF Reporting, dan Platform/Support.
2. **State Machine Tunggal Tanpa Server Session:** Transisi `idle -> loading -> done` di `src/app/page.tsx` menyatukan 4 pintu masuk (*Upload ZIP*, *Demo Mode*, *Restore Session*, *Switch Account*).
3. **Kesenjangan Alur Pemulihan Pengguna Awam:** Saat ini alur error (mis. ZIP salah format HTML atau kuota `localStorage` penuh) belum memiliki layar pemulihan terarah; dokumen v3.0 menambahkan blueprint *Error & Recovery Flow* untuk diimplementasikan di `v0.2.0`.
4. **Blueprint Alur Pembayaran Komersial:** Menyediakan *Sequence Diagram* end-to-end untuk transaksi QRIS + validasi `LICENSE_KV` sebagai acuan langsung tim pengembang pada rilis `v1.0.0`.

---

## Daftar Isi
1. [Peta 7 Subsistem & State Machine Utama](#1-peta-7-subsistem--state-machine-utama)
2. [Alur Kritis Produksi (`[PRODUCTION]`)](#2-alur-kritis-produksi-production)
3. [Alur Error & Recovery untuk Pengguna Awam (`[RECOMMENDED UPGRADE — P0]`)](#3-alur-error--recovery-untuk-pengguna-awam-recommended-upgrade--p0)
4. [Target Payment & License Verification Flow (`v1.0` — `[RECOMMENDED UPGRADE — P0]`)](#4-target-payment--license-verification-flow-v10--recommended-upgrade--p0)
5. [Dependency & Failure-Mode Matrix](#5-dependency--failure-mode-matrix)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Peta 7 Subsistem & State Machine Utama `[PRODUCTION]`

```mermaid
stateDiagram-v2
    [*] --> Idle: GET "/" atau "/dashboard" (rewrite)
    Idle --> Loading: handleFile(zip) | handleDemo() | handleRestore() | handleSwitchAccount()
    state Loading {
        [*] --> Processing: Terminal 16 baris (500ms/baris)
        Processing --> Ready: Parsing selesai & elapsed >= 8s
    }
    Loading --> Done: Klik "Lanjutkan / Continue" (URL -> /dashboard)
    Done --> Loading: Pilih akun lain di AccountSwitcher
    Done --> Idle: Klik "Kembali ke Beranda" / "Cek Akun Lain"
```

---

## 2. Alur Kritis Produksi (`[PRODUCTION]`)

### 2.1 Unggah ZIP, Turnstile, FingerprintJS, & Analitik
```mermaid
sequenceDiagram
    actor User as Pengguna
    participant UP as ZipUploader.tsx
    participant SA as verifyTurnstile.ts
    participant CF as Cloudflare Turnstile
    participant FP as FingerprintJS + LS
    participant PAR as instagramParser.ts
    participant PAGE as page.tsx
    participant DB as IndexedDB & LS

    User->>CF: Selesaikan widget Turnstile
    CF-->>UP: turnstileToken
    User->>UP: Drop / Pilih .zip (<= 100 MB)
    UP->>SA: verifyTurnstileToken(token)
    SA->>CF: POST /siteverify
    CF-->>SA: { success: true }
    SA-->>UP: { success: true }
    UP->>FP: Cek visitorId (kuota < 20/bulan)
    FP-->>UP: Diizinkan (count + 1)
    UP->>PAGE: onFileSelect(file)
    PAGE->>PAR: parseInstagramZip(file)
    PAR-->>PAGE: ParseResult (XOR+Base64)
    PAGE->>DB: Baca followins_scan_<user> -> hitung newUnfollowers & kutuLoncat
    PAGE->>DB: Simpan history, lastScan, latest_session, & AccountScans (IDB)
    PAGE-->>User: Tombol Lanjutkan aktif -> Dashboard (/dashboard)
```

### 2.2 Multi-Akun, PDF Export, Support Ticket, & AdBlock
- **Switch Account:** `AccountSwitcher` $\rightarrow$ `getAccountScanFromDB(username)` $\rightarrow$ isi ulang `secureCache` & `followins_latest_session` $\rightarrow$ `LoadingScreen` (8s) $\rightarrow$ Dashboard.
- **PDF Export:** `PDFDownloadModal` $\rightarrow$ `pdf(<FollowinsReportPDF />).toBlob()` $\rightarrow$ `URL.createObjectURL` $\rightarrow$ download `Followins_Report_<user>.pdf` $\rightarrow$ `URL.revokeObjectURL`.
- **In-App Support:** `EmailSupportLink` $\rightarrow$ `SupportContext` $\rightarrow$ `ContactSupportModal` $\rightarrow$ `submitTicket(FormData)` $\rightarrow$ Resend API (`amatama.inc@gmail.com`) atau *mock console log*.
- **Paywall & AdBlock:** Pemicu (>250 akun / Sort A-Z / klik profil ke-101) $\rightarrow$ `PaywallModal` (`[SIMULATED/MOCK]`) $\rightarrow$ `handleUnlock()` & event `premium_plus_activated` menyembunyikan seluruh `DummyAd`. `AdBlockDetector` mengecek umpan DOM setelah 500 ms.

---

## 3. Alur Error & Recovery untuk Pengguna Awam (`[RECOMMENDED UPGRADE — P0]`)

Alur terstruktur untuk menggantikan `window.alert()` kasar dan mencegah kebingungan pengguna awam saat terjadi kegagalan:

```mermaid
flowchart TD
    IN["Pengguna Unggah File di ZipUploader"] --> V1{"Ekstensi .zip &\nSize <= 100 MB?"}
    V1 -->|"Tidak"| E1["Inline Toast Error:\nPanduan ukuran/format + tombol Coba Lagi"]
    V1 -->|"Ya"| V2{"Turnstile Valid &\nOnline?"}
    V2 -->|"Timeout / Expired"| E2["Auto-Reset Widget Turnstile +\nToast 'Verifikasi diperbarui, silakan klik lagi'"]
    V2 -->|"Ya"| V3{"Cek Isi ZIP\n(Web Worker)"}
    V3 -->|"Ditemukan *.html tanpa *.json"| E3["Modal Edukasi Visual:\n'Arsip Anda Format HTML!'\n+ GIF 3 Langkah Pilih JSON"]
    V3 -->|"File Korup / Zip Bomb >500MB"| E4["Error Card Ramah:\n'File ZIP rusak/terlalu besar'\n+ tautan Bantuan"]
    V3 -->|"JSON Valid"| OK["Simpan ke IndexedDB v2\n(Tanpa risiko QuotaExceededError LS)\n-> Dashboard"]
```

---

## 4. Target Payment & License Verification Flow (`v1.0` — `[RECOMMENDED UPGRADE — P0]`)

```mermaid
sequenceDiagram
    actor User as Pengguna
    participant UI as PaywallModal.tsx
    participant API as /api/checkout & /api/license/verify
    participant PG as Midtrans / Xendit QRIS
    participant WH as /api/webhooks/payment
    participant LKV as Cloudflare LICENSE_KV
    participant WW as Web Worker (AES-GCM)

    User->>UI: Pilih Premium (Rp 25k) atau Premium+ (Rp 50k)
    UI->>API: POST /api/checkout { tier, ownerUsername, visitorId, email }
    API->>PG: Buat QRIS dinamis
    PG-->>UI: QRIS Code + orderId
    User->>PG: Scan & Bayar QRIS
    PG->>WH: Webhook Paid + HMAC-SHA512 Signature
    WH->>WH: Verifikasi signature & idempotensi orderId
    WH->>LKV: Simpan license:<CODE> { tier, maxDevices, decryptionSalt }
    UI->>API: Poll /api/license/verify { licenseCode, visitorId }
    API->>LKV: Validasi lisensi & ikat visitorId (<= 3 perangkat)
    API-->>UI: { valid: true, decryptionToken }
    UI->>WW: Dekripsi seluruh data tersembunyi + dispatch('premium_plus_activated')
    WW-->>User: 100% Akun Terbuka Aman & Bebas Iklan (jika Pro)
```

---

## 5. Dependency & Failure-Mode Matrix

| Ketergantungan | Mode Kegagalan | Perilaku Aktual `[PRODUCTION]` | Dampak Pengguna |
|---|---|---|---|
| **Cloudflare KV** | Timeout / Tidak terikat | **Fail-Open** (`NextResponse.next()`) | 0 downtime |
| **Cloudflare Turnstile** | Secret kosong / Outage | **Fail-Closed** (`{ success: false }`) | Upload ZIP terblokir; Demo tetap jalan |
| **FingerprintJS** | Diblokir browser privasi | **Fail-Open** (`return true`) | Upload ZIP tetap berjalan |
| **Resend API** | Key kosong / Error 5xx | Mock log (key kosong) / Alert merah (API error) | Tiket gagal sementara; analitik tetap normal |
| **LocalStorage** | Penuh (>5 MB) / Incognito | `try/catch` warning pada `latest_session` | `HistoryWidget` kosong; data aman di `IndexedDB` |
| **IndexedDB** | Diblokir kebijakan browser | Catch error, return `null`/`[]` | `AccountSwitcher` sembunyi; dasbor jalan dari memori |
| **Vercel Analytics** | Diblokir AdBlocker | `try/catch` diam | 0 dampak ke UX |

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade HLD | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Implementasikan Error & Recovery Flow (§3):** Deteksi ZIP HTML, file korup, dan auto-reset Turnstile tanpa memaksa user me-refresh seluruh halaman. | Sangat Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Implementasikan Payment & License Verification Flow (§4):** Mengganti simulasi Tahap 4 menjadi alur QRIS + webhook HMAC + `LICENSE_KV` yang aman. | Sangat Tinggi | Tinggi (3–5 hari) | `v1.0.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Bypass Durasi 8 Detik pada Switch Account & Restore:** Data di `IndexedDB` sudah terparsing; transisi $\le 1$ detik meningkatkan kepuasan pengguna multi-akun secara drastis. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Offline Support Banner:** Deteksi `navigator.onLine` untuk memberi tahu pengguna bahwa *Restore Session* & *Account Switcher* tetap bisa diakses saat koneksi lemah/luring. | Sedang | Rendah (0,5 hari) | `v0.2.0` |
