# Clicktator

We rule the clicks. Site for Clicktator — websites, SEO and marketing, sold as departments (Build, Rank, Grow) or as the whole regime.

Static site, no build step. Deploy the repo root to Vercel, Netlify or any static host.

## Structure
- `index.html` — the site
- `assets/css/style.css` — design tokens and styles
- `assets/js/main.js` — fog + laser hero, neon sign, nav, department rack + CRT console, drawers, ⌘K palette, market map, contact form
- `assets/brand/` — logo (`clicktator-logo.svg`, `clicktator-logo-on-light.svg`), mark (`clicktator-mark.svg`, crowned cursor), app icon, PNGs, OG image
- `assets/fonts/` — self-hosted Tilt Neon, Instrument Sans, VT323 (OFL)

## Before launch
- Domain is set to `obeythe.click` in `index.html`, `robots.txt`, `sitemap.xml`. Change it there if you buy a different one.
- Contact form: set `data-endpoint` on `#contact-form` (e.g. a Formspree URL) to post JSON, or change `CONTACT_EMAIL` in `main.js` (default fallback opens a prefilled email).
- Stack timelines live in `STACKS` in `main.js`.

## Adding an agency
Copy a `.unit` block in `index.html`, give it `data-module`, a `--c` color and a checkbox value, add a `.vu__ch` meter, then add its entries to `STACKS` and `DETAIL` in `main.js`.

## Brand
Palette: white neon. Ink `#06070A`, chalk `#EEF1F6`, cool white `#E6F3FF`, warm white `#FFF2E0`, lilac white `#F4EEFF`, mint white `#E9FFF6` (Guard).
Type: Tilt Neon (signage), Instrument Sans (body), VT323 (CRT readouts only).
