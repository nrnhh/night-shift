## 2026-12-10 12:53 — Showcase README + GitHub profile README (Antigravity)
- Commit: docs/readme-showcase squash-merged to main + nrnhh/nrnhh initial main · Deploy: n/a (docs)
- Changed:
  - Captured 4 live screenshots (`hero-desktop.png`, `pour-desktop.png`, `case-files-desktop.png`, `hero-mobile.jpg`, all < 400 KB) from https://nrnhh.github.io/night-shift/.
  - Rebuilt `nrnhh/night-shift` `README.md` with showcase header, 2×2 screenshot grid, stack, verified Lighthouse/test numbers, security summary, and preserved technical docs under `## Development`.
  - Created public profile repo `nrnhh/nrnhh` with concise ~55-line profile `README.md` linking the portfolio, `airflow-reporting-platform`, `night-shift`, and LinkedIn.
- Migrations/functions: none
- Tests: Vitest 8/8 unit green · Lighthouse Mobile 98 / 100 / 100 / 100 (LCP 1.92 s) · zero never-write grep hits in both READMEs
- Owner action needed: pin repos on the profile (night-shift, airflow-reporting-platform, liftsmart if public)
- Known issues / follow-ups: none

## 2026-12-10 12:41 — FONET name removed (Antigravity)
- Commit: fix/remove-fonet-name squash-merged to main · Deploy: yes, https://nrnhh.github.io/night-shift/
- Changed:
  - Replaced bottle label in `src/art/pour-stage.svg` with `ORACLE` / `SQL · PG` (centered, same font/sizing).
  - Removed `FONET` from EN and AZ pour scene copy in `src/content/en.json` and `src/content/az.json` (kept Oracle & PostgreSQL hospital databases).
  - Added `/fonet/i` to `tests/unit/leak-guard.test.ts` so the vendor name can never re-enter `src/`, `public/`, or `index.html`.
- Migrations/functions: none
- Tests: unit 8/8 / e2e 45/45 (desktop Chromium, iPhone 15 WebKit, Pixel 7 Chromium) + live smoke & bundle check, all green
- Owner action needed: none
- Known issues / follow-ups: none

## 2026-12-10 12:34 — Employer name → NETRONE GROUP (Antigravity)
- Commit: fix/employer-name squash-merged to main · Deploy: yes, https://nrnhh.github.io/night-shift/
- Changed:
  - Replaced `NETRO1SOFT` with `NETRONE GROUP LLC` across EN copy (`src/content/en.json`), `index.html` meta/OG/Twitter descriptions, JSON-LD `worksFor.name`, and the static hero shell.
  - Replaced `NETRO1SOFT` with `"NETRONE GROUP" MMC` across AZ copy (`src/content/az.json` meta description, hero subtitle, and 2026 path frame).
  - Regenerated `public/og.png` (1200×630) via `scripts/og.ts` and verified 390px/1440px hero & 2026 frame screenshots in both EN and AZ.
  - Stabilized WebKit pour test in `tests/e2e/smoke.spec.ts` using `.hover()`.
- Migrations/functions: none
- Tests: unit 8/8 / e2e 45/45 (desktop Chromium, iPhone 15 WebKit, Pixel 7 Chromium) + live smoke EN/AZ, all green
- Owner action needed: none
- Known issues / follow-ups: none

## 2026-12-10 12:19 — Night Shift polish + Pages release (Antigravity)
- Commit: feat/polish squash-merged to main · Deploy: yes, https://nrnhh.github.io/night-shift/
- Changed:
  - Ported `reference/original.html` 1:1 into modular Vite + vanilla TypeScript with self-hosted Bodoni Moda & Archivo Narrow fonts and bundled GSAP + ScrollTrigger.
  - Added full EN/AZ bilingual support (`src/content/{en,az}.json`), `EN · AZ` toggle with `localStorage` persistence, `hreflang` alternates, and AZ diacritic glyph verification.
  - Upgraded ink art with hand-inked hero sticker hand, bottle-gripping hand, theatre curtain/column pour backdrop, deterministic torn edges between all scenes, and optional build-time `public/me.jpg` duotone portrait.
  - Rebuilt Case files with 9 verified projects, the "By the numbers" band (16 / 12 / 4 / 4), and generic "Security by default" band; added SEO metadata, JSON-LD `Person`, `public/og.png`, `favicon.svg`, `robots.txt`, `sitemap.xml`, and ink-styled `404.html`.
  - Tuned mobile performance and UX (lazy-loaded GSAP, `content-visibility: auto` on fixed-height offscreen artwork, IO-gated pour rAF, 44px targets, reduced-motion static states), reaching Lighthouse Mobile 98/100/100/100 (LCP 1.92s).
- Migrations/functions: none
- Tests: unit 8/8 / e2e 45/45 (desktop Chromium, iPhone 15 WebKit, Pixel 7 Chromium), all green
- Owner action needed: optional — drop `public/me.jpg` for hero duotone portrait or fill `contact.email` in `src/content/{en,az}.json`
- Known issues / follow-ups: GitHub Pages cannot set HTTP response headers (`frame-ancestors`, HSTS); add Cloudflare in front of a custom domain if header-level CSP/HSTS is later required (documented in `SECURITY.md`).
