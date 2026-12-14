---
title: Introduction
description: Overview of the SecureVault browser extension, its core capabilities, high-level encryption flow, and security caveats.
---

# Introduction

**SecureVault** is a privacy-focused, client-side browser extension built with React, TypeScript, and the Web Cryptography API (`window.crypto.subtle`). Its primary target is **Mozilla Firefox** (with full Manifest V3 Gecko compliance), alongside cross-browser compatibility for **Google Chrome** and **Chromium-based browsers**.

It enables users to encrypt sensitive files into self-contained `.svault` binary containers and later restore the exact original file bytes, filename, and MIME type directly inside their browser without installing native desktop binaries or uploading files to external servers.

## Main Objectives

1. **Local-First Cryptography**: Perform all key derivation, symmetric encryption, and authentication checks inside the browser using standardized `window.crypto` primitives rather than custom or obfuscated ciphers.
2. **Minimal Privilege Footprint**: Run strictly inside user-invoked extension pages (`popup.html` and `dashboard.html`) with `"storage"` as the sole manifest permission—no host permissions, no background service workers, and no content scripts injected into websites.
3. **Format Agnostic File Protection**: Treat every uploaded file as raw binary data (`ArrayBuffer`) so documents, videos, images, audio, spreadsheets, archives, and source files restore byte-for-byte.
4. **Transparent Container Structure**: Wrap encrypted data in a versioned, deterministic `.svault` format with a 55-byte header carrying public cryptographic parameters (salt, IVs, KDF iteration count, and encrypted metadata length).

## Key Capabilities

| Capability | Implementation | Reference |
|---|---|---|
| **File Encryption & Decryption** | Batch or single-file processing via Web Crypto `AES-GCM` (256-bit) | [Features Overview](/guide/features) |
| **Password Derivation** | `PBKDF2-HMAC-SHA256` with `100,000`, `250,000`, or `600,000` iterations | [Security & Privacy](/security/overview) |
| **Container Portability** | Standardized `.svault` binary files compatible across Firefox & Chrome | [Architecture & Format](/architecture/overview) |
| **CSPRNG Password Generator** | Unbiased `window.crypto.getRandomValues` password builder with entropy check | [Password Tools](/guide/features#password-generator-and-strength-meter) |
| **Three Interface Modes** | Toolbar popup (`390px`), detached persistent window (`440x640`), full dashboard | [Getting Started](/guide/getting-started) |
| **Filename Sanitization** | Strips traversal sequences, slashes, and control characters before download | [Security & Privacy](/security/overview#filename-sanitization) |

## How Encryption Works at a High Level

When you encrypt a file in SecureVault:

1. **Random Cryptographic Material**: The browser generates a fresh **16-byte salt** and **two separate 12-byte Initialization Vectors (IVs)** using `window.crypto.getRandomValues()`.
2. **Key Derivation**: Your password and the 16-byte salt are passed through **PBKDF2-HMAC-SHA256** (defaulting to `100,000` iterations, or `250,000` / `600,000` in Advanced Options) to derive a **non-extractable** 256-bit AES-GCM `CryptoKey`.
3. **Metadata Protection**: Original filename, byte size, MIME type, and timestamp are serialized to JSON and encrypted with `metadataIv` using AES-256-GCM.
4. **Payload Protection**: The raw file `ArrayBuffer` is encrypted separately with `payloadIv` using AES-256-GCM.
5. **Container Assembly**: SecureVault prepends a **55-byte binary header** (`SVAULT` magic signature, version `1`, iteration count, salt, both IVs, encrypted metadata length), appends the encrypted metadata and encrypted payload, and outputs a downloadable `<filename>.svault` Blob.

During decryption, SecureVault inspects the first 55 bytes (`file.slice(0, 55)`) first to reject invalid files immediately, derives the key using the stored salt and iteration count, verifies and decrypts the metadata GCM authentication tag, and finally verifies and decrypts the payload before permitting download.

## Important Security Considerations

Before relying on SecureVault for critical workflows, keep these factual boundaries in mind:

::: warning Password Loss Cannot Be Recovered
SecureVault has no accounts, recovery keys, or remote servers. If you forget the password used to encrypt an `.svault` file, **there is no way to recover the contents**.
:::

::: info In-Browser Memory Limits
Because browser extensions process Web Crypto AES-GCM over in-memory `ArrayBuffer` objects rather than native OS streaming file descriptors, browsers typically cap single-buffer allocations around **1.5 GB – 2 GB**. For details, see [Supported File Formats](/guide/supported-formats#browser-memory-limits).
:::

- **Device Trust Matters**: Client-side cryptography protects files at rest (when stored on cloud drives, USB sticks, or shared folders) after encryption completes. It cannot defend against active keyloggers, malicious OS-level malware, or compromised browsers capturing your password while typing.
- **Strong Passwords Remain Essential**: PBKDF2 slows offline brute-force attempts, especially at `250,000` or `600,000` iterations, but weak dictionary passwords can still be guessed offline if an attacker obtains the `.svault` file.

Next: Explore every implemented capability in [Features Overview](/guide/features) or install the extension in [Getting Started](/guide/getting-started).
