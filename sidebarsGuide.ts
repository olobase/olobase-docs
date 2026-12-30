import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/**
 * Guide: what Olobase is, how to run it and how its data is shaped.
 * Each category gets an overview page (generated-index) with its pages.
 */
const category = (label: string, slug: string, icon: string, description: string, items: string[], collapsed = true) => ({
  type: 'category' as const,
  label,
  collapsible: true,
  collapsed,
  customProps: {icon},  // card icon, see src/components/DocIcon.tsx
  link: {type: 'generated-index' as const, slug, description},
  items,
});

const sidebars: SidebarsConfig = {
  guideSidebar: [
    'index',

    category('Getting Started', '/getting-started', 'rocket',
      'Run Olobase locally and create your first property, item and query.', [
        'getting-started/installation',
        'getting-started/first-steps',
      ], false),

    category('Concepts', '/concepts', 'lightbulb',
      'Entities, statements, values, languages and revisions.', [
        'concepts/data-model',
        'concepts/statements',
        'concepts/values',
        'concepts/languages',
        'concepts/revisions',
        'concepts/schemas',
        'concepts/schemas-by-example',
      ]),

    category('SPARQL', '/sparql', 'database',
      'Query the knowledge graph with standard SPARQL 1.1.', [
        'sparql/querying',
        'sparql/rdf-vocabulary',
      ]),

    category('Operations', '/operations', 'wrench',
      'Configure, back up and rebuild an Olobase installation; choose a search engine; connect a language model.', [
        'operations/configuration',
        'operations/bulk-import',
        'operations/sync-and-rebuild',
        'operations/backup',
        'operations/sign-in-providers',
        'operations/search-engines',
        'operations/language-models',
      ]),

    'wikidata',
    'release-notes',
  ],
};

export default sidebars;
