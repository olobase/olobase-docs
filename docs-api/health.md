---
title: Health
sidebar_custom_props:
  icon: heart-pulse
description: "Database, QLever and sync status."
---

# Health

<span class="method get">GET</span> `/health`

```bash
curl -s http://localhost:8080/health
```

```json
{ "status": "ok", "database": true, "qlever": true, "sync_lag": 0,
  "search": { "engine": "postgres", "lag": null }, "login": true }
```

| Field | |
|---|---|
| `status` | `ok`, or `degraded` when the database is unreachable. |
| `database` | PostgreSQL answers. |
| `qlever` | The SPARQL engine answers; `null` if SPARQL is not configured. |
| `sync_lag` | Changes not yet visible in SPARQL; `null` before the sync worker first ran. |
| `search.engine` | The [search engine](/guide/operations/search-engines): `postgres`, `meilisearch`, `opensearch` or `qlever`. |
| `search.lag` | Changes not yet in the search index; `null` with `postgres` (nothing to index) and before the search worker first ran. |
| `login` | Whether the [admin login](./authentication.md#admin-login) is available. |

The status code is `200`, or `503` when the database is unreachable. QLever
does not affect the status code: the REST API works without it. Use this
endpoint for load balancer and container health checks.
