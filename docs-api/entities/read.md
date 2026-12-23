---
title: Read an entity
sidebar_label: Read
sidebar_custom_props:
  icon: file-text
description: "GET /entities/{id}: JSON with language filters, or RDF (Turtle, N-Triples, RDF/XML, JSON-LD)."
---

# Read an entity

<span class="method get">GET</span> `/entities/{id}`

Returns the current version of an entity.

```bash
curl -s http://localhost:8080/entities/E2
```

```json
{
  "id": "E2",
  "rev": 2,
  "kind": "item",
  "labels": { "en": "Ada Lovelace", "tr": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician", "tr": "İngiliz matematikçi" },
  "statements": {
    "instance_of": [
      { "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b", "rank": "normal",
        "value": { "type": "item", "value": "E1" } }
    ]
  }
}
```

## Query parameters

| Parameter | Example | |
|---|---|---|
| `languages` | `tr,en` | Only the terms of these languages. |
| `lang` | `de-AT` | One label, description and alias list, chosen along the [fallback chain](/guide/concepts/languages#fallback). The key shows the language that was actually found. |
| `keys` | `false` | Properties are named by their [key](/guide/concepts/data-model#property-keys) (`instance_of`) by default. `keys=false` names them by ID (`P1`). Also on `/revisions/{rev}` and on create and update responses. |
| `check` | `true` | Adds `warnings`: the item checked against the [schemas](/guide/concepts/schemas#warnings) that apply to it now. |
| `resolve_labels` | `true` | Adds `referenced_labels`: a label for every entity the document refers to, in the language of `lang` (or the installation's fallback). |

```bash
curl -s 'http://localhost:8080/entities/E2?lang=tr&resolve_labels=true'
```

```json
{
  "id": "E2",
  "…": "…",
  "referenced_labels": {
    "E1": { "lang": "tr", "value": "insan" },
    "instance_of": { "lang": "tr", "value": "örneği" }
  }
}
```

## RDF

<span class="method get">GET</span> `/entities/{id}.ttl` · `.nt` · `.rdf` · `.jsonld`

The entity as RDF, in the [Olobase vocabulary](/guide/sparql/rdf-vocabulary).
Every format holds the same triples. Choose it by extension, or by the
`Accept` header on `/entities/{id}`:

| Extension | `Accept` / `Content-Type` | Format |
|---|---|---|
| `.ttl` | `text/turtle` | Turtle, with prefixes, grouped by subject |
| `.nt` | `application/n-triples` | N-Triples, one triple per line |
| `.rdf` | `application/rdf+xml` | RDF/XML |
| `.jsonld` | `application/ld+json` | JSON-LD |

Without an RDF type in `Accept` (or with `*/*`), the answer is JSON. If
`Accept` lists both, the higher `q` wins; on a tie, RDF. The query parameters
above apply to JSON only.

```bash
curl -s http://localhost:8080/entities/E2.ttl
curl -s -H 'Accept: application/ld+json' http://localhost:8080/entities/E2
```

```turtle
obe:E2 a ob:Item ;
    rdfs:label "Ada Lovelace"@en ;
    obp:P1 obs:f76666fc-01f0-4163-8fc2-cffeb03a1e9b ;
    obd:P1 obe:E1 .

obs:f76666fc-01f0-4163-8fc2-cffeb03a1e9b a ob:Statement ;
    ob:rank ob:NormalRank ;
    obv:P1 obe:E1 .
```

JSON-LD uses a `@context` with the same prefixes. Every property holds an
array, also for one value, so the shape does not change with the data:

```json
{
  "@context": {
    "ob": "https://olobase.org/ns#",
    "obd": "https://data.example.org/prop/direct/",
    "obe": "https://data.example.org/entity/",
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "…": "…"
  },
  "@graph": [
    {
      "@id": "obe:E2",
      "@type": ["ob:Item"],
      "rdfs:label": [{ "@value": "Ada Lovelace", "@language": "en" }],
      "obd:P1": [{ "@id": "obe:E1" }],
      "…": "…"
    }
  ]
}
```

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Malformed language tag. |
| 404 | `not_found` | No such entity. |
