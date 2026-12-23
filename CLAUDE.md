@AGENTS.md

# Tray portfolio — working rules

- **Follow `reference/DESIGN.md` exactly.** Match `reference/reference-screens/*.dc.html` (desktop) and `reference-screens/mobile/` (390px). If DESIGN.md and a screen disagree, the screen wins — flag it to Tray.
- **Only tokens** from `src/styles/tokens.css` (colours, spacing scale 4…112, radii, type classes `.t-*`). No new colours, no gradients, no drop-shadow cards.
- Next.js 16 App Router with **Cache Components on** — read `node_modules/next/dist/docs/` before using unfamiliar APIs. Request-time reads (`cookies()`, `searchParams`) must sit inside `<Suspense>`.
- Styling: plain global CSS split by area in `src/styles/` (BEM-ish class names), imported once in `src/app/layout.tsx`.

## Where things live
- `content/work/<study-name>.mdx` — one file per case study (the file name is the URL: `cloverknots`, `artifex-tinkers`…) (frontmatter validated by `src/lib/schema.ts`). Blocks: `<Section id title toc>`, `<Img src alt>` (takes the file's real shape; add `aspect` only to crop, or on a placeholder with no `src`), `<Video src label aspect>`, `<Row min>`, `<Caption>`, `<Callout>`, `<Divider>` (after the final-designs section: summary above, process below), `<Decisions>/<Decision>`, `<Impact items>`; tabbed studies add `<PartSwitcher />` and `<Part id label>`. Side-nav TOC is built from these tags by `src/lib/content.ts`.
- `content/artworks.ts`, `content/about.ts`, `content/site.ts` — the rest of the copy.
- Shapes: Tray's SVGs in `reference/assets/shapes/` → `npm run shapes:build` → `src/data/shapes.json` (fills must be token colours). `<Shape name size rotate />` draws one in Tray's colours from the sprite rendered once in the layout; pass `color` for a one-colour silhouette (small markers). The hero pile layout is `src/data/pile.json` (positions only).
- Protected case studies: `protected: true` → `npm run content:manifest` (runs automatically on dev/build) writes `src/generated/protected.json`, which `src/proxy.ts` gates. Their private images go in `private/work/<slug>/` and are referenced as `/media/work/<slug>/<file>`. Everything in `private/work/` except `.gitkeep` is gitignored, so those files never reach GitHub (so the site is never built from GitHub: `vercel.json` turns off Git deployments, and `npm run deploy` (`vercel --prod`) from this machine is the only way to update the live site. It uploads local files, and `.vercelignore` makes sure `private/work/` is included).
- Interaction foundations: `src/components/pile/` (Rapier 2D hero pile: `world.ts` loop/input/eating, `food.ts`, `caterpillar/` rig + brain + gestures + art), React `<ViewTransition>` for route transitions (none configured yet). Tuning numbers live in `RIG` (rig.ts), `EAT` (world.ts), `MEAL` (brain.ts), `GESTURE` (gestures.ts); `?debug=pile` overlays colliders and state.
- Caterpillar art: Tray's part SVGs in `reference/assets/caterpillar-shapes/` → `npm run caterpillar:build` → `src/data/caterpillar-parts.json`. Positions measured from `reference/hero-reference/caterpillar.png` live in `caterpillar/layout.ts`.

## Commands
`npm run dev` · `npm run build` · `npm run deploy` (production deploy from this machine) · `npm run lint` · `npm run typecheck`
