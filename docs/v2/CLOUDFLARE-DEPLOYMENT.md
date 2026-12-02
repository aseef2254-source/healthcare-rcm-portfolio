# Cloudflare Pages deployment

Prepared December 2, 2026. Requested address: `https://aseefsaiyad.pages.dev/`. The project name and address are not reserved by repository configuration; account access, project creation and publication must be confirmed separately. This preparation performs no deployment or account changes.

## Public URL configuration

`content/site.json` retains the existing GitHub Pages address as the default and records the requested Cloudflare address. `scripts/site-config.mjs` exports `siteUrl`, `sitePageUrl(path)`, `siteAssetUrl(path)` and `rewriteSiteUrls(source)`.

- `SITE_URL` overrides the public base for a build. It must be an HTTPS URL without credentials, query or fragment; a trailing slash is normalized automatically.
- `SITE_URL_STYLE=clean` produces extensionless page canonicals. This is automatic for `*.pages.dev`; set it explicitly for a Cloudflare custom domain. `file` retains HTML file URLs for GitHub Pages.
- Builders use the shared URL configuration. The production build also normalizes manual HTML metadata, JSON-LD, absolute site links, RSS, sitemap and robots references in `dist/`, without changing the authored homepage. GitHub repository evidence links and external profile/article links remain unchanged.
- Relative navigation and asset links support both the existing GitHub project path and a Cloudflare site root. Cloudflare redirects HTML file requests to clean paths; internal `.html` links remain functional. [Cloudflare route matching](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- Use the stable production URL for preview builds too. Do not automatically use `CF_PAGES_URL`, which may be a preview deployment address.

## Build the Cloudflare artifact

From the repository root in PowerShell:

```powershell
$env:SITE_URL = 'https://aseefsaiyad.pages.dev/'
node scripts/build.mjs
```

The build regenerates pages, checks source references and preserved evidence, verifies the experience/financial model, creates `dist/`, then checks the actual output. It includes `_headers` and a root `404.html`; the noindex 404 is excluded from the sitemap. Upload **only `dist/`**. Do not upload the repository, local environment files, authoring scripts or account credentials.

Keep the same `SITE_URL` value when running `node scripts/check.mjs --dist` against this artifact. A normal build without `SITE_URL` still targets GitHub Pages. To return to that default in the current PowerShell session:

```powershell
Remove-Item Env:SITE_URL
node scripts/build.mjs
```

These environment variables contain public addresses, not secrets. Builds regenerate committed HTML and sitemap output; review generated changes before committing a switch of the preferred host.

## Choose the Pages publishing workflow

For Git integration, use the actual repository and intended production branch, framework preset **None**, build command `node scripts/build.mjs`, output directory `dist`, and Node 24. Set `SITE_URL=https://aseefsaiyad.pages.dev/` in the build environment. The existing GitHub Pages workflow remains unchanged. [Cloudflare build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)

For a separately authorized Direct Upload, authenticate and confirm the project/production branch, then deploy the already checked `dist/` directory. For example, if `main` is the confirmed production branch:

```text
npx wrangler pages deploy dist --project-name aseefsaiyad --branch main
```

The minimal `wrangler.jsonc` records the requested Pages project name and `pages_build_output_dir`. It has no account ID, secrets, Functions or bindings. Confirm it against any existing project before using it; a Wrangler configuration becomes a configuration source of truth. [Wrangler Pages configuration](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)

A Direct Upload project cannot later be converted to Git integration; that change requires a new project. Existing Git-integrated projects can also receive manual Wrangler deployments. Cloudflare now recommends Workers Static Assets for new static projects, but this repository prepares Pages to match the explicitly requested `pages.dev` address. [Direct Upload documentation](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## Static hosting behavior

The root `404.html` provides home, solutions and contact links with absolute URLs that work even from a missing nested route. It also disables Pages' default single-page-app fallback, so unknown addresses do not silently render the homepage. Verify a missing path returns HTTP 404 after deployment. [Cloudflare not-found behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)

`_headers` adds MIME-sniffing protection, a cross-origin referrer policy and disables unused camera/microphone/geolocation capabilities. It deliberately leaves Cloudflare's cache defaults intact because these asset filenames are not content-hashed. These headers apply to static responses; a future Function must set its own response headers. [Cloudflare headers](https://developers.cloudflare.com/pages/configuration/headers/)

## Deployment verification

After Cloudflare returns a successful deployment, verify the actual production URL and an independently opened page. Check the homepage, a service, a case, newsroom search, all four experiences, the inquiry path and film playback. Inspect canonical/OG URLs, `robots.txt`, `sitemap.xml`, a nested missing route's status and the configured headers. Measure the hosted version separately; earlier localhost performance results are not a production result.

No domain transfer, DNS change, forced GitHub redirect, analytics service or form backend is introduced by this preparation. Retain the existing deployment until the new address is verified. Roll back using the previous successful Cloudflare deployment or redeploy a reviewed previous artifact.
