/**
 * Static-site integrity checks. Uses only Node built-ins; no browser or network.
 * These checks verify authored paths, references and evidence, not visual layout
 * or full WCAG conformance. Run browser/keyboard QA separately.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { siteUrl, rewriteSiteUrls } from './site-config.mjs';

const sourceRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const checkingDist = process.argv.includes('--dist');
const root = checkingDist ? path.join(sourceRoot, 'dist') : sourceRoot;
const site = new URL(siteUrl);
const errors = [];
const warnings = [];
const fail = message => errors.push(message);
const warn = message => warnings.push(message);
const relative = file => path.relative(root, file).replaceAll(path.sep, '/');
const decode = value => String(value).replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, entity => {
  const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' };
  if (entity.toLowerCase() in named) return named[entity.toLowerCase()];
  return String.fromCodePoint(parseInt(entity.slice(entity[2].toLowerCase() === 'x' ? 3 : 2, -1), entity[2].toLowerCase() === 'x' ? 16 : 10));
});
const text = value => decode(value.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

async function walk(directory) {
  const result = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (['.git','node_modules','dist'].includes(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await walk(file));
    else if (entry.isFile()) result.push(file);
  }
  return result;
}

// Deliberately bounded tokenizer for this authored static HTML, not a general DOM.
function attributes(source) {
  const values = {};
  for (const match of source.matchAll(/([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    values[match[1].toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return values;
}

function tags(source) {
  const markup = source.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, match => match.slice(0, match.indexOf('>') + 1));
  return [...markup.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match => ({ name: match[1].toLowerCase(), attrs: attributes(match[2]) }));
}

const files = await walk(root);
const htmlFiles = files.filter(file => file.endsWith('.html') && path.basename(file) !== 'template.html');
const pages = new Map();
for (const file of htmlFiles) {
  const original = await fs.readFile(file, 'utf8');
  const source = checkingDist ? original : rewriteSiteUrls(original);
  const elements = tags(source);
  const ids = new Set();
  for (const { attrs } of elements) {
    if (!('id' in attrs)) continue;
    if (ids.has(attrs.id)) fail(`${relative(file)}: duplicate id "${attrs.id}"`);
    ids.add(attrs.id);
  }
  pages.set(file, { source, elements, ids });
}

let localReferences = 0;
let anchors = 0;
let structuredBlocks = 0;
let inlineScripts = 0;
async function checkReference(owner, reference, kind = 'link') {
  if (!reference || reference.startsWith('data:')) return;
  if (/^(?:javascript|vbscript):/i.test(reference)) {
    fail(`${relative(owner)}: unsafe ${kind} URL`);
    return;
  }
  if (/^(?:mailto|tel):/i.test(reference)) return;
  let resolved;
  try {
    resolved = new URL(reference, new URL(relative(owner), site));
  } catch {
    fail(`${relative(owner)}: invalid ${kind} URL ${reference}`);
    return;
  }
  if (!['http:', 'https:'].includes(resolved.protocol)) {
    fail(`${relative(owner)}: unsupported ${kind} URL ${reference}`);
    return;
  }
  if (resolved.origin !== site.origin) return;
  if (!resolved.pathname.startsWith(site.pathname)) {
    fail(`${relative(owner)}: URL escapes the configured site base: ${reference}`);
    return;
  }
  let localPath;
  try { localPath = decodeURIComponent(resolved.pathname.slice(site.pathname.length)); }
  catch { fail(`${relative(owner)}: invalid path encoding: ${reference}`); return; }
  if (!localPath || localPath.endsWith('/')) localPath += 'index.html';
  let target = path.resolve(root, localPath);
  if (path.relative(root, target).startsWith('..')) {
    fail(`${relative(owner)}: path escapes repository: ${reference}`);
    return;
  }
  const candidates = path.extname(target) ? [target] : [target, target + '.html', path.join(target, 'index.html')];
  let found = false;
  for (const candidate of candidates) {
    try { if ((await fs.stat(candidate)).isFile()) { target = candidate; found = true; break; } } catch { /* Try the next static route form. */ }
  }
  if (!found) {
    fail(`${relative(owner)}: missing ${kind} target ${reference}`);
    return;
  }
  localReferences += 1;
  if (resolved.hash && pages.has(target)) {
    let anchor;
    try { anchor = decodeURIComponent(resolved.hash.slice(1)); }
    catch { fail(`${relative(owner)}: invalid fragment ${reference}`); return; }
    if (!pages.get(target).ids.has(anchor)) fail(`${relative(owner)}: missing anchor ${reference}`);
    anchors += 1;
  }
}

