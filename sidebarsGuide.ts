import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/**
 * Guide: what Olobase is, how to run it and how its data is shaped.
 * Each category gets an overview page (generated-index) with its pages.
 */
const category = (label: string, slug: string, description: string, items: string[], collapsed = true) => ({
  type: 'category' as const,
  label,
  collapsible: true,
  collapsed,
  link: {type: 'generated-index' as const, slug, description},
  items,
});

const sidebars: SidebarsConfig = {
  guideSidebar: [
    'index',

    category('Getting Started', '/getting-started',
      'Run Olobase locally and create your first property, item and query.', [
        'getting-started/installation',
        'getting-started/first-steps',
      ], false),

    category('Concepts', '/concepts',
      'Entities, statements, values, languages and revisions.', [
        'concepts/data-model',
        'concepts/statements',
        'concepts/values',
        'concepts/languages',
        'concepts/revisions',
      ]),

    category('SPARQL', '/sparql',
      'Query the knowledge graph with standard SPARQL 1.1.', [
        'sparql/querying',
        'sparql/rdf-vocabulary',
      ]),

    category('Operations', '/operations',
      'Configure, sync and rebuild an Olobase installation.', [
        'operations/configuration',
        'operations/sync-and-rebuild',
      ]),

    'wikidata',
  ],
};

export default sidebars;
