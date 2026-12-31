import type {Config} from '@docusaurus/types';
import prismOlobase from './src/prismOlobase';
import versionLinks from './src/versionLinks';
import type * as Preset from '@docusaurus/preset-classic';
import type {Options as DocsOptions} from '@docusaurus/plugin-content-docs';

/**
 * Two docs instances, as in confident-docs:
 *
 *   docs-guide  /guide/  what Olobase is, how to run it, the data model, SPARQL
 *   docs-api    /api/    the REST API reference
 *
 * SITE_URL / BASE_URL override where the site is served (default: the
 * olobase.org root). SEARCH_URL is the address that answers searches (README,
 * “Search”).
 */
const baseUrl = process.env.BASE_URL || '/';

/**
 * The newest release is at /guide and /api, the next one at /guide/next and
 * /api/next (README, “Versions”).
 */
const versions = {
  current: {label: 'v0.5 (in development)', path: 'next', noIndex: true},
  '0.4': {label: 'v0.4'},
  '0.3': {label: 'v0.3', noIndex: true},
};

const config: Config = {
  title: 'Olobase',
  tagline: 'An open source, self-hosted knowledge graph server',
  // Logos and favicons come from the olobase-brand repository:
  //   static/img/logo.svg       <- olobase-logo-vektor/olobase-logo-yatay-v2.svg
  //   static/img/logo-dark.svg  <- olobase-logo-vektor/olobase-logo-yatay-koyu-zemin-icin.svg
  //   static/img/favicon/       <- olobase-favicon/
  favicon: 'img/favicon/favicon.ico',

  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/svg+xml', href: `${baseUrl}img/favicon/favicon.svg`}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '32x32', href: `${baseUrl}img/favicon/favicon-32x32.png`}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '16x16', href: `${baseUrl}img/favicon/favicon-16x16.png`}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', sizes: '180x180', href: `${baseUrl}img/favicon/apple-touch-icon.png`}},
  ],

  url: process.env.SITE_URL || 'https://olobase.org',
  baseUrl,
  // Asks search engines such as Google to leave the site out.
  noIndex: process.env.NO_INDEX === 'true',

  organizationName: 'olobase',
  projectName: 'olobase-docs',

  // Empty: the search runs in the browser.
  customFields: {searchUrl: process.env.SEARCH_URL ?? ''},

  onBrokenLinks: 'throw',
  markdown: {
    // ```mermaid code blocks are drawn as diagrams.
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  future: {
    v4: true,
    faster: true,
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          id: 'guide',
          path: 'docs-guide',
          routeBasePath: 'guide',
          sidebarPath: './sidebarsGuide.ts',
          versions,
          beforeDefaultRemarkPlugins: [versionLinks],
          editUrl: 'https://github.com/olobase/olobase-docs/edit/main/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: ['@docusaurus/theme-mermaid'],

  plugins: [
    './src/plugins/search-index.ts',
    './src/plugins/visitors.ts',
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'api',
        path: 'docs-api',
        routeBasePath: 'api',
        sidebarPath: './sidebarsApi.ts',
        versions,
        beforeDefaultRemarkPlugins: [versionLinks],
        editUrl: 'https://github.com/olobase/olobase-docs/edit/main/',
      } satisfies DocsOptions,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },

    announcementBar: {
      id: 'pre-release',
      content:
        `<b>v0.4</b> Early development: the API may still change. <a href="${baseUrl}guide/release-notes">What is new</a>`,
      isCloseable: true,
    },

    // Always open the stable version: do not remember an older one that was
    // picked in the version menu on an earlier visit.
    docs: {versionPersistence: 'none'},

    navbar: {
      logo: {
        alt: 'olobase',
        src: 'img/logo.svg',
        srcDark: 'img/logo-dark.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'guideSidebar',
          docsPluginId: 'guide',
          position: 'left',
          label: 'Guide',
        },
        {
          type: 'docSidebar',
          sidebarId: 'apiSidebar',
          docsPluginId: 'api',
          position: 'left',
          label: 'REST API',
        },
        {
          to: '/guide/sparql/querying',
          position: 'left',
          label: 'SPARQL',
        },
        {
          // Version dropdown of the docs instance on screen (guide or api).
          type: 'custom-versionDropdown',
          position: 'right',
        },
        {
          href: 'https://github.com/olobase/olobase',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },

    footer: {
      style: 'dark',
      // The reversed logo: the footer is always dark grey.
      logo: {
        alt: 'olobase',
        src: 'img/logo-dark.svg',
        href: 'https://olobase.org',
        height: 56,
      },
      links: [
        {
          title: 'Docs',
          items: [
            {label: 'Guide', to: '/guide'},
            {label: 'REST API', to: '/api'},
            {label: 'SPARQL', to: '/guide/sparql/querying'},
          ],
        },
        {
          title: 'Project',
          items: [
            {label: 'Source code', href: 'https://github.com/olobase/olobase'},
            {label: 'Issues', href: 'https://github.com/olobase/olobase/issues'},
            {label: 'Documentation source', href: 'https://github.com/olobase/olobase-docs'},
            {label: 'Brand assets', href: 'https://github.com/olobase/olobase-brand'},
          ],
        },
      ],
      copyright: `Olobase is free and open source software under the <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>.`,
    },

    mermaid: {
      // Dark mode uses the `base` theme with the Olobase palette, set in
      // src/theme/Mermaid/index.tsx.
      theme: {light: 'neutral', dark: 'base'},
      options: {
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      },
    },

    prism: {
      theme: prismOlobase,
      darkTheme: prismOlobase,
      additionalLanguages: ['bash', 'rust', 'toml', 'turtle', 'sparql', 'http', 'php', 'csharp'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
