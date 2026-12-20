import type {ReactNode} from 'react';
import {useActivePlugin} from '@docusaurus/plugin-content-docs/client';
import DocsVersionDropdownNavbarItem from '@theme/NavbarItem/DocsVersionDropdownNavbarItem';

type Props = {position?: 'left' | 'right'; mobile?: boolean};

/**
 * Shows the version dropdown of the docs instance being read: the guide on
 * /guide pages, the REST API on /api pages. Hidden elsewhere (home page).
 */
export default function VersionDropdown({mobile, position = 'right'}: Props): ReactNode {
  const active = useActivePlugin();
  if (!active) return null;
  return (
    <DocsVersionDropdownNavbarItem
      docsPluginId={active.pluginId}
      mobile={mobile}
      position={position}
      dropdownActiveClassDisabled
      dropdownItemsBefore={[]}
      dropdownItemsAfter={[]}
      items={[]}
    />
  );
}
