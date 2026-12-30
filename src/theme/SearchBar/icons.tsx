/** Icons of the search box, from meilisearch-docsearch (MIT, see docsearch.css). */
import React from 'react';

type Props = {className?: string; label?: string};
const key = (label: string | undefined) => (label ? {role: 'img', 'aria-label': label} : {'aria-hidden': true});

export const Magnifier = ({className}: Props) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" aria-hidden>
    <path fill="currentColor" d="M21.71 20.29L18 16.61A9 9 0 1 0 16.61 18l3.68 3.68a1 1 0 0 0 1.42 0a1 1 0 0 0 0-1.39ZM11 18a7 7 0 1 1 7-7a7 7 0 0 1-7 7Z" />
  </svg>
);
export const Loading = ({className}: Props) => (
  <svg className={className} width="24" height="24" aria-hidden>
    <path fill="currentColor" d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8Z" />
  </svg>
);
export const Close = ({className}: Props) => (
  <svg className={className} width="20" height="20" aria-hidden>
    <path d="M10 10l5.09-5.09L10 10l5.09 5.09L10 10zm0 0L4.91 4.91 10 10l-5.09 5.09L10 10z" stroke="currentColor" fill="none" fillRule="evenodd" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Enter = ({className, label}: Props) => (
  <svg className={className} width="15" height="15" viewBox="0 0 24 24" {...key(label)}>
    <g fill="currentColor" fillRule="evenodd" clipRule="evenodd">
      <path d="M3 14a1 1 0 0 1 1-1h12a3 3 0 0 0 3-3V6a1 1 0 1 1 2 0v4a5 5 0 0 1-5 5H4a1 1 0 0 1-1-1z" />
      <path d="M3.293 14.707a1 1 0 0 1 0-1.414l4-4a1 1 0 0 1 1.414 1.414L5.414 14l3.293 3.293a1 1 0 1 1-1.414 1.414l-4-4z" />
    </g>
  </svg>
);
export const Down = ({label}: Props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" {...key(label)}>
    <path fill="currentColor" d="M12 4a1 1 0 0 1 1 1v11.586l4.293-4.293a1 1 0 0 1 1.414 1.414l-6 6a1 1 0 0 1-1.414 0l-6-6a1 1 0 1 1 1.414-1.414L11 16.586V5a1 1 0 0 1 1-1z" />
  </svg>
);
export const Up = ({label}: Props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" {...key(label)}>
    <path fill="currentColor" d="M12 4a1 1 0 0 1 .707.293l6 6a1 1 0 0 1-1.414 1.414L13 7.414V19a1 1 0 1 1-2 0V7.414l-4.293 4.293a1 1 0 0 1-1.414-1.414l6-6A1 1 0 0 1 12 4z" />
  </svg>
);
export const Esc = ({label}: Props) => (
  <svg width="15" height="15" viewBox="0 0 15 15" {...key(label)}>
    <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M13.6167 8.936c-.1065.3583-.6883.962-1.4875.962-.7993 0-1.653-.9165-1.653-2.1258v-.5678c0-1.2548.7896-2.1016 1.653-2.1016.8634 0 1.3601.4778 1.4875 1.0724M9 6c-.1352-.4735-.7506-.9219-1.46-.8972-.7092.0246-1.344.57-1.344 1.2166s.4198.8812 1.3445.9805C8.465 7.3992 8.968 7.9337 9 8.5c.032.5663-.454 1.398-1.4595 1.398C6.6593 9.898 6 9 5.963 8.4851m-1.4748.5368c-.2635.5941-.8099.876-1.5443.876s-1.7073-.6248-1.7073-2.204v-.4603c0-1.0416.721-2.131 1.7073-2.131.9864 0 1.6425 1.031 1.5443 2.2492h-2.956" />
  </svg>
);
