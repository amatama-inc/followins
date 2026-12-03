# API Specification — Followins

## Document Control

| Atribut | Detail |
|---|---|
| **Document ID** | `FLW-API-001` |
| **Versi** | `3.0` (Gold Standard — Production RPC Contracts + Draft Commercial OpenAPI & Security Headers) |
| **Status** | `Approved / Production Baseline` |
| **Tanggal Pembaruan** | `2026-12-03` |
| **Pemilik Dokumen** | AMATAMA.INC Engineering |
| **Penulis** | Principal Software Architect & Staff Security Engineer |
| **Reviewer** | Engineering Lead, QA Lead |
| **Referensi Silang** | [SRS](../03-SRS/SRS-Software-Requirement-Specification.md) · [HLD](../05-HLD/HLD-High-Level-Design.md) · [DDD](../07-DDD/DDD-Database-Design-Document.md) · [TDD](../10-TDD/TDD-Technical-Design-Document.md) · [Security/DPIA](../15-Security-and-Privacy-Compliance/Security-and-Privacy-Compliance.md) |

### Changelog
| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| `1.0` | `2026-12-03` | Kontrak awal Server Actions, Middleware, Routes, & External API. |
| `2.0` | `2026-12-03` | Topologi komunikasi Mermaid, payload JSON lengkap, timeout/retry/idempotensi. |
| `3.0` | `2026-12-03` | Audit 360°: penambahan Executive Summary, **Draft Kontrak OpenAPI Siap-Implementasi** untuk 3 endpoint komersial (`checkout`, `webhooks/payment`, `license/verify`), konfigurasi **HTTP Security Headers** untuk `next.config.ts`, dan Rekomendasi Upgrade (`P0/P1/P2`). |

---

## Executive Summary
1. **Permukaan Server Minimalis (`[PRODUCTION]`):** Tidak ada endpoint `/api/*` di produksi saat ini; komunikasi server hanya melalui 2 Next.js Server Actions (`verifyTurnstileToken` & `submitTicket`), 1 Edge Middleware (`RATE_LIMIT_KV`), dan 8 rute web/SEO/PWA.
2. **Hardening Header Masih Terbatas (`NFR-UPG-01`):** Saat ini `next.config.ts` baru menonaktifkan `X-Powered-By`. Penambahan `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, dan `CSP` akan langsung meningkatkan skor keamanan publik (Mozilla Observatory / SecurityHeaders.com ke grade A).
3. **Siap Implementasi Komersial (`v1.0.0`):** Dokumen ini menyediakan kontrak skema Request/Response/Error siap pakai untuk `/api/checkout`, `/api/webhooks/payment`, dan `/api/license/verify` agar pengembangan QRIS & Lisensi KV berjalan tanpa ambiguitas.
4. **Resiliensi Panggilan Outbound:** Disarankan menambahkan `AbortSignal.timeout(5000)` pada `verifyTurnstile.ts` agar serverless function tidak menggantung bila Cloudflare melambat.

---

## Daftar Isi
1. [Topologi Komunikasi API](#1-topologi-komunikasi-api)
2. [Kontrak Produksi: Server Actions, Middleware, Routes, Outbound, & Event Bus](#2-kontrak-produksi-server-actions-middleware-routes-outbound--event-bus)
3. [Rekomendasi Hardening HTTP Security Headers (`next.config.ts`)](#3-rekomendasi-hardening-http-security-headers-nextconfigts)
4. [Draft Kontrak OpenAPI Endpoint Komersial (`v1.0.0` — `[RECOMMENDED UPGRADE — P0]`)](#4-draft-kontrak-openapi-endpoint-komersial-v100--recommended-upgrade--p0)
5. [Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)](#5-rekomendasi-peningkatan--upgrade-target-v020--v100)

---

## 1. Topologi Komunikasi API `[PRODUCTION]`

```mermaid
flowchart LR
    CLIENT["Browser / Capacitor WebView"]
    MW["Edge Middleware\nsrc/middleware.ts (60 req/min)"]
    PAGES["Web, Legal, SEO, PWA Routes\n/, /dashboard->/, /privacy, /terms,\n/sitemap.xml, /robots.txt, /manifest.webmanifest, /sw.js"]
    SA1["Server Action: verifyTurnstileToken"]
    SA2["Server Action: submitTicket"]
    CF_KV["Cloudflare KV (RATE_LIMIT_KV)"]
    CF_TS["Cloudflare Turnstile /siteverify"]
    RES["Resend API"]

    CLIENT -- "GET" --> MW <--> CF_KV
    MW --> PAGES
    MW -. "HTTP 429 JSON" .-> CLIENT
    CLIENT -- "POST Next-Action" --> SA1 --> CF_TS
    CLIENT -- "POST Next-Action FormData" --> SA2 --> RES
