# APEX RACING

An interactive Formula 1 educational and showcase website built around a live procedural 3D 2026-generation Formula 1 car using HTML5, CSS3, Vanilla JavaScript, and Three.js.

## Project Overview

Apex Racing pairs a scroll-choreographed 3D Formula 1 car with concise technical guides, championship tables, calendar data, and interactive experiences. Visitors can inspect car components, toggle active aerodynamics and power-unit X-ray views, simulate a pit stop, repaint team liveries, capture live 3D snapshots, test their reaction time at the start lights, and rate the experience locally in their browser.

## Features

- **Start-light intro**: Five-red-light launch sequence with a skip button and `prefers-reduced-motion` support.
- **Interactive 3D Formula 1 car**: Procedural 2026 single-seater with smooth scroll-driven camera transitions across chapters.
- **Car anatomy & component exploration**: Nine selectable parts (`Front wing`, `Nose and chassis`, `Halo`, `Engine cover`, `Sidepods`, `Floor`, `Rear wing`, `Wheels`, `Suspension`) with mesh highlighting and targeted camera framing.
- **Aerodynamics visualization**: Corner mode vs. Straight mode wing-flap actuation, illustrated downforce/drag bars, and animated 3D airflow streaks.
- **Power Unit visualization**: Component breakdowns (`V6 engine`, `Turbocharger`, `MGU-K`, `Battery`, `Gearbox`) paired with toggleable X-ray chassis transparency.
- **Tyre compounds & pit-stop experience**: Interactive selection across five Pirelli compound colours (`Soft`, `Medium`, `Hard`, `Intermediate`, `Full wet`) and a timed pit-stop wheel-swap animation.
- **Race weekend guide**: Grand Prix vs. Sprint schedules, qualifying elimination format, points distribution, and track flags.
- **Team liveries**: Eleven 2026 teams with instant procedural livery repainting and driver/power-unit details.
- **Season standings**: 2026 Drivers' (top 10 or all 25) and Constructors' standings tables.
- **Racing calendar**: 24-round 2027 schedule with a Sprint-weekend filter and next-race countdown.
- **Formula 1 history**: Decade-filtered World Champions table since 1950 and key regulation milestones.
- **Interactive 3D gallery**: Six live renders captured directly from the active team livery with a keyboard-accessible lightbox (`Previous`, `Next`, `Close`, `Escape`).
- **360° Studio**: Full-screen orbit inspection with mouse drag, touch pinch/drag, scroll zoom, arrow-key rotation, team swatches, active aero toggle, X-ray toggle, and auto-rotate.
- **Start-lights reaction-time game**: Randomized five-red-light sequence, jump-start detection, and device-local best time tracking.
- **Synthesized engine sound**: Opt-in Web Audio API three-oscillator engine synth synchronized to scroll speed, aerodynamics mode, and start-light arming (off by default), plus start-light tone cues.
- **Local five-star rating system**: Client-side 1–5 star rating stored in `localStorage` with keyboard navigation, overwrite/update support, and honest storage-failure handling, followed by the creator signature (`DESIGNED & DEVELOPED BY AASHISH CHIPPA`).

## Technology Stack

- **HTML5**: Semantic document landmarks, accessible ARIA roles, and deferred classic script loading.
- **CSS3**: Design tokens, responsive grid/flex layouts, `Saira`, `Titillium Web`, and `Orbitron` typography, and reduced-motion rules.
- **Vanilla JavaScript (ES2020+)**: Modular IIFE architecture under `window.Apex` requiring no bundler or runtime dependencies.
- **Three.js (r149)**: Locally bundled (`js/lib/three.min.js`) procedural car geometry, PMREM environment, shadows, and WebGL rendering.
- **Web Audio API**: Synthesized engine revving and reaction-game start-light tones.
- **LocalStorage API**: Device-local persistence for the five-star rating (`apex-rating`) and reaction-game best time (`lightsout-best`).

## Project Structure

```text
Apex-Racing/
├── .gitignore
├── index.html
├── README.md
├── assets/
│   └── fonts/
│       └── orbitron/
│           ├── OFL.txt
│           └── Orbitron-VariableFont_wght.ttf
├── css/
│   ├── fonts.css
│   └── style.css
└── js/
    ├── app.js
    ├── core/
    │   └── utils.js
    ├── data/
    │   └── data.js
    ├── features/
    │   ├── gallery.js
    │   ├── rating.js
    │   ├── reaction-game.js
    │   └── sections.js
    ├── lib/
    │   ├── three.LICENSE.txt
    │   └── three.min.js
    └── three/
        ├── car.js
        └── stage.js
```

## Getting Started

No `npm install`, package manager, or build step is required.

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd Apex-Racing
```

2. Run with any static HTTP server from the project root (recommended):

```bash
python -m http.server 4173 --bind 127.0.0.1
```

3. Open `http://127.0.0.1:4173/` in your browser. You can also open `index.html` directly in a browser since scripts are loaded via classic `<script defer>` tags with relative paths.

## Live Demo

- **Vercel Deployment**: `DEPLOYED_VERCEL_URL_PENDING` (deploy directly from the repository root with Framework Preset `Other` and no build command).

## Screenshots

- `[Screenshot Placeholder: Hero & 3D Car Overview — desktop]`
- `[Screenshot Placeholder: Interactive Anatomy & Aero Straight Mode — desktop]`
- `[Screenshot Placeholder: 360° Studio & Live Render Gallery — desktop]`
- `[Screenshot Placeholder: Mobile Layout & Start-Lights Reaction Game — 390x844]`

## Browser Compatibility

- **Verified**: Desktop **Google Chrome** and **Microsoft Edge (136)**, plus mobile/tablet viewports (`320×700` to `1920×1080`) tested via Chrome DevTools device emulation.
- **Not yet tested**: Mozilla Firefox, Apple Safari (macOS/iOS), and physical mobile/tablet hardware.
- **WebGL fallback**: If WebGL is unavailable, `body.nogl` activates automatically and all educational guides, standings, calendar, history, reaction game, and rating controls remain usable.

## Storage and Privacy

- Apex Racing has **no backend, database, analytics tracker, or remote API**.
- The five-star rating (`apex-rating`) is stored **locally in your browser's `localStorage`**. The website owner does not receive or collect individual visitor ratings.
- The reaction game's best time (`lightsout-best`) is also stored locally in `localStorage` when available.
- If `localStorage` is disabled or blocked, the rating selector still functions for the current page session and clearly informs you that the rating could not be saved locally. Clearing browser site data removes saved values.

## Credits and Licenses

- **Three.js (r149)** — MIT License ([js/lib/three.LICENSE.txt](js/lib/three.LICENSE.txt))
- **Orbitron Font** — SIL Open Font License ([assets/fonts/orbitron/OFL.txt](assets/fonts/orbitron/OFL.txt))
- **Saira & Titillium Web Fonts** — SIL Open Font License (embedded as WOFF2 in [css/fonts.css](css/fonts.css))
- **Disclaimer**: Unofficial Formula 1 educational fan project. Not affiliated with or endorsed by Formula 1, the FIA, or any constructor.

## Future Improvements

- Test and verify rendering/audio across Firefox, Safari, and physical iOS/Android devices.
- Capture and embed live screenshots once deployed.
- Optional server-side feedback aggregation if a backend endpoint is added in the future.
