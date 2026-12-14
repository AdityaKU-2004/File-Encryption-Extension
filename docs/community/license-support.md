---
title: License & Support
description: Licensing terms (Apache License 2.0) and community support channels for the SecureVault browser extension.
---

# License & Support

## License

SecureVault source files declare **`SPDX-License-Identifier: Apache-2.0`** (Apache License, Version 2.0).

Under the Apache License, Version 2.0:

- **Commercial & Private Use**: Permitted for personal, internal, and commercial workflows.
- **Modification & Distribution**: You may inspect, audit, modify, and redistribute modified or unmodified extension builds provided copyright notices, license notices, and notices of modified files are preserved.
- **Patent Grant**: Includes an explicit grant of patent rights from contributors to users.
- **No Warranty**: Provided on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.

For the full canonical license text, refer to the [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0).

## Support Channels

Because SecureVault operates without user accounts, backend infrastructure, or telemetry servers, support is handled asynchronously through the project's source repository:

- **Troubleshooting Self-Check**: Review [Troubleshooting](/support/troubleshooting) and the [FAQ](/support/faq) first for instant answers on popup focus behavior, header validation errors, and file size limits.
- **Bug Reports & Feature Requests**: Submit reproducible reports through the repository's **Issues** tracker following the guidelines in [Contributing](/community/contributing).
- **Security Issues**: Avoid posting unencrypted private files or live credentials in public issues; describe cryptographic or sanitization concerns clearly using synthetic reproduction steps.

## Browser Compliance Summary

| Browser Platform | Manifest Target | Extension ID / Settings |
|---|---|---|
| **Mozilla Firefox (`>= 109.0`)** | Manifest V3 (`firefox-dist/`) | `securevault@local-extension`, `data_collection_permissions: ["none"]` |
| **Google Chrome / Chromium** | Manifest V3 (`chrome-dist/`) | Standard MV3 `"storage"` permission & `script-src 'self'` CSP |
