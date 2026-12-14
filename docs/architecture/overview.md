---
title: Architecture & Container Format
description: Extension architecture, React 19 UI surfaces, browser API wrapper, Manifest V3 targets, and the exact 55-byte .svault binary specification.
---

# Architecture

SecureVault is structured as a modular React 19 + TypeScript application compiled by Vite 8 into self-contained **Manifest V3** extension bundles for Mozilla Firefox (`firefox-dist/`) and Google Chrome / Chromium (`chrome-dist/`).

## Technology Stack

| Layer | Technology | Version / Role |
|---|---|---|
| **UI Framework** | React + ReactDOM | `^19.0.1` component UI for Popup & Dashboard |
| **Language** | TypeScript | Strict ES2022 bundler mode (`tsconfig.json`) |
| **Styling** | Tailwind CSS v4 | `@tailwindcss/vite` (`^4.3.3`) utility design |
| **Build Tool** | Vite | `^8.3.0` + `esbuild@^0.28.0` multi-entry builds |
| **Icons & Motion** | `lucide-react`, `motion` | Functional SVG icons and UI transitions |
| **Cryptography** | Browser Web Crypto API | Native `AES-256-GCM`, `PBKDF2`, `getRandomValues` |

## Cross-Browser Extension Architecture

Unlike extensions that rely on persistent background scripts or content-script page injection, SecureVault runs **purely inside foreground extension pages** (`popup.html` and `dashboard.html`):

- **Zero Background Service Workers / Event Pages**: Reduces attack surface and memory footprint to zero when idle.
- **Zero Content Scripts**: SecureVault never injects code into arbitrary websites you browse.
- **Unified Entry Points**:
  - `popup.html` → mounts `src/extension/popup.tsx` (`390px` toolbar popup, or `440x640` standalone window when `?mode=window`).
  - `dashboard.html` → mounts `src/extension/dashboard.tsx` (`AppShell` with Sidebar, MobileNav, Header, Dashboard, EncryptWorkspace, DecryptWorkspace, HistoryList, SettingsSection, AboutPage).
- **Cross-Browser Runtime Layer (`src/extension/browser.ts`)**: Abstracts `chrome.*` (Chrome/Chromium) and `browser.*` (Firefox WebExtensions) with graceful `window.open` fallbacks when previewing in a standard browser tab:
  - `isExtensionEnvironment()` — detects `chrome.runtime.id` or `browser.runtime.id`
  - `openDashboardTab()` — opens `dashboard.html` via `tabs.create`
  - `openPopupWindow()` — opens `popup.html?mode=window` via `windows.create({ type: 'popup', width: 440, height: 640 })`
  - `openPopupTab()` — opens `popup.html?mode=tab`
  - `getExtensionVersion()` — reads version from runtime manifest (`"1.0.0"`)

```mermaid
flowchart TB
  subgraph ExtensionPages[Foreground Extension Pages]
    Popup["popup.html / src/extension/popup.tsx (390px Toolbar & 440x640 Window)"]
    Dash["dashboard.html / src/extension/dashboard.tsx (Full Workstation Tab)"]
  end

  subgraph SharedApp[Shared React + TypeScript Core]
    UI["Workspaces & Components (Encrypt, Decrypt, PassGen, History, Settings)"]
    BrowserAPI["src/extension/browser.ts (chrome.* / browser.* Wrapper)"]
    Services["Crypto Services (fileEncryptionService, fileDecryptionService, encryptedFileFormat, passwordService)"]
  end

  subgraph BrowserAPIs[Native Browser APIs]
    WebCrypto["window.crypto.subtle + getRandomValues"]
    WindowsTabs["runtime / tabs / windows / storage"]
  end

  Popup --> UI
  Dash --> UI
  UI --> BrowserAPI
  UI --> Services
  BrowserAPI --> WindowsTabs
  Services --> WebCrypto
```

<div class="sv-visual-frame">

![Cross-Browser Extension Architecture Diagram](/assets/extension-architecture.svg)

<p class="sv-visual-caption">Dual-target Manifest V3 build architecture outputting chrome-dist/ and firefox-dist/ from one codebase.</p>
</div>

## Folder & Module Structure

