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

## Qualifiers

A qualifier adds context to a statement. It does not say something new about
the entity; it says when, where or how the statement holds. Without its
qualifiers the statement could be misleading:

| Statement | Qualifiers |
|---|---|
| Ada Lovelace — spouse — William King | `start_time` 1835 |
| Istanbul — population — 15,655,924 | `point_in_time` 2023, `determination_method` census |
| Marie Curie — award received — Nobel Prize in Physics | `point_in_time` 1903, `together_with` Pierre Curie |
| Concert — location — Big Hall | `role` main stage |

Qualifiers are grouped by property, like statements. Each property holds a
list of values, so a qualifier can have several values:

```json
{
  "value": { "type": "item", "value": "E40" },
  "qualifiers": {
    "point_in_time": [ { "type": "time", "value": "1903", "precision": "year", "calendar": "gregorian" } ],
    "together_with": [
      { "type": "item", "value": "E41" },
      { "type": "item", "value": "E42" }
    ]
  }
}
```

Rules:

- A qualifier is a plain value, not a statement: it has no `id`, `rank`,
  qualifiers or references of its own.
- Its type must match its property's datatype, as for main values. Any
  property can be a qualifier; there are no separate "qualifier properties".
- `somevalue` and `novalue` are allowed ("end time: unknown").
- A property with an empty list (`"together_with": []`) is an error
  (`empty_list`); leave the property out instead.
- Like everywhere, you can write a property key or ID. A new key creates the
  property, with the datatype of its first value.
- A [schema](schemas.md) can list the qualifiers it expects for a field.

**Qualifier or separate statement?** If the extra value only makes sense
together with this statement ("since when was she married to *him*?"), it is
a qualifier. If it is true of the entity on its own ("her date of birth"), it
is a statement.

In SPARQL, qualifiers are on the statement node: `?st obq:P3 ?time`. The
shortcut edges (`obd:`) carry the main value only, so a query on `obd:` sees
no qualifiers. See [Querying](../sparql/querying.md).

## References

A reference says where a statement comes from. A statement can have several
references, one per source. Each reference is a group of values by property
that together describe one source:

```json
"references": [
  {
    "stated_in": [ { "type": "item", "value": "E100" } ],
    "page": [ { "type": "string", "value": "12" } ]
  },
  {
    "reference_url": [ { "type": "url", "value": "https://example.org/ada" } ],
    "retrieved": [ { "type": "time", "value": "2026-12-01", "precision": "day", "calendar": "gregorian" } ]
  }
]
```

Here there are two sources: page 12 of a book (E100), and a web page,
retrieved on 1 December 2026. Values that belong to the same source go into
the same reference; another source is another reference.

Rules:

- The values follow the same rules as qualifiers: the type matches the
  property's datatype, `somevalue` and `novalue` are allowed, no empty lists,
  keys or IDs.
- A reference must have at least one value (`empty_reference`).
- References belong to the statement, not to one of its qualifiers: they back
  the whole statement, qualifiers included.
- Olobase does not fix which properties a reference uses. Common choices are
  "stated in" (item), "reference URL" (url), "page" (string) and "retrieved"
  (time); create the ones you need like any other property.

In SPARQL, each reference is a node of its own: `?st ob:reference ?ref .
?ref obr:P4 ?source`. See [RDF vocabulary](../sparql/rdf-vocabulary.md).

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

A property can have several statements, and they are not always equally
valid. The rank says how a statement compares to the other statements of the
same property:

| Rank | Use |
|---|---|
| `preferred` | The current or best value, when there are several. |
| `normal` | A valid value. The default when `rank` is left out. |
| `deprecated` | Known to be wrong or no longer valid, kept on record (e.g. a widespread error), ideally with a reference. |

For example, a city with population figures from several censuses: all of
them are true, and the latest is `preferred`. A wrong birth date that
appears in many sources is not deleted but marked `deprecated`, so that the
record shows it is known to be wrong:

```json
"population": [
  { "rank": "preferred", "value": { "type": "quantity", "amount": "15655924" },
    "qualifiers": { "point_in_time": [ { "type": "time", "value": "2023", "precision": "year", "calendar": "gregorian" } ] } },
  { "value": { "type": "quantity", "amount": "13255685" },
    "qualifiers": { "point_in_time": [ { "type": "time", "value": "2008", "precision": "year", "calendar": "gregorian" } ] } }
]
```

What the rank changes:

| | `preferred` | `normal` | `deprecated` |
|---|---|---|---|
| SPARQL shortcut edges (`obd:`) | yes | only if the property has no preferred statement | never |
| Full statements in SPARQL (`obp:`, with `ob:rank`) | yes | yes | yes |
| Counted by [schemas](schemas.md#warnings) | yes | yes | no |
| Found by external ID ([`?external=`](/api/entities/find-by-external-id)) | yes | yes | no |

So a query on `obd:` gets only the best values; to see every statement,
including deprecated ones, query the full statements. See
[RDF vocabulary](../sparql/rdf-vocabulary.md) and
[Querying](../sparql/querying.md#deprecated-statements).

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

## In the control panel

On an entity's **Edit** page, statements are grouped by property. Each value
has its own row: whether it is a value, unknown or none, the value itself, its
rank, and **×** to remove it.

- **+ Add value** adds another statement for the same property.
- **+ Qualifier** adds a [qualifier](#qualifiers) to this statement.
- **+ Reference** adds a [source](#references); **+ Add to this reference**
  adds more details about the same source.
- To use another property, search for it in the field below the statements
  and click **Add**. If it does not exist, type its name and choose a
  datatype; it is created when you save.

![The statement "spouse: William King" in the edit form, with the qualifier start time 1835 and a reference made of a URL and the date it was retrieved](../img/panel/statement.png)

## Validation

Statements are checked against the stored data:

- the property exists (`property_not_found`),
- the value type matches its datatype (`datatype_mismatch`),
- referenced items and properties exist (`entity_not_found`).

The same rules apply to qualifier and reference values.