for (const [file, { source, elements, ids }] of pages) {
  const name = relative(file);
  const find = tag => elements.filter(element => element.name === tag);
  if (find('h1').length !== 1) fail(`${name}: expected one H1, found ${find('h1').length}`);
  if (find('main').length !== 1) fail(`${name}: expected one main landmark`);
  if (!find('html')[0]?.attrs.lang) fail(`${name}: missing document language`);
  if (!/<title>\s*[^<]+\s*<\/title>/i.test(source)) fail(`${name}: missing page title`);
  if (!find('meta').some(element => element.attrs.name === 'description' && element.attrs.content)) fail(`${name}: missing meta description`);
  if (!find('meta').some(element => element.attrs.name === 'viewport')) fail(`${name}: missing viewport meta`);
  const canonical = find('link').find(element => element.attrs.rel === 'canonical')?.attrs.href;
  if (!canonical || !canonical.startsWith(site.href)) fail(`${name}: missing or incorrect canonical base`);
  if (/\{\{[A-Z_]+\}\}/.test(source)) fail(`${name}: unresolved authoring token`);
  for (const { name: tag, attrs } of elements) {
    for (const attribute of ['href', 'src', 'poster']) if (attribute in attrs) await checkReference(file, attrs[attribute], attribute);
    if ('srcset' in attrs) for (const candidate of attrs.srcset.split(',')) await checkReference(file, candidate.trim().split(/\s+/)[0], 'srcset');
    if (tag === 'meta' && ['og:image', 'og:url'].includes(attrs.property)) await checkReference(file, attrs.content, attrs.property);
    if (tag === 'img' && !('alt' in attrs)) fail(`${name}: image lacks alt text`);
    if (tag === 'img' && (!attrs.width || !attrs.height)) warn(`${name}: image lacks intrinsic width/height`);
    if (tag === 'a' && attrs.target === '_blank' && !(attrs.rel || '').split(/\s+/).includes('noopener')) warn(`${name}: external new-window link has no explicit noopener`);
    for (const attribute of ['aria-controls', 'aria-labelledby', 'aria-describedby', 'for']) {
      if (!(attribute in attrs)) continue;
      for (const id of attrs[attribute].split(/\s+/)) if (!ids.has(id)) fail(`${name}: ${attribute} references missing id ${id}`);
    }
    if (tag === 'iframe') warn(`${name}: review iframe privacy and accessible title manually`);
    for (const attribute of Object.keys(attrs)) if (/^on[a-z]+$/.test(attribute)) warn(`${name}: inline event handler ${attribute}; review separately`);
  }
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = attributes(match[1]);
    if (attrs.type === 'application/ld+json') {
      try {
        const value = JSON.parse(match[2]);
        if (!value['@context'] || !value['@type']) fail(`${name}: JSON-LD lacks context/type`);
        structuredBlocks += 1;
      } catch (error) { fail(`${name}: invalid JSON-LD: ${error.message}`); }
    } else if (!attrs.src && (!attrs.type || attrs.type === 'text/javascript')) {
      try { new vm.Script(match[2], { filename: name }); inlineScripts += 1; }
      catch (error) { fail(`${name}: inline script syntax: ${error.message}`); }
    }
  }
}

for (const file of files.filter(file => file.endsWith('.css'))) {
  const source = await fs.readFile(file, 'utf8');
  for (const match of source.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g)) await checkReference(file, (match[1] ?? match[2] ?? match[3]).trim(), 'CSS asset');
}
for (const file of files.filter(file => file.endsWith('.json'))) {
  try { JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) { fail(`${relative(file)}: invalid JSON: ${error.message}`); }
}
for (const file of files.filter(file => /\.m?js$/.test(file))) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) fail(`${relative(file)}: script syntax: ${result.stderr}`);
}

// Preserve the public evidence exactly (normalizing platform line endings).
const evidence = {
  'denial-analysis/README.md': '9a36614ec2a3bc3d561701c4bc308d989415b5ab',
  'denial-analysis/denial_sample.csv': '6a109631ce236e68e24e125cd78461627247b084',
  'eligibility-verification/README.md': 'abda9211cd99d9a052be65ede01c42467770e15a',
  'revenue-cycle-dashboard/README.md': '1abe2f83e99315b158eee294319624c237715b28'
};
for (const [file, expected] of Object.entries(evidence)) {
  const buffer = Buffer.from((await fs.readFile(path.join(root, file), 'utf8')).replaceAll('\r\n', '\n'));
  const actual = createHash('sha1').update(`blob ${buffer.length}\0`).update(buffer).digest('hex');
  if (actual !== expected) fail(`${file}: original public project evidence changed; review intentionally before updating its recorded hash`);
}

