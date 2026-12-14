import { defineConfig } from 'vitepress';

function resolveBasePath(): string {
  if (process.env.DOCS_BASE) {
    const raw = process.env.DOCS_BASE.trim();
    const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
    return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  }

  const ghRepo = process.env.GITHUB_REPOSITORY;
  if (ghRepo && ghRepo.includes('/')) {
    const repoName = ghRepo.split('/')[1];
    if (repoName && !repoName.endsWith('.github.io')) {
      return `/${repoName}/`;
    }
  }

  return '/';
}

const basePath = resolveBasePath();
const siteHostname = (process.env.DOCS_HOSTNAME || 'https://securevault.example.com').replace(/\/+$/, '');
const repoUrl = process.env.DOCS_REPO_URL || '';

const schemaJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'SecureVault',
  applicationCategory: 'SecurityApplication',
  operatingSystem: 'Mozilla Firefox, Google Chrome, Chromium',
  softwareVersion: '1.0.0',
  license: 'https://www.apache.org/licenses/LICENSE-2.0',
  description:
    'Local browser extension for encrypting and decrypting files in browser memory using AES-256-GCM and PBKDF2-HMAC-SHA256.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
});

export default defineConfig({
  lang: 'en-US',
  title: 'SecureVault',
  titleTemplate: ':title — SecureVault Docs',
  description:
    'Official documentation for SecureVault, a client-side Firefox and Chromium browser extension for local AES-256-GCM file encryption.',
  base: basePath,
  appearance: 'dark',
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: siteHostname,
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${basePath}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#06090D' }],
    ['meta', { name: 'keywords', content: 'SecureVault, Firefox extension, file encryption, AES-256-GCM, PBKDF2, Web Crypto API, svault, Manifest V3' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'SecureVault Documentation' }],
    ['meta', { property: 'og:title', content: 'SecureVault — Cross-Browser File Encryption Extension' }],
    [
      'meta',
      {
        property: 'og:description',
        content: 'Encrypt and decrypt files locally in browser memory using AES-256-GCM and PBKDF2-HMAC-SHA256.',
      },
    ],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'SecureVault Documentation' }],
    [
      'meta',
      {
        name: 'twitter:description',
        content: 'Client-side AES-256-GCM file encryption extension for Firefox and Chromium.',
      },
    ],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
      },
    ],
    ['script', { type: 'application/ld+json' }, schemaJsonLd],
  ],

  transformPageData(pageData) {
    const title = pageData.title ? `${pageData.title} — SecureVault` : 'SecureVault Documentation';
    const description =
      pageData.description ||
      'Documentation for SecureVault, a local AES-256-GCM and PBKDF2-HMAC-SHA256 browser extension.';

    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push(
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }]
    );
  },

  markdown: {
    lineNumbers: true,
    config(md) {
      const defaultFence = md.renderer.rules.fence;
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        const info = token.info.trim().toLowerCase();
        if (info === 'mermaid') {
          const encoded = encodeURIComponent(token.content);
          return `<MermaidDiagram encoded-code="${encoded}" />`;
        }
        return defaultFence ? defaultFence(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options);
      };
    },
  },

  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'SecureVault',

    search: {
      provider: 'local',
      options: {
        detailedView: true,
      },
    },

    outline: {
      level: [2, 3],
      label: 'On This Page',
    },

    docFooter: {
      prev: 'Previous Page',
      next: 'Next Page',
    },

    nav: [
      { text: 'Guide', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: 'Security', link: '/security/overview', activeMatch: '/security/' },
      { text: 'Architecture', link: '/architecture/overview', activeMatch: '/architecture/' },
      { text: 'Developer', link: '/developer/guide', activeMatch: '/developer/' },
      { text: 'Support', link: '/support/troubleshooting', activeMatch: '/support/' },
      { text: 'Changelog', link: '/releases/changelog', activeMatch: '/releases/' },
    ],

    sidebar: [
      {
        text: 'Getting Started',
        collapsed: false,
        items: [
          { text: 'Introduction', link: '/guide/introduction' },
          { text: 'Features Overview', link: '/guide/features' },
          { text: 'Installation & Quick Start', link: '/guide/getting-started' },
        ],
      },
      {
        text: 'User Documentation',
        collapsed: false,
        items: [
          { text: 'Step-by-Step User Guide', link: '/guide/user-guide' },
          { text: 'Supported File Formats', link: '/guide/supported-formats' },
        ],
      },
      {
        text: 'Security & Architecture',
        collapsed: false,
        items: [
          { text: 'Security & Privacy Model', link: '/security/overview' },
          { text: 'Architecture & .svault Format', link: '/architecture/overview' },
        ],
      },
      {
        text: 'Engineering & Releases',
        collapsed: false,
        items: [
          { text: 'Developer & Build Guide', link: '/developer/guide' },
          { text: 'Releases & Changelog', link: '/releases/changelog' },
        ],
      },
      {
        text: 'Support & Community',
        collapsed: false,
        items: [
          { text: 'Troubleshooting', link: '/support/troubleshooting' },
          { text: 'Frequently Asked Questions', link: '/support/faq' },
          { text: 'Contributing Guidelines', link: '/community/contributing' },
          { text: 'License & Support', link: '/community/license-support' },
        ],
      },
    ],

    socialLinks: repoUrl ? [{ icon: 'github', link: repoUrl }] : [],

    footer: {
      message: 'Local Web Cryptography API File Encryption · Apache License 2.0',
      copyright: 'SecureVault Extension Documentation',
    },
  },
});
