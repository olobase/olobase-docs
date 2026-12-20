import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type {Options as DocsOptions} from '@docusaurus/plugin-content-docs';

/**
 * Two docs instances, as in confident-docs:
 *
 *   docs-guide  /guide/  what Olobase is, how to run it, the data model, SPARQL
 *   docs-api    /api/    the REST API reference
 *
 * SITE_URL / BASE_URL override where the site is served (default: the
 * olobase.org root).
 */
const config: Config = {
  title: 'Olobase',
  tagline: 'A self-hosted knowledge graph server',
  favicon: 'img/favicon.svg',

  url: process.env.SITE_URL || 'https://olobase.org',
  baseUrl: process.env.BASE_URL || '/',

  organizationName: 'olobase',
  projectName: 'olobase-docs',

  onBrokenLinks: 'throw',
  markdown: {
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

  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap',
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          id: 'guide',
          path: 'docs-guide',
          routeBasePath: 'guide',
          sidebarPath: './sidebarsGuide.ts',
          editUrl: 'https://github.com/olobase/olobase-docs/edit/main/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'api',
        path: 'docs-api',
        routeBasePath: 'api',
        sidebarPath: './sidebarsApi.ts',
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
        'Olobase is in early development (v0.1). The API and the RDF vocabulary may still change.',
      isCloseable: true,
    },

    navbar: {
      logo: {
        alt: 'olobase',
        src: 'img/logo.svg',
        srcDark: 'img/logo-dark.svg',
        width: 132,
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
          href: 'https://github.com/olobase/olobase',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },

    footer: {
      style: 'dark',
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
            {label: 'Documentation source', href: 'https://github.com/olobase/olobase-docs'},
          ],
        },
      ],
      copyright: `Olobase is open source under the Apache License 2.0.`,
    },

    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'rust', 'toml', 'turtle', 'sparql', 'http'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
