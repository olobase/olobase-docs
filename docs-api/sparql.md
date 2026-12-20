---
title: SPARQL
sidebar_custom_props:
  icon: search-code
description: "The read-only SPARQL 1.1 Protocol endpoint."
---

# SPARQL

<span class="method get">GET</span> `/sparql?query=…`
<span class="method post">POST</span> `/sparql`

A read-only [SPARQL 1.1 Protocol](https://www.w3.org/TR/sparql11-protocol/)
endpoint. For the vocabulary and example queries see
[Querying](/guide/sparql/querying).

## Requests

| Method | Content-Type | Query in |
|---|---|---|
| GET | | `query` URL parameter |
| POST | `application/x-www-form-urlencoded` | `query` form field |
| POST | `application/sparql-query` | the body |

```bash
curl -s http://localhost:8080/sparql \
  -H 'Accept: application/sparql-results+json' \
  --data-urlencode 'query=SELECT ?item ?label WHERE { ?item rdfs:label ?label } LIMIT 5'
```

The installation's prefixes are added in front of every query; declaring them
yourself is allowed.

## Result formats

Chosen by the `Accept` header:

| Accept | Format |
|---|---|
| `application/sparql-results+json` (default) | JSON |
| `application/sparql-results+xml` | XML |
| `text/csv` | CSV |
| `text/tab-separated-values` | TSV |
| `text/turtle` | Turtle (`CONSTRUCT`, `DESCRIBE`) |

## Restrictions

| Status | Code | |
|---|---|---|
| 400 | `update_not_allowed` | SPARQL Update (`update` parameter or `application/sparql-update`). Change data through the REST API. |
| 400 | `service_not_allowed` | Federated queries (`SERVICE`). |
| 503 | `unavailable` | SPARQL is not configured, or the engine cannot be reached. |

Errors of the query itself (syntax errors, timeouts) are passed through from
the SPARQL engine.
