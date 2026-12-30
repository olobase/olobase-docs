import type {ReactNode} from 'react';
import {useActivePlugin} from '@docusaurus/plugin-content-docs/client';
import DocsVersionDropdownNavbarItem from '@theme/NavbarItem/DocsVersionDropdownNavbarItem';

type Props = {position?: 'left' | 'right'; mobile?: boolean};

/**
 * Shows the version dropdown of the docs instance being read: the guide on
 * /guide pages, the REST API on /api pages. Elsewhere (home page) the guide.
 */
export default function VersionDropdown({mobile, position = 'right'}: Props): ReactNode {
  const active = useActivePlugin();
  return (
    <DocsVersionDropdownNavbarItem
      docsPluginId={active?.pluginId ?? 'guide'}
      mobile={mobile}
      position={position}
      dropdownActiveClassDisabled
      dropdownItemsBefore={[]}
      dropdownItemsAfter={[]}
      items={[]}
    />
  );
}
