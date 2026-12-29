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

## Large results

The result is sent while the engine produces it, so large results are fine:
the server does not collect them first. Read them as a stream; CSV and TSV
are the easiest formats for that.

`200` is sent before the result is complete. If the engine fails midway, the
connection is cut, and the client reports an incomplete transfer instead of
taking a part for the whole. When the client closes the connection, the
server stops reading from the engine.

## Restrictions

| Status | Code | |
|---|---|---|
| 400 | `update_not_allowed` | SPARQL Update (`update` parameter or `application/sparql-update`). Change data through the REST API. |
| 400 | `service_not_allowed` | Federated queries (`SERVICE`). |
| 503 | `unavailable` | SPARQL is not configured, or the engine cannot be reached. |

Errors of the query itself (syntax errors, timeouts) are passed through from
the SPARQL engine.

## Prefixes

<span class="method get">GET</span> `/sparql/prefixes`

The prefixes every query may use without declaring them, for editors and
other tools. No authentication.

```json
{
  "prefixes": [
    { "prefix": "obd", "iri": "https://data.example.org/prop/direct/" },
    { "prefix": "obe", "iri": "https://data.example.org/entity/" },
    { "prefix": "rdfs", "iri": "http://www.w3.org/2000/01/rdf-schema#" }
  ]
}
```

The installation's prefixes (`obe:`, `obd:`, …) depend on its base IRI; the
example shows three of them.

## Data model

<span class="method get">GET</span> `/sparql/model?lang={tag}`

Every property and schema, for query editors: what a property ID means, its
datatype, and which properties a schema expects. No authentication. Labels
follow `lang` and the fallback chain; IDs are used throughout (no keys in
place of IDs).

```json
{
  "properties": [
    { "id": "P1", "key": "instance_of", "datatype": "item",
      "label": { "lang": "en", "value": "instance of" } }
  ],
  "schemas": [
    { "id": "S1", "key": "event", "label": { "lang": "en", "value": "Event" },
      "applies_to": { "P1": ["E3"] },
      "fields": [
        { "property": "P16", "type": "time", "required": true, "multiple": false },
        { "property": "P13", "type": "item", "target": { "P1": ["E4"] },
          "qualifiers": [{ "property": "P15", "type": "string" }] }
      ] }
  ],
  "subtype_property": "P18"
}
```

A schema that covers [subtypes](/guide/concepts/schemas#subtypes) has
`"include_subtypes": true`. `subtype_property` is the property that links a
type to a more general one; it is left out until that property exists. The
items of such a schema are `?item obd:P1/obd:P18* obe:E3`.

Schema fields have the same form as in a schema entity; see
[Schemas](/guide/concepts/schemas).
