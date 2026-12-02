# Portfolio verification

Verified November 29, 2026 against the static source served at the GitHub Pages project base path.

## Automated integrity

`node scripts/check.mjs` passes for 9 HTML pages, 142 local references, 46 anchors, 8 JSON-LD blocks and 2 inline scripts. The checks validate asset existence, canonical URLs, sitemap coverage, IDs and ARIA references, script/JSON syntax, approved testimonial fidelity, the original 10-record synthetic dataset, and known hashes of the four preserved project files.

`node --check assets/site.js` and `git diff --check` pass. Regenerating the case pages with `node case-studies/build.mjs` also passes the integrity check.

## Browser checks performed

- Desktop at 1440 × 1000, tablet at 768 × 1024, and mobile at 390 × 844: reviewed hero composition, portrait loading, typography and horizontal overflow. No document-level horizontal overflow was observed.
- Revenue-cycle explorer: activated all 10 stages and verified their headings; tested ArrowRight and Home navigation, selected state and panel relationships.
- Behavioral-health explorer: checked the ABA exposure content, Home/Down on desktop and Right on mobile; orientation changes with the layout.
- Mobile navigation: verified open, Escape close, and automatic closure when resized to tablet width.
- Technology ecosystem: Analytics filter shows 2 platforms, All systems restores 16; selecting Excel updates its workflow description.
- Case study: opened the denial analysis page from the homepage; filtering Authorization shows 2 of the original 10 records, and resetting shows all 10. Its table scrolls within the page at mobile width.
- Capability statement: opened from the introduction and visually inspected its dedicated layout. The save-as-PDF feature is a browser print action, not a pre-generated PDF.
- No console errors or warnings were recorded during the inspected interactions.

## Source-reviewed accessibility and performance

The site includes semantic landmarks, a skip link, descriptive image text, visible keyboard focus, native disclosures, tab/panel ARIA state, and reduced-motion rules. Mobile revenue-cycle controls use 14px text and 68px minimum height. Reduced-motion CSS disables transitions/animations and smooth scrolling; the script avoids motion reveals when the preference is set. Reduced motion was checked in source, not through an OS-level emulation.

The optimized portrait is 162,621 bytes versus the supplied 2,253,047-byte PNG. The application has no external fonts, framework runtime, tracking scripts or third-party runtime dependencies. The portrait has intrinsic dimensions, preload priority in the hero and lazy loading in the profile section. No Lighthouse score, field Core Web Vitals claim or formal WCAG conformance audit is asserted.

## Screenshots

- [Desktop introduction](screenshots/desktop-home.jpg)
- [Desktop cycle explorer](screenshots/desktop-cycle.jpg)
- [Tablet introduction](screenshots/tablet-home.jpg)
- [Mobile introduction](screenshots/mobile-home.jpg)
- [Mobile cycle explorer](screenshots/mobile-cycle.jpg)
- [Mobile case study](screenshots/mobile-case-study.jpg)
- [Capability statement](screenshots/capability-statement.jpg)

## Release boundaries

This is a development-branch change for review. Production deployment and merge have not been performed. Existing project artifacts remain unchanged. Missing approved client screenshots, credential issuer details and direct testimonial permalink are documented in CONTENT-AUDIT.md and RELEASE-NOTES.md; none were fabricated.
