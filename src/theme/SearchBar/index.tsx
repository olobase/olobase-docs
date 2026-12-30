import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useHistory} from '@docusaurus/router';
import {useActivePluginAndVersion, useLatestVersion} from '@docusaurus/plugin-content-docs/client';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import type {Hit, Part} from './engine';
import {find, prepare} from './find';
import {Close, Down, Enter, Esc, Loading, Magnifier, Up} from './icons';
import './docsearch.css';
import './search.css';

/**
 * Diagrams above a heading are drawn after the page has opened and push it
 * down: brings it back for a moment, until the reader scrolls.
 */
function keepInView(hash: string): void {
  if (!hash) return;
  const id = decodeURIComponent(hash.slice(1));
  const watch = new ResizeObserver(() => document.getElementById(id)?.scrollIntoView());
  const events = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  const stop = () => {
    watch.disconnect();
    for (const e of events) window.removeEventListener(e, stop);
  };
  // Not for the key or click that opened the result.
  setTimeout(() => {
    for (const e of events) window.addEventListener(e, stop, {passive: true});
  });
  // The body itself is always as high as the window.
  watch.observe(document.getElementById('__docusaurus')!);
  setTimeout(stop, 3000);
}

function Marked({parts}: {parts: Part[]}) {
  return parts.map((p, i) =>
    p.hit ? <span key={i} className="docsearch-modal-search-hits-item--highlight">{p.text}</span> : p.text,
  );
}

