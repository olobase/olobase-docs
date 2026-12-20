---
title: Data model
---

# Data model

Olobase stores **entities**. There are two kinds:

| Kind | ID | What it is |
|---|---|---|
| Item | `E1`, `E2`, … | A thing: a person, a place, a book, a concept. |
| Property | `P1`, `P2`, … | A kind of relationship or attribute: "instance of", "date of birth", "Wikidata ID". |

IDs are assigned by the server, in sequence, and never reused. They are local
to an installation: `E42` in one installation has nothing to do with `E42` in
another, or with Wikidata's `Q42`.

## An entity document

```json
{
  "id": "E2",
  "rev": 3,
  "kind": "item",
  "labels": { "en": "Ada Lovelace", "tr": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician" },
  "aliases": { "en": ["Augusta Ada King"] },
  "statements": {
    "P1": [
      { "id": "f76666fc-…", "rank": "normal",
        "value": { "type": "item", "value": "E1" } }
    ]
  }
}
```

| Field | Meaning |
|---|---|
| `id`, `rev` | Assigned by the server. `rev` grows by one with every change. |
| `kind` | `item` or `property`. Cannot be changed after creation. |
| `labels` | The name, at most one per language. |
| `descriptions` | A short phrase that tells same-named entities apart. |
| `aliases` | Other names, several per language. |
| `statements` | What is said about the entity, grouped by property. See [Statements](./statements.md). |

### Terms

Labels, descriptions and aliases are called **terms**. Rules:

- Not empty, no leading or trailing whitespace, no control characters, at most
  250 characters.
- An alias may not repeat the label or another alias of the same language
  (compared after [normalisation](./languages.md)).
- **Property labels are unique per language.** Two properties cannot both be
  called "instance of" in English.
- **Item label + description pairs are unique per language.** Two items may
  share the label "Paris", but then their descriptions must differ.

## Properties

A property has three extra fields:

```json
{
  "kind": "property",
  "datatype": "external_id",
  "labels": { "en": "Wikidata ID" },
  "formatter_url": "https://www.wikidata.org/wiki/$1",
  "equivalent_iri": "http://www.wikidata.org/entity/$1"
}
```

| Field | Meaning |
|---|---|
| `datatype` | Required. The type every value of this property must have. Cannot be changed after creation. |
| `formatter_url` | `external_id` properties only. A URL template for showing a value as a link (`$1` is the value). |
| `equivalent_iri` | `external_id` properties only. An IRI template; each value produces an `owl:sameAs` link in RDF. See [Wikidata](../wikidata.md). |

### Datatypes

| Datatype | Values are | Example value |
|---|---|---|
| `item` | another item | `{ "type": "item", "value": "E1" }` |
| `property` | a property | `{ "type": "property", "value": "P1" }` |
| `string` | plain text, not translated (codes, formulas) | `{ "type": "string", "value": "978-0-14-043723-2" }` |
| `text` | text in one language | `{ "type": "text", "text": "Notes on the Analytical Engine", "lang": "en" }` |
| `external_id` | an identifier in another database | `{ "type": "external_id", "value": "Q7259" }` |
| `url` | an http(s) URL | `{ "type": "url", "value": "https://example.org" }` |
| `quantity` | a decimal number, with an optional unit and bounds | `{ "type": "quantity", "amount": "1.50", "unit": "E9" }` |
| `time` | a point in time with a precision and calendar | `{ "type": "time", "value": "1815-12-10", "precision": "day", "calendar": "gregorian" }` |
| `globe_coordinate` | latitude and longitude | `{ "type": "globe_coordinate", "lat": 51.5, "lon": -0.12, "precision": 0.01 }` |

Details of every format: [Values](./values.md).

These are the datatypes of Wikibase, so the data model maps to Wikibase
without loss.
