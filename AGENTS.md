# AGENTS.md — Portfolio Showcase (`P:\проекты\portfolio`)

## Project
- Owner: Vasily (разработка веб-приложений, перенос Excel/Google Таблиц в веб-сервисы, CRM/ERP и системная автоматизация).
- Goal: Public portfolio showcase website with 8 fully anonymized, interactive browser-based demos for attracting development clients (deployable for free on Cloudflare Pages).
- Stack: Vite 6 + React 19 + TypeScript + Tailwind CSS 4 + Lucide React (`bun` runtime & `bun test`).

## Anonymization Rule (STRICT)
- NEVER expose real client project names, real domains, client names, or real financial numbers anywhere in `src/`, `public/`, `index.html`, or built bundles.
- Use ONLY the approved demo brand names:
  1. СметаПро
  2. Студия Вербена
  3. МаркетПульс
  4. Конвейер 360
  5. АппХаб
  6. ТаймПульс
  7. ШифрЧат
  8. ПультАгент
- Automated anonymization test (`tests/anonymization.test.ts`) must pass before any commit or deploy.

## Theme Switching
- Follow synchronous theme switching rules: View Transitions API (`document.startViewTransition`) with `theme-vt-active` + synchronous `theme-transitioning` fallback + Zero FOUC inline script + `prefers-reduced-motion`.

## Stop Rule
- Local commits (in Russian) and local dev/build/test runs are allowed.
- NEVER push to GitHub, create remote repositories, or deploy to Cloudflare Pages without Vasily's explicit confirmation after local review.
