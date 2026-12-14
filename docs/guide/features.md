---
title: Features Overview
description: Complete breakdown of implemented features in SecureVault, including encryption, decryption, detached windows, password tools, and session audit logs.
---

# Features

All features documented on this page correspond directly to implemented modules in the SecureVault codebase (`src/components/`, `src/services/`, `src/hooks/`, and `src/extension/`).

## File Encryption

SecureVault encrypts individual files or multi-file batches directly in browser memory via `encryptFile()` in `src/services/fileEncryptionService.ts`:

- **Batch Queue Support**: Select multiple files in the Full Dashboard (`EncryptWorkspace`) or Toolbar Popup (`PopupLayout`) and encrypt all items sequentially with a single passphrase.
- **Progress Tracking & Cancellation**: Tracks bytes processed per item and aggregate batch progress, with an `AbortController` cancel button in the dashboard batch bar to halt remaining operations cleanly.
- **Optional Password Confirmation**: Enable **Confirm Password** in the dashboard Encrypt workspace to catch typos before locking files.
- **Configurable KDF Work Factor**: Expand **Advanced Encryption Options** to choose between `100,000`, `250,000`, or `600,000` PBKDF2-HMAC-SHA256 iterations (or configure your preferred default in **Settings**).
- **Protected Metadata**: Encrypts original filename, file byte size, MIME type, and ISO timestamp alongside file bytes so `.svault` containers do not expose plaintext filenames inside the ciphertext payload.

## File Decryption

Decrypting `.svault` containers uses `decryptFile()` in `src/services/fileDecryptionService.ts`:

- **Instant 55-Byte Pre-Validation**: Calls `quickValidateContainerHeader()` reading only `file.slice(0, 55)` before allocating RAM for large files. Non-`.svault` files or unsupported container versions fail immediately.
- **Authenticated Verification Order**: Metadata is decrypted and verified first. Incorrect passwords fail cleanly at the metadata AES-GCM authentication tag step without touching or leaking payload bytes.
- **Zero Partial Plaintext Output**: If the payload GCM tag fails verification (indicating truncation or tampering), SecureVault rejects the file and provides no partial decrypted download.
- **Restored File Fidelity**: Output Blobs restore the original MIME type and pass the original filename through `sanitizeFilename()` before triggering download.

## Supported File Formats

Because encryption operates on raw binary `ArrayBuffer` payloads, SecureVault supports arbitrary file types—videos, PDFs, Office documents, spreadsheets, images, audio, compressed archives, source code, databases, and binaries. See the complete compatibility breakdown in [Supported File Formats](/guide/supported-formats).

## File Selection and Browser Surface Modes

Browser toolbars automatically dismiss extension popups whenever an OS file picker steals window focus. SecureVault provides three built-in ways to select and process files cleanly:

<div class="sv-visual-frame">

![Live Browser Interaction Modes](/assets/live-popup-flow.svg)

<p class="sv-visual-caption">Popup drag-and-drop, detached 440x640 window mode, and full dashboard workstation tab.</p>
</div>

1. **Toolbar Popup with HTML5 Drag & Drop (`390px`)**: Drag files from your desktop or file explorer directly onto the Encrypt or Decrypt dropzone inside the popup. Dragging keeps browser focus inside the popup so it never collapses.
2. **Detached Persistent Window (`440x640`)**: Click the **External Link** icon in the popup header or **Open in detached window** inside the dropzone (`openPopupWindow()`). This launches `popup.html?mode=window` as a standalone popup window where clicking **Browse** opens the OS file dialog without closing the extension.
3. **Full-Page Dashboard (`dashboard.html`)**: Click the **Expand** icon in the popup to open the full browser tab dashboard with persistent sidebar navigation, batch progress meters, session audit history, and Settings.

## Encrypted File Export & Downloads

- **Consistent Naming**: Encrypted outputs append `.svault` (`getEncryptedFilename()`), turning `contract.pdf` into `contract.pdf.svault`.
- **On-Demand & Batch Download**: Click individual file download buttons in either the popup or dashboard file list, or click **Download All** when multiple files complete in a dashboard batch.
- **MIME Type Isolation**: Encrypted containers use `application/x-securevault` Blobs downloaded via temporary object URLs (`utils/download.ts`), immediately revoking URL handles after click.

## Password Generator and Strength Meter

Implemented in `src/services/passwordService.ts` and `src/components/password/`:

- **CSPRNG Generation**: Uses `window.crypto.getRandomValues` with unbiased modulo rejection sampling and a Fisher-Yates shuffle—never `Math.random()`.
- **Customizable Policy**:
  - Length slider from **8 to 64 characters** (default `20`, recommended `16–32`).
  - Independent toggles for **Uppercase (`A-Z`)**, **Lowercase (`a-z`)**, **Numbers (`0-9`)**, and **Symbols (`!@#$...`)**.
  - Guarantees at least one character from every enabled pool.
- **One-Click Application**: Apply generated passwords directly to the Encrypt field (in both Popup `PassGen` tab and Dashboard Encrypt modal) or copy to clipboard with toast confirmation.
- **Entropy & Strength Evaluator**: `calculatePasswordStrength()` estimates character pool size and approximate Shannon entropy (`L * log2(R)` bits), scoring passwords from **Very Weak** to **Strong** with actionable criteria hints.

## Session Audit History & Dashboard Analytics

Managed by `src/hooks/useHistory.ts` and displayed in the **Dashboard** overview and **History** tab:

- **Volatile RAM Only**: Logs successful and failed encryption/decryption events (`filename`, `operation`, `status`, `timestamp`, `fileSize`, `executionTimeMs`, `algorithm`) exclusively in React component state (maximum 50 most recent entries).
- **Zero Persistence**: Refreshing or closing the extension page clears history completely—nothing is written to disk or synced.
- **Privacy Toggle & Purge**: Disable **Record session operational history** in Settings for zero in-session logging, or click **Purge Session Memory & History** to wipe immediately.
- **Demo Activity Loader**: Inspect dashboard statistics UI cleanly using **Load Sample Activity** before encrypting real files.

## Theme Customization & Accessibility

- **Dark & Light Modes**: `useTheme()` defaults to Dark Mode and persists your choice in `localStorage` (`securevault_theme_pref`). Accessible from the header toggle, popup header, and Settings page.
- **Password Visibility Controls**: Eye toggle and one-click clear button inside `PasswordInput`.
- **Toast Notifications**: Non-blocking status feedback across encrypt, decrypt, copy, batch cancellation, and settings actions without browser `alert()` dialogs.

## Error Handling & User Safeguards

- **Minimum Password Rule**: Enforces at least 8 characters during encryption (`validatePassword()`).
- **Oversized Batch Advisory**: Displays an explicit warning banner in `EncryptWorkspace` whenever selected files exceed `RECOMMENDED_MAX_FILE_SIZE` (`1.5 GB`).
- **Clear Cryptographic Errors**: Distinguishes invalid `.svault` magic bytes, unsupported container versions, incorrect passwords / header mismatch, and payload truncation without exposing internal stack traces or partial data.

::: tip Note on Text Envelope Services
The repository also includes internal text-envelope services (`src/services/encryptionService.ts`, `webCryptoService.ts`, `decryptionService.ts`, and `validateAndParseEnvelope()` for `SECUREVAULT:v1:` strings). The extension UI surfaces (`popup.html` and `dashboard.html`) expose the binary `.svault` file encryption workflow.
:::
