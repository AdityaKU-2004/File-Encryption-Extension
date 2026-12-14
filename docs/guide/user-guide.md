---
title: Step-by-Step User Guide
description: Practical tutorials for encrypting files, decrypting .svault containers, using the password generator, and resolving popup browse focus behavior.
---

# User Guide

Follow these five practical workflows to encrypt, verify, organize, and decrypt files safely in SecureVault.

## Tutorial 1: Encrypting a File or Batch

You can encrypt files from either the **Toolbar Popup** (fast single/small tasks) or the **Full Dashboard** (`Encrypt Files` page, ideal for multi-file batches and custom KDF settings).

1. **Open SecureVault**:
   - For quick drag-and-drop: click the SecureVault toolbar icon to open the `390px` popup.
   - For OS file browsing without popup auto-close: click **Open in detached window** inside the popup, or click **Expand** to open the full dashboard.
2. **Add Files**:
   - Drag and drop one or more files onto the dashed dropzone, or click **Select Files**.
   - If total batch size exceeds **1.5 GB**, SecureVault displays an amber browser memory advisory banner.
3. **Create or Enter a Strong Password**:
   - Type a password of at least **8 characters** (12+ characters with mixed character types is strongly recommended).
   - Optionally click **+ Enable password confirmation check** in the dashboard to re-type and verify against typos.
   - Or click **Generate Strong Password** (or switch to the **PassGen** tab in the popup) to create a random cryptographic password (`8–64` characters) and click **Use This Password**.
   - Store the password safely in your password manager before encrypting.
4. **Optional — Increase PBKDF2 Iterations (Dashboard)**:
   - Expand **Advanced Encryption Options**.
   - Choose `100,000 iterations (Standard Recommended)`, `250,000 iterations (High Security)`, or `600,000 iterations (Maximum Security - OWASP 2023)`.
5. **Encrypt and Save**:
   - Click **Encrypt Files**.
   - Once each row finishes, click the green **Download** icon (or **Download All** when encrypting multiple files in the dashboard) to save `<original-name>.svault`.

## Tutorial 2: Decrypting an `.svault` Container

Decrypting verifies container authenticity before releasing a single byte of restored content.

1. Open the **Decrypt** tab (in Popup, Detached Window, or Full Dashboard).
2. Drop or browse for your `.svault` file(s).
   - SecureVault immediately checks the first 55 bytes (`quickValidateContainerHeader`). Invalid files are rejected right away without buffering into memory.
3. Enter the **exact password** used when the file was encrypted.
   - Note: You do not need to remember which iteration count (`100k`, `250k`, or `600k`) was used; the `.svault` header stores that count automatically.
4. Click **Decrypt Files**.
   - SecureVault derives the AES-256 key, authenticates and decrypts the metadata header (recovering original filename and MIME type), and then authenticates and decrypts the file payload.
5. Click the **Download** icon next to each restored entry (or **Download All** in batch mode) to save the recovered file.

::: tip Restoring Safely
Recovered filenames automatically pass through `sanitizeFilename()`, removing path separators (`/`, `\`), `..` sequences, and control characters to protect your local filesystem.
:::

## Tutorial 3: Working Across Different File Types

SecureVault does not inspect, parse, or transcode media or office documents—it treats every file as raw binary data:

- **Sensitive Documents (`.pdf`, `.docx`, `.xlsx`, `.pptx`)**: Original formatting, embedded fonts, macros, and sheets are preserved bit-for-bit.
- **Media Files (`.mp4`, `.mov`, `.png`, `.flac`, `.raw`)**: No compression or quality loss occurs; the restored file matches the original SHA-256 checksum exactly.
- **Archives & Backups (`.zip`, `.tar.gz`, `.7z`, `.sqlite`)**: Encrypting a compressed archive (e.g., `backup.tar.gz` → `backup.tar.gz.svault`) saves space and keeps directory hierarchies intact inside the archive.
- **Code & Secrets (`.env`, `.json`, `.pem`, `.sql`)**: Safely wrap local config bundles before storing backups on external USB drives or cloud storage.

## Tutorial 4: Managing `.svault` Containers Safely

- **Verify Before Deleting Originals**: Always run a quick test decryption of newly created `.svault` files (or verify you can reproduce the password) before deleting unencrypted originals.
- **Check `.svault` Extensions**: SecureVault appends `.svault` unless the input already ends in `.svault`. Avoid stripping the `.svault` extension if sharing files so recipients know which tool opens them.
- **Use Batch Mode for Multiple Related Files**: When encrypting multiple files in one batch under the same password, note that each output `.svault` file still receives its own unique 16-byte random salt and unique 12-byte IVs.
- **Cross-Browser Portability**: A file encrypted in Mozilla Firefox decrypts identically in Google Chrome, Brave, or Microsoft Edge (and vice versa), as all use the identical Web Crypto binary container format v1.

## Tutorial 5: Navigating Popup Auto-Close & Common Errors

In Chrome and Firefox, toolbar popups are transient windows managed by the browser: clicking **Browse Files** launches an OS file dialog that steals focus and closes the popup.

Use either built-in workaround:

- **Option A — Drag & Drop**: Drag files straight from your file manager onto the popup dropzone without clicking Browse.
- **Option B — Detached Persistent Window**: Click the **External Link** icon in the popup header (`popup.html?mode=window`) before clicking Browse. The `440x640` window stays open while you navigate OS directories.
- **Option C — Full Dashboard**: Click the **Expand** icon to switch into a persistent browser tab (`dashboard.html`).

For error messages such as wrong passwords, tampered bytes, or browser memory limits, consult the [Troubleshooting Guide](/support/troubleshooting).
