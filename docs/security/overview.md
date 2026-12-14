---
title: Security & Privacy Model
description: Cryptographic design, AES-256-GCM and PBKDF2 parameters, Firefox data collection compliance, extension permissions, and honest security boundaries.
---

# Security & Privacy

SecureVault relies exclusively on the browser's hardware-accelerated **Web Cryptography API (`window.crypto.subtle` and `window.crypto.getRandomValues`)**. No third-party cryptography libraries, remote APIs, or custom block cipher implementations are included.

## Cryptographic Primitives

| Component | Standard / Parameter | Implementation Source |
|---|---|---|
| **Symmetric Cipher** | `AES-GCM` with `256-bit` key (`NIST SP 800-38D`) | `src/services/fileEncryptionService.ts` |
| **Authentication Tag** | `128-bit` GCM authentication tag (Web Crypto default) | `window.crypto.subtle.encrypt` |
| **Key Derivation Function** | `PBKDF2` using `HMAC-SHA-256` | `deriveKeyFromPassword()` |
| **PBKDF2 Iterations** | `100,000` (Default), `250,000` (High), `600,000` (OWASP 2023 Max) | `src/config/encryptionConfig.ts` |
| **Salt Size** | `16 bytes` (`128 bits`) per file via CSPRNG | `window.crypto.getRandomValues(salt)` |
| **Nonce / IV Separation** | Separate `12-byte` (`96-bit`) `metadataIv` and `payloadIv` | `fileEncryptionService.ts` |
| **CryptoKey Protection** | `extractable = false` (`['encrypt', 'decrypt']`) | `window.crypto.subtle.deriveKey` |
| **Minimum Password Length** | `8` characters enforced (`validatePassword`) | `src/utils/validation.ts` |

## Why Dual AES-256-GCM Encryption Is Used

Instead of leaving filenames and MIME types in plaintext inside the file header, SecureVault encrypts two independent segments using the derived key and distinct CSPRNG nonces:

1. **Authenticated Metadata Block (`metadataIv`)**: Encrypts `{ originalName, originalSize, originalMimeType, encryptedAt }` encoded as UTF-8 JSON.
   - Prevents observers from reading the original filename, extension, or timestamp inside an `.svault` file.
   - Fails decryption fast if an incorrect password is supplied, without allocating or decrypting the entire payload tag first.
2. **Authenticated Payload Block (`payloadIv`)**: Encrypts the full binary `ArrayBuffer` of the file.
   - Uses a distinct `12-byte` random IV (`payloadIv`) so the same 256-bit key never reuses an `(key, IV)` pair across metadata and payload blocks.

```mermaid
sequenceDiagram
  autonumber
  participant U as User Password + File
  participant RNG as window.crypto.getRandomValues
  participant KDF as PBKDF2-HMAC-SHA256
  participant GCM as AES-256-GCM Engine

  U->>RNG: Request 16B salt, 12B metadataIv, 12B payloadIv
  U->>KDF: Derive non-extractable 256-bit CryptoKey
  KDF-->>GCM: AES-256-GCM Key Handle
  GCM->>GCM: Encrypt & tag Metadata JSON (metadataIv)
  GCM->>GCM: Encrypt & tag File ArrayBuffer (payloadIv)
  GCM-->>U: Output [55B Header | Encrypted Metadata | Encrypted Payload]
```

## Zero Partial Plaintext Release

During decryption (`src/services/fileDecryptionService.ts`):

1. `quickValidateContainerHeader(file)` reads only `file.slice(0, 55)` to reject non-`.svault` files immediately.
2. `window.crypto.subtle.decrypt` verifies the GCM authentication tag on the metadata block before parsing JSON.
3. `window.crypto.subtle.decrypt` verifies the GCM authentication tag on the payload ciphertext before returning `decryptedPayloadBuffer`.
4. If either authentication check throws, no decrypted `Blob` or download URL is ever constructed—even a single flipped bit in the ciphertext aborts output cleanly.

## Filename Sanitization

Recovered filenames extracted from decrypted JSON metadata are sanitized via `sanitizeFilename()` (`src/utils/filename.ts`) prior to creating any download link:

- Replaces `/`, `\`, `:`, `*`, `?`, `"`, `<`, `>`, and `|` with `_`.
- Collapses directory traversal dot sequences (`..`).
- Strips ASCII control characters (`0x00–0x1f`, `0x80–0x9f`) and leading dots/underscores.
- Truncates paths longer than `240` characters while preserving the extension, falling back to `'recovered_file'` if empty.

## Browser Permissions & Data Collection Compliance

SecureVault follows strict least-privilege manifest design across both Firefox and Chromium (`public/manifests/firefox/manifest.json` and `public/manifests/chrome/manifest.json`):

```json
{
  "permissions": ["storage"],
  "browser_specific_settings": {
    "gecko": {
      "id": "securevault@local-extension",
      "strict_min_version": "109.0",
      "data_collection_permissions": {
        "required": ["none"]
      }
    }
  },
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

- **Only `"storage"` Permission**: No `<all_urls>` host permissions, no `tabs` content injection, no `webRequest` interception, no `cookies`, and no external network origins.
- **Firefox Data Collection Declaration**: Explicitly specifies `data_collection_permissions.required: ["none"]` confirming zero analytics, crash reporting, telemetry, or personal data collection.
- **Strict Content Security Policy**: Restricts execution solely to extension-bundled scripts (`script-src 'self'; object-src 'self'`), prohibiting `eval()` and remote script tags.
- **Local State Behavior**:
  - Only your light/dark UI preference (`securevault_theme_pref`) is saved in `localStorage`.
  - Session operational history (`useHistory.ts`) stays strictly in volatile React memory (max 50 items) and disappears when the extension page closes or when purged.
  - Passwords, plaintext bytes, and `CryptoKey` instances are never saved to storage.

## Honest Limitations & Threat Model

No client-side tool provides absolute security under every threat condition. SecureVault protects **data at rest after encryption** assuming an untampered browser environment, but has concrete boundaries:

- **Offline Dictionary Risk on Weak Passwords**: While PBKDF2 with `100,000`–`600,000` SHA-256 rounds increases cracking cost, weak passwords can still be brute-forced offline if an attacker obtains the `.svault` file. Always pair high iteration counts (`250,000` or `600,000`) with high-entropy passwords (generated via PassGen or a password manager).
- **No Key Escrow or Password Recovery**: Losing or mistyping a password permanently prevents decryption.
- **Compromised Endpoint Risk**: Malware, malicious browser extensions with broad OS/accessibility hooks, or keyloggers running on the host device can observe passwords or decrypted files while open on screen.
- **Single-Buffer Memory Bound**: Whole files load into `ArrayBuffer` memory during Web Crypto processing; files approaching or exceeding `1.5 GB – 2 GB` risk out-of-memory failures.
- **Garbage Collection Lifetime**: JavaScript does not expose deterministic memory zeroing (`memset_s`) for immutable strings (`password`) or freed `ArrayBuffer` instances; closing the extension tab/window lets the browser reclaim memory.
