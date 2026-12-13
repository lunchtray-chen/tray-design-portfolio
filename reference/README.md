# Tray portfolio — handoff for Claude Code

Everything needed to rebuild the portfolio in React from the design canvas.

```
DESIGN.md                 ← read first: visual language, tokens, components, motion, open questions
reference-screens/        ← exact source of every desktop screen (canvas format, see below)
reference-screens/mobile/ ← the same five pages at 390px
src/tokens/tokens.css     ← CSS variables + type classes (import once)
src/tokens/tokens.ts      ← same tokens for JS
src/components/*.tsx      ← reference implementations of the interactive / signature pieces
src/components/components.css
src/hooks/useScrollSpy.ts
src/data/pile.json        ← hero shape-pile layout (positions only)
src/data/shapes.json      ← hand-drawn shapes, built from assets/shapes/ by `npm run shapes:build`
assets/                   ← logo, footer dome, individual shape SVGs
```

## How to use with Claude Code
1. Create the app (e.g. `npm create vite@latest tray -- --template react-ts`, or Next.js).
2. Copy `src/` and `assets/` in; import `src/tokens/tokens.css` and `src/components/components.css` at the root.
3. Add to your `CLAUDE.md`: *"Follow DESIGN.md exactly. Match the reference screens in
   reference-screens/ pixel for pixel; use only tokens from src/tokens."*
4. Ask Claude Code to build each route from its reference screen, reusing the components here, then make it
   responsive to match the matching file in reference-screens/mobile/ (DESIGN.md §9 lists every mobile change).

## Reading `reference-screens/*.dc.html`
They're HTML with inline styles, plus a light template layer:
- `{{ name }}` = a value computed in the `<script type="text/x-dc">` block at the bottom (`renderVals()`); that block is the screen's interaction logic.
- `<sc-for list="{{ items }}" as="item">` = map over a list; `<sc-if value="{{ flag }}">` = conditional.
- `data-picture-slot` = an image placeholder; `data-shape` = a decorative hand-drawn shape.
- Ignore `<script src="./support.js">`, `<x-dc>` and `<helmet>` (helmet = `<head>` styles/fonts).

The `?raw` imports in Header/Footer are Vite syntax for inlining SVG; swap for your bundler's equivalent or an `<img>`.
