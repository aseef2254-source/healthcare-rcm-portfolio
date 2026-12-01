# Asset inventory and provenance

Inventory snapshot: November 30, 2026. Sizes below are actual uncompressed file sizes measured from this checkout. They are not transfer sizes, a page-load budget, or a performance score. The site loads assets by route; the whole collection is not required for the first screen.

## Source and permission record

| Asset family | Source and use | License / permission treatment |
| --- | --- | --- |
| Aseef portrait | The user-supplied `Photo 1.png` attachment, optimized to `assets/aseef-saiyad.jpg`; used in the professional introduction and capability statement. | Supplied for use in this portfolio. Retain the photographer/rights holder's rights; this inventory does **not** assign a public-domain or open-source license to the photograph. Do not reuse it for unrelated purposes. |
| AS identity, favicon and social-sharing artwork | Original geometric/typographic work authored for this project. | Project artwork, with no third-party stock illustration or vendor logo incorporated. No broader license is inferred from public repository visibility. |
| Brand film, poster, chapter stills and static alternative | Original procedural geometry, materials, lighting, pathways and motion rendered by the local production scripts. | No stock footage, music, fabricated people, client imagery or external artwork. Production tools retain their upstream licenses; generated assets are separate from those tools. See `FILM.md`. |
| Revenue Universe, Claim Journey, Denial Detective and Integrity Lab graphics | Original HTML, SVG, Canvas and CSS visuals driven by the repository's structured educational content. | Authored project source. Fictional/synthetic demonstration data is identified in the experiences; it is not client evidence or a claim of financial results. |
| Project previews and case-study diagrams | Original inline SVG/CSS process artwork and narrative diagrams. | These are purpose-built representations of workflows, not proprietary client screenshots. Confidential originals are not reproduced. |
| Existing project documentation and CSV | Preserved materials from the existing portfolio's `denial-analysis/`, `eligibility-verification/` and `revenue-cycle-dashboard/` directories. | Retain existing authorship and provenance. The denial CSV is explicitly synthetic. Preservation does not create a new license or convert example metrics into professional results. |
| Testimonials and recommendations | Exact supplied Upwork feedback with recorded republication approval in `content/testimonials.json`. | Permission applies to the specified review, wording and attribution. It is not permission to copy other reviews or invent reviewer identities. |
| Article references | Verified public professional article links, original titles/dates and short summaries. | Links remain attributed to their original sources. A link or summary does not grant permission to republish the full source article. |
| Vendor/platform names | Plain text and typographic lettermarks in technology navigation. | Names identify experience and functional context. No vendor logo pack, partnership, endorsement or certification is implied. |

No repository-wide open-source license is assigned by this inventory. Retain asset-specific rights and permissions when sharing or extending the work.

## Major visual and media files

| File | Bytes | Notes |
| --- | ---: | --- |
| `assets/aseef-saiyad.jpg` | 162,621 | Optimized user portrait; no artificial face substitution. |
| `assets/favicon.svg` | 293 | Original AS favicon. |
| `assets/social-sharing.svg` | 1,231 | Editable original social-sharing artwork. |
| `assets/social-sharing.jpg` | 55,447 | Raster sharing image for preview compatibility. |
| `assets/film/complexity-to-clarity.mp4` | 986,936 | H.264, 1280×720, 24 fps, 24.00 s, no audio. |
| `assets/film/complexity-to-clarity.webm` | 954,673 | VP9, 1280×720, 24 fps, 24.00 s, no audio. |
| `assets/film/poster.jpg` | 61,083 | Progressive JPEG, prevention composition. |
| `assets/film/chapter-1.jpg` | 53,622 | Fragmentation, 2 s. |
| `assets/film/chapter-2.jpg` | 51,801 | Investigation, 6 s. |
| `assets/film/chapter-3.jpg` | 48,428 | Intelligence, 10 s. |
| `assets/film/chapter-4.jpg` | 47,721 | Resolution, 14 s. |
| `assets/film/chapter-5.jpg` | 47,001 | Prevention, 18 s. |
| `assets/film/chapter-6.jpg` | 44,886 | Identity, 22 s. |
| `assets/film/frame-contact-sheet.jpg` | 114,252 | Six frames decoded from the finished MP4 for review. |
| `assets/film/static.svg` | 4,794 | Labeled, accessible static visual narrative. |
| `assets/film/descriptions.vtt` | 835 | Timed visual descriptions. |

