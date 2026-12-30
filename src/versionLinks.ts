/**
 * Links between the guide and the API reference are written without a version:
 * `/guide/concepts/schemas`, `/api/search`. This remark plugin points them at
 * the version of the page they are on.
 */
import versions from '../guide_versions.json';

type Node = {type: string; url?: string; children?: Node[]};

/** What the addresses of a version have after /guide or /api. */
function prefix(file: string): string {
  const version = /_versioned_docs[\\/]version-([^\\/]+)/.exec(file)?.[1] ?? 'next';
  return version === versions[0] ? '' : `/${version}`;
}

export default function versionLinks() {
  return (tree: Node, file: {path: string}) => {
    const version = prefix(file.path);
    const walk = (node: Node) => {
      if (node.url) node.url = node.url.replace(/^\/(guide|api)(?=[/#]|$)/, `/$1${version}`);
      node.children?.forEach(walk);
    };
    if (version) walk(tree);
  };
}
