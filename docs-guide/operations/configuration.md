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
| `OLOBASE_TOKENS` | empty (read-only) | Static write tokens: `name=token,name2=token2`. Tokens must be at least 16 characters. |
| `OLOBASE_QLEVER_URL` | unset (no SPARQL) | QLever endpoint, e.g. `http://qlever:7019`. |
| `OLOBASE_QLEVER_TOKEN` | unset (no worker) | QLever access token. When set, this process also runs the sync worker. |
| `OLOBASE_SPARQL_TIMEOUT` | `60` | Timeout of `/sparql` queries, in seconds. |
| `OLOBASE_CREATE_PROPERTIES` | `true` | Whether a write that uses an unknown property key [creates the property](../concepts/data-model.md#creating-properties-on-the-fly). `false` rejects unknown keys. |
| `OLOBASE_TYPE_PROPERTY` | `instance_of` | Key of the property [schemas](../concepts/schemas.md#the-type-property) select items by. |
| `OLOBASE_CORS_ORIGINS` | empty (no CORS) | Origins whose browser pages may call the API, comma-separated (`https://panel.example.org`), or `*`. Needed when a web client such as the control panel is served from another origin. |
| `RUST_LOG` | `info,sqlx=warn` | Log filter ([tracing syntax](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html)). |

## Commands

```text
olobase                   API server (and sync worker if OLOBASE_QLEVER_TOKEN is set)
olobase sync              sync worker only, no HTTP
olobase sync-reset <seq>  set the sync position (0 = replay everything)
olobase dump              all entities as N-Quads on stdout
```

## Several servers

The server keeps no state of its own: everything lives in PostgreSQL. You can
run as many copies behind a load balancer as you need. Property changes are
announced to every copy through PostgreSQL `NOTIFY`.

The sync worker may run in every copy; only one of them works at a time. You
can also give the QLever token to a single `olobase sync` process only, and
run the API servers without it.

## Security notes

- `/sparql` never forwards the QLever token, and refuses SPARQL Update. Keep
  QLever itself on an internal network.
- Static tokens are meant for scripts, importers and small installations.
  Login through an external identity provider (OpenID Connect) is planned.
- `OLOBASE_CORS_ORIGINS=*` lets any web page read the API from a visitor's
  browser. Write requests still need a token, but prefer listing the exact
  origins of your own clients.