const homepage = pages.get(path.join(root, 'index.html'))?.source || '';
const testimonials = JSON.parse(await fs.readFile(path.join(sourceRoot, 'content/testimonials.json'), 'utf8'));
const quotes = [...homepage.matchAll(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi)].map(match => text(match[1]).replace(/^[“"]|[”"]$/g, ''));
for (const review of testimonials.filter(review => review.approved)) {
  if (!review.permissionConfirmed) fail(`Testimonial ${review.id}: approved without recorded permission`);
  if (!quotes.includes(review.text)) fail(`Testimonial ${review.id}: public quotation differs from approved text`);
  if (review.rating > review.ratingScale || review.rating < 0) fail(`Testimonial ${review.id}: invalid rating`);
}
for (const quote of quotes) if (!testimonials.some(review => review.approved && review.permissionConfirmed && review.text === quote)) fail('Homepage contains a quotation without a matching approved testimonial record');

const projects = JSON.parse(await fs.readFile(path.join(sourceRoot, 'content/projects.json'), 'utf8'));
const slugs = new Set(projects.map(project => project.slug));
if (slugs.size !== projects.length) fail('Duplicate project slugs');
for (const project of projects) {
  if (!project.status || !project.evidence) fail(`Project ${project.slug}: missing status/evidence description`);
  if (!slugs.has(project.next)) fail(`Project ${project.slug}: next project does not exist`);
  await checkReference(path.join(root, 'index.html'), `case-studies/${project.slug}.html`, 'project');
}
const insights = JSON.parse(await fs.readFile(path.join(sourceRoot, 'content/insights.json'), 'utf8'));
for (const article of insights.filter(article => article.status === 'published')) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(article.date) || !Number.isFinite(Date.parse(article.date))) fail(`Article ${article.id}: invalid publication date`);
  if (!article.url.startsWith('https://')) fail(`Article ${article.id}: expected a secure source URL`);
  if (!homepage.includes(article.url)) warn(`Article ${article.id}: missing static no-JS fallback link`);
  if (article.currentPolicyGuidance) warn(`Article ${article.id}: current policy guidance needs source/effective-date review`);
}

const sitemapFile = path.join(root, 'sitemap.xml');
const sitemapSource = await fs.readFile(sitemapFile, 'utf8');
const sitemap = checkingDist ? sitemapSource : rewriteSiteUrls(sitemapSource);
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => decode(match[1]));
for (const url of sitemapUrls) await checkReference(sitemapFile, url, 'sitemap');
for (const [file, { elements }] of pages) {
  const canonical = elements.find(element => element.name === 'link' && element.attrs.rel === 'canonical')?.attrs.href;
  const noindex = elements.some(element => element.name === 'meta' && element.attrs.name === 'robots' && /\bnoindex\b/.test(element.attrs.content || ''));
  if (canonical && !noindex && !sitemapUrls.includes(canonical)) fail(`${relative(file)}: canonical missing from sitemap`);
  if (canonical && noindex && sitemapUrls.includes(canonical)) fail(`${relative(file)}: noindex page must not appear in sitemap`);
}
if (sitemapUrls.some(url => url.includes('template.html'))) fail('Authoring template must not appear in sitemap');
const robotsSource = await fs.readFile(path.join(root, 'robots.txt'), 'utf8');
const robots = checkingDist ? robotsSource : rewriteSiteUrls(robotsSource);
if (!robots.includes(`Sitemap: ${siteUrl}sitemap.xml`)) fail('robots.txt: sitemap URL does not match configured site');

// Known placeholder metrics from the preserved legacy README must never become
// public claims in the new HTML. This guard does not replace editorial review.
for (const [file, { source }] of pages) {
  if (/\$92,400|62 preventable|17% denial|95% clean claim/i.test(text(source))) fail(`${relative(file)}: legacy synthetic metric appears as public page copy; verify context`);
}
const denialPage = pages.get(path.join(root, 'case-studies/denial-root-cause.html'))?.source || '';
const recordCount = (await fs.readFile(path.join(root, 'denial-analysis/denial_sample.csv'), 'utf8')).trim().split(/\r?\n/).length - 1;
if ((denialPage.match(/<tr data-category=/g) || []).length !== recordCount) fail('Denial demonstration does not match the preserved CSV record count');
if (!denialPage.includes('not client results or recovered revenue')) fail('Denial demonstration lacks its synthetic-data disclosure');

for (const warning of [...new Set(warnings)]) console.warn(`WARNING: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);
console.log(`Checked ${checkingDist ? 'deployment output' : 'source'}: ${pages.size} HTML pages, ${localReferences} local references, ${anchors} anchors, ${structuredBlocks} JSON-LD blocks and ${inlineScripts} inline scripts.`);
console.log(`Preserved ${Object.keys(evidence).length} original project files; checked testimonial approval/text and ${recordCount} synthetic records.`);
if (errors.length) { console.error(`${errors.length} integrity check(s) failed.`); process.exitCode = 1; }
else console.log(`Static checks passed${warnings.length ? ' with warnings to review' : ''}. Browser layout, interactions and accessibility still require manual QA.`);
