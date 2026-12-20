import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

type Feature = {
  title: string;
  description: ReactNode;
  link: string;
};

const features: Feature[] = [
  {
    title: 'Structured, multilingual data',
    description: (
      <>
        Items and properties with labels in any language, statements with
        qualifiers, references and ranks, and values that are checked against
        the property's datatype.
      </>
    ),
    link: '/guide/concepts/data-model',
  },
  {
    title: 'Every edit is a revision',
    description: (
      <>
        Full history, edit summaries and optimistic locking. Concurrent edits
        never overwrite each other silently.
      </>
    ),
    link: '/guide/concepts/revisions',
  },
  {
    title: 'Standard SPARQL 1.1',
    description: (
      <>
        A read-only SPARQL endpoint backed by QLever, with an RDF vocabulary
        built on <code>rdfs</code>, <code>skos</code>, <code>schema.org</code> and
        <code> owl</code>.
      </>
    ),
    link: '/guide/sparql/querying',
  },
  {
    title: 'Headless by design',
    description: (
      <>
        A JSON REST API is the only way in. Editors, importers and extensions
        are clients of the same public API.
      </>
    ),
    link: '/api',
  },
  {
    title: 'PostgreSQL as the source of truth',
    description: (
      <>
        All writes go to PostgreSQL. The SPARQL index is derived from it and
        can be rebuilt from scratch at any time.
      </>
    ),
    link: '/guide/operations/sync-and-rebuild',
  },
  {
    title: 'Interoperable with Wikidata',
    description: (
      <>
        The data model maps losslessly to Wikibase. Link entities to Wikidata
        with external identifiers and <code>owl:sameAs</code>.
      </>
    ),
    link: '/guide/wikidata',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Documentation"
      description="Documentation for Olobase, a self-hosted knowledge graph server">
      <header className={styles.hero}>
        <div className="container">
          <div className={styles.heroInner}>
            <img className={styles.emblem} src={useBaseUrl('/img/emblem.svg')} alt="" />
            <div>
              <div className={styles.eyebrow}>Open source · Apache License 2.0</div>
              <Heading as="h1" className={styles.title}>
                A self-hosted knowledge graph server
              </Heading>
              <p className={styles.subtitle}>
                Olobase stores structured, multilingual, versioned data and
                serves it through a REST API and standard SPARQL.
              </p>
              <div className={styles.buttons}>
                <Link className="button button--primary button--lg" to="/guide/getting-started/installation">
                  Get started
                </Link>
                <Link className="button button--secondary button--lg" to="/api">
                  REST API
                </Link>
                <Link className="button button--secondary button--lg" href="https://github.com/olobase/olobase">
                  GitHub
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className={styles.features}>
        <div className="container">
          <div className="row">
            {features.map((f) => (
              <div key={f.title} className={`col col--4 ${styles.feature}`}>
                <Heading as="h3">
                  <Link to={f.link}>{f.title}</Link>
                </Heading>
                <p>{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <section className={styles.openSource}>
        <div className="container">
          <Heading as="h2">Open source, and yours to run</Heading>
          <p>
            Olobase is free and open source software under the{' '}
            <Link href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</Link>.
            Run it on your own servers, keep your data in your own PostgreSQL,
            read and change the code, and build on it — commercially too.
            There is no paid edition with features held back.
          </p>
          <div className={styles.buttons}>
            <Link className="button button--primary" href="https://github.com/olobase/olobase">
              Source code
            </Link>
            <Link className="button button--secondary" to="/guide#open-source">
              How to contribute
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
