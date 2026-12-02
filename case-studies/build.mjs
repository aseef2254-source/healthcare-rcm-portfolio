// Authoring helper. Generated HTML is portable across static hosting providers.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteUrl, sitePageUrl, siteAssetUrl } from '../scripts/site-config.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(directory);
const projects = JSON.parse(await fs.readFile(path.join(root, 'content/projects.json'), 'utf8'));
const template = await fs.readFile(path.join(directory, 'template.html'), 'utf8');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const list = items => items.map(item => `<li>${escape(item)}</li>`).join('');
const walkthroughs = {
  'denial-root-cause': ['A denied authorization claim', 'Compare the service date, approved units and claim detail.', 'An approval alone does not establish that the billed service falls within its scope.', 'Confirm the discrepancy, document the payer-specific resolution path and assign a pre-bill check.', 'Resolve the claim. Repair the handoff.', 'A denial category is a starting signal. A useful root cause explains which upstream decision or missing check produced the exception.', 'denial-detective', 'Explore the Denial Detective'],
  'behavioral-health-ar': ['An older unresolved account', 'Read aging alongside payer response, denial status and the most recent follow-up.', 'A large balance is not automatically the most actionable account.', 'Give the exception an owner, evidence request and review date; keep it visible until closure.', 'Visibility needs a next action.', 'Reporting becomes operational when every exception can move from a management view into a clear work queue.', 'integrity-lab', 'Explore the Revenue Integrity Lab'],
  'eligibility-vob': ['Active coverage with an unanswered benefit question', 'Check the service-specific benefit, network, authorization and verification source.', 'Active coverage and service readiness answer different questions.', 'Escalate the unresolved item before service; document the response and responsible owner.', 'Readiness is a documented handoff.', 'A repeatable verification process preserves what was confirmed, what remains uncertain and who will resolve it.', 'claim-journey', 'Follow the Claim Journey'],
  'payment-reconciliation': ['An ERA amount differs from the posted payment', 'Compare remittance identifiers, account allocation, posted amount and bank trace.', 'A posting difference is not proof of missing cash.', 'Keep posting and deposit exceptions separate; resolve each against its own source evidence.', 'Each difference has its own evidence.', 'Reconciliation works when expected reimbursement, remitted payment, posted payment and bank allocation stay distinct.', 'integrity-lab', 'Inspect the reconciliation walkthrough'],
  'revenue-leakage': ['The same exception returns in the next work queue', 'Connect the account history to a shared workflow or handoff failure.', 'An unresolved balance is a review item, not a confirmed financial loss.', 'Assign a corrective control, an owner and a recurrence review.', 'Prevention closes the loop.', 'Tracking creates value when an exception leads to a controlled response and a check that the underlying issue has changed.', 'revenue-universe', 'Explore preventive controls'],
  'operations-sops': ['A follow-up task moves between teams without resolution', 'Identify the last action, required evidence, decision owner and escalation threshold.', 'A task list does not establish ownership by itself.', 'Document the handoff and the next review point in the operating workflow.', 'A process is only as clear as its handoff.', 'Useful documentation makes decisions and escalation practical for the people responsible for carrying work forward.', 'revenue-universe', 'Explore the revenue workflow'],
  'training-framework': ['A recurring question appears during claim review', 'Trace the question to the process decision and the evidence needed to make it.', 'Repeating instructions may leave the underlying judgment unclear.', 'Explain the context, practice a fictional example and review the escalation boundary.', 'Teach the decision behind the task.', 'Training supports consistency when people can recognize an exception, explain why it matters and know when to escalate.', 'denial-detective', 'Explore an investigation example']
};
function artwork(project) {
  return `<figure class="case-art"><svg viewBox="0 0 480 340" role="img" aria-label="Four connected checkpoints: ${escape(project.flow.join(', '))}"><defs><linearGradient id="plate" x2="1" y2="1"><stop stop-color="#284d46"/><stop offset="1" stop-color="#0a201e"/></linearGradient></defs><ellipse cx="240" cy="175" rx="205" ry="124" fill="none" stroke="#284d46"/><ellipse cx="240" cy="175" rx="175" ry="97" fill="none" stroke="#284d46"/><path d="M66 231 181 160 294 205 405 99" fill="none" stroke="#a8c9b5" stroke-width="2"/>${project.flow.map((label,i)=>{const x=[66,181,294,405][i],y=[231,160,205,99][i];return `<g transform="translate(${x},${y})"><path d="m-26-43 52-18v84l-52 18z" fill="url(#plate)" stroke="#a8c9b5"/><path d="m-16-25 28-10m-28 22 28-10m-28 22 18-6" fill="none" stroke="#719b89"/><circle r="4" fill="#d9e9df"/></g>`}).join('')}<text x="24" y="320" fill="#a8c9b5" font-family="Segoe UI,sans-serif" font-size="13" letter-spacing="2">EVIDENCE → ACTION → CONTROL</text></svg><figcaption>A workflow illustration · no client records</figcaption></figure>`;
}

