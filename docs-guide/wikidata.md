---
title: Wikidata
sidebar_custom_props:
  icon: link
description: "Link entities to Wikidata with external IDs and owl:sameAs."
---

# Working with Wikidata

Olobase is independent of Wikidata, but designed to work alongside it.

## Same model, different identifiers

The Olobase data model maps to the Wikibase data model without loss: the same
entity kinds, datatypes, statements, qualifiers, references, ranks and
"unknown value" / "no value". Data can therefore move in both directions.

Olobase uses its own identifiers (`E42`, `P1`) and its own RDF vocabulary
(`obe:`, `obd:`, … instead of `wd:`, `wdt:`, …). An installation owns its
identifiers; they never collide with Wikidata's.

## Linking entities to Wikidata

The link to Wikidata is an ordinary property with the `external_id`
datatype:

```json
{
  "kind": "property",
  "datatype": "external_id",
  "labels": { "en": "Wikidata ID" },
  "formatter_url": "https://www.wikidata.org/wiki/$1",
  "equivalent_iri": "http://www.wikidata.org/entity/$1"
}
```

Give items a value for it:

```json
"statements": {
  "wikidata_id": [ { "value": { "type": "external_id", "value": "Q7259" } } ]
}
```

- `formatter_url` lets user interfaces link the value to its Wikidata page.
- `equivalent_iri` makes every value an `owl:sameAs` link in RDF:
  `obe:E42 owl:sameAs <http://www.wikidata.org/entity/Q7259>`.

Find the local entity for a Wikidata ID:

```bash
curl -s 'http://localhost:8080/entities?external=P5:Q7259'
```

The same mechanism works for any other database: ORCID, GND, VIAF, ROR, ….

## Importing

Importing data from Wikidata (or any other Wikibase) is the job of a separate
import tool that writes through the public REST API (in
[batches](/api/entities/batch)), or that writes a file for the
[bulk import](/guide/operations/bulk-import). Either way, imported data is
validated and versioned like any other edit.
