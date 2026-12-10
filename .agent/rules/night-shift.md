---
trigger: always_on
---

# The Night Shift — Agent Rules

## 0. Operating mode (always on)
- Work fully autonomously. Do NOT ask questions, confirmations or "should I proceed?". When something is ambiguous, pick the most reasonable option and log it as one line in `DECISIONS.md`.
- Run terminal, package, git, gh, browser and Playwright commands without asking. Retry transient errors (network, npm, gh) up to 3 times.
- Finish end to end: code -> tests -> browser check -> fix -> re-check -> deploy -> verify the live URL. No TODOs, placeholders, fake buttons or skipped tests.
- **Never:** force-push or `git reset --hard`; read, print or commit `.env*`, keys, tokens or passwords; add trackers, analytics or third-party scripts; invent facts, metrics, testimonials, employers or dates about Nuran (use ONLY the content in the prototype and section 2); mention AI, models or tools anywhere in the site; touch any other repo or folder outside this project; weaken the security rules in section 4.
- **Explicitly allowed for this task:** create the public GitHub repo, push to `main` and deploy to GitHub Pages production.

## 1. Repo & workflow
- Prototype spec: `reference/original.html`. Every scene, interaction and text line in it must survive (with Case files replaced by item 5.9).
- Repo: `nrnhh/night-shift` (public).
- Commit 1 on `main`: Vite scaffold reproducing the prototype 1:1 + deploy workflow. Push and confirm Pages deploy is green.
- Branch `feat/polish`: commit after each numbered item in section 5 (`feat(polish): <item>`), run tests before each commit.
- Open PR `feat/polish -> main` with summary, screenshots (1440 and 390, EN/AZ), test counts and Lighthouse scores. Squash-merge when every gate in section 8 is green, then verify the live site.
- Stage files with explicit paths only (`git add src/ public/ tests/ ...`), never `git add -A` or `git add .`. Never commit `node_modules/`, `dist/`, `test-results/`, `playwright-report/` or `.env*`.

## 4. Security baseline (static site edition; mandatory)
1. **No third-party origins at runtime:** fonts, GSAP and images are all bundled. No CDN, analytics, embeds or iframes.
2. **CSP via `<meta http-equiv="Content-Security-Policy">`:** `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests`. No inline scripts and no inline `style=""` attributes set from HTML. Also `<meta name="referrer" content="no-referrer">`.
3. **No `innerHTML` with content strings:** build text with `textContent`. SVG art is static, imported raw, and never mixed with content. Unit test enforces this.
4. **External links:** `rel="noopener noreferrer"`, `target="_blank"`.
5. **Supply chain:** commit `package-lock.json`; CI uses `npm ci --ignore-scripts`; `npm audit --audit-level=high` clean; Dependabot for npm and github-actions (weekly); actions pinned by SHA; minimal workflow permissions.
6. **Privacy:** no cookies, no tracking. localStorage holds only language choice, inside try/catch.
7. Write `SECURITY.md` as a table of threat -> control -> test.
8. **Content leak guard:** Never publish server names, hostnames, IPs, ports, file paths, FONET table/view/column names, risk-score weights/thresholds/rules, SSH gate/allow-list internals, audit findings, patient/staff names, Telegram/chat IDs, real system screenshots, or links to repos other than `https://github.com/nrnhh` and `https://github.com/nrnhh/airflow-reporting-platform`. Enforce via `tests/unit/leak-guard.test.ts`.
9. **Public-repo secret scan (read-only, report only):** scan public repos of `nrnhh` with gitleaks into `docs/public-repo-scan.md` (repo · file · rule · commit date; never secret values). Do NOT modify any other repo.

## 6. Design rules (keep)
- Palette, exactly: red `#d0101a`, deep red `#7c060c`, ink `#0d0a0a`, paper `#f3eee4`, cyan `#27b2e8` (data only).
- Type: Bodoni Moda 900/italic for display, Archivo Narrow for text. Max two families. Use `tabular-nums` for years.
- One signature element per scene, everything else quiet. No gradients except the ink textures. No ALL-CAPS eyebrow labels (the round "HOLD & MOVE" stickers are the only exception). No emoji. No generic rounded cards.
- Sentence case. Light/dark: scenes keep their inks; paper sections switch to `#191514` in dark mode.
- Never mention AI, models or tools in the UI.

## 9. Done
1. PR merged, GitHub Actions deploy green.
2. Verify live `https://nrnhh.github.io/night-shift/` and `?lang=az` with Playwright smoke subset (`BASE_URL` env).
3. `README.md` covers what it is, local dev, editing `src/content/*.json`, adding `public/me.jpg`, deploys, and custom domain (`CNAME` + `base: '/'`).
4. Prepend to `docs/agent-log.md`.
5. Final reply at most 5 lines (line 1 = `⚠ Public repo secrets found — see docs/public-repo-scan.md` if any): live URL, PR link, what was verified (tests + Lighthouse), and one open risk.
