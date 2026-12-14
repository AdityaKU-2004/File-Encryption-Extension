---
title: Developer & Build Guide
description: Local development environment, extension build scripts, XPI packaging, Firefox and Chrome debugging workflows, and GitHub Pages documentation deployment.
---

# Developer Guide

This guide documents how to set up the development environment, compile both browser extensions, package `.xpi`/`.zip` archives, test locally, and deploy this documentation site to GitHub Pages.

## Prerequisites

- **Node.js**: `v18.0.0` or higher (`v20` or `v22` LTS recommended; Vite `^8.3.0` requires modern Node ESM).
- **npm**: `v9.0.0` or higher.
- **Python 3** *(optional)*: Used by `scripts/package-extensions.mjs` to generate cross-platform `.xpi` and `.zip` archives with archive-root layout.

## Setup & Dependency Installation

Install extension build dependencies cleanly using standard `npm install` (never pass `--force` or `--legacy-peer-deps`):

```bash
npm install
```

Root dependencies are locked around `"vite": "^8.3.0"` and `"esbuild": "^0.28.0"` so Vite 8's peer requirements resolve cleanly.

To also install dependencies for the documentation site (isolated inside `docs/`):

```bash
npm run docs:install
```

## NPM Scripts Reference

| Script | Action | Output / Result |
|---|---|---|
| `npm run dev` | Starts Vite dev server on `http://localhost:3000` | Interactive React preview |
| `npm run typecheck` | Runs strict TypeScript compiler check (`tsc --noEmit`) | Zero errors on valid types |
| `npm run lint` | Alias for `tsc --noEmit` | Type verification |
| `npm run build` | Generates icons, builds Chrome + Firefox, and runs `validate-build.mjs` | `chrome-dist/` & `firefox-dist/` |
| `npm run build:chrome` | Runs `vite build --mode chrome` with Chrome MV3 manifest | `chrome-dist/` |
| `npm run build:firefox` | Runs `vite build --mode firefox` with Firefox MV3 manifest | `firefox-dist/` |
| `npm run package` | Generates both release archives | `securevault-chrome.zip` & `securevault-firefox.xpi` |
| `npm run package:xpi` | Packages `firefox-dist/` into an archive-root `.xpi` | `securevault-firefox.xpi` |
| `npm run package:zip` | Packages `chrome-dist/` into a `.zip` archive | `securevault-chrome.zip` |
| `npm run clean` | Removes build outputs and archives | Clean working tree |
| `npm run docs:dev` | Launches VitePress live documentation server | Local docs preview |
| `npm run docs:build` | Compiles static documentation site into `docs/.vitepress/dist/` | Static HTML/CSS/JS + `sitemap.xml` |
| `npm run docs:preview` | Serves built static documentation locally | Port `4173` |

## Build Pipeline Internals

### How `vite.config.ts` Targets Both Browsers

1. **Production `NODE_ENV` Enforcement**: On `build`, `vite.config.ts` sets `process.env.NODE_ENV = 'production'` and injects `define: { 'process.env.NODE_ENV': '"production"' }` so React never ships development-mode warnings or dev DOM hooks into extension bundles.
2. **Relative Asset Base (`base: './'`)**: Ensures `popup.html` and `dashboard.html` load `./assets/*` reliably inside `moz-extension://` and `chrome-extension://` origins.
3. **Manifest Injection (`extensionManifestPlugin`)**: Reads `public/manifests/<target>/manifest.json`, writes it directly to `<outDir>/manifest.json`, and deletes any extra `manifests/` subfolder copied from `public/`.
4. **Post-Build Validation (`scripts/validate-build.mjs`)**: Verifies `manifest.json`, `popup.html`, `dashboard.html`, all 4 PNG icons, non-empty `assets/`, absence of nested `dist/` folders, Firefox `gecko.id`, and `data_collection_permissions.required`.

### Output Directory Layout

```text
firefox-dist/
├── manifest.json       # Firefox MV3 manifest with gecko settings
├── popup.html          # Toolbar popup & detached window entry
├── dashboard.html      # Full workstation tab entry
├── icons/              # 16, 32, 48, 128px PNG icons
└── assets/             # Minified production JS & CSS bundles
```

`chrome-dist/` follows the identical flat structure using Chrome's MV3 manifest.

## Packaging `.xpi` & `.zip` Archives

### Recommended Automated Packaging

```bash
npm run build
npm run package
```

`scripts/package-extensions.mjs` walks `firefox-dist/` and `chrome-dist/` so `manifest.json` sits directly at the archive root—preventing Firefox's `"add-on appears to be corrupt"` error caused by wrapping the parent folder.

### Manual Packaging & Signing with Mozilla `web-ext`

```bash
npm run build:firefox
npx web-ext build --source-dir=firefox-dist --artifacts-dir=web-ext-artifacts --overwrite-dest
```

To sign via Mozilla AMO API credentials:

```bash
npx web-ext sign \
  --source-dir=firefox-dist \
  --api-key="$AMO_JWT_ISSUER" \
  --api-secret="$AMO_JWT_SECRET"
```

## Debugging Extensions Locally

### Debugging in Mozilla Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Load `firefox-dist/manifest.json` via **Load Temporary Add-on...**.
3. Click **Inspect** beside SecureVault to open Firefox DevTools attached to `popup.html` or `dashboard.html`.
4. After changing source files, run `npm run build:firefox` and click **Reload** inside `about:debugging`.

### Debugging in Google Chrome / Chromium

1. Open `chrome://extensions` with **Developer mode** enabled.
2. Load `chrome-dist/` via **Load unpacked**.
3. Right-click inside the popup and choose **Inspect** (opening DevTools keeps the popup pinned open during inspection).
4. After changing source files, run `npm run build:chrome` and click the **Reload** icon on the extension card.

## GitHub Pages Deployment Setup

This repository includes an automated GitHub Actions workflow at `.github/workflows/deploy-docs.yml`. It builds `docs/` with VitePress and deploys directly to GitHub Pages whenever changes are pushed to `main` (or when triggered manually via **workflow_dispatch**).

### How Dynamic Base Path Resolution Works

`docs/.vitepress/config.mts` checks environment variables in order:
- `DOCS_BASE` — explicit override (e.g., `/my-custom-subpath/`).
- `GITHUB_REPOSITORY` — automatically provided by GitHub Actions (`owner/repo-name`), resolving `/${repo-name}/` for standard project sites (or `/` if the repository is `owner.github.io`).

### Step-by-Step GitHub Repository Setup

1. Push the repository (including `.github/workflows/deploy-docs.yml` and `docs/`) to your `main` branch on GitHub.
2. Open your repository on GitHub and navigate to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Navigate to the **Actions** tab, select **Deploy Documentation to GitHub Pages**, and wait for the workflow run (or trigger it manually with **Run workflow**).
5. Once the `deploy` job finishes, GitHub Pages prints the live HTTPS documentation URL in the workflow summary.

::: tip Deploying from a Custom Branch or Subpath
If your default branch is not named `main`, update `branches: ['main']` inside `.github/workflows/deploy-docs.yml`. If serving on a custom apex domain, configure a `CNAME` record in GitHub Pages settings and set `DOCS_BASE=/` if needed.
:::
