---
title: Statements
sidebar_custom_props:
  icon: list-tree
description: "Statements with qualifiers, references, ranks, unknown and no value."
---

# Statements

A **statement** says one thing about an entity: "Ada Lovelace — instance of —
human". It can be refined by qualifiers and backed by references:

```mermaid
flowchart LR
    E["<b>Entity</b><br/>E2 · Ada Lovelace"]
    S["<b>Statement</b><br/>property instance_of (P1)<br/>rank: normal"]
    V["<b>value</b><br/>E1 · human"]
    Q["<b>qualifier</b><br/>start_time (P3): 1843"]
    R["<b>reference</b><br/>stated_in (P4): E100"]

    E -- "statements.instance_of[0]" --> S
    S -- "value" --> V
    S -- "qualifiers" --> Q
    S -- "references" --> R

    classDef entity fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    class E,V entity
```

Statements are grouped by property:

```json
"statements": {
  "instance_of": [
    {
      "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b",
      "rank": "normal",
      "value": { "type": "item", "value": "E1" },
      "qualifiers": {
        "start_time": [ { "type": "time", "value": "1843", "precision": "year", "calendar": "gregorian" } ]
      },
      "references": [
        { "stated_in": [ { "type": "item", "value": "E100" } ] }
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
