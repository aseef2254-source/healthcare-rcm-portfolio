// Optional authoring helper. Generated HTML runs on GitHub Pages without a build.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(directory);
const projects = JSON.parse(await fs.readFile(path.join(root, 'content/projects.json'), 'utf8'));
const template = await fs.readFile(path.join(directory, 'template.html'), 'utf8');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const list = items => items.map(item => `<li>${escape(item)}</li>`).join('');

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
  if (!/^[a-z0-9-]+$/.test(project.slug)) throw new Error('Invalid project slug');
  const next = projects.find(candidate => candidate.slug === project.next);
  if (!next) throw new Error(`Missing next project for ${project.slug}`);
  const url = `https://aseef2254-source.github.io/healthcare-rcm-portfolio/case-studies/${project.slug}.html`;
  const schema = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.title, description: project.intro, url, author: { '@type': 'Person', name: 'Aseef Saiyad', url: 'https://aseef2254-source.github.io/healthcare-rcm-portfolio/' } };
  const values = {
    TITLE: escape(project.title), INTRO: escape(project.intro), URL: url,
    SCHEMA: JSON.stringify(schema).replaceAll('<', '\\u003c'),
    EYEBROW: escape(project.eyebrow), CATEGORY: escape(project.category), STATUS: escape(project.status),
    FLOW: project.flow.map(step => `<span>${escape(step)}</span>`).join(''),
    CHALLENGE: escape(project.challenge), OBJECTIVE: escape(project.objective),
    METHODOLOGY: project.methodology.map(([title, text]) => `<div class="case-method"><h3>${escape(title)}</h3><p>${escape(text)}</p></div>`).join(''),
    DEMO: project.slug === 'denial-root-cause' ? demo : '',
    DELIVERABLES: list(project.deliverables), VALUE: escape(project.value), EVIDENCE: escape(project.evidence), TOOLS: list(project.tools),
    SOURCE: project.source ? `<a class="text-link" href="https://github.com/aseef2254-source/healthcare-rcm-portfolio/tree/main/${encodeURIComponent(project.source)}">Explore the original project</a>` : '',
    SUBJECT: encodeURIComponent('Consulting inquiry: ' + project.title),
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
