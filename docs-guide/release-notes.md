---
title: Release notes
sidebar_custom_props:
  icon: file-text
description: "What changed in each Olobase release, and how to upgrade."
---

# Release notes

## 0.2.0 · Control panel

People who do not know the API can now find an entity in the browser, edit it
comfortably, and see their change in the history and as a diff.

### Server

- **Revision diffs.** `GET /entities/{id}/diff?from=&to=` compares any two
  revisions. See [History and diffs](/api/entities/history).
- **Revert.** `POST /entities/{id}/revert` brings back the content of an
  earlier revision as a new revision; nothing in the history is lost.
- **Three-way merge.** When two people edit the same entity, changes to
  different parts are merged. `409 edit_conflict` is returned only for real
  conflicts, with a `conflicts` list and the `merged` document.
- **Sign-in.** People sign in through Google, ORCID, GitHub or any OpenID
  Connect provider, and become members (editor or admin, active, pending or
  disabled). Olobase still stores no passwords. See
  [Sign-in providers](/guide/operations/sign-in-providers).
- **API keys**, created and revoked by admins, next to the static tokens of
  the configuration.
- **Search by type:** `GET /search?type=…`.
- **For query editors:** `GET /labels`, `GET /sparql/prefixes` and
  `GET /sparql/model`. See [Labels](/api/labels) and [SPARQL](/api/sparql).
- **Quantity value nodes in RDF.** A quantity's unit and bounds are now in
  the RDF, on a value node (`obvn:`, `obqn:`, `obrn:`). The simple values
  stay plain decimals. See
  [RDF vocabulary](/guide/sparql/rdf-vocabulary#quantity-value-nodes).
- `OLOBASE_TRUSTED_PROXIES`: client addresses from `X-Forwarded-For` are
  trusted only from these proxies.

### Control panel

- Revision diffs as a table, comparison of any two revisions, revert with a
  preview.
- Edit conflicts are resolved by choosing a side for each conflicting part.
- Item forms built from the schemas that apply to the item: expected fields,
  qualifiers, and suggestions limited to the target types. Schemas are edited
  in a form; JSON is optional.
- Value inputs: a map for coordinates, quantities with units (those already
  used by the property first), and dates by precision with BCE and Julian
  dates.
- A SPARQL query page: syntax highlighting, completion of prefixes, property
  keys, entities and values found in the data, hover information and
  warnings. The map tiles are configurable (`OLOBASE_MAP_TILES`).
- Settings: members (with a bell for members waiting for approval), sign-in
  providers with templates, and API keys.
- A light and a dark theme, and a Docker image that serves the panel.

### Upgrading from 0.1

1. Update the server and the panel. Database migrations run when the server
   starts.
2. Refill QLever once, because the RDF of quantities changed:

   ```bash
   olobase sync-reset 0
   ```

   See [Sync and rebuild](/guide/operations/sync-and-rebuild).

The REST API is backwards compatible: clients that handle `409` keep working
unchanged.

## 0.1.0 · Headless core

The first release: data model and validation, PostgreSQL storage, the REST
API (entities, history, search, lookup by external ID), revisions with
optimistic locking, synchronisation to QLever and read-only SPARQL, schemas,
RDF output (Turtle, N-Triples, RDF/XML, JSON-LD), a basic control panel and
Docker Compose deployment.
