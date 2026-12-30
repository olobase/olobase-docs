---
title: Sync and rebuild
sidebar_custom_props:
  icon: refresh-cw
description: "How QLever is kept in step with PostgreSQL, and how to rebuild it."
---

# Sync and rebuild

PostgreSQL is the source of truth; QLever is an index derived from it. This
page explains how the two are kept in step, and how to rebuild the index.
To save your data, see [Backup and restore](./backup.md).

## How sync works

1. Every write saves the entity, a revision and a row in the `change_log`
   table, all in one transaction.
2. The **sync worker** reads new `change_log` rows, renders the current RDF of
   each changed entity and replaces that entity's named graph in QLever.
   Changes are sent in batches; each batch is applied atomically.
3. Only after QLever has accepted a batch does the worker record its new
   position. If anything fails in between, the batch is simply sent again:
   replaying is harmless, because the RDF is always rendered from the current
   data.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant A as olobase API
    participant P as PostgreSQL
    participant W as Sync worker
    participant Q as QLever

    C->>A: PUT /entities/E2 (base_rev 1)
    A->>P: BEGIN
    A->>P: entity, revision, terms, links
    A->>P: change_log row (seq 42)
    A->>P: COMMIT and NOTIFY
    A-->>C: 200 OK (rev 2)
    P-->>W: NOTIFY olobase_change
    W->>P: change_log rows after last_seq
    W->>P: current documents of the changed entities
    W->>Q: DELETE old graphs + INSERT DATA (one atomic request)
    Q-->>W: 200 OK
    W->>P: last_seq = 42
```

The client gets its answer at step 6, before QLever is updated: SPARQL
results may trail the REST API briefly. If the worker stops between steps 10
and 12, the same changes are sent again on the next pass.

Changes normally reach SPARQL within a second. `GET /health` shows how many
changes are still waiting:

```json
{ "database": true, "qlever": true, "status": "ok", "sync_lag": 0 }
```

## Replaying everything

To refill QLever from PostgreSQL (for example after replacing the QLever
volume), point the worker back to the start:

```bash
olobase sync-reset 0
```

The worker re-sends every entity. This is the easiest way to rebuild small
and medium installations.

## Full rebuild from a dump

For large installations, building a fresh index from a file is much faster:

```bash
# 1. Export every entity, from one consistent snapshot.
olobase dump > dump.nq
#    stderr: dump corresponds to change_log seq 123456; …

# 2. Build a QLever index from it.
qlever-index -i olobase -f dump.nq -F nq

# 3. Start QLever on the new index, then let the worker continue
#    from the position of the dump.
olobase sync-reset 123456
```

Changes made while the dump and the index were being built are applied by the
worker afterwards.

## Compaction

Incremental updates make QLever queries slightly slower over time. QLever
rebuilds its index in the background on its own (the compose file sets
`--rebuild-index-strategy automatic:…`); queries and updates keep working
meanwhile. No action from Olobase is needed.
