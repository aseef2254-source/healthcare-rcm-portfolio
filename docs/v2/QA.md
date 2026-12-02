# V2 verification record

Updated December 1, 2026. Results describe the local release candidate served at `/healthcare-rcm-portfolio/`, not a production deployment.

## Browser and responsive checks

Chrome 158.0.8127.37 checked 26 pages at six viewports: 1920×1080, 1440×900, 1280×800, 768×1024, 390×844 and 360×800. All 156 page/viewport combinations completed without reported horizontal overflow or browser errors. Homepage and case screenshots were captured at every size; additional full-page captures cover the newsroom, revenue-integrity service, universe, detective and financial lab.

All 12 recorded interaction checks passed:

- Mobile menu keyboard operation and Escape.
- First film seek and reduced-motion opt-in.
- Technology filtering and detail selection.
- Inquiry preparation as a reviewable email draft.
- Work-library filtering.
- Newsroom search, empty state and reset.
- Preserved denial CSV filtering.
- All universe stages, keyboard operation and deep linking.
- Claim-journey navigation and scroll state.
- Seven detective scenarios and evidence reset.
- Financial-lab filters, chart action, record selection and reset.
- No-JavaScript fallbacks.

Evidence: workspace `outputs/revenue-intelligence-v2/browser-report.json`, recorded December 1, 2026 at 04:25 UTC, and adjacent JPG captures. This report contains the first performance sample; the separate final performance record below supersedes those timing values.

## Refinement record

Two visual/content refinement passes covered the homepage and case pages. Initial findings included undersized secondary text, film controls that could overwrite an initial seek or begin first playback near the end, an inconsistent still/chapter label, and case supporting details preceding the main story on mobile. The revisions enlarged secondary text and film controls, corrected playback initialization and seek capture, aligned the still with its chapter, and moved case supporting details after the narrative on small screens.

The same review corrected the capability statement's HIPAA-training qualifier, the Cash Flow article description, the no-JavaScript inquiry fallback and raster social-sharing metadata. A final mobile startup refinement addressed layout shift and removed the headline animation delay. The final performance runs below followed these startup changes; the complete 156-combination sweep preceded them.

## Final homepage performance sample

Three fresh Chrome contexts per profile were measured on uncompressed localhost HTTP. Mobile used CDP throttling: 150 ms latency, 196,608 bytes/s download, 98,304 bytes/s upload and 4× CPU slowdown. Desktop was unthrottled. These are local lab observations, not field results or Lighthouse scores.

| Profile | LCP median | LCP range | CLS | Long tasks per run | Reported transferred bytes |
| --- | ---: | ---: | ---: | --- | ---: |
| Desktop | 268 ms | 244–936 ms | 0.0000356 | 2, 1, 0 | 183,589 |
| Mobile | 2,324 ms | 2,204–2,344 ms | 0 | 0, 0, 0 | 168,999 |

All six final runs reported no overflow. The poster image was the LCP element in each run. The original mobile sample was 3,196 ms; the final median was 2,324 ms. This comparison records the local refinement result, not a controlled field experiment.

Evidence: workspace `outputs/revenue-intelligence-v2/performance-final.json`, recorded December 1, 2026 at 14:18 UTC. Lighthouse was not run: its installation was blocked by the automatic approval review usage limit. No Lighthouse, field Core Web Vitals or INP score is claimed.

## Financial and content checks

Integer-cent ledger validation and 120 payer/status/aging filter combinations passed the reviewed financial aggregation identities. Charges, contractual adjustments, expected reimbursement, remittances, postings and deposits remain distinct. The 18 ledger records and scenario payer names are explicitly synthetic. See [CONTENT-REVIEW.md](CONTENT-REVIEW.md) for totals, contrast samples, evidence boundaries and source checks.

The content review found no unresolved factual-content blocker within the supplied evidence. Owner-provided credentials, private project experience and the approved testimonial retain their limitations; the website does not turn them into independently audited outcomes. Original article titles, dates and sources are preserved, and local article pages are labeled summaries.

## Limits and remaining checks

- Browser coverage is Chrome only. Safari, Firefox, physical phones/tablets and real-device touch performance were not tested.
- Keyboard and fallback checks passed within the recorded scenarios. No screen-reader audit or full WCAG conformance assessment was performed; sampled contrast and automated checks do not establish conformance.
- Local throttling does not reproduce production hosting, network variability or user traffic. No field INP measurement is available. The whole-site sweep was not repeated after the final narrowly scoped startup styling change.
- The inquiry test verifies draft composition, not delivery through every email client. Live third-party profile availability and production deployment remain outside these local checks.

After deployment, verify the public base path, assets, contact draft, external links and film delivery; repeat performance measurements on the hosted version and extend browser/device and assistive-technology coverage.
