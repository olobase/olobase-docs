/**
 * Swizzled from @docusaurus/theme-classic (3.10.2): cards on category pages
 * show the page's own icon (`sidebar_custom_props.icon`, see
 * src/components/DocIcon.tsx) instead of the same 📄 emoji for every page.
 * Without an icon the original behaviour applies.
 */
import React, {type ReactNode} from 'react';
import {useDocById, findFirstSidebarItemLink} from '@docusaurus/plugin-content-docs/client';
import {
  extractLeadingEmoji,
  useDocCardDescriptionCategoryItemsPlural,
} from '@docusaurus/theme-common/internal';
import isInternalUrl from '@docusaurus/isInternalUrl';
import Layout from '@theme/DocCard/Layout';
import type {Props} from '@theme/DocCard';
import type {PropSidebarItemCategory, PropSidebarItemLink} from '@docusaurus/plugin-content-docs';

import DocIcon from '@site/src/components/DocIcon';
import styles from './styles.module.css';

type Item = PropSidebarItemCategory | PropSidebarItemLink;

function getIconTitleProps(item: Item): {icon: ReactNode; title: string} {
  const extracted = extractLeadingEmoji(item.label);
  const title = extracted.rest.trim();
  const custom = item.customProps?.icon;
  if (custom) {
    return {icon: <DocIcon name={custom} className={styles.icon} />, title};
  }
  const fallback = item.type === 'category' ? '🗃' : isInternalUrl(item.href) ? '📄️' : '🔗';
  return {icon: extracted.emoji ?? fallback, title};
}

function CardCategory({item}: {item: PropSidebarItemCategory}): ReactNode {
  const href = findFirstSidebarItemLink(item);
  const categoryItemsPlural = useDocCardDescriptionCategoryItemsPlural();
  if (!href) {
    return null;
  }
  return (
    <Layout
      item={item}
      className={item.className}
      href={href}
      description={item.description ?? categoryItemsPlural(item.items.length)}
      {...getIconTitleProps(item)}
    />
  );
}

function CardLink({item}: {item: PropSidebarItemLink}): ReactNode {
  const doc = useDocById(item.docId ?? undefined);
  return (
    <Layout
      item={item}
      className={item.className}
      href={item.href}
      description={item.description ?? doc?.description}
      {...getIconTitleProps(item)}
    />
  );
}

export default function DocCard({item}: Props): ReactNode {
  switch (item.type) {
    case 'link':
      return <CardLink item={item} />;
    case 'category':
      return <CardCategory item={item} />;
    default:
      throw new Error(`unknown item type ${JSON.stringify(item)}`);
  }
}
