---
title: Releases & Changelog
description: Verified release details for SecureVault v1.0.0 and summary of implemented cryptographic, UI, and Firefox AMO compliance milestones.
---

# Releases & Changelog

All version numbers below reflect the extension version declared in `public/manifests/firefox/manifest.json`, `public/manifests/chrome/manifest.json`, and `src/config/encryptionConfig.ts`.

::: info Repository History Note
This workspace contains the `v1.0.0` release baseline without prior commit history tags. Future tagged releases will be listed chronologically above `1.0.0`.
:::

## Version 1.0.0

**Manifest Version**: `3` · **Container Format**: `.svault` (`FORMAT_VERSION = 1`) · **Gecko Minimum Version**: `109.0`

### Cryptographic Engine
- Implemented in-browser `AES-256-GCM` authenticated file encryption and decryption via Web Cryptography API (`fileEncryptionService.ts`, `fileDecryptionService.ts`).
- Implemented `PBKDF2-HMAC-SHA256` key derivation with non-extractable `CryptoKey` handles and selectable iteration tiers (`100,000`, `250,000`, `600,000`).
- Defined the 55-byte `.svault` binary header format (`encryptedFileFormat.ts`) with separate 12-byte CSPRNG IVs (`metadataIv`, `payloadIv`), 16-byte CSPRNG salt, and `quickValidateContainerHeader()` slice pre-validation.
- Added `sanitizeFilename()` protection on recovered filenames before creating Blob downloads.
- Implemented CSPRNG password generator (`window.crypto.getRandomValues` with rejection sampling and Fisher-Yates shuffle) and Shannon entropy strength estimator (`passwordService.ts`).

### Extension Surfaces & User Experience
- Built `popup.html` (`390px` compact toolbar popup with Encrypt, Decrypt, PassGen, and Config tabs).
- Added native HTML5 Drag & Drop support on popup Encrypt and Decrypt dropzones to prevent browser popup auto-close.
- Added `openPopupWindow()` (`440x640` detached persistent window via `popup.html?mode=window`) and `openDashboardTab()` (`dashboard.html`).
- Built full dashboard workspace (`AppShell.tsx`) with batch queues, `AbortController` cancellation, session-only volatile audit history, light/dark themes, and oversized (`> 1.5 GB`) memory warning banners.

### Build System & Firefox AMO Compliance
- Configured multi-target Vite 8 + React 19 + Tailwind CSS v4 builds producing `chrome-dist/` and `firefox-dist/` independently (`npm run build`, `build:chrome`, `build:firefox`).
- Resolved `esbuild@^0.28.0` / `vite@^8.3.0` dependency resolution cleanly without `--force` or `--legacy-peer-deps`.
- Enforced `NODE_ENV=production` during extension builds and verified zero `innerHTML` / `dangerouslySetInnerHTML` usage in source code.
- Configured Firefox `browser_specific_settings.gecko` with `id: "securevault@local-extension"`, `strict_min_version: "109.0"`, and `data_collection_permissions: { required: ["none"] }`.
- Added automated `.xpi` and `.zip` archive-root packager (`scripts/package-extensions.mjs`) and manifest validator (`scripts/validate-build.mjs`).
