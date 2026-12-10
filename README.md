# The Night Shift

An interactive, comic-book portfolio told as a scroll story.

**[Live site](https://nrnhh.github.io/night-shift/)** · **[Azərbaycanca](https://nrnhh.github.io/night-shift/?lang=az)**

[![The Night Shift — desktop opening scene](docs/readme/hero-desktop.png)](https://nrnhh.github.io/night-shift/)

## What's inside

- **Scroll-driven scenes:** pinned graphic-novel spreads from manual morning exports to automated paper-plane delivery and a horizontal career strip.
- **Hold-and-move interactions:** drag the hero ink sticker to splatter the canvas, and press-and-hold to tilt and pour the Oracle query bottle into a glass.
- **Bilingual EN / AZ:** full English and Azerbaijani copy with an `EN · AZ` toggle, `localStorage` persistence, `hreflang` alternates, and verified Azerbaijani diacritics.
- **Accessible and reduced-motion ready:** keyboard-operable interactions, WCAG AA contrast, skip link to Case files, and static final states under `prefers-reduced-motion`.
- **Zero third-party requests:** all fonts (`Bodoni Moda`, `Archivo Narrow`), GSAP, and hand-inked SVG art are bundled locally with no trackers, cookies, or CDNs.

## Screenshots

| Opening scene (1440×900) | Interactive query pour (1440×900) |
| --- | --- |
| ![Opening scene on desktop](docs/readme/hero-desktop.png) | ![Pour the query scene on desktop](docs/readme/pour-desktop.png) |
| **Case files & numbers band (1440×900)** | **Mobile opening scene (iPhone 15)** |
| ![Case files section on desktop](docs/readme/case-files-desktop.png) | ![Opening scene on mobile](docs/readme/hero-mobile.jpg) |

## Built with

Vite · TypeScript · GSAP (ScrollTrigger) · Self-hosted fonts (`@fontsource`) · Playwright · Vitest · GitHub Pages

## Quality

- **Lighthouse (mobile):** Performance **98** (LCP 1.92 s) · Accessibility **100** · Best Practices **100** · SEO **100**
- **Tests:** **8** Vitest unit tests + **45** Playwright E2E tests across 3 devices (desktop Chromium, iPhone 15 WebKit, Pixel 7 Chromium)
- **Guards:** strict CSP meta tag, `innerHTML` static guard, and an operational content leak guard

## Security

Static deployment with zero third-party runtime origins, no cookies, and no analytics.
HTML enforces a strict `Content-Security-Policy` meta tag, external links use `rel="noopener noreferrer"`, and CI runs `npm ci --ignore-scripts` plus `npm audit --audit-level=high` with SHA-pinned GitHub Actions.
See [SECURITY.md](SECURITY.md) for the full threat → control → test matrix and GitHub Pages header notes.

## Development

### Local development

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

### Editing content

All visible text lives in two schema-identical JSON files:

- `src/content/en.json`
- `src/content/az.json`

Edit both files together so the unit test (`tests/unit/content.test.ts`) stays green.

- **Optional email link:** Set `contact.email` in both `en.json` and `az.json` to display an email button in the Contact section. While empty (`""`), the link stays hidden.
- **Case files:** Update `work.items` (and `work.numbers` / `work.securityLine`).

### Adding an optional portrait (`public/me.jpg`)

Drop a portrait image at `public/me.jpg` and rebuild (`npm run build`). Vite detects `public/me.jpg` at build time and renders it behind the hero woodgrain through a red/black SVG duotone filter (`#duotone-red`) with a halftone dot overlay. When `public/me.jpg` is absent, no image request is made and the hero renders as pure ink.

### Deployment (GitHub Pages)

Pushes to `main` trigger `.github/workflows/deploy.yml`, which runs:

1. `npm ci --ignore-scripts`
2. `npm audit --audit-level=high`
3. `npm test`
4. `npm run build`
5. `actions/configure-pages` → `actions/upload-pages-artifact` (`dist/`) → `actions/deploy-pages`

All GitHub Actions are pinned to full commit SHAs and kept current via `.github/dependabot.yml`.

### Using a custom domain later

1. Add your domain in `public/CNAME` (one line, e.g. `nuranhasanov.com`) and configure DNS (`CNAME` or `A`/`AAAA` records) to point to GitHub Pages.
2. Update `base: '/'` in `vite.config.ts`.
3. Update canonical / `hreflang` / OG / `sitemap.xml` / `robots.txt` / `public/404.html` links from `/night-shift/` to `/`.
4. (Optional) Place Cloudflare in front of the custom domain if you want HTTP response headers such as `frame-ancestors`, HSTS, and `Permissions-Policy` (see [SECURITY.md](SECURITY.md)).

---

Built by **Nuran Hasanov** · [LinkedIn](https://linkedin.com/in/nuran-hasanov-874867209)
