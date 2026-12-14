# PolarSyntax Studio

The official PolarSyntax Studio website: a lightweight, static homepage for an independent mobile app development brand.

## Stack

- Astro 7.5.1 with static output
- TypeScript 6.0.3 in strict mode
- Prettier 3.10.2 with `prettier-plugin-astro` 1.1.2
- `@astrojs/check` 0.9.12 and `@astrojs/sitemap` 3.7.8
- Node.js 26.15.0 LTS and npm 11.21.3
- GitHub Actions and GitHub Pages

Dependency versions are pinned in `package.json` and `package-lock.json`. Astro 7 requires Node.js 22.23.4 or newer; Node.js 26.15.0 is the selected LTS release. TypeScript 6 is used because Astro's current checker supports TypeScript 5 and 6, but not TypeScript 7.

## Requirements

- Node.js 26.15.0 (see `.nvmrc`)
- npm 11.21.3 or newer

Confirm the installed versions:

```powershell
node --version
npm --version
```

## Local development

Install the exact dependency tree and start Astro's development server:

```powershell
npm ci
npm run dev
```

Open the local address printed by Astro, usually `http://localhost:4321/`.

| Command                | Purpose                                                   |
| ---------------------- | --------------------------------------------------------- |
| `npm install`          | Install dependencies and update the lock file when needed |
| `npm ci`               | Install from the committed lock file                      |
| `npm run dev`          | Start the local development server                        |
| `npm run check`        | Run Astro diagnostics and TypeScript checks               |
| `npm run format`       | Format project files                                      |
| `npm run format:check` | Check formatting without changing files                   |
| `npm run build`        | Create the static site in `dist/`                         |
| `npm run preview`      | Preview the production build locally                      |

## Project structure

```text
.
├── .github/workflows/  # CI and GitHub Pages deployment
├── public/             # Static assets, favicon, robots.txt, and CNAME
├── src/
│   ├── components/     # Shared header and footer
│   ├── layouts/        # Shared document and SEO metadata
│   ├── pages/          # Homepage and custom 404 page
│   └── styles/         # Responsive, theme-aware design tokens and styles
├── AGENTS.md           # Repository-specific AI development conventions
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

Brand graphics live in `public/images/brand/`. `polarsyntax-wordmark.jpg` is the optimized supplied logo used by the homepage; `social-card.jpg` is the Open Graph preview. `public/favicon.svg` is a small vector mark derived from the same aurora and mountain motif.

## Adding pages and applications

Add `.astro` pages under `src/pages/`. Keep shared document metadata in `src/layouts/BaseLayout.astro`, and move genuinely repeated UI into `src/components/`.

Add product records under `src/products/` and routes under `src/pages/apps/<app-name>/`. Reuse the Product type and ProductLayout. Keep unapproved content outside the normal build. The sitemap follows generated pages.

## MotivateMe review

The normal build, preview, development server and CI use only approved content. The shared provider record and website disclosures live in `.review/legal.json` during review. The typed reader in `src/site.ts` selects `approved/legal.json` in normal builds. That file enables `/legal/` and the footer link independently of individual apps. Product pages require this record. Keep the provider name and email here and reuse the Provider component across platforms. Never copy certificates or private notes into publishable paths. Only populate `approvedCorrespondenceAddress` after explicit address publication approval and a check of the required address type. The homepage link and five static pages are enabled together by the presence of `approved/motivateme/pages.json`. A missing Android snapshot then fails the build. Until approval, production remains the homepage and 404. Never publish or force-add `.review/`, which includes private working files and its own output. Do not place a report in `public/` or copy it into this repository.

Use the authoritative Android docs report and its sibling `THIRD_PARTY_LICENSES.schema.json` from the same trusted checkout. Set the path explicitly. The commands below assume sibling repositories.

```powershell
$report = '../motivateme-android/docs/THIRD_PARTY_LICENSES.json'
npm run test:android -- "$report"
npm run review -- "$report"
npm run preview:review
```

Open the printed loopback address at `/apps/motivateme/`. The review command uses Ajv draft 2020-12 and the Android v1 contract, prints outstanding issue IDs, writes a filtered snapshot to `.review/android.json` and builds `.review/dist/`. It requires the private `.review/legal.json` and `.review/pages.json` supplied separately on this workstation. See `.review/HANDOFF.md` for owner decisions and sources. A fresh clone needs that private copy from the owner, or a copy of already approved pages for later updates. Each page key (`overview`, `privacy`, `terms`, `licenses`, `android`) has a title, description and sections with a heading and array of plain-text paragraphs. Rerun review after edits and use only a successful build.

The importer checks IDs, references, review status, release identifiers, nonempty texts and lengths for previously reviewed license variants. Confirm complete wording manually against upstream terms for every change. The length check alone cannot establish identity. Review the project URLs, including converted HTTPS links. License IDs remain distinct from SPDX values. Release archive texts are shared only when identical. Development files are excluded. Compare the test counts, version, embedded projects, credits, all component links, licenses and NOTICE content against the current Android docs. The tests exercise malformed input, multiple references, null metadata, synthetic notices and snapshot preservation in a temporary directory.

### Approval and subsequent updates

1. Follow the Android handoff and compliance guide. Resolve all rights issues and required credits there. Regenerate and verify the report and packages there. Do not substitute the packaged duplicate or plugin output. Obtain explicit owner review of public fields, product claims, privacy, terms, audience, effective dates, store disclosures and distribution rights. Check the release against the private copy and repeat the review commands above.
2. Only after approval, run the following from the website root. Import validates before replacing the filtered snapshot. Any open issue or unsupported verification state blocks import. The flag attests to manual approval. Never edit the report to bypass checks.

```powershell
npm run import:android -- "$report" --approved
if ($LASTEXITCODE -ne 0) { throw 'Import failed. Stop here.' }
Copy-Item -LiteralPath .review/legal.json -Destination approved/legal.json
Copy-Item -LiteralPath .review/pages.json -Destination approved/motivateme/pages.json
npx prettier --write approved/legal.json approved/motivateme
npm run format:check
npm run check
npm run build
npm run preview
```

3. Inspect the three approved JSON files and output before proposing publication. For Android updates repeat the process with a newly regenerated report. Skip each copy step when its approved content is unchanged. Check the website disclosure and each product using it when shared fields change. Check policy coverage against the new version and confirm the store listing independently before setting the exact Google Play URL in `src/products/motivateme.ts`. Leave unavailable store URLs null. Builds use local snapshots and require no Android checkout.
4. Verify the homepage entry, direct requests and refreshes under `/apps/motivateme/` for the overview, `privacy/`, `terms/`, `licenses/` and `licenses/android/`. Check canonicals, sitemap, keyboard navigation, narrow layouts, enlarged text, reduced motion and wrapped license texts with JavaScript disabled. Before approval inspect `dist/` to confirm that these routes, navigation, drafts and notices are absent. Keep deployment separate.
5. After a separately authorized deployment open each link from Android Settings. Verify a successful HTTPS response, correct document and Android version where applicable at `https://polarsyntax.com/apps/motivateme/privacy/`, `https://polarsyntax.com/apps/motivateme/terms/` and `https://polarsyntax.com/apps/motivateme/licenses/android/`.

