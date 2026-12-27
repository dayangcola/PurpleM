# PURPLEM — Zi Wei Dou Shu, Distilled

Minimalist monochrome editorial **PWA** & reusable **Agent Skill** built on top of the exact **Zi Wei Dou Shu (`iztro`)** calculation kernel.

## Architecture

- **`shared/ziwei/`**: Shared deterministic core used across the browser PWA, Vercel APIs, and Agent Skill CLI:
  - `iztro.min.js` — Preserved original Zi Wei Dou Shu astronomical calculation engine
  - `lexicon.js` — Modern English archetype dictionary for 14 major stars, 12 palaces, Four Transformations, and Five Elements
  - `engine.js` — Normalized chart builder, 10-year chapters, bond synastry baseline, and invite link codec
- **`src/`**: Mobile-first Monochrome Editorial PWA (Vite + React + TypeScript + Tailwind CSS)
  - `OnboardingView` — Zero-friction birth entry, viral invite landing, and 3-truth reveal
  - `TodayTab` — Daily editorial headline, signature `DO / DON'T` paper card, 5-domain pulse, and 9:16 PNG Story share card
  - `BondsTab` — Two-person Zi Wei compatibility comparison, viral invite link sharing, and 9:16 Bond share card
  - `ChartTab` — Big Three, Editorial 12-Palace list with on-demand AI decoding, Monochrome 4×4 Classic Grid, and 10-Year Chapters
  - `AskTab` — Streaming SSE oracle grounded in the user's natal chart
- **`api/`**: 4 streamlined Vercel Serverless endpoints (`/api/daily`, `/api/bond`, `/api/chart-insight`, `/api/ask`) with automatic graceful fallback
- **`skills/ziwei-editorial/`**: Reusable Agent Skill (`SKILL.md` + `scripts/ziwei-cli.mjs`)

## Vercel Deployment

Set either of these environment variables in your Vercel project settings:
- `VERCEL_AI_GATEWAY_KEY` (recommended, uses Vercel AI Gateway)
- or `OPENAI_API_KEY`
- Optional: `AI_MODEL` (defaults to `openai/gpt-4o-mini` / `gpt-4o-mini`)

## Agent Skill Usage

```bash
npm run skill:chart -- chart --name "Clara" --date 1998-06-15 --hour 14 --gender female
npm run skill:chart -- bond --a-name "Clara" --a-date 1998-06-15 --a-hour 14 --a-gender female --b-name "Julian" --b-date 1996-11-02 --b-hour 20 --b-gender male
```
