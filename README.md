# Followins

Followins is a privacy-first Instagram followers tracker that works 100% on the client side. By utilizing official Instagram data exports (`.zip` files), Followins provides accurate analytics without requiring you to log in to your Instagram account or share your credentials.

## Features

- **100% Client-Side Privacy & Web Worker Parsing:** All ZIP extraction and JSON processing run locally in your browser via `JSZip` inside a dedicated Web Worker (`instagramParser.worker.ts`) to keep the UI responsive even on large archives.
- **Anti-Zip Bomb & HTML Format Guard:** Automatically aborts archives exceeding 500 MB uncompressed (`ZIP_BOMB_DETECTED`) and detects mistaken HTML exports (`INVALID_FORMAT_HTML`) with an interactive 4-step JSON guide (`HtmlFormatModal`).
- **Advanced Analytics & Smart Alerts:** Visualizes follower growth (with custom date ranges), relationship proportions, cohort retention, seasonality radar, account health ratio, loyal followers, pending requests, and new unfollowers / "Hit & Run" detection.
- **Multi-Account Management (IndexedDB):** Switch seamlessly between multiple analyzed Instagram profiles via `AccountSwitcher` without re-uploading ZIP files.
- **Mini CRM System:** Organize Unfollowers, Fans, and Mutuals with custom colored labels, bulk actions, search, pagination, and public/private account mode terminology.
- **Live Demo Mode:** Explore the full dashboard using a realistic sample dataset (`demoDataset.ts`) before uploading your own ZIP file.
- **Client-Side PDF Reports:** Generate print-ready, white-label analytical PDF reports locally via `@react-pdf/renderer`.
- **Freemium Security & Licensing API:** Combines Anti-F12 skeleton rendering, Web Crypto AES-256-GCM encryption (`aesCrypto.ts`), Cloudflare `LICENSE_KV` device-limited license verification (`/api/license/verify`), and Midtrans QRIS checkout/webhook routes (`/api/checkout`, `/api/webhooks/payment`) with safe feature-flagged sandbox mode.
- **Anti-Bot & Rate Limiting:** Protects upload and checkout flows with Cloudflare Turnstile, `FingerprintJS` monthly client quotas, and edge IP rate limiting via `middleware.ts` (`RATE_LIMIT_KV`).
- **In-App Support & Distribution:** Includes Resend-powered in-app support (`ContactSupportModal`), PWA support, Android native packaging via Capacitor, and an `InAppBrowserBanner` for Instagram/TikTok/Facebook WebViews.
- **Accessible & Bilingual UI:** Full English/Indonesian localization, Light/Dark themes, Fluid Typography, custom ARIA combobox (`CustomSelect`), focus trapping, and global toast notifications.

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### Useful Scripts

```bash
npm run dev        # Start Next.js development server
npm run build      # Clean .next and build for production
npm run lint       # Run ESLint
npm run test:unit  # Run Vitest unit tests
npm run test:e2e   # Run Playwright end-to-end tests
```

## Technology Stack

- **Framework & Language:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling & UI:** Tailwind CSS v4, Framer Motion, Lucide React
- **Data Parsing & Visualization:** JSZip (Web Worker), Recharts, `@react-pdf/renderer`
- **Security, Licensing & Payments:** Web Crypto AES-256-GCM, Cloudflare Turnstile (`@marsidev/react-turnstile`), Cloudflare KV, FingerprintJS, Midtrans QRIS API
- **Distribution & Support:** Capacitor (`@capacitor/core`, `@capacitor/android`), PWA, Resend, Vercel Analytics & Speed Insights
- **Testing & CI/CD:** Vitest, Playwright, Gitleaks, GitHub Actions

## How It Works

1. Request your official Instagram data archive in **JSON** format via the Instagram app (Settings > Accounts Center > Your information and permissions > Download your information).
2. Drop the `.zip` file into Followins (or try Live Demo mode).
3. Followins extracts and analyzes `followers` and `following` JSON files locally in a Web Worker.
4. Explore your Unfollowers, Fans, Mutuals, growth charts, and export a PDF report.

## Project Documentation

- [Product Requirements Document (PRD)](./docs/PRD.md)
- [Design & Architecture Document](./docs/DESIGN.md)
- [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md)
- [Git Conventions](./docs/GIT_CONVENTIONS.md)
