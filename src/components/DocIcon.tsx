/**
 * Icons of the docs pages, by name. A page picks one in its front matter:
 *
 *   sidebar_custom_props:
 *     icon: download
 *
 * Categories pick one with `customProps: {icon: …}` in the sidebar files.
 * Icons: Lucide (https://lucide.dev, ISC licence).
 */
import type {ComponentType, ReactNode} from 'react';
import {
  Archive, BookOpen, Boxes, Braces, CircleCheck, ClipboardCheck, Database, Download, FilePen, FilePlus,
  FileText, Footprints, Globe, HeartPulse, History, Info, KeyRound,
  LogIn, Languages,
  Layers, Lightbulb, Link, Link2, ListTree, Network, RefreshCw, Rocket, Search,
  SearchCode, Settings, Shapes, Sparkles, Tags, TriangleAlert, Upload, Wrench, type LucideProps,
} from 'lucide-react';

const icons: Record<string, ComponentType<LucideProps>> = {
  archive: Archive,
  'book-open': BookOpen,
  boxes: Boxes,
  braces: Braces,
  'circle-check': CircleCheck,
  database: Database,
  download: Download,
  'file-pen': FilePen,
  'file-plus': FilePlus,
  'file-text': FileText,
  footprints: Footprints,
  globe: Globe,
  'heart-pulse': HeartPulse,
  history: History,
  info: Info,
  'key-round': KeyRound,
  'log-in': LogIn,
  languages: Languages,
  layers: Layers,
  lightbulb: Lightbulb,
  link: Link,
  'link-2': Link2,
  'clipboard-check': ClipboardCheck,
  'list-tree': ListTree,
  network: Network,
  'refresh-cw': RefreshCw,
  rocket: Rocket,
  search: Search,
  'search-code': SearchCode,
  settings: Settings,
  shapes: Shapes,
  sparkles: Sparkles,
  tags: Tags,
  'triangle-alert': TriangleAlert,
  upload: Upload,
  wrench: Wrench,
};

export default function DocIcon({name, className}: {name?: unknown; className?: string}): ReactNode {
  const Icon = typeof name === 'string' ? icons[name] : undefined;
  if (!Icon) {
    return null;
  }
  return <Icon className={className} size={26} strokeWidth={1.75} aria-hidden="true" />;
}
