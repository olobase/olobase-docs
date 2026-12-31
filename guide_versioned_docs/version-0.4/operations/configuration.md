---
title: Configuration
sidebar_custom_props:
  icon: settings
description: "Every setting explained: what it does, an example, and what happens when you change it later."
---

# Configuration

Olobase is configured with environment variables. This page explains each one:
what it does, its default, an example, and what happens when you change it
later.

## How to change a setting

With Docker Compose, the settings are in **`deploy/.env`**, one `NAME=value`
per line. The [setup wizard](../getting-started/installation.md#set-up-with-the-wizard)
writes this file. To change a setting, edit the line, or add it if it is
missing:

```bash
OLOBASE_LANGUAGES=en,de,tr
```

Then apply it, in the folder of the olobase repository:

```bash
docker compose -f deploy/docker-compose.yml up -d
```

This restarts only the containers whose settings changed. `docker compose
restart` is not enough: it keeps the old settings.

- An empty value (`OLOBASE_LANGUAGES=`) means the default.
- If a value is not valid, the server does not start and says why. Look at the
  log: `docker compose -f deploy/docker-compose.yml logs olobase` shows, for
  example, `configuration error: OLOBASE_SESSION_TTL: expected seconds, between 300 and 2592000 (30 days)`.
- `deploy/.env` contains passwords and keys. Do not share it, and keep a copy
  in your [backup](./backup.md).

Without Docker, set the variables in the environment of the `olobase` process.

:::note
With Docker Compose, `OLOBASE_TYPE_PROPERTY`, `OLOBASE_SUBTYPE_PROPERTY`,
`OLOBASE_CREATE_PROPERTIES`, `OLOBASE_SESSION_TTL`, `OLOBASE_SPARQL_TIMEOUT` and
`OLOBASE_SEARCH_INDEX` take effect in `deploy/.env` from version 0.4.3 on.
:::

## Which settings matter most?

Most installations need only what the wizard asks. Decide on these **before you
enter data**, because changing them later is hard:

| Setting | Why |
|---|---|
| [`OLOBASE_BASE_IRI`](#olobase_base_iri) | Part of the address of every entity. |
| [`OLOBASE_TYPE_PROPERTY`](#olobase_type_property) | Schemas find items by this property. |
| [`OLOBASE_SUBTYPE_PROPERTY`](#olobase_subtype_property) | Schemas find subtypes by this property. |

Never lose [`OLOBASE_SECRET_KEY`](#olobase_secret_key). Everything else can be
changed at any time.

## Data model

### `OLOBASE_BASE_IRI`

**Default:** `http://localhost:8080`

The beginning of every address (IRI) in the RDF data. With

```bash
OLOBASE_BASE_IRI=https://data.example.org
```

the item E42 is `https://data.example.org/entity/E42` in SPARQL results and
exports. Use an address that you will keep for years, ideally the one where the
API is reachable. Other people may store these addresses.

**Changing it later** gives every entity a new address: links from outside and
saved SPARQL queries with full addresses stop working. Your data in PostgreSQL
is not affected, but QLever still holds the old addresses. Empty it and
[fill it again](./sync-and-rebuild.md#replaying-everything).

### `OLOBASE_TYPE_PROPERTY`

**Default:** `instance_of`

The key of the property that says **what an item is**. For example, this
statement says that Berlin is a city:

| Item | Property | Value |
|---|---|---|
| Berlin | `instance_of` | city |

Olobase uses this property wherever the type of an item matters:

- [Schemas](../concepts/schemas.md#the-type-property) find their items by it:
  the schema "City" applies to all items with `instance_of` city. The panel
  then shows the right form and warnings.
- In the panel's query builder, **Items of type** uses it.
- `GET /entities` and `GET /search` filter by it (`type=E5`) and count the
  types of the results.

The default suits most projects. Choose another key if your team or your
existing data already uses a different word:

```bash
OLOBASE_TYPE_PROPERTY=is_a
```

Good to know:

- Write the **key** of the property, not its ID (`P1`) or its label. Keys have
  lower-case letters, digits and `_`, and start with a letter.
- You do not have to create the property. If it does not exist, the first
  schema or the first item that uses it creates it (unless
  [`OLOBASE_CREATE_PROPERTIES`](#olobase_create_properties) is `false`; then
  create it yourself first).
- If you create it yourself, its datatype must be `item`.
- The **label** can be anything, in every language: "is a", "ist ein", "türü".
  To show another word to people, change the label, not this setting.

**Changing it later** does not change your data. Items and schemas keep the old
property. Until you add the new property to them, no schema applies to your
items and filtering by type finds nothing. Setting the old key again restores
everything. So choose it before you enter data.

### `OLOBASE_SUBTYPE_PROPERTY`

**Default:** `subclass_of`

The key of the property that says **a type is a kind of another type**:

| Item | Property | Value |
|---|---|---|
| concert | `subclass_of` | event |

A schema for events with **Include subtypes** then applies to concerts too. See
[Subtypes](../concepts/schemas.md#subtypes). If you never use subtypes, this
setting has no effect.

```bash
OLOBASE_SUBTYPE_PROPERTY=kind_of
```

The two properties answer different questions. The type property is on the
single thing ("*this evening's show* is a concert"), the subtype property is on
the type ("*every concert* is an event"). Use a different key for each.

The same rules apply as for the type property: write the key, use the datatype
`item`, and choose it before you enter data.

### `OLOBASE_CREATE_PROPERTIES`

**Default:** `true`

Whether an unknown property key in a write
[creates the property](../concepts/data-model.md#creating-properties-on-the-fly).

- `true` is practical at the start and for imports: write `"birth_date"`, and
  the property is there.
- `false` rejects unknown keys (`property_not_found`). Use it once your
  properties are settled: a typing mistake such as `brith_date` then gives an
  error instead of a new property. Properties can still be created on purpose.

You can switch at any time.

### `OLOBASE_LANGUAGES`

**Default:** empty (every language is accepted)

The languages in which labels, descriptions, aliases and texts may be written,
as comma-separated [BCP 47](https://www.w3.org/International/articles/language-tags/)
tags:

```bash
OLOBASE_LANGUAGES=en,de,tr
```

Only exactly these tags are accepted: with `en`, a label in `en-GB` is an
error. Add `en-GB` to the list if you need it.

**Adding** a language later is no problem. After **removing** one, its texts
stay and can be read, but an entity that has them can only be saved again
without them.

### `OLOBASE_FALLBACK`

**Default:** `en`

Which language to show when a label is missing in the language someone asked
for. Several languages are tried in order:

```bash
OLOBASE_FALLBACK=en,de
```

Somebody who reads in Turkish then sees the Turkish label; if there is none,
the English one, then the German one, then any other. See
[Languages](../concepts/languages.md). The first language is also the one in
which automatically created properties get their label.

You can change it at any time.

## Server and addresses

### `DATABASE_URL`

**Required.** The PostgreSQL connection:
`postgres://user:password@host:5432/database`. Docker Compose sets it for its
own PostgreSQL container.

### `OLOBASE_LISTEN`

**Default:** `0.0.0.0:8080`

The address and port the server listens on. With Docker Compose this is inside
the container; to change the port on your machine, use
[`OLOBASE_PORT`](#ports) instead.

### `OLOBASE_PUBLIC_URL`

**Default:** taken from the request (`http://` and the `Host` header)

The address of the **API** as browsers reach it, with the path if it has one:

```bash
OLOBASE_PUBLIC_URL=https://data.example.org
```

[Sign-in providers](./sign-in-providers.md) send people back to
`<OLOBASE_PUBLIC_URL>/auth/oidc/callback`. Set it if the API is reached with
https; otherwise the provider refuses the sign-in because the address does not
match. If you change it, register the new callback address at every provider.

It often has the same value as `OLOBASE_BASE_IRI`, but it has another job: this
one may change when your server moves, the base IRI should not.

### `OLOBASE_CORS_ORIGINS`

**Default:** empty (none)

Web pages from other addresses may not call the API from the browser, unless
they are listed here. The control panel is such a page when it has its own
address or port:

```bash
OLOBASE_CORS_ORIGINS=https://panel.example.org,http://localhost:8081
```

The wizard enters the panel's address. If the panel says that it cannot reach
the server although the server is running, check this setting first. `*` allows
every page; see the [security notes](#security-notes).

### `OLOBASE_TRUSTED_PROXIES`

**Default:** empty (none)

The addresses or networks of your reverse proxy, comma-separated:

```bash
OLOBASE_TRUSTED_PROXIES=10.0.0.0/8,::1
```

Behind a proxy, every request seems to come from the proxy. If you list it
here, Olobase reads the visitor's address from the `X-Forwarded-For` header.
Without it, the [login protection](#login-protection) treats all visitors as
one: somebody else's wrong passwords could lock you out. See
[Behind a reverse proxy](/guide/getting-started/installation#behind-a-reverse-proxy).

List only your own proxies: whoever is in the list can claim any address.

## Sign-in and security

### `OLOBASE_ADMIN_PASSWORD_HASH`

**Default:** unset (no admin login)

The [admin's password](/api/authentication#admin-login) as an argon2id hash,
never the password itself. The wizard sets it. To choose a new one, run:

```bash
./setup.sh admin-password
```

A password [changed in the panel](/api/authentication#change-the-admin-password)
is used instead, until this hash changes. If you enter a hash by hand, put it
in single quotes, because it contains `$` signs.

### `OLOBASE_ADMIN_NAME`

**Default:** `admin`

The name shown in the history for changes made by the admin. The user name for
signing in stays `admin`.

### `OLOBASE_SESSION_SECRET`

**Required with the admin password**, at least 32 characters. The wizard
creates it.

Signs the sessions of everybody who signs in, the admin and
[members](/api/authentication#signing-in-through-the-server) alike. Create one
with `openssl rand -hex 32`. If you run several servers, all need the same
value.

**Changing it** signs everybody out; nothing else is lost.
`./setup.sh sign-out-everywhere` does this for you.

### `OLOBASE_SESSION_TTL`

**Default:** `7200` (2 hours). **Allowed:** 300 (5 minutes) to 2592000 (30 days)

How long a session lasts, in seconds. After that, people sign in again. For a
working day:

```bash
OLOBASE_SESSION_TTL=28800
```

Longer is more convenient, shorter is safer on shared computers. A change
applies to new sign-ins.

### `OLOBASE_SECRET_KEY`

**Default:** unset. At least 32 characters. The wizard creates it.

Encrypts secrets before they are stored in the database: the client secrets of
[sign-in providers](./sign-in-providers.md) and people's API keys for
[language models](./language-models.md). Without it, neither can be stored.

:::warning Keep this key
If it is lost or changed, the stored secrets cannot be read any more and have to
be entered again. Your entities are not affected. Keep a copy of `deploy/.env`
in a safe place.
:::

### Login protection

These limit attempts to guess the admin password. They count per visitor's
address:

| Variable | Default | Allowed | Meaning |
|---|---|---|---|
| `OLOBASE_LOGIN_MAX_FAILURES` | `5` | 1 to 100 | Wrong passwords in a row before the address is locked out. |
| `OLOBASE_LOGIN_LOCKOUT` | `300` | 10 to 86400 | How long the lockout lasts, in seconds. |
| `OLOBASE_LOGIN_RATE` | `10` | 1 to 600 | Attempts per minute, right or wrong. |

With the defaults, five wrong passwords in a row mean five minutes of waiting.
Behind a reverse proxy, set
[`OLOBASE_TRUSTED_PROXIES`](#olobase_trusted_proxies) too.

### `OLOBASE_TOKENS`

**Default:** empty

Fixed access tokens for scripts, comma-separated. `olobase new-token import-bot`
prints a token and the entry for this list:

```bash
OLOBASE_TOKENS=import-bot=sha256:7218…
```

The name before `=` appears in the history. The short form `name=token` stores
the token readable and is meant for development only.

[API keys](/api/authentication#api-keys), created in the control panel, are the
easier way: they need no restart.

## SPARQL

### `OLOBASE_QLEVER_URL`

**Default:** unset (no SPARQL)

The address of the QLever server that answers SPARQL queries. Docker Compose
sets it to `http://qlever:7019`. Without it, everything except `/sparql` works.

### `OLOBASE_QLEVER_TOKEN`

**Default:** unset (this process does not update QLever)

The password for writing to QLever. A process that has it also runs the
[sync worker](./sync-and-rebuild.md), which copies every change from PostgreSQL
to QLever. The wizard creates it; Docker Compose gives the same value to
QLever.

### `OLOBASE_SPARQL_TIMEOUT`

**Default:** `60`

How many seconds `/sparql` waits for QLever: for the start of the answer, and
then for each further piece of the result. A large download may therefore take
longer in total. Raise it if heavy queries are cut off:

```bash
OLOBASE_SPARQL_TIMEOUT=300
```

A reverse proxy may have its own time limit; raise that too.

## Search

[Search engines](./search-engines.md) compares the engines and shows how to
switch.

### `OLOBASE_SEARCH`

**Default:** `postgres`

`postgres`, `qlever` (experimental) or `opensearch`. PostgreSQL needs nothing
else. The other two need a service of their own and the settings below:

| Variable | `qlever` | `opensearch` |
|---|---|---|
| `OLOBASE_SEARCH_URL` | required, e.g. `http://qlever-search:7019` | required, e.g. `http://opensearch:9200` |
| `OLOBASE_SEARCH_KEY` | required: its access token | `user:password`, if the cluster asks for one |
| `OLOBASE_SEARCH_INDEX` | `olobase` | `olobase` |

`OLOBASE_SEARCH_INDEX` is the name of the index: lower-case letters, digits,
`-` and `_`. Change it only if several installations share one search service;
each then needs its own name.

### `OLOBASE_SEARCH_TIMEOUT`

**Default:** `10`. **Allowed:** 1 to 3600

How many seconds one search in PostgreSQL may take before it is stopped. See
[Time limit](./search-engines.md#time-limit). It has no effect on the other
engines.

## Language models

### `OLOBASE_AI_HOURLY`

**Default:** `60`. **Allowed:** 1 to 10000

How many requests each user may send to [language models](./language-models.md)
per hour. It protects against surprising costs; set a spending limit at the
provider as well. With several servers, each one counts for itself.

## Logs

### `RUST_LOG`

**Default:** `info,sqlx=warn`

How much the server writes to its log: `error`, `warn`, `info`, `debug` or
`trace`, from little to a lot. To look for a problem in Olobase only:

```bash
RUST_LOG=info,sqlx=warn,olobase_server=debug
```

See the [full syntax](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

## Control panel

The panel's container (the `panel` service in Docker Compose) reads these.

### `OLOBASE_API_URL`

**Default:** `http://localhost:8080`

The address of the API as **browsers** reach it. The panel runs in the browser
of each visitor, so `localhost` works only on the machine itself. For everybody
else, use the public address:

```bash
OLOBASE_API_URL=https://data.example.org
```

### `OLOBASE_PANEL_PATH`

**Default:** none

The path of the panel's address, if it has one: `/olobase/` for
`https://example.org/olobase/`. Leave it empty when the panel has its own
(sub)domain or port. See
[Under a path of your site](../getting-started/installation.md#under-a-path-of-your-site).

### `OLOBASE_MAP_TILES`

**Default:** OpenStreetMap

The map in the coordinate picker: a URL with `{z}`, `{x}`, `{y}` (and optionally
`{s}`), from your own tile server or a provider. `off` hides the map.

```bash
OLOBASE_MAP_TILES=https://tiles.example.org/{z}/{x}/{y}.png
OLOBASE_MAP_ATTRIBUTION="© Example Maps"
```

`OLOBASE_MAP_ATTRIBUTION` is the notice shown on the map (HTML allowed). Set it
when you change the tiles; most providers require one.

The map loads tiles only when someone opens it, straight from the browser to
the tile server. OpenStreetMap's own tiles are fine for occasional editing;
for heavy use read its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
and use your own tiles or a provider.

### `OLOBASE_FEEDBACK_URL`

**Default:** the Olobase project

Where the panel's **Feedback** entry in the menu sends messages; `off` hides it.

**Feedback** sends a message by email to the makers of Olobase, through
`feedback.olobase.org`. It contains what the person writes, a screenshot if
they add one, the path of the page (such as `/entity/E1`), the panel version
and the browser's name. Nothing is sent before they press **Send**. Set it to
`off` if screenshots of your data must not leave your organisation, or to the
address of [your own copy](https://github.com/olobase/olobase-panel/tree/main/feedback)
of the service.

## Docker Compose

These are read by `deploy/docker-compose.yml` only.

### Ports

| Variable | Default | Meaning |
|---|---|---|
| `OLOBASE_PORT` | `8080` | Port of the API on your machine. |
| `OLOBASE_BIND` | `127.0.0.1` | Who can connect: `127.0.0.1` is this machine only, `0.0.0.0` the network. Keep `127.0.0.1` behind a reverse proxy. |
| `PANEL_PORT` | `8081` | Port of the panel on your machine. |
| `PANEL_BIND` | `127.0.0.1` | The same as `OLOBASE_BIND`, for the panel. |
| `POSTGRES_HOST_PORT` | `55432` | PostgreSQL, from this machine only. |
| `QLEVER_HOST_PORT` | `7019` | QLever, from this machine only. |
| `QLEVER_SEARCH_HOST_PORT` | `7020` | The QLever for search, from this machine only. |
| `OPENSEARCH_HOST_PORT` | `9200` | OpenSearch, from this machine only. |

If you change a port that is part of an address, change the address too:
`OLOBASE_API_URL`, `OLOBASE_PUBLIC_URL` or `OLOBASE_CORS_ORIGINS`.

### Memory

| Variable | Default | Meaning |
|---|---|---|
| `QLEVER_MEMORY` | `2G` | Memory QLever may use for queries. Raise it if large queries fail for lack of memory. |
| `QLEVER_SEARCH_MEMORY` | `2G` | The same for the QLever for search. |
| `OPENSEARCH_HEAP` | `1g` | Memory of OpenSearch. |

### Other

| Variable | Default | Meaning |
|---|---|---|
| `POSTGRES_PASSWORD` | set by the wizard | Password of the database. PostgreSQL reads it only when it starts for the first time: changing it here later locks Olobase out of its database. |
| `COMPOSE_PROFILES` | set by the wizard | Optional containers to start: `panel`, `qlever-search`, `opensearch`, comma-separated. |
| `COMPOSE_PROJECT_NAME` | set by the wizard | Name before the containers and volumes. Do not change it: Docker would start with new, empty volumes. |
| `PANEL_SOURCE` | the released version on GitHub | Where to build the panel from, with `up --build` only: for example a local copy, `../../olobase-panel`. |

## Commands

```text
olobase                   API server (and sync worker if OLOBASE_QLEVER_TOKEN is set)
olobase admin-password    reads a password, prints its hash for OLOBASE_ADMIN_PASSWORD_HASH
olobase new-token <name>  prints a new static token and its OLOBASE_TOKENS entry
olobase sync              sync worker only, no HTTP
olobase sync-reset <seq>  set the sync position (0 = replay everything)
olobase search status     search engine, index size, entities, lag
olobase search create     create the index and its settings (safe to repeat)
olobase search reindex    empty the index and refill it from PostgreSQL
olobase search reindex E12 E13   index only these entities again
olobase search dump       the search index as Turtle on stdout (QLever only)
olobase search sync-reset <seq>  set the search worker's position
olobase search drop       delete the index and the worker position
olobase import <file>     load many entities from an NDJSON file (see Bulk import)
olobase dump              all entities as N-Quads on stdout
```

[Bulk import](./bulk-import.md) describes `olobase import` and its options.

## Several servers

The server keeps no state of its own: everything lives in PostgreSQL. You can
run as many copies behind a load balancer as you need. Property changes are
announced to every copy through PostgreSQL `NOTIFY`.

The sync worker may run in every copy; only one of them works at a time. You
can also give the QLever token to a single `olobase sync` process only, and
run the API servers without it. The [search worker](./search-engines.md#how-the-index-stays-up-to-date)
works the same way.

## Security notes

- `/sparql` never forwards the QLever token, and refuses SPARQL Update. Keep
  QLever itself on an internal network.
- Static tokens are meant for scripts, importers and small installations.
  People sign in through [sign-in providers](sign-in-providers.md); scripts
  can also use API keys created in the control panel.
- `OLOBASE_CORS_ORIGINS=*` lets any web page read the API from a visitor's
  browser. Write requests still need a token, but prefer listing the exact
  origins of your own clients.
