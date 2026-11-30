# DEEP

A cinematic, responsive conversation game built as a portfolio project.

## Stack
- React + TypeScript
- Vite
- CSS3 animations and responsive layouts
- Framer Motion for transitions
- Lucide React icons
- Web Audio API for optional synthesized UI tones
- LocalStorage for persistent setup preferences
- Vitest for question-bank tests

## Features
- 1,000 curated introspective questions across 11 themes
- Group mode for 2–10 players
- Free-for-all mode with no player names
- Shuffled question deck with no repeats in a session
- Random player assignment with no consecutive repeat when multiple players are present
- Skip question and complete-session screens
- Optional sound toggle
- Responsive desktop and mobile layouts
- Reduced-motion accessibility support
- Setup preferences persist locally
- Intentionally lightweight: no scores, leaderboards, player statistics, achievements, or complicated progression systems

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel
Vercel auto-detects this as a Vite project (config is in `vercel.json`).

**Option A: from GitHub (recommended)**
1. Push this folder to a GitHub repo.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Leave the defaults (Framework: Vite, Build: `npm run build`, Output: `dist`) and click **Deploy**.

**Option B: Vercel CLI**
```bash
npm i -g vercel
vercel        # preview deploy
vercel --prod # production deploy
```

## Tests

```bash
npm test
```

## Project structure

```text
deep/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── vite.config.ts
├── README.md
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── questions.ts
    ├── questions.test.ts
    └── styles.css
```

## Portfolio description

**DEEP** is a cinematic, multiplayer conversation game designed to spark meaningful discussions through 1,000 thought-provoking prompts. Built with React and TypeScript, it features randomized question selection, fair player rotation, animated transitions, responsive UI, optional audio feedback, and locally persisted preferences.

## Visual-first polish ideas
- Refine cinematic question-reveal transitions and atmospheric backgrounds
- Add subtle particle fields, light blooms, and layered parallax motion
- Add optional ambient audio and restrained interface sound effects
- Polish responsive layouts and reduced-motion accessibility

The game intentionally stays focused on the questions. It does not include scores, leaderboards, player statistics, achievements, or complex progression systems.

## License
MIT — see LICENSE.
