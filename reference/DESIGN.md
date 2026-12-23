# Tray — Portfolio design conventions

A product-design portfolio with a playful, hand-made streak: clean editorial layouts on warm paper,
punctuated by solid accent blocks and flat hand-drawn shapes — and a caterpillar mascot who shows up
in the hero pile and as the footer itself. **Calm structure, playful details.** When in doubt, keep the
layout quiet and let one accent block or one shape carry the personality.

The source of truth for every value below is `reference-screens/*.dc.html` (exported from the design
canvas) plus `src/tokens/tokens.css`. If this file and a screen disagree, the screen wins — tell Tray.

---

## 1. Site map

| Route | Screen file | Notes |
|---|---|---|
| `/` | `home.dc.html` | Hero (name hover + shape pile), Selected work, footer |
| `/work/:slug` | `case-study-tangerine-tabs.dc.html` | The one **special** case study: 3 parts (UI/UX · Physical Design · Illustration), Tangerine accent |
| `/work/:slug` | `case-study-avocado.dc.html` | The **standard** case-study template, shown with Avocado as its accent |
| `/artworks` | `artworks.dc.html` | Masonry of illustration / graphic / 3D pieces, 2 featured, bloom-to-reveal cards |
| `/about` | `about.dc.html` | Portrait + "I am:" picker, Experience, Find me on |

Every page also has a phone version in `reference-screens/mobile/<name>.mobile.dc.html` (section 9).

`_board-color-system` and `_board-components` are reference sheets, not pages.

Nav labels: **Works** (`/`, also active on case studies) · **Artworks** · **About**. The old name
"Playground" was renamed to "Artworks" everywhere — don't reintroduce it.

---

## 2. Colour

### Accents
| Name | Main | Tint (behind images) | Deep (text on tint) | Text on main |
|---|---|---|---|---|
| Tangerine | `#EF5B23` | `#FDDDCC` | `#A8390F` | White |
| Golden | `#FFBE1F` | `#FFF0C7` | `#6E4E00` | Ink |
| Teal | `#00818A` | `#CCEBED` | `#004E54` | White |
| Coral | `#FF7A96` | `#FFE0E7` | `#962841` | Ink |
| Sky | `#3D8BE0` | `#DCEAFA` | `#1F558F` | White |
| Avocado | `#8DB436` | `#E8F2D2` | `#475E14` | Ink |

### Neutrals
Ink `#1A1A1A` · Paper `#FAF7F2` (page) · White `#FFFFFF` (cards, chips) · Surface `#F1EDE6` (empty image
slots) · Line `#E9E3DA` (the **only** divider colour) · Gray 600 `#5B5954` (body) · Gray 500 `#66645F`
(labels) · Gray 400 `#B5B2AA` (decorative "/" separators) · Gray 300 `#CFCCC4` (body on dark) ·
Charcoal `#222222` / `#2A2A2A` (panels/slots on dark) · Cocoa `#4A2418` (email pill, caterpillar antennae).

### Rules
1. **One loud colour per section.** Full accent fills are reserved for: the homepage featured project,
   the case-study hero, the "How might we" callout, the Impact panel, featured artworks, the "Find me on"
   block, the next-project card and the footer dome. Everything else sits on Paper.
2. **Each case study owns one accent** (hero, callout, Impact, active-section star). The next-project
   card uses a *different* accent so it reads as a different project.
3. **White text on Tangerine and Teal**, Ink text on Golden, Coral, Avocado. Secondary text on an accent
   uses `rgba(255,255,255,.85)`; "/" separators `rgba(255,255,255,.55)`.
4. Image slots on accent blocks: `rgba(255,255,255,.28)`; on light accents `rgba(26,26,26,.12)`.
5. Decorative shapes may use any accent; place them so neighbours differ.
6. No gradients, no drop-shadow cards, no left-border "accent" cards.

---

## 3. Typography

Two families only (Google Fonts): **Funnel Display** (headings) and **Funnel Sans** (body, UI and labels).
No mono font and no all-caps text: labels are sentence case.

