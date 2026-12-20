---
slug: /
title: What is Olobase?
sidebar_label: Introduction
---

# What is Olobase?

Olobase is a self-hosted **knowledge graph server**. It stores structured,
multilingual, versioned data about things (people, places, works, concepts)
and the relationships between them, and serves that data through a **JSON REST
API** and a standard **SPARQL 1.1** endpoint.

Its data model follows the ideas of [Wikibase](https://wikiba.se/), the
software behind Wikidata: items and properties, statements with qualifiers and
references, ranks, and labels in many languages. Olobase is an independent
implementation; it shares no code with Wikibase or MediaWiki.

## How it fits together

```text
             clients: editor, importers, scripts, extensions
                 │                                   │
            REST API (JSON)                     SPARQL 1.1
                 │                                   │
        ┌────────▼───────────────────────────────────▼──────┐
        │                     olobase                       │
        │   validation · revisions · outbox · sync worker   │
        └────────┬───────────────────────────────────┬──────┘
                 │ all writes                        │ derived index
           ┌─────▼──────┐     change_log       ┌─────▼─────┐
           │ PostgreSQL ├─────────────────────►│  QLever   │
           └────────────┘                      └───────────┘
```

- **PostgreSQL is the source of truth.** Every write goes there, in one
  transaction, and creates a revision.
- **QLever answers SPARQL queries.** It is a derived index: a sync worker
  keeps it up to date from PostgreSQL, and it can be rebuilt from scratch at
  any time.
- **The server is headless.** There is no built-in user interface. An editor
  and other tools are separate clients of the public API.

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

## Where to go next

- [Installation](./getting-started/installation.md): run Olobase locally.
- [First steps](./getting-started/first-steps.md): create a property and an
  item, then query them.
- [Data model](./concepts/data-model.md): the concepts behind the API.
- [REST API reference](/api).
