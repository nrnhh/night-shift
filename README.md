# Nuran Hasanov — The Night Shift

An illustrated, bilingual (EN / AZ) comic-book portfolio told as a scroll story in signal red, ink black, paper, and cyan data ink.

Live site: **https://nrnhh.github.io/night-shift/** (Azerbaijani: `https://nrnhh.github.io/night-shift/?lang=az`)

## Local development

Requires Node.js 20+ LTS.

```bash
npm ci
npm run dev
```

Other commands:

- `npm test` — Vitest unit tests (EN/AZ content parity, no empty strings, `innerHTML` guard, operational content leak guard, DOM helpers)
- `npm run build` — TypeScript check + production Vite bundle (`dist/`)
- `npm run preview` — preview the production build locally at `http://localhost:4173/night-shift/`
- `npm run test:e2e` — Playwright E2E suite across desktop Chromium, iPhone 15 WebKit, and Pixel 7 Chromium
- `npm run og` — regenerate `public/og.png` (1200×630) from the built hero

## Editing content

All visible text lives in two schema-identical JSON files:

- `src/content/en.json`
- `src/content/az.json`

Edit both files together so the unit test (`tests/unit/content.test.ts`) stays green.

- **Optional email link:** Set `contact.email` in both `en.json` and `az.json` to display an email button in the Contact section. While empty (`""`), the link stays hidden.
- **Case files:** Update `work.items` (and `work.numbers` / `work.securityLine`).

## Adding an optional portrait (`public/me.jpg`)

Drop a portrait image at `public/me.jpg` and rebuild (`npm run build`). Vite detects `public/me.jpg` at build time and renders it behind the hero woodgrain through a red/black SVG duotone filter (`#duotone-red`) with a halftone dot overlay. When `public/me.jpg` is absent, no image request is made and the hero renders as pure ink.

## Deployment (GitHub Pages)

Pushes to `main` trigger `.github/workflows/deploy.yml`, which runs:

1. `npm ci --ignore-scripts`
2. `npm audit --audit-level=high`
3. `npm test`
4. `npm run build`
5. `actions/configure-pages` → `actions/upload-pages-artifact` (`dist/`) → `actions/deploy-pages`

All GitHub Actions are pinned to full commit SHAs and kept current via `.github/dependabot.yml`. Security controls and GitHub Pages header limitations are documented in `SECURITY.md`.

## Using a custom domain later

1. Add your domain in `public/CNAME` (one line, e.g. `nuranhasanov.com`) and configure DNS (`CNAME` or `A`/`AAAA` records) to point to GitHub Pages.
2. Update `base: '/'` in `vite.config.ts`.
3. Update canonical / `hreflang` / OG / `sitemap.xml` / `robots.txt` / `public/404.html` links from `/night-shift/` to `/`.
4. (Optional) Place Cloudflare in front of the custom domain if you want HTTP response headers such as `frame-ancestors`, HSTS, and `Permissions-Policy` (see `SECURITY.md`).
