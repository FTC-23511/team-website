# AGENTS.md — Seattle Solvers (`seattlesolvers.com`)

Guide for AI agents updating the Seattle Solvers (FTC Team #23511) website.

This is a static [Astro](https://astro.build) site hosted on Vercel. Almost every seasonal or content update happens in `src/data/` and `public/images/`, not in layout code. Pushing to `main` deploys directly to production (`https://www.seattlesolvers.com`).

## Required Reading Before Non-Trivial Changes

- `README.md` — high-level map of the repo and deployment setup.
- `DESIGN.md` — design system (colors, typography, components, logo rules). Read before changing any styling or layout.
- `PRODUCT.md` — brand commitments, sourcing rules, and open decisions.

## Core Rules

1. **Every fact must have a real source.** Never invent awards, dates, stats, quotes, or specs from memory. Cite sources in the comment header of each `src/data/*.ts` file (team documents, FTCScout, FTC Events, YouTube oEmbed, sponsorship package).
2. **Member privacy.** Use **first names only** for students, alumni, mentors, and coaches (`src/data/team.ts`, `src/data/awards.ts`). Never publish last names, emails, or personal info.
3. **No trailing slashes.** `astro.config.mjs` enforces `trailingSlash: 'never'` and `build.format: 'file'`. Write all internal links without a trailing slash (e.g., `/about/team`, `/sponsors`).
4. **Dark-only design with one sanctioned light surface.** The site uses Solvers Dark tokens (`src/styles/global.css`); only the Our Sponsors roll and closing ask use `.ground-light`. Always use CSS tokens (`--paper`, `--ink`, `--gold-ink`, etc.), never hardcoded hex values in components.
5. **Never pre-tint photos.** Upload all photos in normal color; duotone and monochrome hover treatments are handled in CSS.
6. **Every image needs a provenance sidecar.** Every `.webp` added under `public/images/` must have a sibling `<file>.webp.json`:
   ```json
   {
     "prompt": "Origin: <where the file came from and exact processing steps>",
     "createdAt": "YYYY-MM-DDT00:00:00.000Z"
   }
   ```
7. **Always sync and verify before pushing.** Run `git pull origin main` first (other sessions may have pushed), then verify with `npm run check && npm run build`. For visual/logo/layout changes, also inspect the rendered pages (`/` and affected routes) in a browser before committing.

## Commands

```sh
npm run dev       # Local dev server (http://localhost:4321)
npm run check     # Astro + TypeScript check across all pages and data files
npm run build     # Build static output to dist/
npm run preview   # Preview the built dist/ output locally
```

## Where Content Lives

| Area / Page | Data File(s) | Image Folder |
| --- | --- | --- |
| Home stats, hero slides, sponsor list | `src/data/home.ts` | `public/images/home/`, `public/images/sponsors/` |
| Nav, footer, socials, emails, recruiting | `src/data/site.ts` | — |
| Meet the Team | `src/data/team.ts` | `public/images/team/` (`mentors/`, `coach/`) |
| Awards | `src/data/awards.ts` | `public/images/awards/` |
| Newsletters | `src/data/newsletters.ts` | `public/images/newsletters/` |
| Join the Team (`/apply`) | `src/data/apply.ts`, `src/data/site.ts` | — |
| Impact / Outreach | `src/data/impact.ts`, `src/data/testimonials.ts` | `public/images/impact/` |
| Robot season pages (`/robots/<slug>`) | `src/data/robots.ts` (reads results from `awards.ts`) | `public/images/robots/` |
| Resources, Designs, Portfolios | `src/data/resources.ts` | `public/images/resources/` |
| Videos & Workshops | `src/data/videos.ts` | `public/images/videos/` |
| LEGO Robotics Classes & Policies | `src/data/classes.ts` | `public/images/classes/` |
| Plate Manufacturing | `src/pages/services/plate-manufacturing.astro` | — |
| Sponsors, Become a Sponsor, Donate | `src/data/sponsors.ts`, `src/data/home.ts` | `public/images/sponsors/`, `public/documents/` |
| Contact | `src/data/contact.ts`, `src/data/site.ts` | — |
| 3D Home Hero Robot (Cypher) | `src/scripts/cypher.ts`, `src/components/CypherHero.astro` | `public/models/`, `public/images/home/` |

---

## Update Playbooks

### 1. Updating Sponsors

Both the home logo wall (`src/components/home/Sponsors.astro`) and the `/sponsors` roll (`src/components/sponsors/SponsorRoll.astro`) read from `sponsorTiers` in `src/data/home.ts` and share sizing logic in `src/components/sponsors/logoSize.ts`.

**Logo preparation (important to avoid blurry logos):**
1. Start from the highest-resolution vector/PNG asset supplied by the team (avoid low-res screenshots; upscaling on 2× Retina screens looks visibly blurry).
2. Ensure clean transparency — remove any white background **including enclosed letter counters**, preserving anti-aliased edges, and trim transparent margins.
3. Compute the logo's largest drawn CSS size from `src/components/sponsors/logoSize.ts`:
   - `SIDE = { xl: 168, l: 118, m: 84, s: 62, xs: 48 }`, `EXP = 0.42`.
   - Home wall: `height = (SIDE[tier] * (optical ?? 1)) / ratio^0.42`, `width = height * ratio`.
   - `/sponsors`: `height * 0.85 * (grow ?? 1)`.
4. Export as **lossless WebP** resized with `sharp` (`lanczos3`) to **~3× its largest drawn CSS dimensions**. Do not leave tiny tier logos at 640px+ (5×–11× browser downscaling blurs sharp edges) and do not export below ~2.5× (Retina screens will upscale and blur).
5. Save to `public/images/sponsors/<slug>.webp` and write `public/images/sponsors/<slug>.webp.json`.

**Adding or editing the entry in `src/data/home.ts`:**
- `ratio`: exact `naturalWidth / naturalHeight` rounded to 3 decimal places.
- `href`: sponsor website URL (empty string `''` renders an unlinked mark). Platinum, Diamond, Gold, and Silver sponsors link out; in Bronze, leave `href: ''` unless the team specifically asks to link that sponsor.
- `optical`: optional visual-weight multiplier (default `1`) applied on both `/` and `/sponsors` — nudge up (`1.15`–`1.35`) for thin/light marks, down (`0.9`) for heavy bold wordmarks so peers in the same tier read equally weighted.
- `grow`: optional multiplier on `/sponsors` only (used for Platinum/Diamond callouts).
- `darkMono`: controls the resting monochrome appearance on the dark home wall. Default inverts dark artwork to light; use `'plain'` for already-light artwork, or `'silhouette'` (`brightness(0) invert(1)`) when mid-tone colors or dark gray text invert too dimly.
- `bare: true`: skips the light hover plate on the home wall when the logo's real colors already read clearly on the dark ground (e.g., bright red/white marks).
- `opaque: true`: for logos that carry their own solid background rectangle.
- `caption: true`: prints the sponsor name underneath a wordless icon mark.

**Platinum / Diamond sponsors & Sponsorship Package:**
- Platinum and Diamond tiers render sponsor stories beside their logos: add a matching key (exact `name`) to `sponsorStories` in `src/data/sponsors.ts`.
- If the sponsorship package PDF changes, replace `public/documents/sponsorship-package-2026.pdf` (keep around ~3 MB, not Canva's raw multi-tens-of-MB export) and update `sponsorshipPackage` and tier benefits in `src/data/sponsors.ts`.

### 2. Adding a New Season & Robot

Follow this order so cross-file lookups stay in sync:

1. **Awards (`src/data/awards.ts`):** Add the new season at the top of `ftcSeasons` (newest first). List events chronologically, judged awards before alliance results. Update `headline` if the team's flagship result changed.
2. **Robot page (`src/data/robots.ts`):** Add the new season at the top of `seasons`. `src/pages/robots/[slug].astro` automatically generates `/robots/<slug>`. Event results are pulled from `awards.ts` by exact event name, so names must match verbatim. Add robot/event photos in `public/images/robots/` with `.webp.json` sidecars (and optional `small` copies for phone thumbnails).
3. **Navigation (`src/data/site.ts`):** Add `{ label: '<GAME NAME>', href: '/robots/<slug>' }` as the **first** child under `Robots` in `nav` (the home `/#robots` link and 404 page follow this entry).
4. **Redirect (`astro.config.mjs`):** Point `'/robots'` in `redirects` to the new `/robots/<slug>`.
5. **Resources & Videos:**
   - Add the season's CAD releases and portfolios at the top of `designSeasons` and `portfolioSeasons` in `src/data/resources.ts` (counts on `/resources` update automatically).
   - Add new videos in `src/data/videos.ts` (if tying videos to the new robot page, add the season id to the `Video['season']` union type).
6. **Home stats (`src/data/home.ts`):** `Team members` updates automatically from `students.length` in `team.ts`, and the third stat reads from `headline` in `awards.ts`. Manually update the `Awards` count and `OPR percentile` stat when new season numbers are confirmed.
7. **3D Home Hero Robot (optional — when replacing Cypher):** Follow `tools/pointcloud/README.md` to generate `public/models/cypher.bin` from the Onshape STL, update bounds (`LO`, `EXT`) in `src/scripts/cypher.ts`, update `POINTS` in `src/components/CypherHero.astro`, and regenerate `public/models/cypher-poster-dark.webp` and `public/images/home/hero-poster.webp`.

### 3. Updating Team Members, Mentors & Coaches

- Edit `src/data/team.ts` (`students`, `alumni`, `mentors`, `coaches`).
- Use **first names only**.
- Portraits: crop head-and-shoulders to `600×800` `.webp` in normal color, save in `public/images/team/` (students/alumni), `public/images/team/mentors/`, or `public/images/team/coach/`, and add a `.webp.json` sidecar.
- If a member has no photo yet, omit `photo` — the card shows their initial automatically.
- Updating `students` automatically updates the home page's `Team members` stat.

### 4. Adding a Newsletter

1. Export page 1 of the newsletter as two `.webp` files in `public/images/newsletters/`:
   - `<yyyy-mm>.webp` (`880px` wide, where `<yyyy-mm>` is the first month covered)
   - `<yyyy-mm>-360.webp` (`360px` wide, for `coverSmall` in back-issue slots)
   - Add `.webp.json` sidecars for both.
2. Prepend the new issue to `issues` in `src/data/newsletters.ts` with its Canva share link, `period`, `season`, `topics`, `cover`, and `coverSmall`. The first entry is featured automatically.

### 5. Updating Classes & Recruiting

- **Class sessions (`src/data/classes.ts`):** Add sessions with ISO dates (`YYYY-MM-DD`, Pacific time) to `intro` or `advanced`. The page automatically switches between the sign-up form and the interest form based on whether any session is still upcoming.
- **Recruiting (`src/data/site.ts`, `src/data/apply.ts`):** When applications open, set `recruiting.open = true` and `recruiting.form = '<url>'` in `src/data/site.ts`, and update `closedSeason`, `nextSeason`, and `opens`. Update copy/subteams in `src/data/apply.ts` if needed.

### 6. Adding Videos or Outreach

- **Videos (`src/data/videos.ts`):** Verify the official title and channel via YouTube oEmbed (`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json`). Download `https://i.ytimg.com/vi/<id>/maxresdefault.jpg`, convert to `.webp` plus a `480px`-wide `-480.webp` (`thumbSmall`) in `public/images/videos/` with `.webp.json` sidecars.
- **Outreach / Testimonials:** Edit `src/data/impact.ts` and `src/data/testimonials.ts`. Only include verified figures and verbatim attributed quotes.
