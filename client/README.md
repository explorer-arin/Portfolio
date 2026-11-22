# Arin Sharma — Chibi Developer Portfolio

A React + Vite + Tailwind portfolio with a cream-and-pastel chibi developer theme.

## Run locally

```bash
npm install
npm run dev
```

## Responsive layout

Mobile-first with Tailwind's default breakpoints (sm 640, md 768, lg 1024, xl 1280).

- Header: hamburger menu below 768px, inline links above.
- Hero: below 1024px everything is centred, with the chibi illustration on top; from 1024px the text is left-aligned beside the illustration.
- Skills: 3 rows that drift sideways and can be swiped on every screen size (4 columns visible on phones, 5 on tablets, 7 on laptops).
- Projects: one row that drifts sideways and can be swiped. Phones show the first 3 projects, 768px+ shows up to 6 (`projects` in `src/data/portfolioData.js`).
- Auto-scroll pauses on hover/touch and is off for visitors who prefer reduced motion (`src/hooks/useAutoScroll.js`).

## Chibi theme: images

The character images live in `public/assets/`: `Hero.png` (hero),
`lying-left.png` (Skills), `mail.png` (Contact) and `avatar.png` (header/footer/favicon, a head crop of `Hero.png`).
Swap a file and every use of it updates.

## Background

`src/components/effects/AmbientBackground.jsx` plus the "Page background" block in `src/index.css`
draw the animated night sky (nebulae, galaxy, twinkling star layers, shooting stars). It is
CSS only; a few lines of script add a small pointer parallax, and everything stops for visitors who
prefer reduced motion.

Resume: the button links to `/resume.pdf` (see `site.resume` in `src/data/portfolioData.js`). Add your PDF at `public/resume.pdf`.
