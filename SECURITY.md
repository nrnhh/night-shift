# Security Baseline

This is a static portfolio hosted on GitHub Pages. There is no backend, database, login, or server-side state.

## Threat → Control → Test

| Threat | Control | Verification |
| --- | --- | --- |
| Third-party script / CDN compromise or tracking | All fonts (`@fontsource`), GSAP, and SVG assets are bundled locally; zero external origins at runtime | CSP meta tag (`default-src 'self'`), Playwright network/console checks |
| Cross-site scripting (XSS) / DOM injection | Strict `<meta http-equiv="Content-Security-Policy">`, no inline scripts, no HTML `style=""` attributes, no `innerHTML` with content strings (DOM built via `textContent`) | `tests/unit/security.test.ts` (static `innerHTML` guard) |
| Tabnabbing / referrer leakage | External links use `rel="noopener noreferrer"` and `target="_blank"`; `<meta name="referrer" content="no-referrer">` | HTML & scene link checks in unit/e2e tests |
| Supply-chain compromise | Committed `package-lock.json`, CI runs `npm ci --ignore-scripts`, `npm audit --audit-level=high` in CI, GitHub Actions pinned to full commit SHAs, weekly Dependabot for npm & github-actions, minimal workflow permissions | `.github/workflows/deploy.yml`, `.github/dependabot.yml` |
| Operational / hospital data leak | Content leak guard forbids IPs, ports, server paths, FONET table/view prefixes, credentials, and unauthorized repo links | `tests/unit/leak-guard.test.ts` |
| Privacy leakage | No cookies, no analytics; `localStorage` stores only the selected language (`en`/`az`) wrapped in `try/catch` | `src/i18n.ts` |

## GitHub Pages Limitations

GitHub Pages does not allow custom HTTP response headers, so header-only controls such as `frame-ancestors` (in CSP), `Strict-Transport-Security` (HSTS), `X-Content-Type-Options`, and `Permissions-Policy` cannot be set directly on `github.io`.

If header-level enforcement is ever needed, place a custom domain behind Cloudflare (or another reverse proxy/CDN) and configure Response Header Transform Rules for `Content-Security-Policy` (including `frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`.
