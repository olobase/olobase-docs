---
title: Sync and rebuild
---

# Sync and rebuild

PostgreSQL is the source of truth; QLever is an index derived from it. This
page explains how the two are kept in step, and how to rebuild the index.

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
