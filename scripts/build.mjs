import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { siteUrl, rewriteSiteUrls } from './site-config.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const script of ['case-studies/build.mjs','scripts/build-library.mjs','scripts/build-editorial.mjs','experiences/build.mjs']) {
  const result = spawnSync(process.execPath,[script],{cwd:root,stdio:'inherit'});
  if (result.status !== 0) process.exit(result.status || 1);
}
const publicDirectories = ['assets','case-studies','services','insights','experiences','work','denial-analysis','eligibility-verification','revenue-cycle-dashboard'];
const excluded = new Set(['template.html','build.mjs','check.mjs','tests.mjs']);
const files = ['index.html','film.html','capability-statement.html','404.html','.nojekyll','robots.txt','_headers'];
async function walk(dir){for(const entry of await fs.readdir(path.join(root,dir),{withFileTypes:true})){const name=dir+'/'+entry.name;if(entry.isDirectory())await walk(name);else if(!excluded.has(entry.name))files.push(name);}}
for(const dir of publicDirectories)await walk(dir);
// Runtime data is public, synthetic and intentionally contains no client records.
for(const file of ['v2-experiences.json','insights.json'])files.push('content/'+file);
const urls=[];
for(const file of files.filter(f=>f.endsWith('.html'))){const html=rewriteSiteUrls(await fs.readFile(path.join(root,file),'utf8'));const url=html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];if(!url)throw new Error('Missing canonical: '+file);if(!/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html))urls.push(url);}
await fs.writeFile(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].sort().map(url=>`  <url><loc>${url}</loc></url>`).join('\n')+'\n</urlset>\n');
files.push('sitemap.xml');
const check=spawnSync(process.execPath,['scripts/check.mjs'],{cwd:root,stdio:'inherit'});if(check.status!==0)process.exit(check.status||1);
const finance=spawnSync(process.execPath,['experiences/check.mjs'],{cwd:root,stdio:'inherit'});if(finance.status!==0)process.exit(finance.status||1);
const dist=path.join(root,'dist');
if(path.dirname(dist)!==root||path.basename(dist)!=='dist')throw new Error('Invalid build target');
await fs.rm(dist,{recursive:true,force:true});
for(const file of files){const target=path.join(dist,file);await fs.mkdir(path.dirname(target),{recursive:true});if(/\.(html|xml|txt)$/.test(file)){await fs.writeFile(target,rewriteSiteUrls(await fs.readFile(path.join(root,file),'utf8')));}else{await fs.copyFile(path.join(root,file),target);}}
const distCheck=spawnSync(process.execPath,['scripts/check.mjs','--dist'],{cwd:root,stdio:'inherit'});if(distCheck.status!==0)process.exit(distCheck.status||1);
console.log(`Production build: ${files.length} files, ${urls.length} indexable pages → dist/ (${siteUrl})`);

