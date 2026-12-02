import { readFileSync } from 'node:fs';

const settings = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));

function normalizeBase(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS site base without credentials, query or fragment.');
  }
  url.pathname = url.pathname.replace(/\/+$/, '') + '/';
  return url.href;
}

export const defaultSiteUrl = normalizeBase(settings.url);
export const siteUrl = normalizeBase(process.env.SITE_URL || defaultSiteUrl);
const style = process.env.SITE_URL_STYLE || (new URL(siteUrl).hostname.endsWith('.pages.dev') ? 'clean' : 'file');
if (!['file', 'clean'].includes(style)) throw new Error('SITE_URL_STYLE must be file or clean.');
export const cleanUrls = style === 'clean';

export function siteAssetUrl(relativePath = '') {
  const url = new URL(relativePath, siteUrl);
  if (!url.href.startsWith(siteUrl)) throw new Error('Site path must remain inside SITE_URL.');
  return url.href;
}

export function sitePageUrl(relativePath = '') {
  const url = new URL(siteAssetUrl(relativePath));
  if (cleanUrls) url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  return url.href;
}

// Manual HTML keeps its original host in source. Only the deployment copy is
// normalized; external profiles and GitHub repository evidence are untouched.
export function rewriteSiteUrls(source) {
  const aliases = [defaultSiteUrl, settings.cloudflareUrl].filter(Boolean).map(normalizeBase);
  let result = source;
  for (const alias of new Set(aliases)) result = result.replaceAll(alias, siteUrl);
  if (cleanUrls) {
    const escaped = siteUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result.replace(new RegExp(escaped + '[^\\s<>"\'()]+', 'g'), value => {
      const url = new URL(value);
      if (!url.pathname.endsWith('.html')) return value;
      url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
      return url.href;
    });
  }
  return result;
}
