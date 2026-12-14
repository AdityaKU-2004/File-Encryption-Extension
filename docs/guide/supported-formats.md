---
title: Supported File Formats
description: File types compatible with SecureVault, how binary ArrayBuffer processing works, browser memory limits, and unsupported inputs.
---

# Supported File Formats

SecureVault encrypts files at the binary byte level (`file.arrayBuffer()`) rather than interpreting file-specific schemas. As a result, **any regular file** readable by your browser within available RAM can be encrypted and restored byte-for-byte with its original filename and MIME type preserved.

## Supported Format Categories

The extension UI (`src/utils/filename.ts`) recognizes and renders dedicated category icons for the following formats, and falls back cleanly to generic binary handling for everything else:

| Category | Recognized Extensions & MIME Types | Restoration Guarantee |
|---|---|---|
| **Videos & Motion** | `.mp4`, `.mkv`, `.avi`, `.mov`, `.webm`, `.wmv`, `.flv`, `.m4v`, `.3gp`, `video/*` | Byte-for-byte + MIME restored |
| **Documents & E-books** | `.pdf`, `.doc`, `.docx`, `.rtf`, `.txt`, `.odt`, `.md`, `.epub`, `text/*`, PDF/Word MIME | Byte-for-byte + MIME restored |
| **Presentations** | `.ppt`, `.pptx`, `.key`, `.odp`, presentation/PowerPoint MIME | Byte-for-byte + MIME restored |
| **Spreadsheets & Data** | `.xls`, `.xlsx`, `.csv`, `.ods`, `.tsv`, spreadsheet/Excel MIME | Byte-for-byte + MIME restored |
| **Images & Graphics** | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg`, `.bmp`, `.ico`, `.tiff`, `image/*` | Byte-for-byte + MIME restored |
| **Audio** | `.mp3`, `.wav`, `.aac`, `.flac`, `.ogg`, `.m4a`, `.wma`, `.opus`, `audio/*` | Byte-for-byte + MIME restored |
| **Archives & Disk Images** | `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.bz2`, `.xz`, `.iso`, archive MIME | Byte-for-byte + MIME restored |
| **Source Code & Config** | `.js`, `.ts`, `.tsx`, `.jsx`, `.py`, `.java`, `.c`, `.cpp`, `.cs`, `.html`, `.css`, `.json`, `.xml`, `.yaml`, `.yml`, `.sh`, `.bash`, `.rs`, `.go`, `.php`, `.rb`, `.sql`, `.swift`, `.kt`, `.dart`, `.vue`, `.svelte` | Byte-for-byte + MIME restored |
| **Arbitrary Binaries** | Executables, firmware images, `.sqlite` / `.db` files, CAD models, custom formats | Byte-for-byte + `application/octet-stream` or detected MIME |
| **Encrypted Containers** | `.svault` (`application/x-securevault`) | Input format for Decrypt mode |

## How Files Are Processed

1. **Metadata Extraction**: During encryption, SecureVault reads `file.name`, `file.size`, `file.type || 'application/octet-stream'`, and timestamps the operation.
2. **In-Memory Buffering**: `await file.arrayBuffer()` loads the file payload into volatile browser memory (`ArrayBuffer`).
3. **Fallback MIME Handling**: If your operating system reports an empty `file.type` (common for custom binary extensions or source files), SecureVault stores `'application/octet-stream'` in the authenticated metadata JSON.
4. **Decryption Restoration**: Upon successful decryption, `new Blob([decryptedPayloadBuffer], { type: metadata.originalMimeType || 'application/octet-stream' })` reconstructs the exact original file without modifying a single byte.

## Browser Memory Limits

::: warning 1.5 GB – 2 GB Single-Allocation Ceiling
Because the Web Cryptography API (`window.crypto.subtle.encrypt` and `.decrypt`) requires passing the payload as a contiguous `BufferSource` (`ArrayBuffer`) rather than incremental streaming chunks, total file size is bounded by your browser tab's memory allocation limit.
:::

- **Configured Threshold**: `RECOMMENDED_MAX_FILE_SIZE` in `src/config/encryptionConfig.ts` is set to **1.5 GB** (`1.5 * 1024 * 1024 * 1024` bytes).
- **Dashboard Advisory**: Selecting a batch whose total size exceeds `1.5 GB` displays a non-blocking warning in the Encrypt workspace reminding you of browser RAM limits.
- **Practical Guidance**:
  - Documents, photos, audio, and code bundles (KB to hundreds of MB) encrypt almost instantaneously.
  - Large HD video files or multi-gigabyte disk images (> 1.5 GB) may cause `OutOfMemory` errors or tab crashes depending on available system RAM and browser architecture (32-bit vs 64-bit process limits). For multi-gigabyte archives, consider splitting archives (e.g., multi-part `.zip`/`.7z`) before encrypting, or using desktop tools such as `age` or `GnuPG`.

## Unsupported Inputs & Edge Cases

The following inputs are **not supported** by SecureVault:

- **Uncompressed Folders / Directories**: Browser file inputs and standard drag-and-drop selections target `File` objects, not directory trees. Compress folders into `.zip`, `.tar.gz`, or `.7z` first before encrypting.
- **Zero-Context Network Streams / Cloud Links**: SecureVault cannot fetch remote URLs (`https://...`) because it intentionally holds zero host/network permissions. Download files locally first.
- **Corrupted or Non-`.svault` Files in Decrypt Mode**: Any file smaller than `55 bytes`, missing the ASCII `SVAULT` magic signature, or specifying a container version other than `1` is rejected immediately during header validation.
- **Legacy Non-Version-1 Formats**: Only SecureVault container format version `1` (`FORMAT_VERSION = 1`) is supported.
