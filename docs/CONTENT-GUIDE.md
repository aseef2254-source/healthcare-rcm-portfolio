# Maintaining the portfolio through GitHub

This is a static website. The public URL is:

https://aseef2254-source.github.io/healthcare-rcm-portfolio/

The source files are the website; no paid CMS, database, or hosted form service is required. Use a development branch and a pull request for changes. A GitHub Pages deployment serves the reviewed files after the pull request is merged into the configured publishing branch.

## Where to edit

| Content | File or location |
| --- | --- |
| Introduction, services, experience, contact and homepage layout | `index.html` |
| Visual styles and responsive behavior | `assets/site.css` |
| Homepage interactions | The JavaScript referenced by `index.html` |
| Project source content | `content/projects.json` |
| Dedicated project pages | `case-studies/*.html` |
| Article records | `content/insights.json` |
| Approved testimonial evidence | `content/testimonials.json`; synchronize rendered text in `index.html` |
| Original public project evidence | `denial-analysis/`, `revenue-cycle-dashboard/`, `eligibility-verification/` |
| Printable capability statement | `capability-statement.html` |
| Search index URLs | `sitemap.xml` |
| Identity icon | `assets/favicon.svg` |
| Evidence and approved claims | `docs/CONTENT-AUDIT.md` |

Do not replace the original project files with client records. Keep local synthetic-data disclosures beside interactive examples; completed professional work and synthetic demonstrations are different things.

## Update an article

The article collection in `content/insights.json` is a JSON array. Each record contains these fields:

| Field | Meaning |
| --- | --- |
| `id` | A unique, stable lowercase identifier, such as `behavioral-health-denials`. |
| `title` | The exact approved article title. |
| `date` | Original publication date in `YYYY-MM-DD` format. |
| `category` | A category that accurately describes the article. |
| `url` | The working public article link. |
| `summary` | A short original description, without copying a third-party article. |
| `source` | Publication name, such as `LinkedIn`. |
| `type` | Content type, currently `External article`. |
| `status` | Use `published` for an approved public record. |
| `currentPolicyGuidance` | Keep `false` for historical commentary that has not been reviewed as current policy guidance. |

To add an article, copy an existing object, change its fields, and keep the comma between objects. JSON requires double quotes and does not permit trailing commas or comments. Do not change the original publication date to make an old article appear current.

The homepage contains static article links as a fallback. Keep those in sync with `content/insights.json` when records change so that visitors retain useful content if JavaScript or JSON loading is unavailable.

Suitable categories include behavioral health RCM, payer policy changes, Medicare and Medicaid, credentialing and contracting, medical billing and coding, denials and revenue integrity, healthcare AI and automation, and preventive RCM. Only add categories when there is genuine content to support them; empty placeholder articles should not appear on the site.

A new article can link to a verified external publication or to a completed static HTML page in this repository. For a local article, preserve the site's semantic page structure, give it a distinct title and canonical URL, add it to the sitemap, and use the correct project base path. A JSON entry alone does not create the article body.

For policy updates, link the authoritative payer or government source, record the effective date and the date reviewed, and explain the scope. Do not present an unreviewed historical article as current regulatory advice. An unsupported `currentPolicyGuidance: true` flag is not a substitute for verification.

Keep unpublished material out of publicly committed files when it includes sensitive or unapproved information. A draft status is an editorial control, not an access control in a public GitHub repository.

## Maintain a project presentation

`content/projects.json` stores the title, category, completion status, evidence description, introduction, challenge, objective, methodology, tools, deliverables, operational value, original source folder, visual workflow and next-project slug. It is the source of truth for case content.

After editing a project, run the dependency-free authoring command from the repository root:

```sh
node case-studies/build.mjs
```

The generator reads the project JSON and original denial CSV, uses `case-studies/template.html`, and writes the static project pages. Shared project styling is in `case-studies/cases.css`. Commit the source changes and the generated HTML together. GitHub Pages serves those HTML files directly; the deployed site does not require Node or a runtime build. Edit the template or JSON rather than only a generated page, because regeneration replaces generated HTML.

