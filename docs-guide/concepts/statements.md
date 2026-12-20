---
title: Statements
---

# Statements

A **statement** says one thing about an entity: "Ada Lovelace — instance of —
human". Statements are grouped by property:

```json
"statements": {
  "P1": [
    {
      "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b",
      "rank": "normal",
      "value": { "type": "item", "value": "E1" },
      "qualifiers": {
        "P3": [ { "type": "time", "value": "1843", "precision": "year", "calendar": "gregorian" } ]
      },
      "references": [
        { "P4": [ { "type": "item", "value": "E100" } ] }
      ]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `id` | Assigned by the server (a UUID). Leave it out for a new statement; send it back when you keep or change an existing one. |
| `rank` | `preferred`, `normal` (default) or `deprecated`. |
| `value` | The main value. Its type must match the property's datatype. |
| `qualifiers` | Extra values that refine the statement ("start time: 1843"), grouped by property. |
| `references` | Sources. Each reference is a group of values by property ("stated in: E100, page: 12"). |

A property may have several statements: a person can have several
occupations.

## Unknown value and no value

Every value position (main value, qualifier, reference) may hold, instead of a
value:

| JSON | Meaning | Example |
|---|---|---|
| `{ "type": "somevalue" }` | There is a value, but it is unknown. | Date of birth: unknown |
| `{ "type": "novalue" }` | There is no value. | Child: none |

These are valid for every datatype. "No value" is a statement in its own
right: it says something different from leaving the property out.

## Ranks

| Rank | Use |
|---|---|
| `preferred` | The current or best value, when there are several. |
| `normal` | Default. |
| `deprecated` | Known to be wrong, kept on record (e.g. a widespread error). |

In SPARQL, the shortcut edges (`obd:`) follow the ranks: if a property has
preferred statements, only those are used; otherwise the normal ones;
deprecated statements never. The full statements, with every rank, remain
available. See [RDF vocabulary](../sparql/rdf-vocabulary.md).

## Statement IDs and updates

An update sends the **whole** entity document. The server compares it to the
stored one:

- A statement with an `id` that belongs to this entity is kept (and changed,
  if its content changed).
- A statement without an `id` is new; the server assigns one.
- A stored statement that is missing from the document is removed.
- An `id` that does not belong to the entity is an error
  (`unknown_statement_id`), and so is moving a statement to another property
  (`statement_property_changed`).

## Validation

Statements are checked against the stored data:

- the property exists (`property_not_found`),
- the value type matches its datatype (`datatype_mismatch`),
- referenced items and properties exist (`entity_not_found`).

The same rules apply to qualifier and reference values.