function Modal({initial, onClose}: {initial: string; onClose: () => void}) {
  const history = useHistory();
  const index = useBaseUrl('/search-index.json');
  const server = useDocusaurusContext().siteConfig.customFields!.searchUrl as string;
  // The version being read; elsewhere (home page) the newest release.
  const latest = useLatestVersion('guide').name;
  const version = useActivePluginAndVersion()?.activeVersion?.name ?? latest;
  const [query, setQuery] = useState(initial);
  const [hits, setHits] = useState<Hit[]>();
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const asked = query.trim();

  useEffect(() => {
    prepare(server, index);
    const before = document.activeElement as HTMLElement | null;
    input.current?.focus();
    document.body.classList.add('docsearch--active');
    const height = () => box.current?.style.setProperty('--docsearch-vh', `${window.innerHeight / 100}px`);
    height();
    window.addEventListener('resize', height);
    return () => {
      document.body.classList.remove('docsearch--active');
      window.removeEventListener('resize', height);
      before?.focus({preventScroll: true});
    };
  }, [server, index]);

  useEffect(() => {
    const outdated = new AbortController();
    setFailed(false);
    if (!asked) {
      setHits(undefined);
      return undefined;
    }
    find(asked, version, server, index, outdated.signal).then(
      (found) => {
        if (outdated.signal.aborted) return;
        // Results of one part of the documentation stand together.
        const order = [...new Set(found.map((h) => h.area))];
        setHits(order.flatMap((area) => found.filter((h) => h.area === area)));
        setActive(0);
      },
      () => !outdated.signal.aborted && setFailed(true),
    );
    return () => outdated.abort();
  }, [asked, version, server, index]);

  const open = (hit: Hit) => {
    onClose();
    history.push(hit.url);
    keepInView(new URL(hit.url, window.location.href).hash);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Tab') {
      // Stays in the box.
      const all = [...box.current!.querySelectorAll<HTMLElement>('input, a[href], button')].filter((x) => x.checkVisibility({visibilityProperty: true}));
      const end = e.shiftKey ? all[0] : all.at(-1);
      if (document.activeElement === end) {
        e.preventDefault();
        (e.shiftKey ? all.at(-1) : all[0])?.focus();
      }
    }
    if (e.target !== input.current || !hits?.length) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
      setActive(next);
      document.getElementById(`docsearch-hit-item-${next}`)?.scrollIntoView({block: next ? 'nearest' : 'center'});
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(hits[active].url, '_blank', 'noopener');
      else open(hits[active]);
    }
  };

  const areas = [...new Set(hits?.map((h) => h.area))];
  return (
    <div
      ref={box}
      className="docsearch-modal-container"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={onKeyDown}>
      <div className="docsearch-modal" role="dialog" aria-modal aria-label="Search">
        <header className="docsearch-modal-search-container">
          <form className="docsearch-modal-search-input-form" role="search" onSubmit={(e) => e.preventDefault()}>
            {asked && !hits && !failed ? (
              <Loading className="docsearch-modal-search-input-icon docsearch-modal-search-input-loading-icon" />
            ) : (
              <Magnifier className="docsearch-modal-search-input-icon" />
            )}
            <input
              ref={input}
              type="search"
              className="docsearch-modal-search-input"
              placeholder="Search"
              aria-label="Search the documentation"
              autoComplete="off"
              spellCheck={false}
              role="combobox"
              aria-expanded={!!hits?.length}
              aria-controls="docsearch-hits"
              aria-activedescendant={hits?.length ? `docsearch-hit-item-${active}` : undefined}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              className="docsearch-modal-search-input-reset"
              style={query ? undefined : {visibility: 'hidden'}}
              title="Clear the query"
              aria-label="Clear the query"
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}>
              <Close className="docsearch-modal-search-input-reset-icon" />
            </button>
          </form>
          <button type="button" className="docsearch-modal-search-cancel-btn" onClick={onClose}>
            Cancel
          </button>
        </header>
        <main className="docsearch-modal-search-hits-container" id="docsearch-hits">
          {failed ? (
            <div className="docsearch-modal-error" role="alert">
              <p className="docsearch-modal-title">Search is not available right now.</p>
            </div>
          ) : !hits ? (
            <div className="docsearch-modal-empty-query" />
          ) : !hits.length ? (
            <div className="docsearch-modal-no-search-hits" role="status">
              <p className="docsearch-modal-title">No results for "{asked}"</p>
            </div>
          ) : (
            areas.map((area) => (
              <section key={area}>
                <div className="docsearch-modal-search-hits-category">{area}</div>
                <ul role="listbox" aria-label={area}>
                  {hits.map((hit, i) =>
                    hit.area !== area ? null : (
                      <li
                        key={hit.url}
                        id={`docsearch-hit-item-${i}`}
                        role="option"
                        aria-selected={i === active}
                        className={`docsearch-modal-search-hits-item${i === active ? ' docsearch-modal-search-hits-item--active' : ''}`}
                        onMouseMove={() => i !== active && setActive(i)}>
                        <a
                          href={hit.url}
                          onClick={(e) => {
                            if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                            e.preventDefault();
                            open(hit);
                          }}>
                          <span className="docsearch-modal-search-hits-item-text-container">
                            <p className="docsearch-modal-search-hits-item-title">
                              <Marked parts={hit.page} />
                              {hit.path.map((p, n) => (
                                <React.Fragment key={n}>
                                  {n ? ' › ' : ' | '}
                                  <Marked parts={p} />
                                </React.Fragment>
                              ))}
                            </p>
                            <p className="docsearch-modal-search-hits-item-text">
                              <Marked parts={hit.text} />
                            </p>
                          </span>
                          <span className="docsearch-modal-search-hits-item-trailing-icon-container" aria-hidden>
                            <Enter />
                          </span>
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              </section>
            ))
          )}
        </main>
        <footer className="docsearch-modal-footer">
          <ul className="docsearch-modal-footer-commands">
            <li>
              <kbd className="docsearch-modal-footer-commands-key"><Enter label="Enter key" /></kbd>
              <span className="docsearch-modal-footer-commands-label">to select</span>
            </li>
            <li>
              <kbd className="docsearch-modal-footer-commands-key"><Down label="Arrow down" /></kbd>
              <kbd className="docsearch-modal-footer-commands-key"><Up label="Arrow up" /></kbd>
              <span className="docsearch-modal-footer-commands-label">to navigate</span>
            </li>
            <li>
              <kbd className="docsearch-modal-footer-commands-key"><Esc label="Escape key" /></kbd>
              <span className="docsearch-modal-footer-commands-label">to close</span>
            </li>
          </ul>
        </footer>
      </div>
    </div>
  );
}

/** The search box in the navbar. Opens with Ctrl+K (⌘K), S or /. */
export default function SearchBar(): React.JSX.Element {
  const [initial, setInitial] = useState<string>();
  const [apple, setApple] = useState(false);
  const isOpen = initial !== undefined;
  const open = () => setInitial(window.getSelection()?.toString().trim().slice(0, 80) ?? '');

  useEffect(() => setApple(/mac|iphone|ipad/i.test(navigator.platform)), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      const typing = on.isContentEditable || /^(input|select|textarea)$/i.test(on.tagName);
      const k = e.key.toLowerCase();
      const hot = apple ? e.metaKey : e.ctrlKey;
      const combined = k === 'k' && hot && !e.shiftKey && !e.altKey;
      const single = (k === 's' || k === '/') && !typing && !isOpen && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (combined || single || (k === 'escape' && isOpen)) {
        e.preventDefault();
        if (isOpen) setInitial(undefined);
        else open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, apple]);

  return (
    <>
      <button type="button" className="docsearch-btn" aria-label="Search the documentation" onClick={open}>
        <span className="docsearch-btn-icon-container"><Magnifier className="docsearch-modal-btn-icon" /></span>
        <span className="docsearch-btn-placeholder"> Search </span>
        <span className="docsearch-btn-keys">
          <kbd className="docsearch-btn-key">{apple ? '⌘' : 'Ctrl'}</kbd>
          <kbd className="docsearch-btn-key">K</kbd>
        </span>
      </button>
      {isOpen && createPortal(<Modal initial={initial} onClose={() => setInitial(undefined)} />, document.body)}
    </>
  );
}
