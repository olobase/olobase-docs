---
title: First steps
---

# First steps

This page creates a small graph (a property, two items and a statement) and
queries it. It assumes the server from [Installation](./installation.md) is
running on `localhost:8080`.

```bash
T='Authorization: Bearer ayse-token-0123456789'
```

## 1. Create a property

Properties describe relationships. Every property has a **datatype** that its
values must match. "instance of" points to other items, so its datatype is
`item`:

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "property",
  "datatype": "item",
  "labels": { "en": "instance of", "tr": "örneği" }
}'
```

```json
{
  "id": "P1",
  "rev": 1,
  "kind": "property",
  "datatype": "item",
  "labels": { "en": "instance of", "tr": "örneği" }
}
```

The server assigns the ID. Properties are numbered `P1`, `P2`, …; items `E1`,
`E2`, ….

## 2. Create items

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "item",
  "labels": { "en": "human", "tr": "insan" }
}'
```

This returns `E1`. Now an item with a statement that uses `P1`:

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician" },
  "statements": {
    "P1": [ { "value": { "type": "item", "value": "E1" } } ]
  }
}'
```

```json
{
  "id": "E2",
  "rev": 1,
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician" },
  "statements": {
    "P1": [
      {
        "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b",
        "rank": "normal",
        "value": { "type": "item", "value": "E1" }
      }
    ]
  }
}
```

The server gave the statement an `id`. Send it back when you update the
statement later.

## 3. Read it back

```bash
curl -s 'http://localhost:8080/entities/E2?lang=tr&resolve_labels=true'
```

`resolve_labels=true` adds the labels of everything the entity refers to, so a
client can show "örneği: insan" without further requests:

```json
"referenced_labels": {
  "E1": { "lang": "tr", "value": "insan" },
  "P1": { "lang": "tr", "value": "örneği" }
}
```

As RDF:

```bash
curl -s http://localhost:8080/entities/E2.ttl
```

## 4. Make an invalid edit

Validation reports every problem at once, each with its path:

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "item",
  "labels": { "en": " Charles Babbage" },
  "statements": {
    "P1": [ { "value": { "type": "item", "value": "E999" } } ]
  }
}'
```

```json
{
  "error": {
    "code": "validation_failed",
    "message": "document has 2 validation errors",
    "violations": [
      { "path": "labels.en", "code": "surrounding_whitespace",
        "message": "text must not start or end with whitespace" },
      { "path": "statements.P1[0].value", "code": "entity_not_found",
        "message": "E999 does not exist", "params": { "id": "E999" } }
    ]
  }
}
```

## 5. Query with SPARQL

Within a second the sync worker has sent the changes to QLever:

```bash
curl -s http://localhost:8080/sparql \
  -H 'Accept: text/tab-separated-values' \
  --data-urlencode 'query=SELECT ?person ?name WHERE {
    ?person obd:P1 obe:E1 ;
            rdfs:label ?name .
  }'
```

```text
?person	?name
<http://localhost:8080/entity/E2>	"Ada Lovelace"@en
```

The prefixes `obd:`, `obe:` and `rdfs:` are predefined. See
[Querying](../sparql/querying.md).
