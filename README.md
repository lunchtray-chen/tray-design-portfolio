# Tray Chen — portfolio

Next.js 16 (App Router) + MDX, deployed on Vercel. Design source of truth: [`reference/`](reference/README.md).

## Run it
```bash
cp .env.example .env.local   # set PORTFOLIO_PASSWORD and AUTH_SECRET (openssl rand -hex 32)
npm install
npm run dev                  # http://localhost:3000
```

## Adding content
| What | Where |
|---|---|
| Case study | `content/work/<slug>.mdx` — copy `avocado.mdx` (standard) or `tangerine-tabs.mdx` (3-part tabbed) |
| Case-study images | `public/images/work/<slug>/` → `<Img src="/images/work/<slug>/hero.png" alt="…" aspect="16 / 10" />` |
| Protected case study | `protected: true` in frontmatter; images in `private/work/<slug>/` → `src="/media/work/<slug>/…"` |
| Artworks | `content/artworks.ts` + `public/images/artworks/` |
| About, links, email | `content/about.ts`, `content/site.ts` |
| Résumé | `public/resume.pdf` |

Frontmatter fields: `title, type, year, accent, oneLiner, summary?, role, timeline, team, cover?, coverAlt, order, featured?, protected?, draft?, template, next?`. A typo fails the build with a readable message.

Search for `[` to find every remaining placeholder.

## Deploy (Vercel)
1. Push to GitHub, then **vercel.com → Add New → Project → import this repo** (framework auto-detected).
2. Add environment variables `PORTFOLIO_PASSWORD` and `AUTH_SECRET` (Production + Preview).
3. Update `site.url` in `content/site.ts` once you have a domain.
