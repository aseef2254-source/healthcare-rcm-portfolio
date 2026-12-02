# Revenue Intelligence Experience — maintenance and deployment

The website is static HTML, CSS and native JavaScript modules. It needs no application server, database, runtime package installation or secrets. Node 24 runs the authoring helpers and integrity checks. The film exports are committed assets; normal builds do not render the film again.

## Build

Run `node scripts/build.mjs` (or `npm run build`). This regenerates the seven cases, work library, seven service routes, newsroom, five experience routes and sitemap, runs integrity checks, then creates a clean `dist/` containing the deployable site. Run `node experiences/check.mjs` for ledger identities, aggregation and filter checks. Serve `dist/` over HTTP for testing; browser modules are not designed to run from file URLs.

## Content sources

- `index.html`: homepage introduction, portrait, approved testimonial and inquiry flow.
- `content/projects.json`: case evidence, methodology, status, deliverables and next-project relationships. `case-studies/build.mjs` contains explicitly fictional explanatory walkthroughs; keep their disclosures.
- `content/services.json`: six consulting offers and scope boundaries.
- `content/insights.json`: real publication metadata, original dates, editorial summaries and source links. Never invent publication dates or silently rewrite historical advice as current requirements.
- `content/v2-experiences.json`: all educational scenarios, 17 stages and synthetic financial records. Financial amounts use integer cents. Keep expected, remitted, posted and deposited amounts distinct.
- `content/testimonials.json`: exact approved quote and republication permission record. Do not edit the quotation without renewed source confirmation.
- `assets/film/`: original procedural film, playback module, poster, chapter stills, transcript, descriptions and export verification. See `FILM.md`.

Regenerate after edits, then inspect every changed route at desktop and mobile sizes. HTML output is committed so conventional branch-based static hosting remains possible. The original three project directories retain their source evidence and CSV unchanged.

## GitHub Pages

The base path is `/healthcare-rcm-portfolio/`; relative paths support it without a router. Canonicals, sitemap, RSS and social images use the owner’s GitHub Pages URL.

`.github/workflows/pages.yml` validates pull requests. Publication runs only from `main`, after a reviewed merge, or a manual workflow run on `main`. No production deployment occurs from the V2 branch. Repository Settings → Pages must use **GitHub Actions** as the publishing source. This repository setting was not changed during implementation. Alternatively, configure branch publishing from main/root after merging: committed generated pages work without a build step.

After approval: merge the chosen implementation PR, enable the appropriate Pages source, inspect the deployment result and test the public URL. Rollback uses a normal revert of the implementation commits followed by redeployment. This work does not merge or publish by itself.

Workflow references verified November 30, 2026: [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and [setup-node](https://github.com/actions/setup-node). The workflow uses minimal read access for validation and grants Pages/OIDC write access only to the deployment job.

## Inquiry and privacy

The form composes a `mailto:` draft locally. It does not transmit to a form server or store data. The visitor reviews and sends through their own email application. Email and telephone links remain available without JavaScript. No analytics, advertising cookies, third-party fonts or tracking scripts are included. Do not add patient records, payer screenshots or private client financial data.

## Verification boundaries

The testimonial is owner supplied and approved for republication. Its public Upwork permalink was not independently established. LinkedIn identity is corroborated through public indexing and authored articles; live profile access was restricted. Fiverr was publicly corroborated. HIPAA Certified refers to completed professional HIPAA training, not organizational compliance accreditation. No awards or quantified financial achievements are claimed.