```text
├── public/
│   ├── icons/                      # Generated 16, 32, 48, 128px PNG icons
│   └── manifests/
│       ├── chrome/manifest.json    # Chrome MV3 manifest (no gecko block)
│       └── firefox/manifest.json   # Firefox MV3 manifest (gecko.id + data_collection_permissions)
├── scripts/
│   ├── build-all.mjs               # Runs icon gen -> build:chrome -> build:firefox -> validate-build
│   ├── generate-icons.mjs          # Generates extension PNG icon assets
│   ├── package-extensions.mjs      # Packs root-aligned securevault-firefox.xpi & .zip
│   └── validate-build.mjs          # Audits dist structure, manifests, and Gecko fields
├── src/
│   ├── components/
│   │   ├── common/                 # Button, IconButton, GlassCard, Modal, ConfirmDialog, ToastContainer
│   │   ├── decryption/             # DecryptWorkspace.tsx
│   │   ├── encryption/             # EncryptWorkspace.tsx
│   │   ├── files/                  # FileDropZone, FileList, FileProgress, BatchProgress
│   │   ├── history/                # HistoryList.tsx
│   │   ├── layout/                 # AppShell, PopupLayout, Header, Sidebar, MobileNav
│   │   ├── password/               # PasswordGenerator, PasswordInput, PasswordStrength
│   │   └── settings/               # SettingsSection.tsx
│   ├── config/encryptionConfig.ts  # Format constants, KDF options, 1.5 GB RAM threshold
│   ├── extension/                  # browser.ts, popup.tsx, dashboard.tsx
│   ├── hooks/                      # useFileSelection, useHistory, useTheme, useToast
│   ├── pages/                      # DashboardPage.tsx, AboutPage.tsx
│   ├── services/                   # fileEncryptionService, fileDecryptionService, encryptedFileFormat, passwordService
│   ├── types/                      # encryption.ts, file.ts, history.ts, settings.ts
│   └── utils/                      # download, filename, fileSize, fileIcons, clipboard, encoding, formatters, validation
├── docs/                           # Static VitePress documentation site + README animated SVGs
├── popup.html                      # Extension popup HTML entry
├── dashboard.html                  # Extension dashboard HTML entry
└── vite.config.ts                  # Browser mode switcher, relative base './', NODE_ENV=production
```

## `.svault` Binary Container Specification (Version 1)

Every `.svault` file begins with a fixed **55-byte Big-Endian binary header** (`HEADER_SIZE = 55` in `src/services/encryptedFileFormat.ts`), followed immediately by the encrypted metadata block and the encrypted file payload:

| Byte Offset | Length | Field | Encoding / Purpose |
|---|---|---|---|
| `0 .. 5` | `6 bytes` | Magic Bytes | ASCII `"SVAULT"` (`0x53 0x56 0x41 0x55 0x4C 0x54`) |
| `6` | `1 byte` | Format Version | Unsigned 8-bit integer (`0x01` for Version 1) |
| `7 .. 10` | `4 bytes` | PBKDF2 Iterations | `Uint32` Big-Endian (`100000`, `250000`, or `600000`) |
| `11 .. 26` | `16 bytes` | KDF Salt | CSPRNG random bytes passed to `PBKDF2-HMAC-SHA256` |
| `27 .. 38` | `12 bytes` | Metadata IV | CSPRNG nonce for `AES-256-GCM` metadata encryption |
| `39 .. 50` | `12 bytes` | Payload IV | CSPRNG nonce for `AES-256-GCM` payload encryption |
| `51 .. 54` | `4 bytes` | Metadata Cipher Length | `Uint32` Big-Endian byte length of encrypted metadata + GCM tag |
| `55 .. (55 + M - 1)` | `M bytes` | Encrypted Metadata | `AES-256-GCM(JSON { originalName, originalSize, originalMimeType, encryptedAt })` |
| `(55 + M) .. EOF` | `N bytes` | Encrypted Payload | `AES-256-GCM(original file ArrayBuffer)` + 16-byte GCM auth tag |

<div class="sv-visual-frame">

![Live .svault Binary Container Layout](/assets/svault-container.svg)

<p class="sv-visual-caption">Byte-level anatomy of the 55-byte SecureVault header and authenticated ciphertext sections.</p>
</div>
