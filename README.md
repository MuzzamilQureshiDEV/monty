# Monty Web Designs: website

A 3-page, mobile-first, animated site for Monty Web Designs (Birmingham).

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | Hero with device mockups, marquee, stats, featured work, Paul's Barbers before/after slider, 30-second tour, services bento, process timeline, packages, review carousel (placeholders), CTA |
| Portfolio | `portfolio.html` | Filterable project grid (tilt, zoom and red overlay on hover), screenshot preview dialog, Paul's Barbers case study |
| Request a website | `request.html` | 4-step form with progress bar, inline validation, live "your site preview" with % complete, success screen with confetti |

No framework and no build step needed to serve it: plain HTML, CSS and JS.

## Editing

Page bodies live in `src/*.html`. The shared header, mobile menu, footer and icons live in `build.py`.
After editing, run:

```bash
python build.py
```

This regenerates `index.html`, `portfolio.html` and `request.html` in the root. Don't edit those three directly.

## Before launch: things to fill in

- **Reviews:** the 3 testimonial cards on Home are marked PLACEHOLDER. Replace them with real reviews, used with the client's permission.
- **Live site links:** in `src/portfolio.html`, set `href="https://..."` on each `.work-card-inner`. While it's left as `#`, the card opens a large screenshot instead.
- **Astro Trims:** the location is unknown, so the card says "Barbershop". Add the town.
- **30-second tour:** this is currently an animated slideshow of the portfolio screenshots. To use a real video, swap the `.reel` images for a `<video>`.
- **Socials:** the footer links WhatsApp, email and phone. Add Instagram or Facebook if Monty has them.

## The form

- **On Netlify:** submissions go to Netlify Forms (`data-netlify="true"`). Turn on email notifications in Netlify → Forms.
- **Anywhere else (e.g. GitHub Pages):** the form opens the visitor's email app with the brief filled in and addressed to montywebdesigns@outlook.com. It also offers a "Copy brief" button.
- **Packages:** links like `request.html?package=business` pre-select a package.

## Design tokens

- Postbox red `#D7261E`, near-black `#0E0E10`, off-white `#F7F5F2`, stone `#E9E4DC`
- Space Grotesk (display) and Inter (body)
- Radii: 12, 16 and 24px, plus pill buttons

Components map 1:1 to React + Tailwind + Framer Motion: `.btn`, `.card`, `.work-card`, `.price-card`, `.field` / `.input`, `.chip`, `.section-head`, `.ba` (before/after).

Motion respects `prefers-reduced-motion`. Page transitions use the CSS View Transitions API, with a curtain fallback.
