---
title: Contributing Guidelines
description: How to set up a local development environment, follow coding and security standards, and submit pull requests to SecureVault.
---

# Contributing

Contributions that strengthen cryptographic correctness, browser compatibility, accessibility, or documentation accuracy are welcome.

## Development Setup

1. Fork the repository and clone your fork locally.
2. Install extension dependencies and documentation dependencies:
   ```bash
   npm install
   npm run docs:install
   ```
3. Run verification checks before making changes:
   ```bash
   npm run typecheck
   npm run build
   npm run docs:build
   ```

## Branch Naming Conventions

Use concise, descriptive branch prefixes when opening pull requests:

| Prefix | Usage |
|---|---|
| `feat/` | New extension features or UI improvements |
| `fix/` | Bug fixes, browser compatibility patches, or build issues |
| `security/` | Cryptographic hardening, sanitization, or manifest/CSP updates |
| `docs/` | Documentation updates in `README.md` or `docs/` |
| `chore/` | Tooling, dependency maintenance, or CI workflows |

## Code & Security Standards

All contributions must uphold SecureVault's core design invariants:

1. **Zero Network & Zero Tracking**: Do not introduce external API calls, telemetry SDKs, or `<all_urls>` host permissions.
2. **Native Web Crypto Only**: Cryptographic operations must continue using `window.crypto.subtle` and `window.crypto.getRandomValues()`—never `Math.random()` or custom cipher logic.
3. **No Unsafe HTML Injection**: Avoid `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `dangerouslySetInnerHTML` in React components and extension scripts to maintain Firefox AMO compliance.
4. **Backward Compatibility of `.svault` v1**: Changes to `encryptedFileFormat.ts` must preserve reading existing Version 1 containers or explicitly increment `FORMAT_VERSION` alongside backward-compatible parsers.
5. **Cross-Browser Parity**: Test UI and API wrappers (`src/extension/browser.ts`) in both Mozilla Firefox (`firefox-dist/`) and Chromium (`chrome-dist/`).

## Pull Request Checklist

Before submitting a pull request, confirm all checks pass:

- [ ] `npm run typecheck` succeeds with zero TypeScript errors.
- [ ] `npm run build` builds both `chrome-dist/` and `firefox-dist/` cleanly and passes `scripts/validate-build.mjs`.
- [ ] `npm run package:xpi` generates a valid root-aligned `.xpi` file tested in Firefox `about:debugging`.
- [ ] `npm run docs:build` compiles the documentation site with zero dead links if docs were updated.
- [ ] New dependencies resolve cleanly via `npm install` without `--force` or `--legacy-peer-deps`.

## Reporting Bugs & Suggesting Features

When opening an issue in the repository issue tracker, include:

- **Browser & Version**: e.g., Mozilla Firefox 134 / Google Chrome 133 / Operating System.
- **UI Mode**: Toolbar Popup Drag & Drop, Detached Window (`popup.html?mode=window`), or Full Dashboard (`dashboard.html`).
- **Steps to Reproduce**: File type/approximate size, selected PBKDF2 iteration tier, and exact error text displayed.
- **Build Details** *(if reporting a build issue)*: Node.js version (`node -v`) and npm version (`npm -v`).

::: warning Do Not Share Sensitive Data in Issues
Never attach real passwords, unencrypted sensitive files, or confidential `.svault` containers to public bug reports. Reproduce issues using harmless dummy test files instead.
:::
