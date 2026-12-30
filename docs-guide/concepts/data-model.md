---
title: Data model
sidebar_custom_props:
  icon: boxes
description: "Items, properties, terms and datatypes."
---

# Data model

Olobase stores **entities**. There are three kinds:

| Kind | ID | What it is |
|---|---|---|
| Item | `E1`, `E2`, … | A thing: a person, a place, a book, a concept. |
| Property | `P1`, `P2`, … | A kind of relationship or attribute: "instance of", "date of birth", "Wikidata ID". |
| Schema | `S1`, `S2`, … | What items of a type are expected to have. See [Schemas](schemas.md). |

IDs are assigned by the server, in sequence, and never reused. They are local
to an installation: `E42` in one installation has nothing to do with `E42` in
another, or with Wikidata's `Q42`.

## An entity document

```json
{
  "id": "E2",
  "rev": 4,
  "kind": "item",
  "labels": { "en": "Ada Lovelace", "tr": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician" },
  "aliases": { "en": ["Augusta Ada King", "Countess of Lovelace"] },
  "statements": {
    "instance_of": [
      { "id": "f76666fc-…", "rank": "normal",
        "value": { "type": "item", "value": "E1" } }
    ]
  }
}
```

| Field | Meaning |
|---|---|
| `id`, `rev` | Assigned by the server. `rev` grows by one with every change. |
| `kind` | `item`, `property` or `schema`. Cannot be changed after creation. |
| `labels` | The name, at most one per language. |
| `descriptions` | A short phrase that tells same-named entities apart. |
| `aliases` | Other names, several per language. |
| `statements` | What is said about the entity, grouped by property. See [Statements](./statements.md). |

The control panel shows the same item like this (the JSON above is shortened):

![The page of the item Ada Lovelace with six numbers: 1 at the name and ID, 2 at the description, 3 at the other names, 4 at the statements, 5 at the names in other languages, 6 at the revision number](../img/panel/item-numbered.png)

1. The name, from `labels`, in the language you read in, and the `id` in brackets.
2. The short description, from `descriptions`.
3. Other names, from `aliases`.
4. The `statements`. On the left is the property, with its [key](#property-keys)
   below the name if the two differ; on the right is the value.
5. The names and descriptions in every language: again `labels` and
   `descriptions`.
6. The revision number, `rev`.

### Terms

Labels, descriptions and aliases are called **terms**. Rules:

- Not empty, no leading or trailing whitespace, no control characters, at most
  250 characters.
- An alias may not repeat the label or another alias of the same language
  (compared after [normalisation](./languages.md)).
- **Properties and schemas need a label** in at least one language; items
  may have none.
- **Property labels are unique per language.** Two properties cannot both be
  called "instance of" in English.
- **Item label + description pairs are unique per language.** Two items may
  share the label "Paris", but then their descriptions must differ.

## Properties

A property has a few extra fields. To create one in the control panel, see
[First steps](../getting-started/first-steps.md#the-same-in-the-control-panel).

```json
{
  "kind": "property",
  "datatype": "external_id",
  "key": "wikidata_id",
  "labels": { "en": "Wikidata ID" },
  "formatter_url": "https://www.wikidata.org/wiki/$1",
  "equivalent_iri": "http://www.wikidata.org/entity/$1"
}
```

| Field | Meaning |
|---|---|
| `datatype` | Required. The type every value of this property must have. Cannot be changed after creation. |
| `key` | The property's name in documents and API responses, such as `instance_of`. Suggested from the label if you leave it out. See [Property keys](#property-keys). |
| `formatter_url` | `external_id` properties only. A URL template for showing a value as a link (`$1` is the value). |
| `equivalent_iri` | `external_id` properties only. An IRI template; each value produces an `owl:sameAs` link in RDF. See [Wikidata](../wikidata.md). |

### Property keys

Every property has a **key**: a name such as `instance_of`, the same in every
language. You use keys, not IDs, when you write and read documents. The ID
(`P1`) stays in the background as the permanent identifier.

```json
{ "kind": "property", "datatype": "item", "key": "instance_of",
  "labels": { "en": "instance of", "tr": "örneği" } }
```

Wherever a property is named in a document (`statements`, `qualifiers`,
`references`), you can write **either its key or its ID**. Both mean the same
property, so these two requests are identical:

```json
"statements": {
  "instance_of": [ { "value": { "type": "item", "value": "E1" } } ]
}
```

```json
"statements": {
  "P1": [ { "value": { "type": "item", "value": "E1" } } ]
}
```

You can also mix them in one document, for example `instance_of` in
`statements` and `P3` in a qualifier. Use whichever is easier: keys are easier
to read in scripts, IDs never change. Only naming the same property twice
(`instance_of` and `P1` together) is an error.

Responses name properties by key. To get IDs back, add `?keys=false`:

| Request | `statements` in the response |
|---|---|
| `GET /entities/E2` | `"instance_of": [ … ]` |
| `GET /entities/E2?keys=false` | `"P1": [ … ]` |

- **If you leave the key out**, the server suggests one from the English label
  (or the first label): `Place of birth` becomes `place_of_birth`,
  `Doğum yeri` becomes `dogum_yeri`. If that key is taken, it adds `_2`, `_3`, ….
  The response shows the key it chose.
- **A key is never removed.** An update that leaves `key` out keeps the stored
  key.
- **Responses use keys.** Add `?keys=false` to any read or write to get IDs
  instead.
- Naming the same property twice, once by key and once by ID, is an error
  (`duplicate_property`).
- Validation errors use the names you wrote: `statements.instance_of[0].value`.
- A key is 1–64 characters `a-z`, `0-9` and `_`, starts with a letter, and
  does not look like an ID (`p12` is not allowed).
- **Keys are permanent.** A key, once given to a property, always names that
  property. If you rename the key, the old one keeps working as an alias, so
  scripts do not break, and it cannot be given to another property.
- IDs are used where an identifier must never change: the database, revision
  history, RDF and SPARQL (`obd:P1`), and the mapping to Wikibase.
- Only properties have keys. Labels are not used as keys: they differ by
  language and may be edited at any time.

### Creating properties on the fly

You do not have to create a property before you use it. If a write uses a key
that no property has, the server creates the property together with the entity:

```json
{
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "statements": {
    "date_of_birth": [
      { "value": { "type": "time", "value": "1815-12-10",
                   "precision": "day", "calendar": "gregorian" } }
    ]
  }
}
```

The response lists what was created:

```json
"created_properties": [
  { "id": "P7", "key": "date_of_birth", "datatype": "time" }
]
```

- The **datatype** is the `type` of the first value under the key. It cannot be
  changed later.
- The **label** is made from the key ("date of birth"), in the first fallback
  language of the installation. Edit the property to add other languages.
- This works in `statements`, `qualifiers` and `references`.
- If the document is invalid, nothing is created.
- Unknown **IDs** such as `P99` are always an error.

:::warning[Check your spelling]

A misspelled key, such as `date_of_brith`, also creates a property, and keys are
permanent. Look at `created_properties` in the response, or call
[`/validate`](/api/validate) first: it lists `new_properties` without creating
them. Once your properties are settled, set `OLOBASE_CREATE_PROPERTIES=false`
to have unknown keys rejected (`property_not_found`). See
[Configuration](../operations/configuration.md).

:::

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
