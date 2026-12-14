---
title: Troubleshooting
description: Solutions for common decryption errors, invalid container headers, browser memory constraints, popup focus loss, npm ERESOLVE conflicts, and AMO validation checks.
---

# Troubleshooting

Use this guide to diagnose runtime, decryption, browser-UI, and build/validation issues in SecureVault.

## Decryption & File Errors

### "Decryption failed. The password may be incorrect, or the file may be corrupted or incompatible."

- **Cause**: The AES-256-GCM authentication check failed on the encrypted metadata slice (`fileDecryptionService.ts`).
- **Resolution**:
  - Verify Caps Lock state, keyboard layout, and trailing whitespace when typing your passphrase.
  - Ensure the `.svault` file finished downloading completely before attempting decryption.
  - Confirm the file was not re-saved or altered by a text editor or email scanner.

### "Payload authentication failed. The file content may be corrupted or truncated."

- **Cause**: Your password correctly unlocked the metadata block, meaning **the password itself is right**, but the file payload ciphertext failed its 128-bit GCM authentication check.
- **Resolution**:
  - The `.svault` file was truncated during transfer, incomplete on USB/cloud storage, or modified after encryption.
  - Restore the `.svault` copy from an intact backup source and retry. SecureVault intentionally blocks partial corrupted output.

### "Missing SecureVault magic identifier. File is not a valid SecureVault container."

- **Cause**: `quickValidateContainerHeader()` inspected the first 55 bytes and did not find the ASCII signature `"SVAULT"`.
- **Resolution**:
  - Confirm you uploaded an encrypted `.svault` container on the **Decrypt** tab rather than an unencrypted original file.
  - Files encrypted by unrelated tools (e.g., `.gpg`, `.age`, `.zip`) cannot be decrypted by SecureVault.

### "Unsupported container version X. Only version 1 is supported."

- **Cause**: Byte index `6` in the container header does not equal `0x01`.
- **Resolution**: Verify the file was created with SecureVault v1.0.0 and has not had bytes prepended to the start of the file.

## Browser & File Handling Issues

### Clicking "Browse Files" Closes the Extension Popup

- **Cause**: Both Chrome and Firefox automatically close toolbar action popups whenever the operating system file dialog opens and takes window focus.
- **Resolution** (two built-in options):
  1. **Drag and Drop directly**: Drag files from your desktop or file manager straight onto the popup's dropzone without opening a system file dialog.
  2. **Detached Persistent Window**: Click the **External Link** button (`Open in standalone window`) in the popup header or dropzone to spawn a persistent `440x640` window (`popup.html?mode=window`), or click **Expand** to switch to `dashboard.html`.

### Tab Crashes or Out-of-Memory on Large Videos / Archives

- **Cause**: Web Crypto API encryption and decryption allocate contiguous `ArrayBuffer` memory in the browser tab. Browsers typically enforce an allocation ceiling around **1.5 GB – 2 GB** (`RECOMMENDED_MAX_FILE_SIZE = 1.5 GB`).
- **Resolution**:
  - Close memory-heavy tabs before processing large files (`500 MB – 1.5 GB`).
  - Encrypt large datasets as multi-part compressed archives (`< 1 GB` per volume) instead of a single massive file.
  - Use the Full Dashboard (`dashboard.html`) rather than the compact popup when processing batches.

### Drag & Drop Not Working from Elevated / Sandboxed Apps

- **Cause**: On some OS configurations (e.g., dragging from a compressed archive previewer or sandboxed app), the OS passes virtual paths rather than standard File objects.
- **Resolution**: Extract or copy the file to a normal folder first, or use **Detached Window** / **Dashboard** → **Select Files**.

## Build, Packaging & AMO Compliance Issues

### `npm install` Fails with `ERESOLVE` on `esbuild` / `vite`

- **Cause**: Older lockfiles or package mismatches pin `esbuild@^0.25.0` while Vite 8 (`vite@^8.3.0`) specifies `esbuild@^0.27.0 || ^0.28.0`.
- **Resolution**: Ensure root `package.json` keeps `"esbuild": "^0.28.0"` alongside `"vite": "^8.3.0"` and run `npm install` cleanly without `--force` or `--legacy-peer-deps`.

### Firefox Reports `"This add-on could not be installed because it appears to be corrupt."`

- **Cause**: The `.xpi` archive contains a nested `firefox-dist/` folder at root instead of `manifest.json` at the top level.
- **Resolution**: Always generate `.xpi` archives via `npm run package:xpi` (or `cd firefox-dist && zip -r ../securevault-firefox.xpi .`), ensuring `unzip -l securevault-firefox.xpi` lists `manifest.json` directly at root.

### Firefox AMO `"data_collection_permissions" property is missing`

- **Cause**: Firefox Manifest V3 submissions require explicit data collection declarations under `browser_specific_settings.gecko`.
- **Resolution**: Verified present in `public/manifests/firefox/manifest.json` (`"data_collection_permissions": { "required": ["none"] }`) and enforced automatically by `npm run build` via `scripts/validate-build.mjs`.

### Firefox AMO Validator Warnings About `react-dom` `innerHTML`

- **Cause**: Earlier development (`NODE_ENV !== 'production'`) builds of `react-dom` can retain dev-only code paths flagged by static AMO scanners.
- **Resolution**: `vite.config.ts` explicitly enforces `NODE_ENV=production` during every `build`, `build:chrome`, and `build:firefox` command, and SecureVault application code contains zero `innerHTML` or `dangerouslySetInnerHTML` usage.
