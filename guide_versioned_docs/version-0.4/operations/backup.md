---
title: Backup and restore
sidebar_custom_props:
  icon: archive
description: "What to save, how to save it, and how to get it back."
---

# Backup and restore

Two things are enough to bring an installation back:

- **The PostgreSQL database.** It holds everything: entities, all revisions,
  members, settings and API keys.
- **`deploy/.env`**, the settings and secrets. Without its
  `OLOBASE_SECRET_KEY`, the client secrets of sign-in providers and the AI keys
  in the database cannot be read and have to be entered again. Its
  `OLOBASE_BASE_IRI` is part of every address in the RDF.

QLever and the search index need no backup. They are built from PostgreSQL;
see [Sync and rebuild](./sync-and-rebuild.md).

The commands on this page are for the installation with Docker Compose. Run them in
the folder of the olobase repository.

## Make a backup

```bash
docker compose -f deploy/docker-compose.yml exec -T postgres \
  pg_dump -U olobase -Fc olobase > olobase-$(date +%F).dump
cp deploy/.env olobase-$(date +%F).env
```

Olobase keeps running meanwhile. The file holds the state of the moment when
`pg_dump` started.

- **Copy both files to another machine.** A backup on the same disk is lost
  with it.
- **Keep them private.** They contain secrets and the email addresses of members. Store the
  `.env` file apart from the database file if you can.
- **Write down the version** of Olobase, for example with `git describe --tags`.
- **Repeat it regularly**, and before every upgrade.

An export with `olobase dump` is not a backup: it has the current entities as
RDF, without revisions, members and settings.

## Restore on a new machine

1. Get the same version of Olobase, and put the saved settings back:

   ```bash
   git clone https://github.com/olobase/olobase.git && cd olobase
   git checkout v0.4.2        # the version you wrote down
   cp /path/to/olobase-2026-12-30.env deploy/.env
   ```

2. Start PostgreSQL alone, and load the backup into the empty database:

   ```bash
   docker compose -f deploy/docker-compose.yml up -d --wait postgres
   docker compose -f deploy/docker-compose.yml exec -T postgres \
     pg_restore -U olobase -d olobase --exit-on-error \
     < /path/to/olobase-2026-12-30.dump
   ```

3. Tell Olobase to fill QLever from the start, then start everything:

   ```bash
   docker compose -f deploy/docker-compose.yml \
     run --rm --no-deps olobase sync-reset 0
   docker compose -f deploy/docker-compose.yml up -d
   ```

SPARQL is complete when `sync_lag` in `GET /health` is `0`. With a search
engine other than PostgreSQL, also run
[`olobase search reindex`](./search-engines.md#index-commands).

A newer version of Olobase can read the backup too: it updates the database when it
starts. An older one cannot.

## Go back to a backup in the same place

:::warning

This deletes everything that was changed since the backup. Make a backup of
the current state first.

:::

```bash
C="docker compose -f deploy/docker-compose.yml"

$C stop olobase qlever
$C exec -T postgres dropdb -U olobase olobase
$C exec -T postgres createdb -U olobase olobase
$C exec -T postgres pg_restore -U olobase -d olobase --exit-on-error \
  < olobase-2026-12-30.dump

# QLever still has the newer data: empty it and fill it again.
$C rm -f qlever
docker volume rm olobase_qlever
$C run --rm --no-deps olobase sync-reset 0
$C up -d
```

`olobase_qlever` starts with the project name; if yours differs, `docker volume ls`
shows it. As above, run `olobase search reindex` if you use another search
engine.

To undo a change to a single item, you need no backup: open its **History**
and [revert it](../concepts/revisions.md).

## Try it

A backup is only as good as its restore. Try it now and then on another
machine, and compare the number of items.
