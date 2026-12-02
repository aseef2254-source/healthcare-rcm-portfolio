# Portrait-led portfolio release

The opening now introduces Aseef through a large photographic portrait, oversized name, layered lighting and restrained scroll/pointer depth. The original supplied portrait remains in About; the new transparent hero asset was produced with the built-in image-generation tool, preserving identity, expression and clothing. Its source prompt requested background extraction only, clean alpha edges, no text, no added objects and no baked-in lighting effects. Desktop and mobile WebP assets are 110 KB and 47 KB.

The homepage no longer displays the film player, playback labels or film explanation. The standalone film remains available at its existing route. India appears in the personal About paragraph, rather than the hero or contact positioning. Services and selected work now precede the deeper interactive experiences.

The inquiry asks for name, email and the business challenge, with a required callback number only when Phone is selected. Submission prepares a visible email draft for review, with email-app and copy options. The static website does not send or store inquiries. Email and phone links remain available without JavaScript.

## Validation

- Production build: 80 files, 26 indexable pages and a noindex 404 page.
- 596 local references, 179 anchors, 19 JSON-LD blocks and four original evidence files verified.
- 26 routes checked at 1920×1080, 1440×900, 1280×800, 768×1024, 390×844 and 360×800: no overflow, broken images or browser errors.
- 13 interaction checks passed, including mobile keyboard navigation, reduced motion, portrait scroll response, phone validation, accurate email draft, filtering, deep links and no-JavaScript fallbacks.
- 120 synthetic financial filter combinations passed with separate expected-to-remittance, remittance-to-posting and remittance-to-bank comparisons.
- Local lab samples: desktop LCP 300 ms; throttled mobile LCP 2,400 ms (150 ms latency, 1.57 Mbps download, 4× CPU). CLS 0 on both. These are single local samples, not production field measurements or a Lighthouse score.

## Hosting

The build supports the existing GitHub Pages address and the requested Cloudflare Pages address through SITE_URL. The requested Cloudflare project is `aseefsaiyad`; availability and publication must be confirmed in the account before claiming that address is live. Build command: `SITE_URL=https://aseefsaiyad.pages.dev node scripts/build.mjs`; output: `dist`.

The free hosting workflow and deployment configuration are documented in CLOUDFLARE-DEPLOYMENT.md. Cloudflare deployment awaits account authentication; this file does not assert it has occurred.
