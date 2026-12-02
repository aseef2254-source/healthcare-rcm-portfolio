# Revenue Intelligence experiences

These are static-first HTML routes with small, route-specific ES modules. The source content is `../content/v2-experiences.json`. Run `node experiences/build.mjs` from the repository root after editing that file; commit both the content and regenerated HTML.

## Routes and enhancement

- `index.html`: the four-experience hub, with no runtime JavaScript.
- `revenue-universe.html`: 17 complete stage records rendered into HTML. The module enhances the named links into keyboard tabs and connects them to the selectable SVG. Without JavaScript, stage links jump to the full readable records.
- `claim-journey.html`: seven ordinary document chapters. Scroll events update the sticky checkpoint diagram using a single scheduled animation frame. No scrolling is intercepted. Reduced motion removes transitions; a visible motion control is available when enhanced.
- `denial-detective.html`: seven complete fictional cases, each with a timeline, native evidence disclosures and a native reasoning disclosure. JavaScript provides scenario tabs and reviewed-evidence tracking. There is no score or forced sequence.
- `integrity-lab.html`: a complete 18-account source ledger, initial totals, charts and work queue are rendered at build time. JavaScript adds combined filters, chart filtering and account-by-account reconciliation. No backend or remote request is involved.

## Financial definitions

All source amounts are nonnegative integer USD cents. The synthetic ledger has no patient records, insurance identifiers or client financial information.

Each record satisfies:

```
charge = contractual adjustment + expected reimbursement
expected balance = expected reimbursement − ERA/EOB payment
posting difference = ERA/EOB payment − PMS posting
deposit difference = ERA/EOB payment − bank allocation
```

Posting and deposit differences are not added to expected AR. The summary displays the sum of absolute posting differences so opposite errors do not disappear in a net total; the source ledger footer also exposes the signed net. Patient responsibility and reimbursement overpayments are outside this deliberately bounded model.

The `Underpaid` status means a partial remittance is awaiting validation against its expected baseline. It is not a statement that the balance is collectible. `Reconciling` means expected and remitted agree but a posting or bank source differs. A timing difference is not automatically revenue leakage.

All payer, status and aging filters use the same source records with AND logic. Aging is fixed as of November 30, 2026, measured from fictional claim submission. The work queue groups issues in a disclosed order and sorts older accounts first within each group. It does not infer payer deadlines.

## Checks

Run:

```
node experiences/build.mjs
node experiences/check.mjs
```

The check covers exact fixture totals, row invariants, opposite-sign posting differences, source separation, all 120 filter combinations, chart-to-ledger identities, zero-result output, complete static content, unique IDs, canonical paths and local route assets. Browser testing remains a separate integration check; these assertions do not establish WCAG compliance or prove visual quality.

## Content maintenance

Each universe stage needs `purpose`, `challenge`, `risk`, `expertise`, `control`, `next`, and valid `connects` IDs. Claim chapters retain investigation, action and prevention. Detective cases retain multiple evidence sources, supported reasoning and uncertainty. Any new payer-specific or time-sensitive claim needs an appropriate primary-source review before publication.

The financial fixture is intentionally locked by known totals in `check.mjs`. If the dataset changes, first verify the new accounting independently and then update the expected test values. Do not weaken the identities to make altered figures pass.

The diagram artwork is original procedural SVG, authored for this site. No external runtime libraries, icon packs, web fonts, tracking scripts or vendor assets are used by these experiences.
