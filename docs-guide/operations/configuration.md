---
title: Configuration
sidebar_custom_props:
  icon: settings
description: "Environment variables, commands and running several servers."
---

# Configuration

The server is configured with environment variables.

| Variable | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | required | PostgreSQL connection string. |
| `OLOBASE_LISTEN` | `0.0.0.0:8080` | HTTP listen address. |
| `OLOBASE_BASE_IRI` | `http://localhost:8080` | Base of the installation's RDF IRIs (`{BASE}/entity/E42`). Choose it before loading real data: changing it later changes every IRI. |
| `OLOBASE_LANGUAGES` | empty (all) | Accepted content languages, comma-separated BCP 47 tags. |
| `OLOBASE_FALLBACK` | `en` | Default language fallback chain, comma-separated. |
| `OLOBASE_TOKENS` | empty | Static write tokens ([API keys](/api/authentication#api-keys) in the control panel are the easier way), comma-separated: `name=sha256:<hex>` as printed by `olobase new-token <name>`, or `name=token` (16+ characters, development only). |
| `OLOBASE_QLEVER_URL` | unset (no SPARQL) | QLever endpoint, e.g. `http://qlever:7019`. |
| `OLOBASE_QLEVER_TOKEN` | unset (no worker) | QLever access token. When set, this process also runs the sync worker. |
| `OLOBASE_SPARQL_TIMEOUT` | `60` | How long `/sparql` waits for the engine, in seconds: for the start of the answer, and then for each further piece of the result. |
| `OLOBASE_CREATE_PROPERTIES` | `true` | Whether a write that uses an unknown property key [creates the property](../concepts/data-model.md#creating-properties-on-the-fly). `false` rejects unknown keys. |
| `OLOBASE_TYPE_PROPERTY` | `instance_of` | Key of the property [schemas](../concepts/schemas.md#the-type-property) select items by. Choose it [before you enter data](../getting-started/installation.md#before-you-enter-data): existing items and schemas keep the old property. |
| `OLOBASE_SUBTYPE_PROPERTY` | `subclass_of` | Key of the property that says a type is a [subtype](../concepts/schemas.md#subtypes) of another. Used by schemas that include subtypes. Choose it before you enter data, too. |
| `OLOBASE_TRUSTED_PROXIES` | empty (none) | Reverse proxies whose `X-Forwarded-For` header gives the client's address (for login protection): IP addresses or CIDR networks, comma-separated, e.g. `10.0.0.0/8,::1`. See [Behind a reverse proxy](/guide/getting-started/installation#behind-a-reverse-proxy). |
| `OLOBASE_CORS_ORIGINS` | empty (no CORS) | Origins whose browser pages may call the API, comma-separated (`https://panel.example.org`), or `*`. Needed when a web client such as the control panel is served from another origin. |
| `OLOBASE_ADMIN_PASSWORD_HASH` | unset (no admin login) | argon2id hash of the [admin password](/api/authentication#admin-login), as printed by `olobase admin-password`. The setup wizard sets it. A password [changed later](/api/authentication#change-the-admin-password) is used instead, until this hash changes. |
| `OLOBASE_SESSION_SECRET` | — | Signs session tokens (admin, and [sign-ins through the server](/api/authentication#signing-in-through-the-server)). Required with the admin password; at least 32 characters (`openssl rand -hex 32`). Changing it ends all sessions. |
| `OLOBASE_SESSION_TTL` | `7200` (2 h) | How long a session lasts, in seconds (300 to 2592000). |
| `OLOBASE_SECRET_KEY` | unset | Encrypts the client secrets of [sign-in providers](./sign-in-providers.md) and the users' API keys for [language models](./language-models.md) in the database; at least 32 characters. Keep it: if it changes, they have to be entered again. The setup wizard sets it. |
| `OLOBASE_PUBLIC_URL` | from the `Host` header (`http://`) | This server's address as browsers reach it, e.g. `https://data.example.org`. Sign-in providers send people back to `<OLOBASE_PUBLIC_URL>/auth/oidc/callback`. Set it behind an https reverse proxy, with the path if the API is under one (`https://example.org/olobase-api`). |
| `OLOBASE_ADMIN_NAME` | `admin` | Display name of the admin in revisions. |
| `OLOBASE_LOGIN_MAX_FAILURES` | `5` | Wrong admin passwords in a row from one address before it is locked out (1 to 100). |
| `OLOBASE_LOGIN_LOCKOUT` | `300` (5 min) | How long the lockout lasts, in seconds (10 to 86400). |
| `OLOBASE_LOGIN_RATE` | `10` | Login attempts per minute from one address, right or wrong (1 to 600). |
| `OLOBASE_SEARCH` | `postgres` | [Search engine](./search-engines.md): `postgres`, `qlever` (experimental) or `opensearch`. |
| `OLOBASE_SEARCH_URL` | — | Engine address, e.g. `http://qlever-search:7019` or `https://opensearch:9200`. Required with an engine. |
| `OLOBASE_SEARCH_KEY` | unset | OpenSearch: `user:password`. QLever: its access token (required). |
| `OLOBASE_SEARCH_INDEX` | `olobase` | Index name: lower-case letters, digits, `-` and `_`. |
| `OLOBASE_SEARCH_TIMEOUT` | `10` | How long one search in PostgreSQL may take, in seconds (1 to 3600). See [Time limit](./search-engines.md#time-limit). |
| `OLOBASE_AI_HOURLY` | `60` | Requests for [help with SPARQL](./language-models.md) per user and hour (1 to 10000). |
| `RUST_LOG` | `info,sqlx=warn` | Log filter ([tracing syntax](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html)). |

## Control panel

The panel's container (the `panel` service in docker compose) reads these:

| Variable | Default | |
|---|---|---|
| `OLOBASE_API_URL` | `http://localhost:8080` | The API address as browsers reach it. |
| `OLOBASE_PANEL_PATH` | none | The path of the panel's address, if it has one: `/olobase/` for `https://example.org/olobase/`. Leave it empty when the panel has its own (sub)domain or port. See [Under a path of your site](../getting-started/installation.md#under-a-path-of-your-site). |
| `OLOBASE_MAP_TILES` | OpenStreetMap | Map tiles of the coordinate picker: a URL template with `{z}`, `{x}`, `{y}` (and optionally `{s}`), e.g. from your own tile server or a commercial provider; `off` hides the map. |
| `OLOBASE_MAP_ATTRIBUTION` | the OpenStreetMap notice | Attribution shown on the map (HTML allowed). Set it when you change the tiles; most providers require one. |
| `OLOBASE_FEEDBACK_URL` | the Olobase project | Where the panel's **Feedback** entry in the menu sends messages; `off` hides it. |

The map loads tiles only when someone opens it, straight from the browser to
the tile server. OpenStreetMap's own tiles are fine for occasional editing;
for heavy use read its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
and use your own tiles or a provider.

**Feedback** sends a message by email to the makers of Olobase, through
`feedback.olobase.org`. It contains what the person writes, a screenshot if
they add one, the path of the page (such as `/entity/E1`), the panel version
and the browser's name. Nothing is sent before they press **Send**. Set it to
`off` if screenshots of your data must not leave your organisation, or to the
address of [your own copy](https://github.com/olobase/olobase-panel/tree/main/feedback)
of the service.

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
