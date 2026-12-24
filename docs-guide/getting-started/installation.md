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

## Requirements

- [Docker](https://docs.docker.com/get-docker/) with the Docker Compose plugin
- About 4 GB of memory for a small installation (QLever takes 2 GB by default)

## Set up with the wizard

```bash
git clone https://github.com/olobase/olobase.git
cd olobase
./setup.sh
```

The wizard asks:

| Question | Default | |
|---|---|---|
| Port on this machine | `8080` | |
| Listen on | `127.0.0.1` | `0.0.0.0` to accept connections from the network. Put a reverse proxy with HTTPS in front for anything public. |
| Public address | `http://localhost:8080` | The base of every entity IRI (`{address}/entity/E42`). Choose the final address now: changing it later changes every IRI. |
| Accepted languages | all | Comma-separated BCP 47 tags, e.g. `en,tr,de`. |
| Fallback chain | `en` | Which languages labels fall back to. |
| Control panel address | none | If the control panel is served from another origin. |
| Wrong passwords before a lockout | `5` | From one address, in a row. |
| Lockout length | `5` minutes | |
| Login attempts per minute | `10` | From one address, right or wrong. |
| Admin password | — | At least 12 characters. The user name is `admin`. |

It then builds the server image (a few minutes the first time), generates
the secrets (database password, QLever token, session key), writes them to
`deploy/.env` (readable by you only, kept out of git) and starts everything.
At the end it prints the addresses:

```text
Olobase is running.
  API:          http://127.0.0.1:8080   (public address: http://localhost:8080)
  Health:       http://127.0.0.1:8080/health
  SPARQL:       http://127.0.0.1:8080/sparql
  Admin login:  user admin, the password you chose (POST /auth/login, or the control panel)
```

Afterwards, manage it with Docker Compose:

```bash
docker compose -f deploy/docker-compose.yml ps        # status
docker compose -f deploy/docker-compose.yml logs -f olobase
docker compose -f deploy/docker-compose.yml stop      # stop
docker compose -f deploy/docker-compose.yml up -d     # start
```

To change a setting, edit `deploy/.env` and run `up -d` again. To change the
admin password, see [Authentication](/api/authentication#admin-login).

The wizard refuses to run twice: if `deploy/.env` or the database volume
already exists, it stops and says why.

## Without the wizard (development)

To work on Olobase itself, run PostgreSQL and QLever in Docker and the server
from source. This needs [Rust](https://rustup.rs/) (stable, edition 2024).

```bash
docker compose -f deploy/docker-compose.yml up -d postgres qlever
```

This starts PostgreSQL on `127.0.0.1:55432` (user, password and database:
`olobase`) and QLever on `127.0.0.1:7019`. Without `deploy/.env` the compose
file uses these development credentials: never use them on a server others
can reach.

```bash
DATABASE_URL=postgres://olobase:olobase@127.0.0.1:55432/olobase \
OLOBASE_TOKENS=alice=alice-token-0123456789 \
OLOBASE_QLEVER_URL=http://127.0.0.1:7019 \
OLOBASE_QLEVER_TOKEN=dev-qlever-token-change-me \
cargo run --release -p olobase-server
```

On start, the server applies the database migrations, loads the property
cache and, because a QLever token is set, starts the sync worker. It listens
on `0.0.0.0:8080`. `OLOBASE_TOKENS` defines who may write: here `alice` with
the token `alice-token-0123456789`. See
[Configuration](../operations/configuration.md) for all settings.

## Check that it works

```bash
curl -s http://localhost:8080/health
```

```json
{"database": true, "login": true, "qlever": true, "status": "ok", "sync_lag": 0}
```

Continue with [First steps](./first-steps.md).
