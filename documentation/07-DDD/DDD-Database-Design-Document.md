# Database Design Document (DDD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-DDD-001` |
| **Versi** | `3.0` (Gold Standard — Client Storage v1 + Target `FollowinsDB v2` & Commercial KV) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect |
| **Reviewer** | Engineering Lead, Security Engineer |
| **Referensi Silang** | [SAD](../04-SAD/SAD-Software-Architecture-Document.md) · [LLD](../06-LLD/LLD-Low-Level-Design.md) · [API Spec](../08-API-Specification/API-Specification.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Skema dasar IndexedDB, LocalStorage, SessionStorage, dan Cloudflare KV. |
| `2.0` | `2026-12-03` | Penambahan payload JSON riil, proyeksi kapasitas 1k–100k akun, dan migrasi `DB_VERSION`. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Desain Skema `FollowinsDB v2`** (memindahkan `scan` & `labels` dari `LocalStorage` ke `IndexedDB` agar akun 100k+ bebas `QuotaExceededError`), spesifikasi **Backup/Restore `.followins.json` lokal**, skema lengkap `LICENSE_KV` & tabel transaksi komersial, serta Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Zero-Server-PII (`[PRODUCTION]`):** Seluruh data pengikut Instagram hanya hidup di `IndexedDB` (`FollowinsDB v1`), `LocalStorage`, dan `SessionStorage` perangkat pengguna; Edge server hanya menyimpan counter IP sementara di `Cloudflare KV` (TTL 120 detik).
2. **Batas Kritis Akun Besar (50k–100k+ Followers):** Saat ini `followins_latest_session` dan `followins_scan_<username>` ditulis ke `LocalStorage` (~5 MB limit) sehingga akun $> 50.000$ followers berisiko memicu `QuotaExceededError`.
3. **Solusi Permanen (`FollowinsDB v2`):** Memindahkan snapshot pembanding (`ScanSnapshots`) dan label CRM (`UserLabels`) sepenuhnya ke `IndexedDB`, menyisakan hanya preferensi ringan (`theme`, `app-language`, `followins_history`) di `LocalStorage`.
4. **Portabilitas Pengguna:** Menambahkan fitur ekspor/impor file backup lokal `.followins.json` memecahkan keluhan utama pengguna yang berganti HP atau membersihkan cache browser tanpa melanggar prinsip 0-server-storage.

---

## Daftar Isi
1. [ERD Penyimpanan Aktual (`v0.1.0` — As-Built)](#1-erd-penyimpanan-aktual-v010--as-built)
2. [Skema Aktual IndexedDB, LocalStorage, SessionStorage, & Cloudflare KV](#2-skema-aktual-indexeddb-localstorage-sessionstorage--cloudflare-kv)
3. [Estimasi Ukuran Penyimpanan (1k / 10k / 50k / 100k Akun)](#3-estimasi-ukuran-penyimpanan-1k--10k--50k--100k-akun)
4. [Desain Target `FollowinsDB v2` & Strategi Migrasi (`[RECOMMENDED UPGRADE — P1]`)](#4-desain-target-followinsdb-v2--strategi-migrasi-recommended-upgrade--p1)
5. [Spesifikasi Backup/Restore Lokal `.followins.json` & Skema Komersial (`LICENSE_KV`)](#5-spesifikasi-backuprestore-lokal-followinsjson--skema-komersial-license_kv)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. ERD Penyimpanan Aktual (`v0.1.0` — As-Built) `[PRODUCTION]`

```mermaid
erDiagram
    INDEXEDDB_AccountScans {
        string username PK "ownerUsername"
        number lastScanDate "Epoch ms"
        json data "ParseResult penuh"
        string[] newUnfollowers "XOR+Base64"
        string[] kutuLoncat "XOR+Base64"
        boolean isFirstScan
    }
    LOCALSTORAGE_Keys {
        string followins_history "HistoryRecord[] maks 6"
        string followins_latest_session "ParseResult + diff"
        string followins_scan_user "LastScanData"
        string followins_labels_user "Record obfuscated->label"
        string followins_unlocked_accounts "string[]"
        string followins_premium_plus "true"
        string f_limit_visitorId "Base64(XOR42 count,month)"
        string followins_last_visit "Epoch ms"
        string theme "dark | light"
        string app_language "id | en"
    }
    SESSIONSTORAGE_Clicks {
        string key PK "followins_clicked_users_YYYY-MM-DD"
        string[] clickedUsers "Plaintext maks 100 gratis"
    }
    CLOUDFLARE_KV {
        string key PK "ratelimit:<ip>:<windowMinute>"
        string count "1..60 (TTL 120s)"
    }
    INDEXEDDB_AccountScans ||--o| LOCALSTORAGE_Keys : "berbagi ownerUsername"
```

---

## 2. Skema Aktual IndexedDB, LocalStorage, SessionStorage, & Cloudflare KV `[PRODUCTION]`

### 2.1 `IndexedDB` (`FollowinsDB` v1 / `AccountScans`, `src/utils/indexedDB.ts`)
Contoh payload riil `StoredAccount`:
```json
{
  "username": "demo_user",
  "lastScanDate": 1796254975355,
  "isFirstScan": false,
  "newUnfollowers": ["M15eK1s..."],
  "kutuLoncat": ["M15eK1s..."],
  "data": {
    "ownerUsername": "demo_user",
    "unfollowers": ["M15eK1s..."],
    "fans": ["IC9f..."],
    "mutuals": ["Kz8a..."],
    "totalUnfollowersCount": 42,
    "totalFansCount": 128,
    "totalMutualsCount": 350,
    "followersCount": 478,
    "followingCount": 392,
    "timeline": [{ "date": "2025-12", "followers": 55, "following": 30 }],
    "cohortData": [{ "year": "2025", "fans": 63, "mutuals": 100, "unfollowers": 5 }],
    "mutualStats": { "youFirst": 120, "themFirst": 180, "sameDay": 50 },
    "seasonalityData": [{ "month": "Des", "followers": 105 }],
    "oldestFollowers": [{ "username": "NTk8...", "timestamp": 1546300800 }],
    "pendingRequests": [{ "username": "NjE1...", "timestamp": 1672531200 }]
  }
}
```

### 2.2 Ringkasan Storage Lainnya
- **`LocalStorage` (`storage.ts`, `page.tsx`, `ZipUploader.tsx`, `PwaSetup.tsx`, Contexts):** 10 pola key aktif (`followins_history` maks 6 entri, `followins_latest_session`, `followins_scan_<user>`, `followins_labels_<user>`, `followins_unlocked_accounts`, `followins_premium_plus`, `btoa("f_limit_"+visitorId)`, `followins_last_visit`, `theme`, `app-language`).
- **`SessionStorage` (`UserListItem.tsx`):** `followins_clicked_users_<YYYY-MM-DD>` menyimpan daftar plaintext username unik (batas 100 untuk gratis).
- **`Cloudflare KV` (`middleware.ts`):** `ratelimit:<ip>:<windowMinute>` (`expirationTtl: 120`).

---

## 3. Estimasi Ukuran Penyimpanan (1k / 10k / 50k / 100k Akun)

Rata-rata 1 username terobfuskasi JSON $\approx 26\text{ byte}$:

| Total Akun (`Followers + Following`) | Ukuran `ParseResult` | Ukuran `followins_scan_*` | Risiko `LocalStorage` (~5 MB) | Status `IndexedDB` |
|---|---:|---:|---|---|
| **1.000** (Kasual) | ~35 KB | ~28 KB | Aman (~1%) | Sangat Aman |
| **10.000** (Kreator) | ~290 KB | ~260 KB | Aman (~11% utk 1 akun) | Sangat Aman |
| **50.000** (Influencer) | ~1,4 MB | ~1,3 MB | **Kuning:** 1 akun = ~2,7 MB; 2 akun memicu `QuotaExceededError` | Aman |
| **100.000+** (Brand/Selebriti) | ~2,8+ MB | ~2,6+ MB | **Merah:** Melampaui batas 5 MB! | Aman (wajib migrasi `FollowinsDB v2`) |

---

## 4. Desain Target `FollowinsDB v2` & Strategi Migrasi (`[RECOMMENDED UPGRADE — P1]`)

Untuk menghilangkan risiko `QuotaExceededError` pada akun besar dan mendukung *Time-Machine Diffing* di masa depan:
1. Naikkan `DB_VERSION = 2` pada `src/utils/indexedDB.ts`.
2. Tambah 2 Object Store baru di `onupgradeneeded` (mempertahankan `AccountScans` bagi `oldVersion < 1`):
   - **`ScanSnapshots`:** `keyPath: 'id'` (`"<username>:<timestamp>"`), index `by_username` (`username`) — menggantikan `localStorage['followins_scan_<user>']` sekaligus menyimpan hingga 12 riwayat bulanan per akun!
   - **`UserLabels`:** `keyPath: 'ownerUsername'` (`{ ownerUsername, labels: Record<string, string>, updatedAt }`) — menggantikan `localStorage['followins_labels_<user>']` agar ribuan label CRM tetap aman dan terhapus atomik bersama akun (`CG-04`).
3. Simpan hanya pointer ringan `followins_last_active_username` di `LocalStorage` (menggantikan dump JSON besar `followins_latest_session`).

---

## 5. Spesifikasi Backup/Restore Lokal `.followins.json` & Skema Komersial (`LICENSE_KV`)

### 5.1 Format Ekspor/Impor Backup Lokal (`[RECOMMENDED UPGRADE — P1]`)
```json
{
  "schemaVersion": "1.0",
  "exportedAt": "2026-12-03T07:00:00.000Z",
  "app": "followins",
  "accounts": [ /* array StoredAccount dari IndexedDB */ ],
  "labels": { "my_account": { "M15eK1s...": "Teman" } }
}
```

### 5.2 Skema Server Komersial (`v1.0` — `[RECOMMENDED UPGRADE — P0]`)
- **Cloudflare KV `LICENSE_KV`:**
  - Key: `license:<UPPERCASE_CODE>` (mis. `license:FLW-PRO-9X4K-2M8P`)
  - Value: `{"tier":"premium+","orderId":"ORD-20261203-001","active":true,"createdAt":1796254975000,"expiresAt":1827790975000,"devices":["fp_1"],"maxDevices":3,"decryptionSalt":"<hex-256bit>"}`
- **Tabel Transaksi (`orders`, PostgreSQL/D1 via `DATABASE_URL`):**
  - `order_id (PK)`, `tier ('premium'|'premium+')`, `amount_idr (INT)`, `owner_username_hash (TEXT)`, `payment_status ('PENDING'|'PAID'|'EXPIRED'|'REFUNDED')`, `gateway_tx_id (UNIQUE)`, `license_code (INDEX)`, `created_at`, `paid_at`. *(Catatan: `owner_username_hash` memakai SHA-256 sehingga server tetap tidak menyimpan username plaintext!)*

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade Data & Storage | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Hapus Tuntas Data Lokal saat Delete Akun (`CG-04`):** Saat `AccountSwitcher` menghapus akun di IndexedDB, hapus juga `followins_scan_<user>` & `followins_labels_<user>` di `localStorage` + bungkus `saveLastScanData()` dengan `try/catch` (`TD-10`). | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Migrasi ke `FollowinsDB v2`:** Pindahkan `followins_latest_session`, `followins_scan_*`, dan `followins_labels_*` ke IndexedDB agar akun 100k+ followers 100% bebas error kuota. | Tinggi | Sedang (1–2 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Fitur Export/Import Backup `.followins.json`:** Memudahkan pengguna memindahkan label CRM & riwayat audit antar HP/laptop tanpa server cloud. | Sedang | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Implementasi `LICENSE_KV` & Tabel `orders` (dengan Hash Username):** Menjaga prinsip Zero-PII bahkan saat pembayaran QRIS aktif. | Sangat Tinggi | Sedang (2 hari) | `v1.0.0` |
