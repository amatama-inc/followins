# Test Plan — Strategi Pengujian Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-TST-001` |
| **Versi** | `3.0` (ISTQB Gold Standard + Mainstream Usability & Mobile Matrix) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC QA & Engineering |
| **Penulis** | Lead QA Engineer & Lead UX Designer |
| **Reviewer** | Engineering Lead, Security Engineer |
| **Referensi Silang** | [PRD](../02-PRD/PRD-Product-Requirement-Document.md) · [SRS](../03-SRS/SRS-Software-Requirement-Specification.md) · [TDD](../10-TDD/TDD-Technical-Design-Document.md) · [Deployment Plan](../12-Deployment-Plan/Deployment-Plan.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Rangkuman suite Playwright aktual dan 12 skenario manual awal. |
| `2.0` | `2026-12-03` | Standar ISTQB: piramida QA, matriks `E2E-01..03`, `SEC-01..03`, `TC-01..14`, `UT-01..05`, & Go/No-Go. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Strategi Usability Testing 5 Pengguna Awam**, **Cross-Device Mobile QA Matrix** (Android 4 GB, Safari iOS, Desktop, WebView), contoh konkret **Fixture ZIP & Skrip Tes Parser**, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Fondasi Otomasi Sudah Ada (`[PRODUCTION]`):** GitHub Actions menjalankan Gitleaks, ESLint, dan Next Build; Playwright memiliki 6 kasus uji E2E & Security (`E2E-01..03`, `SEC-01..03`).
2. **Celah Otomasi Terbesar (`TD-03`):** Playwright belum dijalankan otomatis di CI dan belum ada *unit test* (Vitest) untuk `instagramParser.ts`, padahal parser adalah mesin inti yang paling rentan terhadap perubahan format JSON Meta.
3. **Kesiapan Khalayak Ramai:** Uji *Usability Testing* pada 5 pengguna Instagram non-teknis + uji performa perangkat Android RAM 4 GB wajib dilakukan sebelum rilis komersial `v1.0.0` untuk memastikan *drop-off* serendah mungkin.
4. **Fixture ZIP Sintetis:** Dokumen ini menyertakan blueprint tes otomatis parser berbasis `JSZip` in-memory agar setiap perubahan regex/ekstraksi langsung teruji dalam $< 2$ detik.

---

## Daftar Isi
1. [Piramida Pengujian & Suite Aktual (`E2E`, `SEC`, `TC`)](#1-piramida-pengujian--suite-aktual-e2e-sec-tc)
2. [Strategi Usability Testing (5 Pengguna Awam)](#2-strategi-usability-testing-5-pengguna-awam)
3. [Cross-Device & Mobile QA Matrix](#3-cross-device--mobile-qa-matrix)
4. [Contoh Fixture ZIP & Skrip Unit Test Parser (`UT-01`..`UT-05`)](#4-contoh-fixture-zip--skrip-unit-test-parser-ut-01ut-05)
5. [Kriteria Go / No-Go Rilis Produksi](#5-kriteria-go--no-go-rilis-produksi)
6. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#6-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Piramida Pengujian & Suite Aktual (`E2E`, `SEC`, `TC`)

```mermaid
flowchart TB
    L4["Usability Testing (5 Pengguna Awam) & Cross-Device Mobile QA"]
    L3["Playwright E2E & Security (e2e/home.spec.ts · e2e/security.spec.ts)"]
    L2["CI Static Gate (Gitleaks v2 · ESLint 9 · TypeScript strict · Next Build)"]
    L1["Unit Tests Vitest (instagramParser · crypto · useUserFilter · storage) [RECOMMENDED — P0]"]
    L4 --> L3 --> L2 --> L1
```

- **Automated Aktif (`[PRODUCTION]` — lokal):** `E2E-01` (Hero & lencana privasi), `E2E-02` (Demo Mode 8s $\rightarrow$ `/dashboard` & `unfollower_user_0`), `E2E-03` (Switch `ID`/`EN`), `SEC-01` (tanpa `X-Powered-By`), `SEC-02` (`/.env` = `404`), `SEC-03` (`/api/does-not-exist` = `404`).
- **Manual Regression Suite (`TC-01`..`TC-14`):** Validasi non-ZIP (`TC-01`), >100 MB (`TC-02`), Turnstile (`TC-03`), kuota 20/bulan (`TC-04`), zero-upload ZIP & 11 widget (`TC-05`), historical diffing *Kutu Loncat* (`TC-06`), paywall 250 + 4 skeleton + 100 klik/hari (`TC-07`), aktivasi Premium+ & hilangnya `DummyAd` (`TC-08`), multi-akun `IndexedDB` (`TC-09`), ekspor PDF A4 (`TC-10`), `ContactSupportModal` Resend (`TC-11`), Dark Mode/i18n/360px (`TC-12`), `AdBlockDetector` (`TC-13`), dan KV HTTP `429` + PWA SW (`TC-14`).

---

## 2. Strategi Usability Testing (5 Pengguna Awam) `[RECOMMENDED UPGRADE — P1]`

Sebelum rilis `v0.2.0` / `v1.0.0`, lakukan sesi uji terobservasi 15 menit terhadap **5 pengguna Instagram non-teknis** (3 pengguna Android, 2 pengguna iPhone):
- **Tugas 1 (Discovery & Trust):** Minta peserta membuka halaman utama dan menjelaskan dalam 10 detik apakah mereka merasa aman menggunakannya (Target: $\ge 4/5$ langsung paham tanpa login).
- **Tugas 2 (Export & Upload):** Minta peserta mengikuti `HowItWorks` untuk mengunduh ZIP format JSON dan mengunggahnya (Target: $\ge 80\%$ berhasil tanpa salah memilih HTML).
- **Tugas 3 (Aksi Mini CRM & PDF):** Minta peserta melabeli 3 akun dengan *Bulk Label* dan mengunduh PDF (Target: selesai $< 60$ detik tanpa kebingungan).
- **Metrik Keberhasilan:** *Task Completion Rate* $\ge 85\%$ dan *System Usability Scale (SUS)* $\ge 75$.

---

## 3. Cross-Device & Mobile QA Matrix

| Perangkat / Browser Target | Viewport / Profil | Fokus Uji Kritis |
|---|---|---|
| **Android Mid/Low-End (RAM 4 GB, Chrome)** | `360×800`, CPU 4× throttle | Parsing ZIP 50 MB tidak crash/freeze, *GrowthChart* stacked, *PricingSection* auto-carousel, download PDF. |
| **iPhone (Safari iOS 17+)** | `390×844` | File picker `.zip` dari *iOS Files*, unduhan Blob PDF (`URL.createObjectURL`), PWA Add to Home Screen, fallback local reminder. |
| **Desktop Chrome / Edge / Firefox** | `1440×900` | *Drag & Drop* ZIP, `Sidebar Ad` `xl`, `CohortChart` & `UserTable` 4 kolom, Print Preview. |
| **Android Native App (`app.followins.mobile`)** | Capacitor WebView | Pemuatan `https://followins.my.id`, `FileProvider` pemilihan `.zip`, navigasi tombol *Back* Android, izin tunggal `INTERNET`. |

---

## 4. Contoh Fixture ZIP & Skrip Unit Test Parser (`UT-01`..`UT-05`) `[RECOMMENDED UPGRADE — P0]`

Tambahkan Vitest (`UT-01` `crypto.ts`, `UT-02` `instagramParser.ts`, `UT-03` `useUserFilter.ts`, `UT-04` `labelColors.ts`, `UT-05` `storage.ts`) menggunakan fixture `JSZip` sintetis berikut:
```ts
import JSZip from 'jszip';
import { parseInstagramZip } from '@/utils/instagramParser';
import { deobfuscate } from '@/utils/crypto';

test('UT-02: menghitung unfollowers, fans, mutuals & mengabaikan following_hashtags.json', async () => {
  const zip = new JSZip();
  zip.file('connections/followers_and_following/followers_1.json', JSON.stringify([
    { string_list_data: [{ value: 'alice', timestamp: 1700000000 }, { value: 'bob', timestamp: 1700100000 }] }
  ]));
  zip.file('connections/followers_and_following/following.json', JSON.stringify({
    relationships_following: [
      { string_list_data: [{ value: 'alice', timestamp: 1700000500 }, { value: 'charlie', timestamp: 1700200000 }] }
    ]
  }));
  zip.file('connections/followers_and_following/following_hashtags.json', JSON.stringify([
    { string_list_data: [{ value: 'should_be_ignored', timestamp: 1700000000 }] }
  ]));
  const blob = await zip.generateAsync({ type: 'blob' });
  const file = new File([blob], 'instagram-owner_test-2026-12-03.zip', { type: 'application/zip' });
  const res = await parseInstagramZip(file);
  expect(res.ownerUsername).toBe('owner_test');
  expect(res.unfollowers.map(deobfuscate)).toEqual(['charlie']);
  expect(res.fans.map(deobfuscate)).toEqual(['bob']);
  expect(res.mutuals.map(deobfuscate)).toEqual(['alice']);
});
```

---

## 5. Kriteria Go / No-Go Rilis Produksi
**GO** hanya apabila: (1) Gitleaks = **0 kebocoran** & `SEC-01..03` **PASS**; (2) `npm run lint` & `npm run build` = **0 error**; (3) `npm run test:e2e` = **100% PASS**; (4) **0 Blocker/Critical** pada `TC-01..14`; (5) Terkonfirmasi **0 byte** arsip ZIP keluar dari browser (`NFR-PRV-01`).

---

## 6. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade QA | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Integrasikan Playwright E2E ke `.github/workflows/ci.yml` (`TD-03`):** Menjamin zero regresi otomatis di setiap PR ke `main`. | Sangat Tinggi | Sangat Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Tambahkan Unit Test Vitest (`UT-01`..`UT-05`) dengan Fixture ZIP:** Mendeteksi regresi parser & obfuskasi dalam $< 2$ detik sebelum build. | Tinggi | Rendah (1 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Tambahkan Kasus Uji E2E Baru:** Uji *HTML-ZIP Detector*, *Dark Mode persistence*, *Account Switcher*, dan *ContactSupportModal* mock submit. | Sedang | Rendah (0,5 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Eksekusi Usability Test 5 Pengguna Awam + Mobile RAM 4 GB:** Validasi empiris kesiapan adopsi publik sebelum promosi viral. | Tinggi | Rendah (1 hari) | `v0.2.0` |