Keep each claim consistent with its evidence. Use completed-work wording for actual completed work; use framework or specification wording where that is the artifact available. A developing focus area should not silently become a completed project because it receives a polished page.

When publishing a new case study:

1. Add an evidence-backed record with a unique slug.
2. Create or regenerate its matching `case-studies/<slug>.html` page.
3. Ensure the homepage links to it and the project navigation remains valid.
4. Add the exact public URL to `sitemap.xml`.
5. Check the page, source links and any downloads at the GitHub Pages base path.

Do not add numerical results unless the source, period, metric definition and approval are documented. The existing denial dataset contains ten synthetic records; its claim amounts are not recovered revenue and cannot establish a general claim-denial rate.

## Add genuine feedback

The existing November 2026 Upwork quotation was explicitly approved by Aseef for exact republication on November 29, 2026. Preserve its text, rating, date and attribution. Do not reuse that approval for a different review.

`content/testimonials.json` records the exact text, source, reviewer title, month, rating and permission evidence. The current visible testimonial is rendered as static HTML in the `#testimonials` section of `index.html`; editing the JSON alone does not change that quotation. Update the JSON and visible HTML together. Unknown reviewer names and organizations remain `null`, rather than invented placeholders.

The `sourceUrlType: "profile"` value identifies the current source link as a general profile URL. `permissionConfirmed`, `approved` and `permissionConfirmedOn` record the explicit approval for this exact quotation. Do not set these fields for a new quotation before approval actually exists.

For each additional recommendation, retain the original text, reviewer name or approved anonymous attribution, professional designation, organization, date, original source URL when available, and republication approval. Only display details that are available and approved. A general profile URL is not a review-specific source link. Never create filler reviews.

## Update contact or identity details

Keep the introduction, footer, contact links, capability statement, SEO metadata and structured data consistent. Phone links use international formatting, for example `tel:+19718371034`. Email links use `mailto:` and open the visitor's configured email application.

The supplied photo remains Aseef's portrait. If replacing it, supply an approved image, preserve a useful face crop, include width/height and descriptive alternative text, and check both mobile and desktop presentation. Confirm any referenced social-sharing image also exists at its absolute public URL.

The capability statement is an HTML page. Its “Print / save as PDF” button opens the browser print dialog. Select a PDF destination to save a PDF; no server creates or stores the document.

## Review and publish

1. In GitHub, make the edit on a dedicated development branch rather than committing directly to the production branch.
2. Preview the site over HTTP. Opening files directly with `file://` can prevent JSON content from loading.
3. Review desktop, tablet and mobile layouts, keyboard access, visible focus, reduced-motion behavior, project navigation, article links and the email/phone actions.
4. Check the printable statement and verify that all claims and images are approved.
5. Open a pull request describing the behavior changed and the checks actually performed. Attach screenshots where layout changed.
6. After approval, merge into the branch already configured for GitHub Pages and check its deployment result.

Preserve the existing GitHub Pages configuration. For a branch-based static deployment, the publishing source should point to the branch containing the reviewed site and its repository root. The tracked `.nojekyll` file allows direct static-file serving without requiring Jekyll processing. Do not add a framework build step unless the architecture changes deliberately.

## Paths and discoverability

GitHub Pages hosts this project below `/healthcare-rcm-portfolio/`, not at the domain root. Use relative asset links in root pages (`assets/site.css`) and parent-relative links in case studies (`../assets/site.css`). Keep canonical, social-sharing and sitemap URLs absolute, including the project prefix.

`sitemap.xml` lists the homepage, dedicated project pages and capability statement. Update it when pages are added, removed or moved. Use the actual substantive revision date for `lastmod`.

The project includes `robots.txt` for discoverability documentation. Crawlers ordinarily fetch robots policy at the domain root, so a file inside a GitHub Pages project does not control the entire `github.io` host. Never use robots directives to protect private content; private material must not be published in this repository.

## Before adding new services or credentials

Review `docs/CONTENT-AUDIT.md`. Credentialing/contracting is currently support and development; ABA is workflow exposure. Automation is a developing focus. Update these descriptions only when the actual experience supports the change. Do not infer vendor partnerships from software experience or treat a personal HIPAA certification as an organizational compliance guarantee.
