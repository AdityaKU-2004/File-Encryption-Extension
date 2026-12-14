---
layout: home
title: Local Browser File Encryption
description: Encrypt and decrypt files directly in Firefox and Chromium memory using native Web Cryptography AES-256-GCM and PBKDF2-HMAC-SHA256.

hero:
  name: SecureVault
  text: Local File Encryption Inside Your Browser
  tagline: Encrypt documents, videos, archives, and arbitrary binary files using AES-256-GCM and PBKDF2-HMAC-SHA256. Zero network requests, zero server uploads, and Firefox AMO compliant.
  image:
    src: /assets/hero-banner.svg
    alt: SecureVault Cross-Browser File Encryption Extension Banner
  actions:
    - theme: brand
      text: Get Started with Firefox
      link: /guide/getting-started
    - theme: alt
      text: Read Security Model
      link: /security/overview
    - theme: alt
      text: Developer Guide
      link: /developer/guide

features:
  - title: Dual Authenticated AES-256-GCM
    details: File metadata and binary payload bytes are encrypted independently with separate 96-bit CSPRNG initialization vectors and 128-bit GCM authentication tags.
  - title: Configurable PBKDF2 Key Derivation
    details: Uses PBKDF2-HMAC-SHA256 with 16-byte random salts and selectable iteration tiers of 100,000, 250,000, or 600,000 rounds.
  - title: Minimal Extension Permissions
    details: Manifest V3 packages declare only the storage permission, zero host permissions, no background scripts, no content scripts, and zero telemetry collection.
  - title: Three Adaptive Interfaces
    details: Operate from the 390px toolbar popup with drag-and-drop, a 440x640 detached persistent window, or the full-page workstation dashboard.
  - title: Byte-for-Byte Restoration
    details: Arbitrary file formats are processed in memory as ArrayBuffers and restored with sanitized original filenames and MIME types upon GCM verification.
  - title: Cross-Browser Packaging
    details: Dual build targets compile reproducible chrome-dist and firefox-dist directories plus root-aligned .xpi and .zip release archives.
---

<div class="vp-doc" style="max-width: 1152px; margin: 0 auto; padding: 1.5rem 1.5rem 4rem;">

## How SecureVault Works

SecureVault runs exclusively inside extension pages (`popup.html` and `dashboard.html`) using the native browser `window.crypto.subtle` engine. Plaintext files, passwords, and derived `CryptoKey` objects never leave volatile browser memory.

```mermaid
flowchart LR
  A[Select or Drop Files] --> B[Generate 16B Salt + Dual 12B IVs]
  B --> C[PBKDF2-HMAC-SHA256 Key Derivation]
  C --> D[AES-256-GCM Encrypt Metadata JSON]
  C --> E[AES-256-GCM Encrypt File ArrayBuffer]
  D --> F[Assemble 55B Header + .svault Container]
  E --> F
  F --> G[Download Encrypted .svault File]
```

<div class="sv-visual-frame">

![Live SecureVault Encryption and Decryption Workflow](/assets/encryption-workflow.svg)

<p class="sv-visual-caption">End-to-end local encryption, 55-byte binary header packaging, and authenticated decryption pipeline.</p>
</div>

## Built for Firefox and Chromium

<div class="sv-grid-3">
  <div class="sv-glass-card">
    <h3>Zero Data Collection</h3>
    <p>Firefox builds declare <code>data_collection_permissions.required: ["none"]</code> under Gecko settings and use only local <code>storage</code> for UI preferences.</p>
  </div>
  <div class="sv-glass-card">
    <h3>Tamper-Evident Containers</h3>
    <p>Every <code>.svault</code> container enforces AES-GCM authentication on both encrypted metadata and payload slices, aborting cleanly if even one bit changes.</p>
  </div>
  <div class="sv-glass-card">
    <h3>Detached File Browsing</h3>
    <p>Browser popups auto-close when native OS file dialogs steal focus. SecureVault offers one-click <strong>Detached Window</strong> mode (<code>440x640</code>) and native drag-and-drop.</p>
  </div>
</div>

## Explore the Documentation

<div class="sv-grid-2">
  <div class="sv-glass-card">
    <h3><a href="./guide/introduction">Introduction &amp; Capabilities</a></h3>
    <p>Understand project goals, high-level encryption behavior, and important browser security caveats before encrypting critical files.</p>
  </div>
  <div class="sv-glass-card">
    <h3><a href="./guide/user-guide">Step-by-Step User Tutorials</a></h3>
    <p>Follow guided workflows for encrypting files, recovering <code>.svault</code> containers, choosing iteration tiers, and avoiding popup focus interruptions.</p>
  </div>
  <div class="sv-glass-card">
    <h3><a href="./architecture/overview">Architecture &amp; Binary Spec</a></h3>
    <p>Inspect the React 19 + TypeScript architecture, Manifest V3 permissions, <code>browser.ts</code> abstraction, and the exact 55-byte header layout.</p>
  </div>
  <div class="sv-glass-card">
    <h3><a href="./developer/guide">Developer &amp; Build Guide</a></h3>
    <p>Build <code>firefox-dist/</code> and <code>chrome-dist/</code> locally, package <code>.xpi</code> archives, run temporary add-on tests, and deploy documentation to GitHub Pages.</p>
  </div>
</div>

</div>
