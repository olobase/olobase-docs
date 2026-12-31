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

It asks for the addresses, the languages and the control panel first. The
value in brackets is the default: press Enter to take it.

![The wizard's first questions: server, languages and control panel, each with its default in brackets](../img/setup/setup-1-questions.png)

Then it compares the search engines, so you can pick one that suits your
project. PostgreSQL is the default.

![The wizard's comparison table of PostgreSQL, QLever and OpenSearch, and the question for the search engine](../img/setup/setup-2-search-engine.png)

The last questions are about a reverse proxy, the admin account and login
protection. The password is not shown while you type.

![The wizard's questions about a reverse proxy, the admin password and login protection](../img/setup/setup-3-admin.png)

All questions:

| Question | Default | |
|---|---|---|
| Port on this machine | `8080` | |
| Listen on | `127.0.0.1` | `0.0.0.0` to accept connections from the network. Put a reverse proxy with HTTPS in front for anything public. |
| Public address | `http://localhost:8080` | The base of every entity IRI (`{address}/entity/E42`). Choose the final address now: changing it later changes every IRI. |
| Accepted languages | all | Comma-separated BCP 47 tags, e.g. `en,tr,de`. |
| Fallback chain | `en` | Which languages labels fall back to. |
| Install the control panel | yes | The wiki-like web interface, in its own container. |
| Panel port | `8081` | |
| Panel address | `http://localhost:8081` | As browsers reach it; allowed to call the API (CORS) automatically. An address with a path, like `https://example.org/olobase`, works too: see [Under a path of your site](#under-a-path-of-your-site). |
| API address | `http://localhost:8080` | As browsers reach it; the panel connects here. |
| Search engine | `postgres` | The wizard shows what `postgres`, `qlever` (experimental) and `opensearch` can do and the project size each suits. The other two add a container. You can change it later, see [Search engines](../operations/search-engines.md). |
| Trusted proxies | none | Addresses or networks (`10.0.0.0/8`) of a reverse proxy in front of olobase, see [Behind a reverse proxy](#behind-a-reverse-proxy). |
| Admin password | — | At least 12 characters. The user name is `admin`. |
| Wrong passwords before a lockout | `5` | From one address, in a row. |
| Lockout length | `5` minutes | |
| Login attempts per minute | `10` | From one address, right or wrong. |

It then downloads the images of the server and, if chosen, the panel, generates
the secrets (database password, QLever token, session key), writes them to
`deploy/.env` (readable by you only, kept out of git) and starts everything.
At the end it prints the addresses:

![The wizard's last screen: Olobase is running, with the addresses of the API, the panel and SPARQL](../img/setup/setup-4-finished.png)

Afterwards, manage it with Docker Compose:

```bash
docker compose -f deploy/docker-compose.yml ps        # status
docker compose -f deploy/docker-compose.yml logs -f olobase
docker compose -f deploy/docker-compose.yml stop      # stop
docker compose -f deploy/docker-compose.yml up -d     # start
```

To change a setting, edit `deploy/.env` and run `up -d` again.

### Before you enter data

Two settings are hard to change once there is data:

- **The public address** (`OLOBASE_BASE_IRI`), which the wizard asks for: it is
  part of every entity IRI.
- **The type property** (`OLOBASE_TYPE_PROPERTY`): the property that says what
  an item is, for example "Berlin `instance_of` city".
  [Schemas](../concepts/schemas.md#the-type-property) select items by it. The
  wizard does not ask for it and uses `instance_of`, which suits most projects.

To use another key, such as `is_a`, set it in `deploy/.env` (with Docker Compose from version 0.4.3) and
run `up -d` again, before you create the first schema:

```bash
OLOBASE_TYPE_PROPERTY=is_a
```

You do not have to create the property yourself: the first schema does.

[Configuration](../operations/configuration.md) explains this and every other
setting in detail.

### Behind a reverse proxy

For anything public, put a reverse proxy with HTTPS in front of the API and
the panel. Then every connection reaches olobase from the proxy, and the login protection would count all clients as one. List the
proxy's addresses in `OLOBASE_TRUSTED_PROXIES` (the wizard asks for them):
olobase then takes the client's address from the `X-Forwarded-For` header the
proxy sets. The header is ignored on connections from anywhere else, so
clients cannot choose their own address.

The proxy is also what gives browsers HTTP/2. An example for
[Caddy](https://caddyserver.com/docs/install) (2.11.9 or newer; earlier
versions have known security problems) on the same machine, in
`/etc/caddy/Caddyfile`:

```text
{
    servers {
        protocols h1 h2
        timeouts {
            read_body 10m
        }
    }
}

data.example.org {
    reverse_proxy 127.0.0.1:8080
}

panel.example.org {
    reverse_proxy 127.0.0.1:8081
}
```

Caddy gets the HTTPS certificates and renews them, redirects HTTP
to HTTPS and sets `X-Forwarded-For`. Both names must point to the machine, and
ports 80 and 443 must be reachable. olobase compresses its responses itself,
so Caddy needs no `encode` for it.

To keep it safe:

- **Update Caddy** when a new version comes out: it is the part that faces the
  internet. Check yours with `caddy version`.
- **Slow uploads** end after 10 minutes (`read_body`), so nobody can hold
  connections open with them. Raise it if you send large batches over a slow
  line. Long answers are not cut off.
- **HTTP/3 is off** (`protocols h1 h2`): Olobase does not need it, and the
  firewall can keep UDP port 443 closed.
- **Leave Caddy's admin API on `localhost:2019`**, its default. Whoever reaches
  it can change the whole configuration. In a container, do not publish that
  port.
- **Do not protect single paths in the proxy** (`forward_auth`, `basic_auth`
  for some paths). Olobase checks who may write itself, and different
  spellings of a path can slip past such rules. To close the whole server to
  the public, use a firewall or a VPN.

If Caddy and olobase run on the machine itself, set
`OLOBASE_TRUSTED_PROXIES=127.0.0.1`.

If olobase runs in Docker, it does not see the proxy as `127.0.0.1` but as
the Docker network's gateway, for example `172.18.0.1`. List that address or
network instead.

Set `OLOBASE_API_URL` and the panel address to the public HTTPS addresses, and
`OLOBASE_CORS_ORIGINS` to the panel's. To change the
admin password, see [Authentication](/api/authentication#admin-login).

### Under a path of your site

A name of its own (`panel.example.org`) is the simplest and safest place for
the panel. If you cannot add one, the panel and the API can also run under
paths of a site you already have: `https://example.org/olobase/` and
`https://example.org/olobase-api/`.

:::warning

Under a path, the panel shares its browser storage with the whole site. Any
script on `example.org`, for example from a vulnerable WordPress plugin, can
read the session of someone signed in to Olobase and edit in their name. Do
this only on a site whose scripts you trust.

:::

In the wizard, answer `https://example.org/olobase` for the panel address and
`https://example.org/olobase-api` for the API address. In an existing
installation, set this in `deploy/.env` and run `up -d` again:

```bash
OLOBASE_PANEL_PATH=/olobase/
OLOBASE_API_URL=https://example.org/olobase-api
OLOBASE_PUBLIC_URL=https://example.org/olobase-api
OLOBASE_CORS_ORIGINS=https://example.org
```

The proxy takes the path away before it passes a request on. With Caddy,
inside the block of your site:

```text
example.org {
    redir /olobase /olobase/
    handle_path /olobase/* {
        reverse_proxy 127.0.0.1:8081
    }
    handle_path /olobase-api/* {
        reverse_proxy 127.0.0.1:8080
    }
    handle {
        # your site, as before
    }
}
```

With Nginx, inside the `server` block of your site (the slash at the end of
`proxy_pass` is what takes the path away):

```text
location /olobase/ {
    proxy_pass http://127.0.0.1:8081/;
}

location /olobase-api/ {
    proxy_pass http://127.0.0.1:8080/;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    client_max_body_size 64m;
    proxy_read_timeout 5m;
}
```

Sign-in providers need the redirect URI with the path. The panel's
**Settings → Sign-in providers** page shows the right one.

The wizard refuses to run twice: if `deploy/.env` or the database volume
already exists, it stops and says why.

### A second installation on the same machine

To try the wizard next to an existing installation, use another folder, another
name and other ports:

```bash
git clone https://github.com/olobase/olobase.git olobase-trial
cd olobase-trial
COMPOSE_PROJECT_NAME=olobase-trial POSTGRES_HOST_PORT=55433 \
  QLEVER_HOST_PORT=7029 QLEVER_SEARCH_HOST_PORT=7030 ./setup.sh
```

Answer `8090` for the port and `8091` for the panel port. OpenSearch always
uses port `9200`, so only one installation can run it unless you set
`OPENSEARCH_HOST_PORT` in `deploy/.env`.

To remove the trial **with all its data**, name it explicitly:

```bash
docker compose -p olobase-trial -f deploy/docker-compose.yml --profile '*' down -v
```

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