| Token | Font | Size / line-height | Weight | Tracking | Used for |
|---|---|---|---|---|---|
| display-96 | Display | 96 / 1 | 500 | −0.04em | Page titles: "Tray Chen!", Artworks, "Hi, I'm Tray.", case titles, Impact numbers |
| display-44 | Display | 44 / 1.05 | 500 | −0.03em | Section headings (Selected work, Experience, Find me on), featured/next-project titles |
| display-28 | Display | 28 / 1.15 | 500 | −0.025em | Project-card titles, case-study section headings, featured artwork titles |
| display-22 | Display | 22 / 1.3 | 500 | −0.02em | Small headings: callout question, "I am:", part switcher |
| lead | Sans | 22 / 1.5 | 400 | — | Intro sentence under a page title |
| body | Sans | 18 / 1.65 | 400 | — | Paragraphs (Gray 600) |
| small | Sans | 16 / 1.6 | 400–500 | — | Nav, captions, one-liners, text links (500) |
| fine | Sans | 14 / 1.5 | 400 | — | Image-slot labels, card-back descriptions, table text |
| label | Sans | 14 / 1.5 | 500 | — (tabular numbers) | Eyebrows, numbers, years, metadata, in Gray 500 |
| — | Sans | 32 | 600 | −0.02em | Footer email pill only |
| — | Sans | 18 | 600 | — | Footer links, "Find me on" pills |

**Project title format:** `Name / Type Year` — name in Ink 500, then a Gray 400 "/" and the
type-and-year in Gray 500 at weight 400 (on accents: soft white). Artworks cards use `Title … YEAR`
(title left 16/500, year right as a label (14); featured cards: 28 / 18).

---

## 4. Space, layout, radius

- **Spacing scale:** 4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64 · 80 · 112. Nothing else.
- **Page container:** `max-width: 1280px; padding: 0 clamp(20px, 5vw, 48px)` → 1184px content at 1440.
- **Section rhythm:** 112px between major sections and before the footer; a section starts with a 1px
  Line divider, **48px** to its heading, **32px** heading→content.
