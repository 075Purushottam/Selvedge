# Selvedge — a local curtain workroom

An Astro + TypeScript static website. Ten content/tool pages plus 404, three original guides, a browser-local curtain planner, SVG diagrams, cutting tables, optional device saving and printable piece labels. No backend, accounts, database, API keys, AI inference, external fonts, live prices or scraping.

## Status

This is a local evaluation prototype, not a commercially validated business or a professionally certified cutting system. **Half-drop planning is experimental and awaiting practitioner-reviewed fixtures.** Warnings remain in the tool, plan and labels. Do not use half-drop results to cut fabric before independent review. Full-width restrictions can create considerably more fullness than requested; achieved coverage is shown explicitly.

Start with [VALIDATION.md](VALIDATION.md), the pre-UI [calculation contract](CALCULATIONS.md), [source notes](SOURCES.md), [verification record](VERIFICATION.md) and [launch checklist](LAUNCH.md).

## Run with a standard Node/npm installation

Use Node 24.22.1 or later in the supported Node 24 release line. Astro is pinned to 7.4.12 in package.json and package-lock.json.

```sh
npm ci
npm run dev
npm test
npm run check
npm run build
npm run preview
```

The local server normally prints http://localhost:4321/. `npm run build` emits self-contained static files in `dist/`; it does not deploy. `check` runs TypeScript checks for .ts modules, 19 independent geometry tests, an Astro build and generated-HTML/link checks. It does not claim a full assistive-technology audit or type-check every .astro template separately; the Astro build compiles them.

The build wrapper disables Astro telemetry. There is no server adapter. The optional native image package is not used by this site; all illustrations are original inline SVG.

### This Windows workspace

The host had Node and pnpm but no npm command. A workspace-local npm CLI was fetched from the official npm registry into ignored `.tools/`. No global installation is required or performed. In this session's PowerShell, commands can use:

```powershell
$env:PATH = (Join-Path (Get-Location) '.tools') + ';' + $env:PATH
.\.tools\npm.cmd run dev
.\.tools\npm.cmd run check
```

If a clean environment has standard npm, use the ordinary commands above. `.tools/` is disposable local tooling and is not deployed or required by the site. The initial dependency audit identified issues in Astro 6; the lockfile was updated to the patched release. Installation then reported zero vulnerabilities.

## Configuration and SEO

Copy `.env.example` to `.env` for local configuration. No secrets belong in PUBLIC_ settings.

- `PUBLIC_SITE_ORIGIN`: final origin, without path/query/hash. Default is localhost.
- `PUBLIC_LAUNCH_READY`: default false. Keeps every page noindex and robots disallow-all. Set true only after completing the launch checklist; it is not a substitute for validation.
- `PUBLIC_OWNER_NAME`, `PUBLIC_CONTACT_EMAIL`: real owner details. Contact mailto renders only for a configured email. Missing details remain visible on the contact page.

Preview/staging deployments must keep launch readiness false, independently of any production environment configuration. Before any public launch, configure an actual HTTPS production origin, identify the publisher and host, review privacy text and complete expert review. No URL parameter routes are generated for calculator state. Canonical URLs use path-only production URLs. Sitemap contains the ten real pages; 404 is excluded. Plain semantic content is indexed from static HTML once indexing is deliberately enabled. No ratings or unsupported rich-result claims are included.

## Calculation and privacy

All numeric engine inputs are canonical centimetres, even if the UI displays inches. The UI converts current measurements on unit changes. Cut order is deterministic: window, panel, width. No optimiser or hidden percentage allowance is used. Form edits invalidate the current result and remove the printable record. Window names are escaped before rendering.

Optional save validates the inputs and stores a versioned record at `selvedge-project-v1` in localStorage only after a button click. Restore validates before using data and requires regeneration. Clear removes the saved record only. No automatic save, no URL data, no network submission.

## Analytics and commercial configuration

`src/lib/analytics.ts` is a disabled, event-name-only adapter. No credentials, requests, cookies or persistent IDs are present. Before enabling it, implement the applicable consent mechanism and update privacy information. Do not send measurement values, names, plans or identifying metadata.

`src/config.ts` contains disabled analytics, ads and affiliate settings. `Affiliate.astro` renders nothing until explicitly enabled with a real HTTPS approved URL and merchant name. If enabled later, it adds nearby commercial disclosure and `rel="sponsored noopener"`. Update About, Privacy and Affiliate Disclosure to match any changed integration; current text correctly describes disabled integrations. No ad slots/scripts are rendered. Future ads need a suitable consent/CMP implementation and must not obscure tool controls.

## Cloudflare Pages deployment

The site is live on Cloudflare Pages:

- [Selvedge — A clear plan for beautiful curtains](https://021063a6.selvedge-6vr.pages.dev/)

1. Complete LAUNCH.md and configure the final origin and public environment values.
2. Connect a repository or upload the build manually using your chosen authorised workflow.
3. Set build command `npm run build` and output directory `dist`.
4. Use the supported Node version (for example NODE_VERSION=24.22.1 where supported).
5. Do not add Functions, Workers adapters, bindings, databases or secrets.
6. Keep preview branches non-indexable. Configure redirects so only the final preferred host is indexable.
7. Verify HTTPS, canonical host, sitemap, robots, 404, navigation, mobile layout, calculation and actual A4/Letter print output after deployment.
8. Add the owner’s real Search Console verification through the host/DNS or an explicitly configured verification file; do not invent a verification code. Submit the canonical sitemap when ready.

Build files are deployable static files, but launch remains a separate decision. No domain was purchased and no external accounts or affiliate applications were created.
