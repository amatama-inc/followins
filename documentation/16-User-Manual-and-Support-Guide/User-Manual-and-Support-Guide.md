# User Manual & Support Knowledge Base — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-USR-001` |
| **Versi** | `3.0` (Gold Standard — Beginner-Friendly Guide & Complete L1 Support Playbook) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Product & Customer Support (`amatama.inc@gmail.com`) |
| **Penulis** | Technical Writer & Customer Support Lead |
| **Reviewer** | Product Owner, Lead UX Designer |
| **Referensi Silang** | [PRD](../02-PRD/PRD-Product-Requirement-Document.md) · [UI/UX Spec](../09-UI-UX-Specification/UI-UX-Specification.md) · [Operations Runbook](../13-Operations-Runbook/Operations-Runbook.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `2.0` | `2026-12-03` | Rilis perdana panduan pengguna akhir & 3 makro balasan L1 Support. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Panduan 5 Detik Membedakan ZIP JSON vs HTML**, Tips Keamanan Akun Instagram untuk pemula, **3 Makro Support Tambahan** (Hapus Data Pribadi, PDF di iOS/WebView, & Multi-Akun Agensi), serta Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Ramah Pengguna Awam:** Panduan ini disusun dengan bahasa sehari-hari untuk menghilangkan kebingungan terbesar pengguna Instagram saat mengunduh arsip resmi `.zip` dari *Accounts Center*.
2. **Solusi Masalah #1 (HTML vs JSON):** Menyertakan *Tes 5 Detik* agar pengguna bisa langsung memastikan file ZIP mereka sudah berformat **JSON** sebelum diunggah ke Followins.
3. **6 Makro Balasan L1 Support Siap Pakai:** Memangkas waktu penanganan tiket di `amatama.inc@gmail.com` hingga $< 2$ menit per tiket untuk 6 kategori keluhan terbanyak.
4. **Rekomendasi Self-Service:** Menanamkan isi panduan & FAQ ini langsung ke dalam *in-app modal* (`HowItWorks` + *HTML-ZIP Detector*) akan memangkas volume tiket bantuan hingga $> 70\%$.

---

## Daftar Isi
1. [Alur Cepat Pengguna (Quick Start)](#1-alur-cepat-pengguna-quick-start)
2. [Cara Unduh ZIP Instagram (Format JSON) & Tes 5 Detik JSON vs HTML](#2-cara-unduh-zip-instagram-format-json--tes-5-detik-json-vs-html)
3. [Panduan Fitur Followins & Tips Keamanan Akun Instagram](#3-panduan-fitur-followins--tips-keamanan-akun-instagram)
4. [FAQ Self-Service Pengguna](#4-faq-self-service-pengguna)
5. [L1 Customer Support Playbook — 6 Makro Balasan Cepat](#5-l1-customer-support-playbook--6-makro-balasan-cepat)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Alur Cepat Pengguna (Quick Start)

```mermaid
flowchart LR
    S1["1. Accounts Center IG\n-> Download Information"] --> S2["2. Centang 'Followers &\nFollowing' + Format JSON"]
    S2 --> S3["3. Unduh File .zip\nke HP / Laptop"]
    S3 --> S4["4. Buka Followins &\nSelesaikan CAPTCHA"]
    S4 --> S5["5. Unggah .zip Lokal\n(0 Data ke Server)"]
    S5 --> S6["6. Cek Unfollowers,\nKutu Loncat & Unduh PDF"]
```

*(Belum punya file ZIP? Klik **"Lihat Contoh Hasil (Demo)"** di halaman depan untuk langsung mencoba dasbor `@demo_user`!)*

---

## 2. Cara Unduh ZIP Instagram (Format JSON) & Tes 5 Detik JSON vs HTML

### 2.1 Langkah Singkat di Aplikasi Instagram
1. Profil Instagram $\rightarrow$ menu **≡** $\rightarrow$ **Accounts Center (Pusat Akun)** $\rightarrow$ **Your information and permissions**.
2. Pilih **Download your information** $\rightarrow$ **Download or transfer information** $\rightarrow$ pilih akun Anda $\rightarrow$ **Some of your information**.
3. Centang **Followers and following** (opsional: *Personal information*) $\rightarrow$ **Download to device**.
4. Atur 3 setelan wajib: **Date range = All time** · **Format = `JSON`** *(JANGAN HTML!)* · **Media quality = Low**.
5. Ketuk **Create files**, tunggu notifikasi Instagram (5–15 menit), lalu unduh file `.zip`.

### 2.2 Tes 5 Detik: Apakah File ZIP Saya Sudah Benar (JSON)?
Jika Anda mengintip isi file `.zip` di *File Manager* (folder `connections/followers_and_following/`):
- **BENAR (`JSON`):** Nama file berakhiran **`.json`** (contoh: `followers_1.json`, `following.json`). Langsung unggah file `.zip`-nya (jangan diekstrak manual!).
- **SALAH (`HTML`):** Nama file berakhiran **`.html`** (contoh: `followers_1.html`, `following.html`). Ulangi langkah 2.1 dan pastikan opsi **Format** diubah ke **JSON**.

---

## 3. Panduan Fitur Followins & Tips Keamanan Akun Instagram
- **Unggah & Keamanan:** Selesaikan centang *Cloudflare Turnstile*, lalu pilih `.zip` (maks. 100 MB, kuota 20×/bulan/perangkat).
- **Mode Publik vs Mode Private:** Klik tombol *Mode Private* di atas dasbor jika akun Anda dikunci (*private*) agar label berubah menjadi **Penyusup / Lurkers** & **Mencurigakan**.
- **Deteksi Unfollowers Baru & Kutu Loncat:** Pindai ulang bulan berikutnya di browser yang sama agar Followins otomatis menyoroti siapa saja yang baru *unfollow*.
- **Mini CRM:** Cari username, filter label, klik ikon **Tag** untuk memberi label warna otomatis (*Teman*, *Keluarga*, *Abaikan*, *Unfollow*), atau centang banyak akun untuk *Bulk Label*.
- **Multi-Akun & Ekspor PDF:** Ganti profil klien lewat dropdown **`@username`** di Header (`Account Switcher`) dan klik **Simpan PDF** untuk mencetak laporan A4 (`Followins_Report_<user>.pdf`).
- **Tips Keamanan Akun Instagram:** Jangan pernah melakukan *unfollow* massal terlalu cepat di aplikasi Instagram (batasi wajar, mis. $\le 20\text{–}30$ akun/jam) agar tidak terkena *Action Block* dari algoritma anti-spam Instagram.

---

## 4. FAQ Self-Service Pengguna
- **Aman dari banned?** Ya, 100% aman — tanpa password, tanpa login IG, tanpa upload ke server.
- **Kenapa hasil 0/0?** Hampir pasti arsip diunduh dalam format **HTML** bukan **JSON** (cek Bagian 2.2).
- **Bisa instal di HP?** Ya — via **Add to Home Screen (PWA)** di Chrome/Safari atau aplikasi Android `app.followins.mobile`.
- **Kenapa muncul batas 250 akun & 100 klik profil/hari?** Itu adalah batas versi Gratis; versi Premium/Premium+ membuka 100% daftar dan fitur sortir A-Z/Z-A.

---

## 5. L1 Customer Support Playbook — 6 Makro Balasan Cepat (`amatama.inc@gmail.com`)

| No | Kasus Tiket | Ringkasan Makro Balasan L1 (Target SLA $\le 24$ Jam) |
|---:|---|---|
| **1** | **Hasil 0 Followers / Salah Format HTML** | Jelaskan perbedaan `.html` vs `.json`, kirim 4 langkah singkat pilih **Format = JSON** + **Date range = All time**; minta daftar nama file (bukan isi) jika masih 0. |
| **2** | **Gagal CAPTCHA Turnstile / Upload Macet** | Minta *refresh* halaman agar token baru terbit, cek ukuran $\le 100$ MB, dan matikan sementara VPN / Private DNS / AdBlocker yang memblokir `challenges.cloudflare.com`. |
| **3** | **Pertanyaan Pembayaran / Simulasi Paywall** | Jelaskan transparan bahwa tombol pembayaran saat ini masih tahap simulasi (tidak ada dana terpotong) menjelang peluncuran QRIS resmi `v1.0.0`. |
| **4** | **Permintaan Hapus Data Pribadi (`UU PDP`)** | Jelaskan 0 data Instagram tersimpan di server kami; arahkan klik ikon **Sampah** di dropdown *Account Switcher* + *Clear Site Data* browser. Konfirmasi penghapusan email tiket dari inbox jika diminta. |
| **5** | **PDF Tidak Terunduh di iOS Safari / Android WebView** | Minta pengguna membuka situs lewat **Safari / Chrome terbaru** (bukan *in-app browser* Instagram/TikTok yang memblokir *Blob download*), lalu klik *Simpan PDF* kembali. |
| **6** | **Panduan Agensi Multi-Akun** | Arahkan mengunggah ZIP tiap klien satu per satu pada browser yang sama; seluruh profil tersimpan di *Account Switcher* (`IndexedDB`) untuk berpindah instan dan mencetak laporan PDF A4 tiap klien. |

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Panduan & Dukungan | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **In-App Browser Warning Banner:** Deteksi *User-Agent* in-app browser Instagram/TikTok (`Instagram`, `Musical_ly`, `FBAN`) dan tampilkan tombol *"Buka di Chrome/Safari agar upload ZIP & download PDF lancar"*. | Sangat Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Embed Tutorial Visual 15 Detik & Checklist JSON di `HowItWorks.tsx`:** Menurunkan tiket "hasil 0" hingga $> 70\%$. | Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P2]` | **Halaman `/help` atau Modal FAQ Interaktif dengan Pencarian:** Memudahkan pengguna menemukan solusi mandiri tanpa menunggu balasan email. | Sedang | Rendah (1 hari) | `v1.0.0` |
