# Low-Level Design (LLD) — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-LLD-001` |
| **Versi** | `3.0` (Gold Standard — Full Component Inventory + Refactoring Blueprints) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect |
| **Reviewer** | Senior Frontend Engineer, Security Engineer |
| **Referensi Silang** | [SRS](../03-SRS/SRS-Software-Requirement-Specification.md) · [HLD](../05-HLD/HLD-High-Level-Design.md) · [DDD](../07-DDD/DDD-Database-Design-Document.md) · [TDD](../10-TDD/TDD-Technical-Design-Document.md) · [Dev Onboarding](../17-Developer-Onboarding-and-Contributing/Developer-Onboarding-and-Contributing.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Desain detail awal modul inti. |
| `2.0` | `2026-12-03` | Katalog penuh seluruh 33 komponen, Big-O analysis, dan Call-Graph. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Blueprint Refactoring `src/app/page.tsx` (782 baris)** ke `useFollowinsSession` & `useZipAnalysis`, deduplikasi `ZipUploader.tsx`, desain perbaikan presisi untuk `TD-05` & `TD-10` ($O(N^2) \rightarrow O(N)$), dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Inventaris 100% Terpetakan:** Seluruh **33 komponen** di `src/components/`, 5 utilitas di `src/utils/`, 3 Contexts, 1 custom hook (`useUserFilter`), 2 Server Actions, dan 1 Edge Middleware telah diaudit sampai ke baris kode.
2. **Temuan Hot-Spot Pemeliharaan:** `src/app/page.tsx` berukuran **782 baris** karena mencampur orkestrasi sesi, data demo, diffing, `secureCache`, dan seluruh JSX landing/dashboard; selain itu `ZipUploader.tsx` menduplikasi logika validasi + `alert()` di `handleDrop` dan `handleChange`.
3. **Temuan Bottleneck Algoritma (`TD-10`):** Diffing `newUnfollowers` & `kutuLoncat` pada `src/app/page.tsx` baris 331–335 menggunakan `Array.includes()` di dalam `.filter()` dengan kompleksitas **$O(N^2)$**, yang dapat dipercepat menjadi **$O(N)$** dalam 4 baris kode dengan `Set`.
4. **Temuan Bug Minor Siap Fix (`TD-05`):** `HistoryWidget.tsx:23` membaca `parsed[0]` alih-alih `parsed[parsed.length - 1]`; `FollowinsReportPDF.tsx:405,454` memiliki 2 string hardcoded; `AccountSwitcher.tsx:43` memiliki `confirm()` bahasa Inggris hardcoded.

---

## Daftar Isi
1. [Diagram Call-Graph Antar Modul](#1-diagram-call-graph-antar-modul)
2. [Modul Utilitas Inti (`src/utils/`) & Analisis Big-O](#2-modul-utilitas-inti-srcutils--analisis-big-o)
3. [State, Contexts, & Custom Hook (`useUserFilter.ts`)](#3-state-contexts--custom-hook-useuserfilterts)
4. [Katalog Lengkap 33 Komponen (`src/components/`)](#4-katalog-lengkap-33-komponen-srccomponents)
5. [Blueprint Refactoring & Perbaikan Kode Presisi (`TD-05`, `TD-10`, `page.tsx`, `ZipUploader.tsx`)](#5-blueprint-refactoring--perbaikan-kode-presisi-td-05-td-10-pagetsx-zipuploadertsx)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Diagram Call-Graph Antar Modul `[PRODUCTION]`

```mermaid
flowchart LR
    LAY["app/layout.tsx"] --> CTXS["Theme · Language · Support Contexts"]
    LAY --> GLOB["ContactSupportModal · AdBlockDetector · PwaSetup · DummyAd(sticky)"]
    GLOB --> SA_TKT["actions/submitTicket.ts"]

    PAGE["app/page.tsx (782 lines)\nsecureCache + State Machine"] --> HDR["Header -> AccountSwitcher"]
    PAGE --> ZIP["ZipUploader"] --> SA_TS["actions/verifyTurnstile.ts"]
    PAGE --> PAR["utils/instagramParser.ts"] --> CRY["utils/crypto.ts"]
    PAGE --> PERS["utils/storage.ts & utils/indexedDB.ts"]
    PAGE --> CRM["UserTable -> UserListItem & PaywallModal"]
    CRM --> HOOK["hooks/useUserFilter.ts"] --> CRY
    PAGE --> PDF["PDFDownloadModal -> FollowinsReportPDF"] --> CRY
    PAGE --> WID["Charts (5) · Dashboard (5) · Landing (7)"]
```

---

## 2. Modul Utilitas Inti (`src/utils/`) & Analisis Big-O `[PRODUCTION]`

- **`instagramParser.ts` (269 ln):** `parseInstagramZip(file)` membaca ZIP paralel (`Promise.all`), regex `/^followers(_\d+)?\.json$/`, `/^following\.json$/`, profil, dan `/^(pending|recent)_follow_requests\.json$/`, DFS `extractUsersWithTime()`, kalkulasi himpunan $U,N,M$, `timeline`, `cohortData`, `mutualStats` ($\le 86400\text{s}$), `seasonalityData`, top-10 `oldestFollowers`, fallback nama file, dan `obfuscate()`.
- **`crypto.ts` (44 ln):** `XOR_KEY = "F0ll0w1nsS3cR3tK3y"`, `obfuscate` & `deobfuscate` (encodeURIComponent + XOR + Base64).
- **`indexedDB.ts` (129 ln):** `FollowinsDB` v1 / `AccountScans` (`keyPath: 'username'`), CRUD `saveAccountScanToDB`, `getAccountScanFromDB`, `getAllStoredAccounts`, `deleteAccountScanFromDB`.
- **`storage.ts` (151 ln):** `saveHistory` (maks 6), `saveLastScanData`/`getLastScanData`, `getUserLabels`/`saveUserLabel`, `getUnlockedAccounts`/`addUnlockedAccount`, `hasPremiumPlusLicense`/`activatePremiumPlus`.
- **`labelColors.ts`:** Pemetaan semantik kata kunci ke `'blue' | 'purple' | 'slate' | 'rose' | 'teal'`.

### Tabel Kompleksitas Algoritma
| Operasi | Kompleksitas Waktu | Ruang | Status Optimasi |
|---|---|---|---|
| `extractUsersWithTime` (DFS JSON) | $O(J)$ | $O(D + N)$ | Optimal |
| Himpunan $U, N, M$ (`Set.has`) | $O(F + G)$ | $O(F + G)$ | Optimal |
| `mutualStats` (`Map.get`) | $O(F + G + M)$ | $O(F + G)$ | Optimal |
| `oldestFollowers` (sort penuh) | $O(F \log F)$ | $O(F)$ | Memadai (dapat ke $O(F)$ top-10 heap jika perlu) |
| Diffing `newUnfollowers` & `kutuLoncat` (`page.tsx` L331–335) | **$O(U_t \cdot U_{t-1} + U_{\text{new}} \cdot (N_{t-1} + M_{t-1}))$** | $O(U_{\text{new}})$ | **Bottleneck `TD-10` — ubah ke `Set` $O(N)$!** |
| `useUserFilter` (Filter + Search + Sort) | $O(C \log C \cdot L)$ | $O(C)$ | Memoized (`useMemo`) |
| `UserTable` Render DOM | $O(1)$ (20 item/halaman) | $O(1)$ DOM | Optimal |

---

## 3. State, Contexts, & Custom Hook (`useUserFilter.ts`)
- **`useUserFilter.ts` (74 ln):** Input `{ currentList, labels, labelFilter, searchQuery, sortBy, currentTotalCount }`; output `{ filteredList, realFilteredCount, displayList }` (plaintext).
- **`ThemeContext.tsx`:** `{ isDark, toggleTheme }` (`localStorage['theme']`, `mounted` guard).
- **`LanguageContext.tsx`:** `{ language: 'id'|'en', toggleLanguage, t, formatCompactNumber }` (`dictionaries.ts`: 387 ln, ~150 key/bahasa).
- **`SupportContext.tsx`:** `{ isOpen, openSupport, closeSupport }`.

---

## 4. Katalog Lengkap 33 Komponen (`src/components/`)

| Kelompok | Daftar Komponen (Baris) | Ringkasan Perilaku Kritis |
|---|---|---|
| **`/charts` (5)** | `ChartContainer` (33), `GrowthChart` (236), `RelationshipPieChart` (90), `CohortChart` (109), `SeasonalityRadar` (87) | `GrowthChart` 3 mode (`monthly`/`yearly`/`custom`) + stacked `<768px`; `CohortChart` paginasi 10 thn + grouped tablet `768–1023px`; `SeasonalityRadar` filter `all`/tahun; animasi bar `false`. |
| **`/dashboard` (5)** | `MetricCards` (44), `AccountHealthRatio` (77), `HistoryWidget` (114), `NewUnfollowersAlert` (157), `PendingRequests` (88) | `PendingRequests` maks 50 tampil + `<style dangerouslySetInnerHTML>` (L70); `HistoryWidget` baca `parsed[0]` (L23 — `TD-05`); `NewUnfollowersAlert` 3 state visual. |
| **`/ui` (4)** | `ZipUploader` (226), `LoadingScreen` (138), `UserTable` (441), `UserListItem` (139) | `ZipUploader` 9 `alert()` duplikat `handleDrop`/`handleChange`; `UserTable` paginasi 20, in-feed ad tiap 5 item, 4 skeleton dummy; `UserListItem` 100 klik/hari (`sessionStorage`). |
| **`/modals` & `/pdf` (4)** | `PaywallModal` (190), `ContactSupportModal` (186), `PDFDownloadModal` (170), `FollowinsReportPDF` (554) | `PaywallModal` Portal `z-[9999]` simulasi Tahap 4; `PDFDownloadModal` 1 `alert()` (L49); `FollowinsReportPDF` A4 4-kolom dengan 2 string hardcoded (`TD-05`). |
| **`/landing` (7)** | `HowItWorks` (57), `Features` (144), `PrivacySection` (176), `PricingSection` (195), `FAQ` (92), `LoyalFollowers` (98), `MutualStats` (77) | `PrivacySection` auto-accordion 6s; `PricingSection` mobile auto-carousel 3.5s & klaim PDF gratis (`TD-08`); `FAQ` 3 kategori × 3 pertanyaan. |
| **`/layout` & `/shared` (8)** | `Header` (107), `Footer` (62), `LegalPageLayout` (49), `AccountSwitcher` (122), `AdBlockDetector` (99), `DummyAd` (102), `EmailSupportLink` (29), `PwaSetup` (86) | `AccountSwitcher` `confirm()` EN hardcoded (L43); `DummyAd` dengar `premium_plus_activated`; `PwaSetup` register `/sw.js` & 30-day reminder. |

---

## 5. Blueprint Refactoring & Perbaikan Kode Presisi (`[RECOMMENDED UPGRADE]`)

### 5.1 Dekomposisi `src/app/page.tsx` (782 Baris $\rightarrow$ < 250 Baris) `[P1]`
Pecah tanggung jawab monolitik `page.tsx` menjadi 3 modul teruji:
1. **`src/hooks/useFollowinsSession.ts`:** Membungkus `secureCache`, `result`, `isPremium`, `handleUnlock`, `handleRestore`, `handleSwitchAccount`, dan sinkronisasi URL `/dashboard` + Vercel Analytics.
2. **`src/hooks/useZipAnalysis.ts`:** Membungkus `handleFile` (komunikasi ke Web Worker + diffing $O(N)$) dan `handleDemo` (`src/data/demoDataset.ts` dipisah ke file data tersendiri).
3. **`src/components/dashboard/DashboardView.tsx`:** Memisahkan seluruh JSX 180+ baris mode `'done'` dari komponen `Home`.

### 5.2 Optimasi Diffing `TD-10` ($O(N^2) \rightarrow O(N)$) `[P1]`
Pada `src/app/page.tsx` L331–335, ganti lookup array linear:
```ts
const prevUnfSet = new Set(lastScan.unfollowers);
const prevLoyalSet = new Set([...lastScan.fans, ...lastScan.mutuals]);
finalNewUnf = data.unfollowers.filter(u => !prevUnfSet.has(u));
finalKutuLoncat = finalNewUnf.filter(u => prevLoyalSet.has(u));
```

### 5.3 Deduplikasi `ZipUploader.tsx` & Perbaikan `TD-05` `[P0]`
- **Deduplikasi `ZipUploader.tsx`:** Ekstrak `processSelectedFile(file: File)` tunggal yang dipanggil baik oleh `handleDrop` maupun `handleChange`, lalu ganti 9 `alert()` menjadi state `errorMsg` (Inline Alert + Toast).
- **Perbaikan `TD-05`:**
  - `HistoryWidget.tsx:23`: ubah `setHistory(parsed[0])` $\rightarrow$ `setHistory(parsed[parsed.length - 1])`.
  - `FollowinsReportPDF.tsx:405`: ganti teks hardcoded ke `{t.hasNotAccepted}`; baris `454`: ganti `Tahun {year}` ke `{t.yearText(year)}`.
- **Perbaikan `PendingRequests.tsx:70`:** Pindahkan kelas `.custom-scrollbar` ke `src/app/globals.css` agar `<style dangerouslySetInnerHTML>` dapat dihapus demi kompatibilitas CSP ketat.

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade LLD | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Fix Bug `TD-05` (`HistoryWidget` & `FollowinsReportPDF`) + Detektor HTML di `instagramParser.ts`:** Perbaikan cepat bernilai tinggi tanpa risiko regresi. | Tinggi | Sangat Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Deduplikasi `ZipUploader.tsx` & Lokalisasi `AccountSwitcher.tsx:43`:** Ganti 10 `alert()`/`confirm()` menjadi Toast/Modal dwibahasa bersih. | Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Optimasi Diffing `Set` ($O(N)$) (`TD-10`) & Hapus `<style dangerouslySetInnerHTML>`:** Siapkan performa akun > 50k dan CSP ketat. | Sedang | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Modularisasi `src/app/page.tsx` (782 baris $\rightarrow$ hooks + `DashboardView`):** Meningkatkan *maintainability* dan mempermudah *unit testing*. | Sedang | Sedang (1–2 hari) | `v0.2.0` |
