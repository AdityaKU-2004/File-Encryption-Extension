<div align="center">

<img src="docs/assets/hero-banner.svg" alt="SecureVault — Zero-Knowledge Cross-Browser File Encryption Extension" width="100%" />

<br />
<br />

<!-- Project Status & Compliance Stickers -->
[![Version](https://img.shields.io/badge/version-1.0.0-10b981.svg?style=for-the-badge&logo=semver&logoColor=white)](package.json)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-10b981.svg?style=for-the-badge&logo=googlechrome&logoColor=white)](public/manifests/chrome/manifest.json)
[![AMO Compliant](https://img.shields.io/badge/Firefox%20AMO-Compliant-FF7139.svg?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](public/manifests/firefox/manifest.json)
[![Zero Knowledge](https://img.shields.io/badge/Privacy-Zero--Knowledge-059669.svg?style=for-the-badge&logo=shield&logoColor=white)](#-cryptographic--security-architecture)
[![License](https://img.shields.io/badge/License-Apache%202.0-2563eb.svg?style=for-the-badge)](LICENSE)

<!-- Browser Compatibility Stickers -->
[![Google Chrome](https://img.shields.io/badge/Google%20Chrome-Supported-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](#-testing-in-google-chrome--chromium-browsers)
[![Mozilla Firefox](https://img.shields.io/badge/Mozilla%20Firefox-Supported-FF7139?style=flat-square&logo=firefoxbrowser&logoColor=white)](#-testing-in-mozilla-firefox)
[![Microsoft Edge](https://img.shields.io/badge/Microsoft%20Edge-Supported-0078D7?style=flat-square&logo=microsoftedge&logoColor=white)](#-testing-in-google-chrome--chromium-browsers)
[![Brave Browser](https://img.shields.io/badge/Brave-Supported-FB542B?style=flat-square&logo=brave&logoColor=white)](#-testing-in-google-chrome--chromium-browsers)
[![Chromium](https://img.shields.io/badge/Chromium-MV3-005BBB?style=flat-square&logo=chromium&logoColor=white)](#-testing-in-google-chrome--chromium-browsers)

<!-- Tech Stack Stickers -->
[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Vite 8](https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Web Crypto API](https://img.shields.io/badge/Web%20Crypto-AES--256--GCM-10b981.svg?style=flat-square&logo=w3c&logoColor=white)](#-live-encryption--decryption-workflow)

</div>

---

## 📑 Table of Contents

- [✨ Overview & Key Capabilities](#-overview--key-capabilities)
- [🎬 Live Working Diagrams](#-live-working-diagrams)
  - [1. Live Encryption & Decryption Workflow](#1-live-encryption--decryption-workflow)
  - [2. Live Browser Interaction Modes (Popup, Detached Window & Dashboard)](#2-live-browser-interaction-modes)
  - [3. Cross-Browser Extension Architecture](#3-cross-browser-extension-architecture)
  - [4. Live `.svault` Binary Container Anatomy](#4-live-svault-binary-container-anatomy)
- [📁 Supported File Formats](#-supported-file-formats)
- [📦 Project Structure](#-project-structure)
- [⚙️ Building the Project](#️-building-the-project)
  - [Prerequisites](#prerequisites)
  - [NPM Commands Reference](#npm-commands-reference)
  - [Full Multi-Browser Build](#full-multi-browser-build)
  - [Independent Target Builds](#independent-target-builds)
- [🦊 Creating `.xpi` Packages for Firefox](#-creating-xpi-packages-for-firefox)
- [🌐 Installing & Testing in Google Chrome / Chromium](#-testing-in-google-chrome--chromium-browsers)
- [🦊 Installing & Testing in Mozilla Firefox](#-testing-in-mozilla-firefox)
- [🧪 End-to-End Verification Test Suite](#-end-to-end-verification-test-suite)
- [🛡️ Cryptographic & Security Architecture](#-cryptographic--security-architecture)
- [🔒 Permissions, CSP & Firefox AMO Compliance](#-permissions-csp--firefox-amo-compliance)
- [📄 License](#-license)

---

## ✨ Overview & Key Capabilities

**SecureVault** is a privacy-first, zero-knowledge browser extension for **Google Chrome**, **Mozilla Firefox**, and **Chromium-based browsers**. It encrypts and decrypts arbitrary binary files completely locally inside your browser using the hardware-accelerated **Web Cryptography API (`window.crypto.subtle`)**.

- 🛡️ **100% Client-Side Execution**: Plaintext bytes, passwords, and derived keys remain strictly in volatile browser memory (`ArrayBuffer` / non-extractable `CryptoKey`) and are never transmitted over any network or written to disk.
- 🔐 **Dual Authenticated AES-256-GCM**: Independently encrypts both JSON file metadata (`originalName`, `originalSize`, `originalMimeType`, `encryptedAt`) and raw binary file payloads using separate 96-bit CSPRNG IVs and 128-bit GCM authentication tags.
- 🔑 **Configurable PBKDF2-HMAC-SHA256**: Supports `100,000` (Standard), `250,000` (High), and `600,000` (OWASP Maximum) PBKDF2 iterations with a unique 128-bit random salt per file.
- 🧩 **Manifest V3 Cross-Browser Builds**: Produces self-contained `chrome-dist/` and `firefox-dist/` bundles (including `browser_specific_settings.gecko.data_collection_permissions: { required: ["none"] }`).
- 🪟 **Three Seamless UI Surfaces**:
  1. **Toolbar Action Popup (`390px`)** with native HTML5 **Drag & Drop** so the popup never closes unexpectedly.
  2. **Detached Persistent Window (`440×640`)** spawned via `chrome.windows.create()` / `browser.windows.create()` so clicking **Browse Files** works cleanly without browser focus-loss auto-close.
  3. **Full-Page Cybersecurity Dashboard** (`dashboard.html`) with batch queues, audit logs, password entropy generator, and KDF tuning.

---

## 🎬 Live Working Diagrams

### 1. Live Encryption & Decryption Workflow

> Animated end-to-end cryptographic pipeline showing CSPRNG salt/IV generation, PBKDF2 key derivation, dual AES-256-GCM encryption, `.svault` packaging, and roundtrip GCM authentication tag verification.

<div align="center">
  <img src="docs/assets/encryption-workflow.svg" alt="Live SecureVault Encryption and Decryption Workflow" width="100%" />
</div>

---

### 2. Live Browser Interaction Modes

> Illustrates how SecureVault handles file selection cleanly across Toolbar Popup Drag & Drop, Detached Window (`popup.html?mode=window`), and the Full-Page Dashboard (`dashboard.html`).

<div align="center">
  <img src="docs/assets/live-popup-flow.svg" alt="Live Browser Interaction Modes: Popup Drag and Drop, Detached Window, and Dashboard" width="100%" />
</div>

---

### 3. Cross-Browser Extension Architecture

> Dual-target Manifest V3 build architecture sharing `src/extension/browser.ts` and the WebCrypto engine while keeping zero network permissions.

<div align="center">
  <img src="docs/assets/extension-architecture.svg" alt="Cross-Browser Extension Architecture Diagram" width="100%" />
</div>

---

### 4. Live `.svault` Binary Container Anatomy

> Byte-accurate map of the 55-byte big-endian binary header followed by authenticated metadata and file payload streams.

<div align="center">
  <img src="docs/assets/svault-container.svg" alt="Live .svault Binary Container Layout (55-Byte Header)" width="100%" />
</div>

---

## 📁 Supported File Formats

SecureVault operates on raw binary `ArrayBuffer` streams and restores original files byte-for-byte with original filename and MIME type preserved:

| Category | Supported Extensions | Integrity & Restore |
|---|---|---|
| 🎥 **Videos & Media** | `.mp4`, `.mkv`, `.mov`, `.avi`, `.webm` | ✅ Byte-for-byte + MIME restored |
| 📄 **Documents** | `.pdf`, `.docx`, `.doc`, `.odt`, `.rtf`, `.txt`, `.md` | ✅ Byte-for-byte + MIME restored |
| 📊 **Presentations & Sheets** | `.pptx`, `.ppt`, `.xlsx`, `.xls`, `.csv` | ✅ Byte-for-byte + MIME restored |
| 🖼️ **Images & Design** | `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg`, `.psd`, `.raw` | ✅ Byte-for-byte + MIME restored |
| 🎵 **Audio** | `.mp3`, `.wav`, `.flac`, `.aac`, `.ogg`, `.m4a` | ✅ Byte-for-byte + MIME restored |
| 🗜️ **Archives & Disk Images** | `.zip`, `.tar`, `.gz`, `.7z`, `.rar`, `.iso`, `.dmg` | ✅ Byte-for-byte + MIME restored |
| 💻 **Source Code & Data** | `.ts`, `.js`, `.py`, `.json`, `.sql`, `.sqlite`, `.db` | ✅ Byte-for-byte + MIME restored |
| ⚙️ **Arbitrary Binary** | Executables, firmware dumps, custom binary files | ✅ Byte-for-byte + MIME restored |

---

## 📦 Project Structure

```text
securevault/
├── chrome-dist/                    # Generated Chrome / Chromium MV3 unpacked extension
│   ├── manifest.json               # Chrome Manifest V3
│   ├── popup.html                  # Toolbar popup & detached window entry
│   ├── dashboard.html              # Full-page workstation tab entry
│   ├── icons/                      # 16x16, 32x32, 48x48, 128x128 PNG icons
│   └── assets/                     # Production Vite JS & CSS chunks
│
├── firefox-dist/                   # Generated Mozilla Firefox MV3 extension
│   ├── manifest.json               # Firefox MV3 (gecko.id + data_collection_permissions)
│   ├── popup.html                  # Toolbar popup & detached window entry
│   ├── dashboard.html              # Full-page workstation tab entry
│   ├── icons/                      # Extension icons
│   └── assets/                     # Production Vite JS & CSS chunks
│
├── docs/
│   └── assets/                     # Live animated SVGs embedded in README
│       ├── hero-banner.svg
│       ├── encryption-workflow.svg
│       ├── live-popup-flow.svg
│       ├── extension-architecture.svg
│       └── svault-container.svg
│
├── public/
│   ├── icons/                      # Generated PNG icons (copied into both dists)
│   └── manifests/
│       ├── chrome/manifest.json    # Chrome MV3 manifest source
│       └── firefox/manifest.json   # Firefox MV3 manifest source
│
├── scripts/
│   ├── build-all.mjs               # Orchestrates icons -> Chrome -> Firefox -> validation
│   ├── generate-icons.mjs          # Generates 16/32/48/128 PNG icons
│   ├── package-extensions.mjs      # Packages securevault-firefox.xpi & securevault-chrome.zip
│   └── validate-build.mjs          # Verifies JSON manifests, Gecko ID, data permissions & paths
│
├── src/
│   ├── components/                 # Reusable React UI (Dropzone, PasswordGenerator, Workspaces)
│   ├── config/encryptionConfig.ts  # Crypto constants, iteration tiers, container version
│   ├── extension/
│   │   ├── browser.ts              # Cross-browser chrome.*/browser.* API wrapper
│   │   ├── popup.tsx               # Extension popup & detached window React root
│   │   └── dashboard.tsx           # Extension dashboard React root
│   ├── hooks/                      # useFileSelection, useTheme, useToast, useHistory
│   ├── services/
│   │   ├── encryptedFileFormat.ts  # 55-byte binary header builder & parser
│   │   ├── fileEncryptionService.ts# PBKDF2 + Dual AES-256-GCM encryption
│   │   └── fileDecryptionService.ts# Header slice check + authenticated decryption
│   └── utils/                      # File icons, size formatting, safe download & clipboard helpers
│
├── package.json
├── tsconfig.json
└── vite.config.ts                  # Enforces production NODE_ENV on build + browser mode switching
```

---

## ⚙️ Building the Project

### Prerequisites

- **Node.js**: `v18.0.0` or higher (recommended `v20` / `v22` LTS)
- **npm**: `v9.0.0` or higher
- **Python 3** *(optional)*: Used by `scripts/package-extensions.mjs` for cross-platform `.xpi` and `.zip` packaging

Install dependencies cleanly:

```bash
npm install
```

### NPM Commands Reference

| Command | Description | Output |
|---|---|---|
| `npm run build` | **Full Pipeline**: Generates icons, builds Chrome + Firefox, and runs validation | `chrome-dist/` & `firefox-dist/` |
| `npm run build:chrome` | Builds the Chrome / Chromium Manifest V3 bundle | `chrome-dist/` |
| `npm run build:firefox` | Builds the Mozilla Firefox Manifest V3 bundle | `firefox-dist/` |
| `npm run package` | Packages both distributions into installable archives | `securevault-chrome.zip` & `securevault-firefox.xpi` |
| `npm run package:xpi` | Packages `firefox-dist/` into a root-aligned `.xpi` file | `securevault-firefox.xpi` |
| `npm run package:zip` | Packages `chrome-dist/` into a Chrome Web Store `.zip` archive | `securevault-chrome.zip` |
| `npm run dev` | Starts Vite development server on port `3000` | `http://localhost:3000` |
| `npm run typecheck` | Runs strict TypeScript validation (`tsc --noEmit`) | Zero exit code on pass |
| `npm run clean` | Removes generated `dist/`, `chrome-dist/`, `firefox-dist/`, `*.xpi`, `*.zip` | Clean workspace |

### Full Multi-Browser Build

```bash
npm run build
```

This executes four steps sequentially and exits non-zero if any step fails:
1. `node scripts/generate-icons.mjs` — Ensures crisp `16px`, `32px`, `48px`, and `128px` PNG icons exist.
2. `npm run build:chrome` — Runs Vite in production mode with `--mode chrome` into `chrome-dist/`.
3. `npm run build:firefox` — Runs Vite in production mode with `--mode firefox` into `firefox-dist/`.
4. `node scripts/validate-build.mjs` — Validates JSON manifests, relative HTML asset paths, required icons, Firefox `gecko.id`, and `data_collection_permissions`.

### Independent Target Builds

```bash
# Build Chrome / Edge / Brave / Chromium only:
npm run build:chrome

# Build Mozilla Firefox only:
npm run build:firefox
```

---

## 🦊 Creating `.xpi` Packages for Firefox

An **`.xpi`** (*Cross-Platform Installer*) is a standard ZIP archive containing the contents of `firefox-dist/` **directly at the archive root** (`manifest.json`, `popup.html`, `dashboard.html`, `icons/`, `assets/`).

> ⚠️ **Important**: Never zip the `firefox-dist` folder wrapper itself — `manifest.json` must sit at the top level of the archive or Firefox will report `"This add-on could not be installed because it appears to be corrupt."`

### Option 1: Automated NPM Script (Recommended)

```bash
npm run package:xpi
# Creates ./securevault-firefox.xpi
```

To package both Firefox `.xpi` and Chrome `.zip` together:

```bash
npm run package
```

### Option 2: Native `zip` CLI (Linux & macOS)

```bash
npm run build:firefox
cd firefox-dist && zip -r ../securevault-firefox.xpi . && cd ..
unzip -l securevault-firefox.xpi
```

### Option 3: Windows PowerShell

```powershell
npm run build:firefox
Compress-Archive -Path firefox-dist\* -DestinationPath securevault-firefox.zip -Force
Move-Item -Path securevault-firefox.zip -Destination securevault-firefox.xpi -Force
```

### Option 4: Mozilla `web-ext` CLI

```bash
npm run build:firefox
npx web-ext build --source-dir=firefox-dist --artifacts-dir=web-ext-artifacts --overwrite-dest
```

### Signing for Production Firefox Distribution (AMO)

```bash
npx web-ext sign \
  --source-dir=firefox-dist \
  --api-key=$AMO_JWT_ISSUER \
  --api-secret=$AMO_JWT_SECRET
```

---

## 🌐 Testing in Google Chrome & Chromium Browsers

Works with **Google Chrome**, **Brave**, **Microsoft Edge**, **Opera**, and **Vivaldi**.

1. **Build the Chrome Extension**:
   ```bash
   npm run build:chrome
   ```
2. **Open Extension Settings**:
   Navigate to `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. **Enable Developer Mode**:
   Toggle **Developer mode** ON (top right).
4. **Load Unpacked**:
   Click **Load unpacked** and select the **`chrome-dist/`** directory.
5. **Pin & Test**:
   - Click the toolbar puzzle icon and **Pin** SecureVault.
   - **Drag & Drop**: Drag any file onto the popup dropzone directly (keeps popup open).
   - **Detached Persistent Window**: If you prefer browsing files via the OS file picker without the Chrome popup closing on focus loss, click the **`↗` (Open in detached window)** icon in the popup header or inside the drop zone.
   - **Full Dashboard**: Click the **`⛶` (Expand)** button to launch `dashboard.html` in a full browser tab.
6. **Inspect & Debug**:
   - Right-click inside the popup → **Inspect** (DevTools also keeps the popup pinned open).
   - After editing source files, re-run `npm run build:chrome` and click **Reload (↻)** on `chrome://extensions`.

---

## 🦊 Testing in Mozilla Firefox

Works with **Firefox Release**, **Firefox Developer Edition**, and **Firefox Nightly**.

1. **Build & Package**:
   ```bash
   npm run build:firefox
   # Optional .xpi package:
   npm run package:xpi
   ```
2. **Open Firefox Debugging**:
   Navigate to:
   ```text
   about:debugging#/runtime/this-firefox
   ```
3. **Load Temporary Add-on**:
   Click **Load Temporary Add-on...** and select either:
   - `firefox-dist/manifest.json` (unpacked), **or**
   - `securevault-firefox.xpi` (packaged archive).
4. **Verify Extension Metadata**:
   Confirm the extension loads with ID `securevault@local-extension` and passes manifest validation cleanly.
5. **Test Popup & Dashboard**:
   - Open SecureVault from the toolbar Extensions menu.
   - Test **Encrypt**, **Decrypt**, **PassGen**, **Config**, **Detached Window (`↗`)**, and **Full Dashboard (`⛶`)**.
6. **Persistent Local Testing (Developer Edition / Nightly)**:
   - Open `about:config` → set `xpinstall.signatures.required = false`.
   - Open `about:addons` → ⚙️ Gear Icon → **Install Add-on From File...** → choose `securevault-firefox.xpi`.

---

## 🧪 End-to-End Verification Test Suite

| Test Case | Steps | Expected Outcome |
|---|---|---|
| **1. Roundtrip Integrity** | Encrypt a `.pdf`, `.mp4`, or `.png` with a password → download `.svault` → switch to Decrypt → enter password → download restored file | Original filename, MIME type, and SHA-256 hash match 100% |
| **2. Header Slice Pre-Check** | Upload any non-`.svault` file (e.g., plain `.txt`) into Decrypt tab | Rejected instantly after inspecting first 55 bytes (`HEADER_SIZE`) without buffering whole file into RAM |
| **3. GCM Tamper Detection** | Flip 1 byte in an `.svault` ciphertext (`python3 -c "d=bytearray(open('a.svault','rb').read());d[-8]^=1;open('bad.svault','wb').write(d)"`) and attempt decrypt | Aborts with authentication error; zero corrupted output emitted |
| **4. Wrong Password Rejection** | Attempt decrypting a valid `.svault` container with an incorrect password | Fails safely at metadata GCM tag check without leaking metadata |
| **5. Cross-Browser Portability** | Encrypt a file in **Chrome** (`chrome-dist/`), decrypt the `.svault` file in **Firefox** (`firefox-dist/`) | Seamless cross-browser restoration |
| **6. Detached Window File Browse** | Click **Open in detached window** (`↗`) in the popup, click the dropzone, and browse OS file dialog | Detached `440×640` window stays open while selecting files |

---

## 🛡️ Cryptographic & Security Architecture

| Layer | Implementation Details |
|---|---|
| **Key Derivation (KDF)** | `PBKDF2` with `HMAC-SHA-256`, `100,000` / `250,000` / `600,000` iterations, `16-byte` (128-bit) CSPRNG salt |
| **Symmetric Cipher** | `AES-256-GCM` (NIST SP 800-38D), `256-bit` non-extractable `CryptoKey`, `128-bit` authentication tag |
| **Nonce Separation** | Distinct `12-byte` (96-bit) CSPRNG IVs for encrypted metadata (`metadataIv`) and file payload (`payloadIv`) |
| **55-Byte Binary Header** | `SVAULT` (6B) + `version` (1B) + `iterations` (4B BE) + `salt` (16B) + `metadataIv` (12B) + `payloadIv` (12B) + `metaLength` (4B BE) |
| **Filename Sanitization** | Restored metadata filenames are sanitized via `sanitizeFilename()` before Blob download |

---

## 🔒 Permissions, CSP & Firefox AMO Compliance

- **Minimal Permissions**: Requests only `"storage"` (for local UI preferences). Zero host permissions (`<all_urls>`), zero tab reading, zero cookies, zero history access, zero content scripts.
- **Firefox Data Collection Declaration**: Explicitly declares zero external telemetry or personal data collection in `public/manifests/firefox/manifest.json`:
  ```json
  "browser_specific_settings": {
    "gecko": {
      "id": "securevault@local-extension",
      "strict_min_version": "109.0",
      "data_collection_permissions": {
        "required": ["none"]
      }
    }
  }
  ```
- **Strict Content Security Policy**:
  ```json
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
  ```
- **Clean Production React Bundles**: `vite.config.ts` enforces `NODE_ENV=production` during all extension builds (`build:chrome`, `build:firefox`, `build`) with zero `dangerouslySetInnerHTML` or unsafe DOM HTML injection in application source code.

---

## 📄 License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for full details.
