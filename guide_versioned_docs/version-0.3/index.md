---
slug: /
title: What is Olobase?
sidebar_label: Introduction
sidebar_custom_props:
  icon: info
---

# What is Olobase?

Olobase is an open source, self-hosted **knowledge graph server**. It stores structured,
multilingual, versioned data about things (people, places, works, concepts)
and the relationships between them, and serves that data through a **JSON REST
API** and a standard **SPARQL 1.1** endpoint.

Its data model follows the ideas of [Wikibase](https://wikiba.se/), the
software behind Wikidata: items and properties, statements with qualifiers and
references, ranks, and labels in many languages. Olobase is an independent
implementation; it shares no code with Wikibase or MediaWiki.

## How it fits together

```mermaid
flowchart TB
    clients["<b>Clients</b><br/>control panel · importers<br/>scripts · extensions"]

    subgraph olobase["olobase"]
        direction LR
        api["<b>REST API</b><br/>validation · revisions"]
        sparql["<b>/sparql</b><br/>read-only"]
        worker["<b>sync worker</b>"]
    end

    pg[("<b>PostgreSQL</b><br/>source of truth")]
    ql[("<b>QLever</b><br/>SPARQL index")]

    clients -- "JSON: read & write" --> api
    clients -- "SPARQL 1.1" --> sparql
    api -- "every write<br/>+ revision + change_log" --> pg
    pg -- "change_log" --> worker
    worker -- "SPARQL Update" --> ql
    sparql -- "query" --> ql

    classDef store fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    classDef derived fill:#FFF4D1,stroke:#B98900,stroke-width:2px,stroke-dasharray:5 4,color:#1B1B1D
    class pg store
    class ql derived
```

- **PostgreSQL is the source of truth.** Every write goes there, in one
  transaction, and creates a revision.
- **QLever answers SPARQL queries.** It is a derived index: a sync worker
  keeps it up to date from PostgreSQL, and it can be rebuilt from scratch at
  any time.
- **The server is headless.** There is no built-in user interface. The
  control panel and other tools are separate clients of the public API.

## Key properties

- **Validated data.** Every value is checked against its property's datatype,
  and every referenced entity must exist. Errors are reported all at once,
  each with its path in the document.
- **History.** Every edit creates a revision with an author and an optional
  summary. Concurrent edits are detected with optimistic locking.
- **Multilingual.** Labels, descriptions and aliases in any
  [BCP 47](https://www.rfc-editor.org/info/bcp47) language, with
  language-aware normalisation (Turkish `I`/`ı`, Greek final sigma, …).
- **Standards.** SPARQL 1.1 and an RDF vocabulary built on `rdfs`, `skos`,
  `schema.org`, `owl` and GeoSPARQL. No engine-specific extensions.
- **No user table.** Identity stays with an external provider; Olobase only
  verifies it.

## Open source

Olobase is free and open source software, licensed under the
[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

- **Use it for anything**, including commercial services, without fees or
  permission.
- **Own your data.** Olobase runs on your servers, and all data lives in your
  own PostgreSQL database in documented, open formats (JSON and RDF). There is
  no lock-in: you can export everything at any time.
- **No hidden edition.** Every feature is in the open source code.
- **Built on open source**: PostgreSQL, QLever, Rust and the open standards
  SPARQL and RDF.

### Contributing

Contributions are welcome: bug reports, ideas, documentation and code.

| Repository | |
|---|---|
| [olobase/olobase](https://github.com/olobase/olobase) | The server |
| [olobase/olobase-docs](https://github.com/olobase/olobase-docs) | This documentation; every page has an *Edit this page* link |
| [olobase/olobase-brand](https://github.com/olobase/olobase-brand) | Logo and brand guide |

Report bugs and propose features in the
[issue tracker](https://github.com/olobase/olobase/issues).

## Where to go next

- [Installation](./getting-started/installation.md): run Olobase locally.
- [First steps](./getting-started/first-steps.md): create a property and an
  item, then query them.
- [Data model](./concepts/data-model.md): the concepts behind the API.
- [REST API reference](/api).
