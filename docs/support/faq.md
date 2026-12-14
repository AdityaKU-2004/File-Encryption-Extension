---
title: Frequently Asked Questions
description: Common questions and verified technical answers about SecureVault encryption, Firefox permissions, passwords, and file compatibility.
---

# Frequently Asked Questions

Filter questions by category or expand individual answers below.

<script setup>
const faqItems = [
  {
    category: 'Security',
    question: 'Does SecureVault upload my files, passwords, or metadata to any server?',
    answer: 'No. Every cryptographic operation runs locally inside extension pages using window.crypto.subtle. Manifest V3 files request only the "storage" permission with zero host permissions and zero telemetry.'
  },
  {
    category: 'Security',
    question: 'What happens if I forget my encryption password?',
    answer: 'Encrypted data cannot be recovered without the exact password. SecureVault uses PBKDF2-HMAC-SHA256 and AES-256-GCM with no accounts, escrow keys, or backdoors.'
  },
  {
    category: 'Security',
    question: 'Which PBKDF2 iteration tier should I choose?',
    answer: '100,000 iterations is the responsive default suitable for everyday files. Use 250,000 or 600,000 (OWASP 2023 recommended maximum) iterations for sensitive archives if you accept slightly slower key derivation on encryption and decryption.'
  },
  {
    category: 'Security',
    question: 'Can an attacker see my original filename inside an .svault file?',
    answer: 'No. The 55-byte header stores only public cryptographic metadata (magic signature, format version, PBKDF2 iteration count, salt, both IVs, and encrypted metadata length). Your original filename, size, MIME type, and timestamp are encrypted inside the AES-256-GCM metadata block.'
  },
  {
    category: 'Browser & Files',
    question: 'Why does the browser toolbar popup close when I click Browse Files?',
    answer: 'Chrome and Firefox automatically dismiss toolbar popups whenever a native OS file picker steals focus. Drag and drop files directly onto the popup, or click the Detached Window button (440x640 persistent window) or Full Dashboard button.'
  },
  {
    category: 'Browser & Files',
    question: 'Can I decrypt a file in Chrome that was encrypted in Firefox?',
    answer: 'Yes. Both firefox-dist and chrome-dist implement the exact same Version 1 .svault binary specification and Web Crypto AES-256-GCM / PBKDF2-HMAC-SHA256 parameters, making containers fully portable across supported browsers.'
  },
  {
    category: 'Browser & Files',
    question: 'What is the maximum supported file size?',
    answer: 'Web Crypto operates over in-memory ArrayBuffer allocations rather than disk streams, so browsers typically cap single-file processing at roughly 1.5 GB to 2 GB depending on available RAM. SecureVault shows a warning banner when a batch exceeds 1.5 GB.'
  },
  {
    category: 'Usage',
    question: 'Does SecureVault keep a permanent log of encrypted files?',
    answer: 'No. Operational history in the Dashboard is stored strictly in volatile React memory (up to 50 recent entries) and disappears when you close the page, refresh, toggle history recording off in Settings, or click Purge Session Memory & History.'
  },
  {
    category: 'Usage',
    question: 'Where are my settings saved?',
    answer: 'Only your Dark/Light theme preference is persisted locally in localStorage under securevault_theme_pref. Iteration count, history toggle, and passwords remain session-scoped.'
  },
  {
    category: 'Troubleshooting',
    question: 'Why did decryption reject my file immediately without waiting for key derivation?',
    answer: 'Decrypt mode runs quickValidateContainerHeader() on the first 55 bytes of the file first. If the file is smaller than 55 bytes, lacks the "SVAULT" magic signature, or has an unsupported format version, it fails immediately without buffering the file into RAM.'
  }
];
</script>

<FaqAccordion :items="faqItems" />
