import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  apiSidebar: [
    'index',
    'authentication',
    {
      type: 'category',
      label: 'Entities',
      collapsible: true,
      collapsed: false,
      items: [
        'entities/list',
        'entities/create',
        'entities/read',
        'entities/update',
        'entities/batch',
        'entities/export',
        'entities/delete',
        'entities/history',
        'entities/links',
        'entities/report',
        'entities/find-by-external-id',
      ],
    },
    'search',
    'labels',
    'recent-changes',
    'validate',
    'sparql',
    'ai',
    'health',
    'value-format',
    'errors',
  ],
};

export default sidebars;
