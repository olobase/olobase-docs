---
slug: /
title: REST API
sidebar_label: Overview
sidebar_custom_props:
  icon: book-open
---

# REST API

The REST API is the only way to change data in Olobase. Every client (the
control panel, importers, scripts, extensions) uses the same public API.

## Conventions

- **Base URL**: wherever the server listens, e.g. `http://localhost:8080`.
- **JSON** in and out, UTF-8. Send request bodies as JSON; the
  `Content-Type` header is not checked.
- **Unknown fields are rejected.** A typo such as `"lables"` is an error, not
  silently ignored.
- **IDs** are strings: `E42` for items, `P1` for properties. In documents,
  a property can be named by its ID (`P1`) or its
  [key](/guide/concepts/data-model#property-keys) (`instance_of`); both work
  in every request. Responses use keys; `?keys=false` makes them use IDs.
- **Decimals** (quantity amounts and bounds) are JSON strings, so no precision
  is lost.
- **Reading is public.** Writing needs a token: see
  [Authentication](./authentication.md).

## Compression and HTTP/2

**Responses** larger than 1 KB are compressed when the client accepts it
(`Accept-Encoding: zstd` or `gzip`). Browsers and most HTTP libraries do this
by themselves; with curl, add `--compressed`.

**Request bodies** can be compressed too, which helps with large
[batches](./entities/batch.md). Name the format in `Content-Encoding`:

```bash
gzip -c batch.json | curl -s -X POST http://localhost:8080/entities/batch \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -H 'Content-Encoding: gzip' --data-binary @-
```

Size limits count the unpacked body. Any other encoding is answered with
`415`.

**HTTP/2** sends many requests at once over one connection. The server speaks
HTTP/1.1 and HTTP/2 on the same port, without TLS. A client has to choose
unencrypted HTTP/2 itself (`curl --http2-prior-knowledge`). Browsers use
HTTP/2 only over HTTPS, so for them the
[reverse proxy](/guide/getting-started/installation#behind-a-reverse-proxy)
provides it. With HTTP/1.1, reuse connections (for example a `Session` in
Python's `requests`) instead of opening one for each request.

## Endpoints

| Method | Path | |
|---|---|---|
| <span class="method get">GET</span> | `/entities` | [List entities](./entities/list.md) |
| <span class="method post">POST</span> | `/entities` | [Create an entity](./entities/create.md) |
| <span class="method get">GET</span> | `/entities/{id}` | [Read an entity](./entities/read.md) (JSON) |
| <span class="method get">GET</span> | `/entities/{id}.ttl`, `.nt`, `.rdf`, `.jsonld` | [Read an entity](./entities/read.md#rdf) as RDF (also by `Accept`) |
| <span class="method put">PUT</span> | `/entities/{id}` | [Update an entity](./entities/update.md) |
| <span class="method post">POST</span> | `/entities/batch` | [Write many entities](./entities/batch.md) in one transaction |
| <span class="method get">GET</span> | `/entities/export` | [Export entities](./entities/export.md) as NDJSON |
| <span class="method delete">DELETE</span> | `/entities/{id}` | [Delete an entity](./entities/delete.md) |
| <span class="method post">POST</span> | `/entities/{id}/restore` | [Restore a deleted entity](./entities/delete.md#restore) |
| <span class="method get">GET</span> | `/entities/{id}/history` | [List revisions](./entities/history.md) |
| <span class="method get">GET</span> | `/entities/{id}/revisions/{rev}` | [Read a past revision](./entities/history.md#read-a-revision) |
| <span class="method get">GET</span> | `/entities/{id}/links` | [Entities that link here](./entities/links.md) |
| <span class="method get">GET</span> | `/entities?external={property}:{value}` | [Find by external ID](./entities/find-by-external-id.md) |
| <span class="method get">GET</span> | `/search?q=` | [Search](./search.md) by label, alias, ID or key |
| <span class="method get">GET</span> | `/recent-changes` | [Recent changes](./recent-changes.md) |
| <span class="method post">POST</span> | `/validate` | [Validate without saving](./validate.md) |
| <span class="method get">GET</span> <span class="method post">POST</span> | `/sparql` | [SPARQL query](./sparql.md) |
| <span class="method post">POST</span> | `/ai/sparql` | [AI help](./ai.md): write, correct or explain a query |
| <span class="method post">POST</span> | `/ai/chat` | [AI help](./ai.md#ask-about-the-panel): ask about the panel or an entity |
| <span class="method get">GET</span> | `/health` | [Health and sync status](./health.md) |
| <span class="method get">GET</span> | `/openapi.json` | The OpenAPI 3.1 description of this API |

## OpenAPI

`GET /openapi.json` returns an [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.0)
description of every endpoint, with request and response schemas. Load it
into a tool such as Swagger UI or Redocly, or generate a client from it:

```bash
curl -s http://localhost:8080/openapi.json -o olobase-openapi.json
npx @openapitools/openapi-generator-cli generate -i olobase-openapi.json -g python -o olobase-client
```

The document matches the server version it comes from: tests check that it
lists exactly the server's routes and that real responses fit its schemas.

## Errors

Errors have one shape:

```json
{ "error": { "code": "not_found", "message": "E999 not found" } }
```

Validation errors add a list of violations. See [Errors](./errors.md).
