---
title: Installation
sidebar_custom_props:
  icon: download
description: "Run Olobase, PostgreSQL and QLever on your machine."
---

# Installation

Olobase consists of three parts:

| Part | What it does |
|---|---|
| `olobase` | The server: REST API, validation, SPARQL proxy and sync worker. A single Rust binary. |
| PostgreSQL 17 | The source of truth. |
| QLever | The SPARQL engine. Optional: without it, everything except `/sparql` works. |

:::note
Until the v0.1 release, Olobase is run from source. A ready-made Docker
Compose setup that includes the server is planned for v0.1.
:::

## Requirements

- [Rust](https://rustup.rs/) (stable, edition 2024)
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose, for
  PostgreSQL and QLever

## 1. Get the source

```bash
git clone https://github.com/olobase/olobase.git
cd olobase
```

## 2. Start PostgreSQL and QLever

```bash
docker compose -f deploy/docker-compose.yml up -d
```

This starts:

- PostgreSQL on `127.0.0.1:55432` (user, password and database: `olobase`)
- QLever on `127.0.0.1:7019`. On first start it builds an empty index; the
  sync worker fills it from PostgreSQL.

Both ports are bound to `127.0.0.1` only.

:::warning
The compose file uses development credentials. Change the PostgreSQL password
and set your own `OLOBASE_QLEVER_TOKEN` before exposing anything.
:::

## 3. Run the server

```bash
DATABASE_URL=postgres://olobase:olobase@127.0.0.1:55432/olobase \
OLOBASE_TOKENS=alice=alice-token-0123456789 \
OLOBASE_QLEVER_URL=http://127.0.0.1:7019 \
OLOBASE_QLEVER_TOKEN=dev-qlever-token-change-me \
cargo run --release -p olobase-server
```

On start, the server applies the database migrations, loads the property
cache and, because a QLever token is set, starts the sync worker. It listens
on `0.0.0.0:8080`.

`OLOBASE_TOKENS` defines who may write: here a user named `alice` with the
token `alice-token-0123456789`. See [Configuration](../operations/configuration.md)
for all settings.

## 4. Check that it works

```bash
curl -s http://localhost:8080/health
```

```json
{"database": true, "qlever": true, "status": "ok", "sync_lag": 0}
```

Continue with [First steps](./first-steps.md).
