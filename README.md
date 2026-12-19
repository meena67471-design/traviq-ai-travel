# TRAVIQ — AI Travel Companion

An AI-powered smart travel companion that helps travellers discover destinations.

## Current status (honest)

**Implemented**
- TRAVIQ illustration & motion system: 12 original illustration components (+ 6 empty-state and 3 success variants), one character family, TRAVIQ colours, reduced-motion support.
- A showcase website with interactive, **simulated** state demos (camera scan, translator, voice guide, save destination, create trip).

**Not implemented yet (from the 15 Figma screens)**
Splash · Onboarding · Language Preference · Home Dashboard · AI Camera & Upload · Place Recognition Result ·
Historical Place Details · AI Voice Tour Guide · Language Translator · Explore Map · AI Travel Chat ·
Trip Planner · Saved Places · Profile & Settings · Menu Photo Translator.
There is no routing, no real AI/camera/translation/map/voice backend, and no accounts or storage yet.
The demos use fake delays; they are not connected to real services.

## Run locally
```bash
npm install
npm run dev        # opens http://localhost:5173/dev.html
npm run build      # type-checks, builds, writes ./index.html and ./docs/index.html
```

## Deploy on GitHub Pages
The build outputs ONE self-contained `index.html` (JS + CSS inlined — no asset paths to break).
It is written to both the repo root and `/docs`, so either works:
Settings → Pages → Source: *Deploy from a branch* → `main` → **/ (root)** or **/docs**.

The source page is `dev.html` (not `index.html`) on purpose, so GitHub can never serve an unbuilt page.
If the app ever fails to start, the page now shows an on-screen error message instead of a blank screen.

## Tech
React 18 · TypeScript · Vite · Framer Motion · vite-plugin-singlefile