```

---

## 2. Kontrak Produksi: Server Actions, Middleware, Routes, Outbound, & Event Bus `[PRODUCTION]`

### 2.1 Server Actions (`src/app/actions/`)
| Action | Input | Output Sukses | Output Error | Catatan |
|---|---|---|---|---|
| `verifyTurnstileToken(token: string)` | Token widget Turnstile (`siteKey: 0x4AAAAAAEaSQ1s_octgwSi7`) | `{"success": true}` | `{"success": false}` / `{"success": false, "message": "Server not configured" \| "Verification failed"}` | Non-idempoten (token single-use); wajib `TURNSTILE_SECRET_KEY`. |
| `submitTicket(formData: FormData)` | `category` (`Bug\|Payment\|Feature\|Other`), `email`*, `username`, `message`* | `{"success": true}` atau `{"success": true, "mock": true}` | `{"success": false, "error": "Email and message are required" \| "Failed to submit..."}` | Kirim via Resend (`support@followins.app` $\rightarrow$ `amatama.inc@gmail.com`, `replyTo: email`). |

### 2.2 Middleware, Rute Publik, & Browser Events
- **Edge Middleware (`src/middleware.ts`):** Membaca `cf-connecting-ip` / `x-forwarded-for`, counter KV `ratelimit:<ip>:<windowMinute>` (`LIMIT = 60`, TTL `120s`), menolak dengan `HTTP 429` `{"error":"Too Many Requests","message":"Tolong jangan spam!"}`, *fail-open* bila KV absen/error.
- **Rute Publik (`GET 200`):** `/`, `/dashboard` (rewrite $\rightarrow$ `/`), `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/sw.js`. Rute `/.env` dan `/api/*` tak terdaftar $\rightarrow$ `HTTP 404`.
- **Browser Event Bus:** `window.dispatchEvent(new Event('premium_plus_activated'))` didengarkan seluruh instance `DummyAd.tsx`; Service Worker `periodicsync` tag `'check-reminder'` (30 hari).

---

## 3. Rekomendasi Hardening HTTP Security Headers (`next.config.ts`) `[RECOMMENDED UPGRADE — P0]`

Tambahkan blok `async headers()` di `next.config.ts` (setelah memindahkan `<style dangerouslySetInnerHTML>` dari `PendingRequests.tsx` ke `globals.css`):
```ts
async headers() {
  return [
    {
      source: '/(.*)',
      headers: [
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ];
}
```
*(Tambahkan `Content-Security-Policy` secara bertahap dengan mode `Content-Security-Policy-Report-Only` terlebih dahulu untuk memastikan domain Cloudflare Turnstile, Vercel Analytics, dan Google AdSense tidak terblokir.)*

---

## 4. Draft Kontrak OpenAPI Endpoint Komersial (`v1.0.0` — `[RECOMMENDED UPGRADE — P0]`)

### 4.1 `POST /api/checkout`
- **Proteksi:** Token Turnstile valid + IP Rate Limit (10 req/menit).
- **Request JSON:**
  ```json
  { "tier": "premium+", "ownerUsernameHash": "<sha256>", "visitorId": "fp_abc123", "email": "user@domain.com", "turnstileToken": "..." }
  ```
- **Response `201 Created`:**
  ```json
  { "orderId": "ORD-20261203-991", "amountIdr": 50000, "qrisUrl": "https://api.midtrans.com/v2/qris/...", "expiresAt": "2026-12-03T07:30:00Z" }
  ```
- **Error Codes:** `400 INVALID_TIER`, `403 TURNSTILE_FAILED`, `429 RATE_LIMITED`, `502 GATEWAY_UNAVAILABLE`.

### 4.2 `POST /api/webhooks/payment`
- **Proteksi:** Verifikasi kriptografis **HMAC-SHA512** (`SHA512(order_id + status_code + gross_amount + SERVER_KEY) === signature_key`) + cek idempotensi `orderId`.
- **Proses:** Jika `transaction_status === "settlement"`, buat `licenseCode` acak 16-karakter, simpan di `LICENSE_KV` + tabel `orders`, dan kirim salinan kode lisensi ke email pembeli via Resend.
- **Response:** `200 OK {"received": true}` (atau `401 INVALID_SIGNATURE`).

### 4.3 `POST /api/license/verify`
- **Proteksi:** IP Rate Limit ketat (10 req/menit/IP) untuk mencegah *brute-force* kode lisensi.
- **Request JSON:** `{"licenseCode": "FLW-PRO-9X4K-2M8P", "visitorId": "fp_abc123"}`
- **Response `200 OK`:** `{"valid": true, "tier": "premium+", "expiresAt": 1827790975000, "decryptionSalt": "<hex>", "devicesUsed": 1, "maxDevices": 3}`
- **Error Codes:** `404 LICENSE_NOT_FOUND`, `403 DEVICE_LIMIT_REACHED`, `410 LICENSE_EXPIRED`.

---

## 5. Rekomendasi Peningkatan & Upgrade (Target v0.2.0 / v1.0.0)

| Prioritas | Rekomendasi Upgrade API & Keamanan | Impact | Effort | Target |
|---|---|---:|---:|---|
| `[RECOMMENDED UPGRADE — P0]` | **Tambahkan HTTP Security Headers di `next.config.ts` (§3):** Menaikkan kepercayaan publik & audit keamanan secara instan. | Tinggi | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P0]` | **Implementasikan 3 Endpoint Komersial (§4):** Mengaktifkan pembayaran QRIS + validasi lisensi KV aman. | Sangat Tinggi | Tinggi (3–4 hari) | `v1.0.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Tambahkan `AbortSignal.timeout(5000)` di `verifyTurnstile.ts` & Validasi Email/Length di `submitTicket.ts`:** Mencegah hang serverless dan spam pesan raksasa. | Sedang | Sangat Rendah (0,25 hari) | `v0.2.0` |
| `[RECOMMENDED UPGRADE — P1]` | **Tambahkan Turnstile di `ContactSupportModal.tsx`:** Melindungi kuota 100 email/hari Resend dari bot saat situs viral. | Sedang | Rendah (0,5 hari) | `v0.2.0` |
