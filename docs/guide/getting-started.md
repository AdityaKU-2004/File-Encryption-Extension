---
title: Getting Started
description: How to install SecureVault in Mozilla Firefox and Chromium browsers, run first-time setup, and perform your first encryption and decryption.
---

# Getting Started

This guide covers installing SecureVault in **Mozilla Firefox** (primary focus) and **Google Chrome / Chromium**, plus running your first file encryption and decryption workflow.

## Prerequisites

- **Mozilla Firefox `109.0` or newer** (Manifest V3 support; enforced by `strict_min_version: "109.0"` in the Firefox manifest).
- **Google Chrome / Edge / Brave** (any modern Chromium browser supporting Manifest V3).
- If building from source instead of loading prebuilt artifacts: **Node.js `>= 18.0.0`** and **npm `>= 9.0.0`**. See the [Developer Guide](/developer/guide) for build instructions.

## Installing in Mozilla Firefox

### Option 1: Temporary Add-on (Standard Firefox Release)

Ideal for local verification, auditing, or development in regular Firefox without changing browser signature settings:

1. Build or obtain the `firefox-dist/` directory (or `securevault-firefox.xpi` archive).
2. Open Firefox and enter the following address in the URL bar:
   ```text
   about:debugging#/runtime/this-firefox
   ```
3. Click **Load Temporary Add-on...**.
4. Select either:
   - `firefox-dist/manifest.json` (unpacked build directory), **or**
   - `securevault-firefox.xpi` (root-aligned XPI package).
5. Confirm SecureVault appears with Extension ID `securevault@local-extension` and click **Extensions** (puzzle piece icon) in the Firefox toolbar to pin or open it.

::: info Temporary Add-on Behavior
Temporary add-ons loaded via `about:debugging` remain active until you restart Firefox.
:::

### Option 2: Persistent Local Installation (Firefox Developer Edition / Nightly)

If you want SecureVault to remain installed across Firefox restarts while testing local `.xpi` builds:

1. Package the `.xpi` file from the project root:
   ```bash
   npm run package:xpi
   ```
   This outputs `./securevault-firefox.xpi` with `manifest.json` at the archive root.
2. In Firefox Developer Edition or Nightly, navigate to `about:config`, accept the warning, and set:
   ```text
   xpinstall.signatures.required = false
   ```
3. Open `about:addons`, click the gear icon (**Tools for all add-ons**), and choose **Install Add-on From File...**.
4. Select `securevault-firefox.xpi` and approve the installation prompt (which requests only `storage` access).

### Option 3: Firefox Add-ons (AMO) Signed Distribution

When distributed through **addons.mozilla.org (AMO)** or signed with `web-ext sign`:

1. Visit the SecureVault listing on Firefox Add-ons (or install the AMO-signed `.xpi` file directly in standard Firefox Release).
2. Click **Add to Firefox** and review the minimal permission prompt.
3. Pin the SecureVault shield icon to your toolbar for quick access.

## Installing in Google Chrome & Chromium Browsers

Works with **Google Chrome**, **Microsoft Edge**, **Brave**, **Opera**, and **Vivaldi**:

1. Generate the Chrome extension bundle if not already built:
   ```bash
   npm run build:chrome
   ```
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Toggle **Developer mode** ON in the top-right corner.
4. Click **Load unpacked** and select the **`chrome-dist/`** directory (the folder containing `manifest.json` directly—do not select the repository root).
5. Pin SecureVault from the browser toolbar Extensions menu.

## First-Time Setup

SecureVault requires **no account sign-up, master cloud vault, or API keys**. Immediately after installation:

1. **Choose Your Working Surface**:
   - Click the toolbar icon to open the **Compact Popup (`390px`)**.
   - Click the **External Link** icon (`Open in standalone window`) to pop out a persistent `440x640` window when using the OS file picker.
   - Click the **Expand** icon (`Open Full Dashboard`) to launch `dashboard.html` in a full browser tab.
2. **Optional Preferences (Settings Tab)**:
   - Switch between **Dark Mode** and **Light Mode** (saved locally under `securevault_theme_pref`).
   - Adjust the **Default PBKDF2 Iteration Count** (`100,000`, `250,000`, or `600,000`).
   - Toggle **Record session operational history** on or off according to your privacy preference.

## Basic Encrypt & Decrypt Quick Walkthrough

1. **Encrypt**: Open SecureVault → stay on **Encrypt** → drag a file into the dropzone (or open Detached Window / Dashboard and click **Select Files**) → enter a strong password (or generate one in **PassGen**) → click **Encrypt Files** → click the **Download** icon to save `<filename>.svault`.
2. **Decrypt**: Switch to **Decrypt** → drop or select the `.svault` file → enter the exact password used during encryption → click **Decrypt Files** → click **Download** to restore the original file with its name and format intact.

Continue to the detailed [Step-by-Step User Guide](/guide/user-guide) for multi-file batches, iteration trade-offs, and container management best practices.
