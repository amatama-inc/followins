# Product Requirement Document (PRD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-PRD-001` |
| **Versi** | `3.0` (Gold Standard — Mainstream UX & Product Excellence) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Produk** | AMATAMA.INC |
| **Penulis** | Senior Product & Growth Strategist |
| **Reviewer** | Founder (AMATAMA.INC), Engineering Lead, Lead UX Designer |
| **Referensi Silang** | [BRD](../01-BRD/BRD-Business-Requirement-Document.md) · [SRS](../03-SRS/SRS-Software-Requirement-Specification.md) · [UI/UX Spec](../09-UI-UX-Specification/UI-UX-Specification.md) · [User Manual](../16-User-Manual-and-Support-Guide/User-Manual-and-Support-Guide.md) · [Arsip PRD Lama](../../docs/PRD.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Dokumentasi fitur produksi awal Followins. |
| `2.0` | `2026-12-03` | Penambahan User Journey Map, Gherkin AC, MoSCoW, Edge Cases, dan temuan `TD-08`/`TD-09`. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, analisis friksi onboarding pengguna awam (detektor otomatis ZIP HTML, pengurangan `alert()`, tutorial 15 detik), spesifikasi konsep fitur viralitas (*Followins Wrapped* & *Account Grade* aman privasi), dan Rekomendasi Upgrade Terprioritas (`P0/P1/P2`). |

---

## Executive Summary
1. **Produk Inti Sudah Matang (`[PRODUCTION]`):** Seluruh alur *privacy-first* (Upload ZIP + Turnstile + FingerprintJS $\rightarrow$ Terminal Loading $\rightarrow$ 11 Widget/Grafik Analitik $\rightarrow$ Mini CRM $\rightarrow$ Multi-Akun IndexedDB $\rightarrow$ Ekspor PDF A4) berjalan stabil di Web, PWA, dan Android.
2. **Hambatan Terbesar Pengguna Awam:** Saat pengguna tidak sengaja mengunduh arsip Instagram dalam format **HTML** (bukan **JSON**), sistem saat ini diam-diam menampilkan `0 Followers / 0 Following`. Penambahan **Detektor Otomatis ZIP HTML** dengan panduan visual adalah peningkatan UX paling berdampak (`P0`).
3. **Polesan Kepercayaan & Konsistensi:** Perlu segera menyelaraskan teks *PricingSection* (`TD-08`), mengganti 10 `alert()`/`confirm()` bawaan browser dengan *Toast/Modal* modern, dan melokalisasi dialog konfirmasi hapus akun di `AccountSwitcher.tsx`.
4. **Pengungkit Retensi & Viralitas:** Fitur *Account Grade* dan *Shareable Wrapped Card* (tanpa membocorkan username orang lain) akan membuat Followins mudah viral di IG Story & TikTok.

---

## Daftar Isi
1. [Visi Produk, Persona, & User Journey Map](#1-visi-produk-persona--user-journey-map)
2. [Daftar User Stories (`US-01`..`US-10`) & Prioritas MoSCoW](#2-daftar-user-stories-us-01us-10--prioritas-moscow)
3. [Spesifikasi Fitur Aktual & Acceptance Criteria (Gherkin)](#3-spesifikasi-fitur-aktual--acceptance-criteria-gherkin)
4. [Audit Friksi Pengguna Awam & Temuan Sinkronisasi Produk](#4-audit-friksi-pengguna-awam--temuan-sinkronisasi-produk)
5. [Matriks Edge Cases Produk](#5-matriks-edge-cases-produk)
6. [Konsep Fitur Viralitas & Adopsi Publik (`[BACKLOG]`)](#6-konsep-fitur-viralitas--adopsi-publik-backlog)
7. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#7-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Visi Produk, Persona, & User Journey Map

### 1.1 Persona Target
- **Rina (Kasual, 22 thn):** Ingin mengecek *unfollowers* & *kutu loncat* di HP secara cepat tanpa takut akun Instagram terkena *banned*.
- **Bima (Kreator, 27 thn):** Memantau rasio kesehatan akun, bulan puncak pertumbuhan, dan merapikan daftar *unfollowers* ribuan akun secara bertahap lewat Mini CRM.
- **Sari (Agensi B2B, 31 thn):** Mengelola banyak akun klien via *Account Switcher* lokal dan mencetak laporan PDF A4 profesional.

### 1.2 User Journey Map (Kondisi Aktual)
```mermaid
flowchart LR
    subgraph S1["1. Discovery & Trust"]
        D1["Temukan via Google SEO\n(ID / EN)"] --> D2["Baca Jaminan 100% Privat\n& How It Works"] --> D3["Coba Live Demo Mode\n(@demo_user)"]
    end
    subgraph S2["2. Upload & Parsing"]
        U1["Selesaikan Cloudflare\nTurnstile"] --> U2["Drop / Pilih .zip\n(<= 100 MB, < 20/bln)"] --> U3["Terminal Loading Screen\n(Min. 8 detik)"]
    end
    subgraph S3["3. Analisis & Mini CRM"]
        A1["Cek KPI, 6 Grafik &\nAlert Kutu Loncat"] --> A2["Filter, Label & Bulk Action\ndi UserTable"] --> A3["Kena Batas 250 / Sort A-Z\n-> PaywallModal"]
    end
    subgraph S4["4. Pelaporan & Retensi"]
        R1["Unduh Laporan\nPDF A4"] --> R2["Pindah Akun Klien via\nAccount Switcher (IDB)"] --> R3["Audit Ulang Bulanan\n(PWA Reminder 30 Hari)"]
    end
    D3 --> U1
    U3 --> A1
    A3 --> R1
```

---

## 2. Daftar User Stories (`US-01`..`US-10`) & Prioritas MoSCoW

| ID | User Story | Terhubung ke | Prioritas | Status |
|---|---|---|---|---|
| **US-01** | Unggah arsip `.zip` resmi Instagram di browser untuk analisis penuh tanpa kirim data ke server. | `BO-01`, `FR-UPL-01..05`, `FR-PAR-01..07` | Must Have | `[PRODUCTION]` |
| **US-02** | Mencoba *Live Demo Mode* (`@demo_user`) sebelum mengunduh ZIP asli dari Instagram. | `BO-02`, `FR-SYS-06`, `E2E-02` | Must Have | `[PRODUCTION]` |
| **US-03** | Mengubah mode tampilan **Public / Private** untuk menyesuaikan istilah (*Penyusup/Lurkers*, *Mencurigakan*). | `BO-05`, `FR-CRM-01` | Should Have | `[PRODUCTION]` |
| **US-04** | Membandingkan pemindaian lintas waktu untuk mendeteksi **New Unfollowers** & **Kutu Loncat**, serta memulihkan sesi dari `HistoryWidget`. | `BO-05`, `FR-HIS-01..02` | Must Have | `[PRODUCTION]` |
| **US-05** | Mengelola daftar akun dengan Mini CRM (3 tab, search, filter label, label warna otomatis, bulk action, progres beres-beres, paginasi 20). | `BO-05`, `FR-CRM-01..02` | Must Have | `[PRODUCTION]` |
| **US-06** | Menyimpan, beralih, dan menghapus beberapa akun Instagram di perangkat via `AccountSwitcher` (`IndexedDB`). | `BO-05`, `FR-HIS-03..04` | Must Have | `[PRODUCTION]` |
| **US-07** | Mengekspor laporan analitik menjadi PDF A4 terlokalisasi (`Followins_Report_<user>.pdf`). | `BO-05`, `FR-PDF-01..03` | Should Have | `[PRODUCTION]` |
| **US-08** | Upgrade ke **Premium (Rp 25k/akun)** atau **Premium+ (Rp 50k/tahun, bebas iklan & multi-akun)**. | `BO-03`, `FR-CRM-03..06` | Must Have | `[SIMULATED/MOCK]` |
| **US-09** | Mengganti bahasa (`ID`/`EN`), tema (Terang/Gelap), instal PWA/Android, dan menerima pengingat 30 hari. | `BO-02`, `FR-SYS-02..03` | Should Have | `[PRODUCTION]` |
| **US-10** | Mengirim tiket bantuan langsung lewat `ContactSupportModal` (Resend). | `BO-06`, `FR-SYS-01` | Should Have | `[PRODUCTION]` |

---

## 3. Spesifikasi Fitur Aktual & Acceptance Criteria (Gherkin)

### 3.1 Gerbang Unggah, Demo, & Dasbor (`US-01`..`US-04`) `[PRODUCTION]`
```gherkin
Scenario: Unggah ZIP valid & zero-network privacy
  Given pengguna di "/" dengan token Turnstile valid dan kuota perangkat < 20/bulan
  When pengguna mengunggah arsip ".zip" Instagram <= 100 MB (format JSON)
  Then verifyTurnstileToken mengembalikan { success: true }
  And 0 byte isi ZIP dikirim ke server
  And LoadingScreen tampil minimal 8 detik sebelum tombol Lanjutkan aktif
  And URL diperbarui menjadi "/dashboard" dengan 11 komponen analitik terisi.

Scenario: Live Demo Mode instan
  Given pengguna di halaman utama
  When pengguna klik "Lihat Contoh Hasil (Demo)"
  Then dataset "@demo_user" dimuat, disimpan ke followins_latest_session & IndexedDB
  And banner Mode Demo tampil bersama 42 unfollowers, 128 fans, 350 mutuals.
```

### 3.2 Mini CRM, Paywall, Multi-Akun, PDF, & Support (`US-05`..`US-10`)
```gherkin
Scenario: Pembatasan Freemium & Aktivasi Premium+
  Given pengguna gratis memiliki > 250 unfollowers
  When dasbor dirender
  Then React state hanya menyimpan 250 item + 4 baris Skeleton Dummy
  And memilih Sort A-Z atau klik profil unik ke-101 hari ini membuka PaywallModal
  When pengguna mengaktifkan Premium+ (simulasi Tahap 4)
  Then seluruh daftar dipulihkan dari secureCache dan event "premium_plus_activated" menyembunyikan seluruh DummyAd.

Scenario: Ekspor PDF A4 & In-App Support
  Given pengguna klik "Simpan PDF"
  Then PDFDownloadModal menghasilkan Blob PDF A4 lokal (Gratis: maks 250 baris; Premium: 250 / setengah / semua) dengan username plaintext.
  Given pengguna mengirim form di ContactSupportModal dengan email & pesan valid
  Then submitTicket mengirim email ke amatama.inc@gmail.com (atau mock log jika RESEND_API_KEY kosong).
```

---

## 4. Audit Friksi Pengguna Awam & Temuan Sinkronisasi Produk

Audit Fase 1 mengungkap **5 titik friksi nyata** yang paling menghambat adopsi khalayak ramai:
1. **Tidak Ada Deteksi ZIP Format HTML:** Jika pengguna awam memilih format **HTML** di Instagram, `instagramParser.ts` mengabaikan `.html` dan langsung menampilkan dasbor `0 Followers / 0 Following` tanpa penjelasan apa yang salah.
2. **Dialog `alert()` / `confirm()` Kasar (10 lokasi):** 9 `alert()` di `ZipUploader.tsx`, 1 `alert()` di `PDFDownloadModal.tsx`, dan 1 `confirm('Delete this account data from device?')` berbahasa Inggris hardcoded di `AccountSwitcher.tsx`.
3. **Kontradiksi Harga vs Fitur PDF (`TD-08`):** `PricingSection.tsx` baris 102 menulis *"Tidak Bisa Ekspor PDF"* untuk paket Gratis, sementara `PDFDownloadModal.tsx` mengizinkan 250 baris gratis.
4. **Tutorial `HowItWorks.tsx` Hanya Teks Statis:** Pengguna non-teknis di HP sering bingung menemukan menu *Accounts Center $\rightarrow$ Download your information $\rightarrow$ Format JSON* di Instagram tanpa cuplikan visual/GIF.
5. **Jeda Wajib 8 Detik di `LoadingScreen` untuk Switch Account & Restore:** Bahkan saat memulihkan sesi yang sudah diparsing di `IndexedDB`/`LocalStorage`, pengguna tetap menunggu 8 detik (`setTimeout(..., 8000)` di `page.tsx` baris 133 & 199), yang terasa lambat bagi agensi yang sering berpindah akun klien.

---

## 5. Matriks Edge Cases Produk
| Edge Case | Perilaku Aktual `[PRODUCTION]` |
|---|---|
| ZIP tanpa `personal_information.json` | Fallback regex dari `file.name` (`instagram-<user>-...` / `<user>_20XX...`) $\rightarrow$ fallback `'my_account'`. |
| Multi-file `followers_1.json`, `followers_2.json` | Digabung paralel lewat regex `/^followers(_\d+)?\.json$/`. |
| `following === 0` | `AccountHealthRatio` & PDF menetapkan `ratio = followers` (aman dari `NaN`/`Infinity`). |
| `localStorage` penuh (~5 MB) | `try/catch` warning pada `followins_latest_session`; data tetap aman di `IndexedDB`. |
| `FingerprintJS` gagal muat | Kebijakan *fail-open* (`return true`) agar pengguna sah tidak terblokir. |
| Safari/Firefox tanpa `periodicSync` | Fallback `checkLocalReminder()` berbasis `followins_last_visit` saat kunjungan $> 30$ hari. |

---

## 6. Konsep Fitur Viralitas & Adopsi Publik (`[BACKLOG]`)
Dirancang agar aman privasi (**tanpa menampilkan username orang lain**) dan mudah dibagikan:
- **Account Health Grade (`S / A / B / C`):** Skor ringkas berbasis rasio *followers/following*, persentase mutuals, dan loyalitas kohort.
- **Followins Wrapped (Kartu Vertikal 9:16 untuk IG Story / TikTok):** Menghasilkan gambar PNG sisi klien via Canvas/SVG berisi angka agregat + lencana (*"94% Mutuals Setia! Hanya 3 Kutu Loncat bulan ini — Cek aman tanpa password di followins.my.id"*).
- **White-Label Agency PDF:** Input opsional *Nama Agensi & Upload Logo Lokal* di `PDFDownloadModal` khusus pengguna **Premium+**.

---

## 7. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Produk | Impact | Effort | Target Rilis |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Smart HTML-ZIP Detector & Guided Error Recovery:** Deteksi file `*.html` di dalam ZIP pada `instagramParser.ts` dan tampilkan modal edukasi visual *"Arsip Anda berformat HTML — ikuti 3 langkah ini untuk mengunduh format JSON"*. | Sangat Tinggi | Sangat Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Selaraskan `PricingSection.tsx` (`TD-08`) & Bug `HistoryWidget` (`TD-05`):** Samakan klaim PDF gratis dan perbaiki `parsed[0]` $\rightarrow$ `parsed[parsed.length - 1]` agar riwayat menampilkan scan terbaru. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Percepat Switch Account & Restore (`handleSwitchAccount` / `handleRestore`):** Kurangi durasi tunggu dari 8 detik menjadi 1–2 detik (atau instan bagi Premium/Premium+) agar agensi multi-akun jauh lebih produktif. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Ganti 10 `alert()`/`confirm()` dengan Toast & Custom Confirm Modal Dwibahasa:** Hilangkan dialog browser kaku dan lokalisasi konfirmasi hapus akun di `AccountSwitcher.tsx`. | Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Panduan Visual/GIF 15 Detik di `HowItWorks.tsx`:** Tambahkan cuplikan langkah nyata memilih **Format: JSON** di aplikasi Instagram. | Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P2]` | **Followins Wrapped & Account Grade Card:** Generator gambar PNG 9:16 client-side untuk mendorong penyebaran organik. | Tinggi | Sedang (2–3 hari) | `v2.0.0` |
