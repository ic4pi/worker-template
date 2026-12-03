# SemantiQ

Marketing site for SemantiQ — advanced websites, semantic SEO and marketing, sold as modules (Build, Rank, Grow) or as one stack.

Static site, no build step. Deploy the repo root to Vercel, Netlify or any static host.

## Structure
- `index.html` — the site
- `assets/css/style.css` — design tokens and styles
- `assets/js/main.js` — topic-graph hero, nav, stack builder, module drawer, ⌘K palette, intent map, contact form
- `assets/brand/` — logo (`semantiq-logo.svg`, `semantiq-logo-on-light.svg`), lettermark (`semantiq-mark.svg`), app icon, PNGs, OG image
- `assets/fonts/` — self-hosted Unbounded + Instrument Sans (OFL)

## Before launch
- Replace `semantiq.example` with the real domain in `index.html`, `robots.txt`, `sitemap.xml`.
- Contact form: set `data-endpoint` on `#contact-form` (e.g. a Formspree URL) to post JSON, or change `CONTACT_EMAIL` in `main.js` (default fallback opens a prefilled email).
- Stack timelines live in `STACKS` in `main.js`.

## Adding an agency
Copy a `.bay` block in `index.html`, give it `data-module`, a `--c` color and a checkbox value, then add its entries to `STACKS`, `DETAIL` and the console wires in `main.js`.

## Brand
Palette: Void `#080620`, Deep `#120E33`, Ion `#45F0FF`, Plasma `#C14BFF`, Flux `#FF4FA3`, Frost `#E8ECFF`.
Type: Unbounded (display), Instrument Sans (body).
