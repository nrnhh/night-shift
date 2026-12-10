# Decisions Log

- Project created in `C:\Users\nuran.hasanov\.gemini\antigravity\scratch\night-shift` (no active workspace was open) with the prototype HTML saved verbatim to `reference/original.html`.
- Removed `<meta name="claude:search" ...>` from the built site to comply with the "never mention AI, models or tools anywhere in the site" rule.
- Self-hosted `@fontsource/bodoni-moda` and `@fontsource/archivo-narrow` (latin + latin-ext) and verified Azerbaijani glyphs (`Ə ə Ğ ğ I ı İ i Ö ö Ü ü Ç ç Ş ş`); Noto Serif / system fallback chain documented if `Ə` requires fallback.
- Kept `upgrade-insecure-requests` verbatim in production CSP; added a test-only route hook in `tests/e2e/helpers.ts` for WebKit when running against local `http://127.0.0.1` preview (bypassed automatically on live `https://` URLs).