Reserve `/apps/motivateme/licenses/ios/` until an independent iOS inventory has its own validator, approved snapshot, page and directory entry. Reassess the shared privacy and terms against that implementation first.

## Updating brand assets

Keep production assets inside `public/` or `src/assets/`; optimize them for their display size and preserve their proportions. Update the favicon and social image if the core identity changes. Do not load fonts, images, or scripts from third-party services.

For future visual work, place temporary references in `_design_input/`. This local-only folder is ignored by Git. Inspect and select the source images, create required production assets in `public/` or `src/assets/`, and update the page to use only those permanent assets. The build must never reference `_design_input/`. Do not delete the folder in future tasks unless that task explicitly authorizes cleanup.

## Build and validate

```powershell
npm run format:check
npm run check
npm run build
npm run preview
```

The site is fully prerendered to `dist/`; it has no server, runtime JavaScript, analytics, tracking, cookies, or third-party runtime requests.

Astro CLI telemetry is disabled in both GitHub workflows. To disable it in a local PowerShell session too, run `$env:ASTRO_TELEMETRY_DISABLED = '1'` before the npm commands (use `export ASTRO_TELEMETRY_DISABLED=1` in Bash or zsh).

## GitHub Pages deployment

`.github/workflows/ci.yml` checks pull requests to `main` and pushes to `main`. `.github/workflows/deploy.yml` runs the same validation and deploys a Pages artifact on pushes to `main`; manual workflow runs are also available. Deployment is not run from pull requests. The workflow uses the official GitHub Pages artifact and deploy actions and does not use a `gh-pages` branch.

Before the first Actions deployment, check the repository setting:

```text
Repository Settings
  → Pages
  → Build and deployment
  → Source
  → GitHub Actions
```

The source contains `public/CNAME` with `polarsyntax.com`, and `astro.config.mjs` sets the canonical site origin to `https://polarsyntax.com` without a repository base path. The custom domain was already configured for this repository; no DNS or remote settings are changed by these files. In Settings → Pages, confirm the existing custom domain is `polarsyntax.com` and HTTPS is enabled. If GitHub Pages has not finished provisioning its certificate, wait for that process to complete before changing anything.

No repository secrets are required. The deploy job uses the `github-pages` environment and GitHub's built-in token with only the permissions required to publish Pages.

## Troubleshooting

- **Unsupported Node version:** select Node.js 26.15.0 using your version manager, then rerun `npm ci`.
- **`npm ci` reports a lock-file mismatch:** use `npm install` to update `package-lock.json`, inspect the dependency change, then run `npm ci` again.
- **Astro reports an unavailable port:** use the alternate local URL printed by `npm run dev`.
- **Pages deploys to the wrong source:** set Pages → Build and deployment → Source to GitHub Actions.
- **Custom-domain or HTTPS issue:** inspect the existing domain and certificate status in Settings → Pages; do not change DNS as part of this project.
