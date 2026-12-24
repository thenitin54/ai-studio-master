# 02 — Animated Web Studio (Vite + React + TS + Tailwind + 3D)

A zero-config **Vercel Hobby Free** landing page and reusable UI design system powered by Vite, React 18, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, and Three.js / React Three Fiber.

## Reusable UI Design System (`src/components/ui/`)

- `GlassCard.tsx` — Backdrop blur, pointer-tracked ambient border glow, and reduced-motion-safe 3D hover tilt.
- `MagneticButton.tsx` — Framer Motion spring magnetic hover button (supports both `<button>` and `<a>` semantics).
- `ScrollReveal.tsx` — GSAP ScrollTrigger smooth entrance wrapper with automatic cleanup.
- `Hero3D.tsx` — Lightweight Three.js wireframe core + adaptive particle background (`380` mobile / `840` desktop points, `dpr={[1, 1.5]}`, WebGL fallback, pause/play support).

## Commands

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check + production bundle into dist/
npm run preview  # Preview dist/ locally
```

## Deploy to Vercel Hobby (₹0)

Push this repository to GitHub, import it in [Vercel](https://vercel.com/), set **Root Directory** to `02_animated_web_studio`, and deploy. `vercel.json` is already configured.