// The preserved public CSV is simple and contains no quoted fields or commas in cells.
const csv = await fs.readFile(path.join(root, 'denial-analysis/denial_sample.csv'), 'utf8');
const rows = csv.trim().split(/\r?\n/).slice(1).map(row => row.split(','));
if (rows.some(row => row.length !== 8)) throw new Error('Unexpected denial CSV shape; review parser before rebuilding.');
const categories = [...new Set(rows.map(row => row[3]))];
const demo = `<section class="case-section case-demo" aria-labelledby="demo-title">
<p class="eyebrow">Explore the public dataset</p><h2 id="demo-title">From category to next action.</h2>
<p>This demonstration uses the repository’s ${rows.length} synthetic records. Amounts and statuses are fictional and are not client results or recovered revenue.</p>
<div class="demo-controls"><label for="denial-filter">Filter by denial category</label><select id="denial-filter"><option value="all">All categories</option>${categories.map(category => `<option value="${escape(category)}">${escape(category)}</option>`).join('')}</select><p id="record-count" role="status">Showing ${rows.length} of ${rows.length} synthetic records</p></div>
<div class="case-table-wrap" tabindex="0" role="region" aria-label="Synthetic denial records; scroll horizontally for all columns"><table class="case-table"><caption>Denial classification dataset · synthetic records</caption><thead><tr><th scope="col">Claim</th><th scope="col">Payer</th><th scope="col">Service</th><th scope="col">Denial reason</th><th scope="col">Status</th><th scope="col">Claim amount</th><th scope="col">Aging</th><th scope="col">Preventable</th></tr></thead><tbody>${rows.map(row => `<tr data-category="${escape(row[3])}">${row.map((value, index) => `<td>${index === 5 ? '$' + Number(value).toLocaleString('en-US') : escape(value)}${index === 6 ? ' days' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<a class="text-link" href="../denial-analysis/denial_sample.csv" download>Download the original synthetic CSV</a>
</section>`;
const script = `<script>
const filter=document.getElementById('denial-filter');
const records=Array.from(document.querySelectorAll('[data-category]'));
filter.addEventListener('change',()=>{let count=0;records.forEach(row=>{row.hidden=filter.value!=='all'&&row.dataset.category!==filter.value;if(!row.hidden)count++;});document.getElementById('record-count').textContent='Showing '+count+' of '+records.length+' synthetic records';});
</script>`;

for (const project of projects) {
  if (!/^[a-z0-9-]+$/.test(project.slug) || !/^[a-z0-9-]+$/.test(project.serviceSlug)) throw new Error('Invalid project or service slug');
  for (const field of ['clientDecision', 'bestFit', 'serviceTitle', 'ctaLabel']) {
    if (!project[field]?.trim()) throw new Error(`Missing ${field} for ${project.slug}`);
  }
  const next = projects.find(candidate => candidate.slug === project.next);
  if (!next) throw new Error(`Missing next project for ${project.slug}`);
  const url = sitePageUrl(`case-studies/${project.slug}.html`);
  const schema = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.title, description: project.intro, url, author: { '@type': 'Person', name: 'Aseef Saiyad', url: siteUrl } };
  const w = walkthroughs[project.slug];
  const values = {
    TITLE: escape(project.title), INTRO: escape(project.intro), URL: url, IMAGE_URL: siteAssetUrl('assets/social-sharing.jpg'),
    ART: artwork(project),
    WALKTHROUGH: `<section class="case-section case-walkthrough" id="walkthrough"><p class="eyebrow">Illustrative walkthrough</p><h2>${escape(w[0])}</h2><p class="walk-disclosure">A fictional process example to explain the approach, not a client case record or result.</p><ol><li><span>Evidence to inspect</span><p>${escape(w[1])}</p></li><li><span>Decision to make</span><p>${escape(w[2])}</p></li><li><span>Control to carry forward</span><p>${escape(w[3])}</p></li></ol></section>`,
    LESSON_TITLE: escape(w[4]), LESSON: escape(w[5]), EXPERIENCE_URL: `../experiences/${w[6]}.html`, EXPERIENCE_LABEL: escape(w[7]),
    SCHEMA: JSON.stringify(schema).replaceAll('<', '\\u003c'),
    EYEBROW: escape(project.eyebrow), CATEGORY: escape(project.category), STATUS: escape(project.status),
    FLOW: project.flow.map(step => `<span>${escape(step)}</span>`).join(''),
    CHALLENGE: escape(project.challenge), OBJECTIVE: escape(project.objective),
    METHODOLOGY: project.methodology.map(([title, text]) => `<div class="case-method"><h3>${escape(title)}</h3><p>${escape(text)}</p></div>`).join(''),
    DEMO: project.slug === 'denial-root-cause' ? demo : '',
    DELIVERABLES: list(project.deliverables), VALUE: escape(project.value), EVIDENCE: escape(project.evidence), TOOLS: list(project.tools),
    SOURCE: project.source ? `<a class="text-link" href="https://github.com/aseef2254-source/healthcare-rcm-portfolio/tree/main/${encodeURIComponent(project.source)}">Explore the original project</a>` : '',
    CLIENT_DECISION: escape(project.clientDecision), BEST_FIT: escape(project.bestFit),
    SERVICE_URL: `../services/${project.serviceSlug}.html`, SERVICE_TITLE: escape(project.serviceTitle), CTA_LABEL: escape(project.ctaLabel),
    INQUIRY_URL: escape(`mailto:saiyad.aseef@gmail.com?${new URLSearchParams({subject: 'Consulting inquiry: ' + project.title, body: 'Hello Aseef,\n\nOrganization:\nCurrent challenge:\nDesired support:\nPreferred contact method:\n\nI will keep patient-identifiable information and confidential records out of this initial inquiry.'}).toString()}`),
    NEXT_TITLE: escape(next.title), NEXT_SLUG: next.slug,
    SCRIPT: project.slug === 'denial-root-cause' ? script : ''
  };
  const html = template.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
    if (!(key in values)) throw new Error(`Unknown template token ${key}`);
    return values[key];
  });
  await fs.writeFile(path.join(directory, project.slug + '.html'), html);
}
console.log(`Generated ${projects.length} case study pages from content/projects.json.`);
