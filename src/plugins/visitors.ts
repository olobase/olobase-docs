/**
 * Counts visitors with GoatCounter (https://www.goatcounter.com), without
 * cookies. Only in the published site: GOATCOUNTER is set for that build.
 */
import type {Plugin} from '@docusaurus/types';

export default function visitors(): Plugin {
  const url = process.env.GOATCOUNTER;
  return {
    name: 'visitors',
    getClientModules: () => (url ? ['./visitors-client.ts'] : []),
    injectHtmlTags: () =>
      url
        ? {
            headTags: [
              {
                tagName: 'script',
                attributes: {
                  'data-goatcounter': url,
                  // The client module counts each page that is opened.
                  'data-goatcounter-settings': '{"no_onload": true}',
                  async: true,
                  src: 'https://gc.zgo.at/count.v5.js',
                  crossorigin: 'anonymous',
                  integrity: 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ',
                },
              },
            ],
          }
        : {},
  };
}
