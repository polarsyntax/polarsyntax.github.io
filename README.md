# PolarSyntax

The official PolarSyntax website: a lightweight, static homepage for an independent mobile app development brand.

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

When application information is ready, add real routes under `src/pages/apps/<app-name>/` and use verified descriptions, store links, support information, and legal text supplied for that app. Do not add placeholder listings or invent policies. Add any new indexable routes to the sitemap by allowing them through the existing sitemap filter.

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