- **Grids with captions:** 48px row gap, 24px column gap.
- **Header→first content:** 40px (homepage hero: 80px, it's taller on purpose).
- **Radius:** pill 999 (buttons, chips, switcher) · **12** every standalone rectangle (cards, colour blocks, images, video) · **6** a rectangle nested inside a card (its image, a panel) and small tiles · **4** the smallest pieces (lightbox, strip tiles, focus ring). Same on mobile.
- **Dividers are rare.** Only between real sections, the Experience table and the case-study side nav.
  Lists (e.g. "Three decisions") use space, not lines.

---

## 5. Components (see `_board-components`)

- **Header** — tomato logo (36px, links home) left; on accent-coloured case-study heroes the logo is the
  lemon instead. Nav right (16px Gray 600). The active tab gets a 14px hand-drawn marker (one-colour
  silhouette): Works = Tangerine star, Artworks = Coral flower, About = Teal peach.
- **Email pill (primary CTA)** — Cocoa, full pill, 84px tall, 32px/600 cream text, ends with "↗", `mailto:`.
- **Footer links** — white 18/600, separated by Coral "/" ("blush marks"). No underline, no arrows.
- **Text link** — 16/500 Ink, "→" after for forward, "←" before for back.
- **Chips** (Artworks filters, About keywords) — 44px pill, White + Line border, 14/500; selected = Ink fill, Paper text.
- **Part switcher** (tabbed case study only) — one long white pill track with a hairline; three equal
  segments, 60px tall, 22px Funnel Display; selected = Tangerine fill, white text.
- **Featured project block** — Tangerine, 12 radius (its image 6), text left (title 44, one-liner, "Read case study →"),
  16:9 screenshot right on the tangerine tint.
- **Project card** — 16:9 image (12 radius), title row `Name / Type Year` (28) + label right, one-liner (16, Gray 600).
- **Artworks strip** (homepage) — black tile with six hand-drawn shapes on coloured squares, "Artworks" 44px, "See it all →".
- **Callout** — accent block, 12 radius, small shape + 22px question.
- **Impact panel** — accent block, two big numbers (96) each with a small shape above; inside the article column.
- **Next-project card** — full width under the article, a *different* accent, label · 44px name · one-liner →, 16:10 cover.
- **"Find me on"** — Tangerine block, white 44px heading, cream pills (18/600 Ink, "↗"), illustration slot bottom-right.
- **Image slot** — Surface or the section accent's tint, 12 radius (6 inside a card), 14px label (replace with real images).

---

## 6. Shapes & the caterpillar (the brand's personality)

- **Hand-drawn shapes:** flat, solid, slightly wobbly food shapes (`assets/shapes/*.svg`, built into
  `src/data/shapes.json` by `npm run shapes:build`; fills must be palette colours): avocado,
  blueberry (×3), carrot, flower, lemon, orange, peach, peas, star, tomato. No strokes, no gradients,
  no shadows. Shapes are drawn in their own colours; only small markers (nav, case-study TOC star)
  are one-colour silhouettes. A shape whose main colour matches the background is swapped for another.
- **Hero pile** (`src/data/pile.json`, `ShapePile.tsx`): all twelve shapes resting on the floor of the
  hero, **edge to edge in 2D, no overlaps**, sloping up to a peak right of centre (tomato, avocado,
  star) and spilling off the right edge. The layout is a physically settled pile, so it barely moves
  when the physics wakes on load. The **caterpillar** lies on a bed of orange, peach and lemon,
  **facing left**: body segments alternate Avocado and Golden, Tangerine head and tail, Cocoa
  antennae/nose/mouth, Avocado-deep legs. Shapes and caterpillar can be grabbed and thrown, and the
  caterpillar eats food dragged to its mouth.
- **Footer = caterpillar head:** Tangerine dome on Paper, two small brown antennae tucked behind it,
  slogan curved along the top ("Let's build something people love using."). No face on the footer.
- Use shapes as markers (nav, case-study TOC star, Impact icons), stickers in corners, or the pile —
  never as backgrounds behind body text.

---

## 7. Motion & interaction

| Where | Behaviour |
|---|---|
| Hero name (`NameHover`) | Hovered letter swaps to a random symbol `& % ★ @ # * ✦ ? § ¶ ♥ +` in Tangerine/Teal/Golden/Coral/Avocado, tilted ±15°, pop easing; reverts 0.9s after leave |
| Artwork cards & featured artworks | Hover: image scales 1.02. Click → **lightbox**: the piece as large as fits (4px radius, `--r-small`) over a see-through Charcoal veil (86%), title (18/500) + one line (14, Gray 300) under it; round 56px Paper ← / → buttons pinned to the screen's left and right edges (bottom corners on phones), so they don't move between pieces, 48px close top-right. Arrow keys, swipe, Esc and backdrop click work; steps through the visible (filtered) pieces in page order and wraps. Opens with a .3s fade; switching pieces fades/scales from .98 |
| Case-study side nav | Sticky ≥900px; scroll-spy highlights the current section with the accent star; links smooth-scroll |
| Tabbed case study | Part switcher (under Overview) and side "Parts" list both swap the middle content + TOC; side list also scrolls to the switcher |
| About keywords | Chip selection swaps the portrait/drawing and caption |
| Respect `prefers-reduced-motion` | Blooms/transitions become instant (already in `tokens.css`) |

---

## 8. Accessibility notes (please keep)

- Real `<a>`/`<button>` everywhere; `aria-pressed` on toggles, `aria-current` on nav/TOC.
- Decorative SVGs `aria-hidden`; the name keeps `aria-label` while letters animate.
- Touch targets ≥44px.
- **Known contrast trade-offs Tray chose:** white text on Tangerine (~3.2:1) and on Avocado is fine
  for large text but below 4.5:1 for small text (12–16px labels, footer links, card-back lines). If
  accessibility becomes a priority, use Ink for small text on those colours or darken them slightly.
- **Not yet designed — add these:** visible keyboard focus (suggest a 2px Ink outline, 3px offset; White
  on dark/accent blocks), hover states for cards (e.g. image scale 1.02), and a skip-to-content link.

---

## 9. Responsive — mobile (390px), see `reference-screens/mobile/`

Desktop and mobile share every colour, font and component; mobile only changes size, spacing and layout.
Suggested breakpoint: **< 640px = mobile**. Case-study side column becomes hidden below 900px.

**Type on mobile**
| Desktop | Mobile | Used for |
|---|---|---|
| 96 Display | **44** | Page titles, Impact numbers |
| 44 Display | **32** | Section headings, footer slogan |
| 28 Display | **22** | Project-card / case-section titles |
| 22 Display | **20** | Card backs, callout, "I am:" |
| 22 Sans (lead) | **18** | Intro sentences |
| 18 Sans (body) | **16** | Paragraphs |
| 16 Sans | 14 | Artworks gallery captions only |
| 32 Sans (email pill) | **20** | Footer email pill (60px tall) |
| 14 Sans label | 14 | Labels (unchanged) |

**Space & radius on mobile:** same scale (4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64 · 80 · 112); section rhythm
**64px** instead of 112; container gutter 20–24px. Radii stay the same as desktop.

**Per page**
- **Header:** logo + three links on one row (20px gap).
- **Home:** name and intro, then the shape pile at 50% scale directly under it, 48px before Selected work.
  Featured project: 24px top / 12px side padding so the screenshot is nearly full width. Projects stack 1-up.
  Artworks tile: text above, 3×2 shape grid below, no fixed height.
- **Case studies:** **no side column** (breadcrumb/Parts/On this page are hidden). Hero shapes scaled to 45% and
  lifted above the cover; cover mockup is 4:3 and overlaps the hero by 96px. Phone screenshots 2-up. Part switcher
  stays full-width in the article with 14px labels that may wrap. A **back-to-top button** (48px Ink circle, white
  ↑, fixed bottom-right 16px) appears on case studies only.
- **Artworks:** Tangerine feature full width → 2-column grid of 6 → Teal feature → 2-column grid of 6.
  Card backs use 16px padding.
- **About:** portrait above bio; Experience table fits the width (fixed layout, 14px, no horizontal scroll);
  "Find me on" content centred: heading, wrapped 48px pills, illustration below.
- **Footer:** the slogan moves **above** the caterpillar head as a black 32px heading; the head is a 460px-tall crop
  showing the whole dome and both antennae; links (white 16/600, Coral slashes) and the 60px email pill sit inside;
  "Made with…" sits inside the bottom of the head in **Ink**.

## 10. Things to decide / easy to miss

- **Real content model.** Suggest one MDX/JSON file per project: `title, type, year, accent, cover,
  oneLiner, role, timeline, team, platform, sections[], impact[2], reflection, next`. The tabbed case
  study adds `parts: [{id, label, sections[]}]`.
- **Artworks data:** `title, year, medium, aspect, image, backImages[], featured?, details?`. Make the
  filter chips actually filter (currently visual only).
- **Images:** export at 2× the displayed size; keep the aspect ratios used in the screens (16:9 project
  covers, mixed 4:5 / 3:4 / 1:1 / 2:3 / 16:10 artworks). Write alt text for every piece.
- **Favicon & social image:** use the tomato logo; make a 1200×630 OG image (Tangerine dome + name).
- **Meta:** page titles "Tray Chen — Works / Artworks / About / [Project]".
- **Resume:** link a PDF; consider opening external links in a new tab.
- **404 page** (a lone caterpillar would be on-brand), loading states, and lazy-loading images.
- **Fonts:** load with `display=swap`; self-host if performance matters.
- **SVG paths are heavy** (smooth hand-drawn paths). Inline them once (sprite) rather than per instance.
- **Placeholders** in brackets (`[Project name]`, `[you]@[domain].com`, `[YEAR]`) must all be replaced.