The two video encodings total **1,941,609 bytes**. All files in `assets/film/`, including runtime code, stills and metadata, total **2,431,643 bytes** at this snapshot. The full `assets/` directory contains 23 files totaling **2,741,597 bytes**. A browser normally selects one supported video source rather than downloading both encodings for playback.

## Authored presentation and runtime files

| File | Bytes | Role |
| --- | ---: | --- |
| `assets/site.css` | 41,490 | Shared base typography, layout and components. |
| `assets/site.js` | 19,855 | Shared progressive interactions and article rendering. |
| `assets/experience.css` | 21,979 | V2 homepage art direction and responsive composition. |
| `assets/experience.js` | 7,038 | Homepage film controls, inquiry interaction and motion behavior. |
| `assets/film/film.js` | 14,290 | Deterministic Canvas film and playback lifecycle. |
| `experiences/experiences.css` | 38,311 | Signature-experience presentation. |
| `experiences/common.mjs` | 2,700 | Shared experience behavior. |
| `experiences/detective.mjs` | 1,298 | Investigation selection and evidence handling. |
| `experiences/finance.mjs` | 4,560 | Deterministic financial demonstration calculations. |
| `experiences/journey.mjs` | 2,732 | Claim narrative behavior. |
| `experiences/lab.mjs` | 5,036 | Lab filters and record interaction. |
| `experiences/render.mjs` | 6,884 | Experience rendering helpers. |
| `experiences/universe.mjs` | 1,254 | Revenue-stage exploration. |
| `case-studies/cases.css` | 7,034 | Dedicated case-study presentation. |
| `services/services.css` | 9,928 | Consulting service pages. |
| `insights/insights.css` | 7,025 | Editorial listings and article layout. |
| `insights/insights.js` | 1,650 | Editorial search and filtering. |
| `work/library.css` | 1,703 | Project library layout. |
| `work/library.js` | 530 | Library filtering. |
| `content/v2-experiences.json` | 35,918 | Public fictional/synthetic educational scenarios. |
| `content/insights.json` | 3,077 | Public article metadata. |

Inline SVG motifs, workflow diagrams and route-local scripts are included in their HTML source rather than downloaded as independent assets. Sizes can change during review; rerun the production build before reporting a final deployment payload. No `dist/` directory was present at this inventory snapshot, so no deployment-build total is claimed here.

## Typography

The site uses local system font stacks, including Georgia, Times New Roman, Segoe UI, Arial, Helvetica, generic serif and sans-serif fallbacks. No webfont binaries, Google Fonts requests, font CDN dependencies or `@font-face` downloads are bundled. The visitor's operating system supplies the available font. Typeface rights remain with their respective owners; this project does not redistribute font files.

## Code and production dependencies

`package.json` declares no runtime or development package dependencies. The deployed site uses native HTML, CSS, JavaScript modules, SVG, Canvas, browser video and local JSON. Its build and static checks use Node's built-in modules. There are no paid frontend libraries, remote icon packs, analytics SDKs or hosted form SDKs in this asset inventory.

The film authoring process used Python, Pillow, NumPy, `imageio-ffmpeg 0.8.2` and its bundled FFmpeg 9.0.2 executable. H.264 and VP9 were encoded with the available `libx264` and `libvpx-vp9` encoders. These are offline production dependencies, not browser dependencies. Their packages and executables are outside the website source/deployment assets and are not redistributed. Upstream tool licenses continue to govern those tools; this document makes no alternate license grant for them.

No external video-generation service was used. No third-party stock photo or footage license is required for the original procedural film. User-supplied material, especially the portrait and testimonial, remains governed by its specific source permission.

## Maintenance safeguards

1. Keep the portrait's source and permission record when replacing or reusing it.
2. Require evidence and publication permission before adding client screenshots, testimonials or proprietary work.
3. Preserve synthetic-data disclosures within demonstrations and avoid transferring fictional metrics into professional claims.
4. Record source, author, license and attribution for any future third-party image, font, music, logo or footage before publication.
5. Keep production executables, local Python packages, credentials and scratch media out of the deployment build.
6. Update file-size measurements after changing media, CSS, scripts or route bundles; directory totals are not a substitute for route-level loading measurements.
