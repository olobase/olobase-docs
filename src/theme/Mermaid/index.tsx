/**
 * Swizzled from @docusaurus/theme-mermaid (3.10.2) to pass a per-colour-mode
 * Mermaid configuration, and to render without races.
 *
 * Mermaid writes colours straight into the SVG, so CSS cannot recolour it
 * reliably. In dark mode the diagrams therefore use Mermaid's `base` theme
 * with the Olobase palette (grey boxes, yellow borders, light text); light
 * mode keeps the `neutral` theme from docusaurus.config.ts. Both themes share
 * font and spacing, so diagrams have the same size in both modes.
 */
import React, {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import ErrorBoundary from '@docusaurus/ErrorBoundary';
import {ErrorBoundaryErrorMessageFallback, useColorMode} from '@docusaurus/theme-common';
import {MermaidContainerClassName, useMermaidConfig} from '@docusaurus/theme-mermaid/client';
import type {MermaidConfig, RenderResult} from 'mermaid';
import type {Props} from '@theme/Mermaid';

import styles from './styles.module.css';

const grey = '#2e2e2e';
const greyDark = '#232323';
const greyLabel = '#3d3d3d';
const yellow = '#edbd2b';
const yellowDim = '#b98900';
const line = '#a8a8a8';
const text = '#e8e8e8';

/** Olobase palette for Mermaid's `base` theme on a dark page. */
const darkThemeVariables = {
  darkMode: true,
  background: '#1b1b1d',
  fontFamily: "'Space Grotesk', system-ui, sans-serif",

  primaryColor: grey,
  primaryTextColor: text,
  primaryBorderColor: yellow,
  secondaryColor: greyDark,
  secondaryTextColor: text,
  secondaryBorderColor: yellowDim,
  tertiaryColor: greyDark,
  tertiaryTextColor: text,
  tertiaryBorderColor: yellowDim,
  lineColor: line,
  textColor: text,

  // flowchart
  nodeBorder: yellow,
  nodeTextColor: text,
  mainBkg: grey,
  clusterBkg: greyDark,
  clusterBorder: yellowDim,
  titleColor: yellow,
  edgeLabelBackground: greyLabel,

  // sequence diagrams
  actorBkg: grey,
  actorBorder: yellow,
  actorTextColor: text,
  actorLineColor: '#5a5a5a',
  signalColor: line,
  signalTextColor: text,
  labelBoxBkgColor: grey,
  labelBoxBorderColor: yellow,
  labelTextColor: text,
  loopTextColor: text,
  noteBkgColor: greyLabel,
  noteBorderColor: yellowDim,
  noteTextColor: text,
  activationBkgColor: greyLabel,
  activationBorderColor: yellow,
  sequenceNumberColor: '#1b1b1d',
};

function useOlobaseMermaidConfig() {
  const {colorMode} = useColorMode();
  const config = useMermaidConfig();
  return useMemo(
    () =>
      colorMode === 'dark'
        ? {...config, theme: 'base' as const, themeVariables: darkThemeVariables}
        : config,
    [colorMode, config],
  );
}

/*
 * Rendering. On a reload in dark mode, the page first renders with the light
 * configuration and right after with the dark one (the colour mode is only
 * known after hydration). Upstream, whichever render finishes last wins, so a
 * dark page could show a light diagram. Here:
 *
 * - all renders go through one queue: Mermaid's configuration is a global
 *   singleton (`initialize`), so two renders must never interleave;
 * - a render whose effect was cleaned up (config changed, unmounted) is
 *   discarded.
 */
let queue: Promise<unknown> = Promise.resolve();
let counter = 0;

function renderQueued(text: string, config: MermaidConfig): Promise<RenderResult> {
  const id = `mermaid-svg-${++counter}`;
  const run = async () => {
    const mermaid = (await import('mermaid')).default;
    mermaid.initialize(config);
    try {
      return await mermaid.render(id, text);
    } catch (e) {
      // Mermaid leaves an error SVG in the DOM.
      document.querySelector(`#d${id}`)?.remove();
      throw e;
    }
  };
  const result = queue.then(run, run);
  queue = result.catch(() => undefined);
  return result;
}

function useRenderResult(text: string, config: MermaidConfig): RenderResult | null {
  const [result, setResult] = useState<RenderResult | null>(null);
  useEffect(() => {
    let current = true;
    renderQueued(text, config)
      .then((r) => current && setResult(r))
      .catch((e) => {
        if (current) {
          // Hand the error to the error boundary.
          setResult(() => {
            throw e;
          });
        }
      });
    return () => {
      current = false;
    };
  }, [text, config]);
  return result;
}

function MermaidRenderResult({renderResult}: {renderResult: RenderResult}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      renderResult.bindFunctions?.(ref.current);
    }
  }, [renderResult]);
  return (
    <div
      ref={ref}
      className={`${MermaidContainerClassName} ${styles.container}`}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{__html: renderResult.svg}}
    />
  );
}

function MermaidRenderer({value}: Props) {
  const config = useOlobaseMermaidConfig();
  const renderResult = useRenderResult(value, config as MermaidConfig);
  if (renderResult === null) {
    return null;
  }
  return <MermaidRenderResult renderResult={renderResult} />;
}

export default function Mermaid(props: Props): ReactNode {
  return (
    <ErrorBoundary fallback={(params) => <ErrorBoundaryErrorMessageFallback {...params} />}>
      <MermaidRenderer {...props} />
    </ErrorBoundary>
  );
}
