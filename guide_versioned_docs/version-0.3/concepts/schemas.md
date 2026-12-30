---
title: Schemas
sidebar_custom_props:
  icon: shapes
description: "Say what items of a type are expected to have. Schemas warn; they never block a write."
---

# Schemas

A **schema** says what items of some types are expected to have: an event has
a start time, a location that is a venue, and so on. Schemas are entities of
their own (`kind: "schema"`, IDs `S1`, `S2`, …) with a key, labels and a list
of fields.

Schemas **never block a write**. An item that does not match its schema is
still saved; the response lists `warnings`. Checking input belongs to your
application. Olobase checks types and references, like a database does, and
tells you where an item differs from its schema.

## A schema

```bash
curl -s -X POST http://localhost:8080/entities \
  -H 'Authorization: Bearer <token>' -H 'Content-Type: application/json' -d '{
  "kind": "schema",
  "labels": { "en": "Event" },
  "applies_to": { "instance_of": ["E1"] },
  "fields": [
    { "property": "start_time", "type": "time", "required": true, "multiple": false },
    { "property": "location", "type": "item", "target": { "instance_of": ["E2"] },
      "qualifiers": [ { "property": "role", "type": "string" } ] },
    { "property": "name", "type": "text", "multiple": false }
  ]
}'
```

| Field | | |
|---|---|---|
| `key` | optional | A name for programs, e.g. `event`. Made from the English label if missing. Schema keys are separate from property keys and are permanent, like [property keys](data-model.md#property-keys). |
| `applies_to` | required | The items the schema applies to: those whose type property has one of these values. Here: items with `instance_of` E1 ("event"). |
| `fields` | | The expected fields, in order. A client can show them as a form in this order. |

Each field:

| Field | Default | |
|---|---|---|
| `property` | | A property key or ID. |
| `type` | | The property's datatype. It must match the property. If the property does not exist yet, it is [created](data-model.md#creating-properties-on-the-fly) with this datatype. |
| `required` | `false` | At least one value is expected. |
| `multiple` | `true` | `false`: at most one value is expected. For `text`, one value per language. |
| `target` | | `item` fields only: the types the linked items are expected to have. |
| `qualifiers` | | The expected qualifiers of each statement of this field, with the same fields (one level only). |

Properties that are not in the schema are allowed. An item can have several
types, and then every schema of each of its types applies.

### The type property

Schemas select items by one property: `instance_of` unless the installation
sets [`OLOBASE_TYPE_PROPERTY`](../operations/configuration.md). In
`applies_to` and `target`, write that property's key (or ID); any other
property is an error. It is an ordinary property: the first schema can create
it.

Types are matched exactly. A schema for "event" does not apply to an item
whose type is "concert", even if "concert" is a subclass of "event"; list
every type you want.

### What makes a schema invalid

A schema is checked like any other write and rejected with `422` if a type in
`applies_to` or `target` does not exist, a property is listed twice, `type`
does not match the property's datatype, `target` is on a field that is not
`item`, or `applies_to`/`target` uses a property other than the type property.

## Warnings

Writing an item that a schema applies to returns the differences as
`warnings`, in the same shape as [validation errors](/api/errors#validation-errors):

```json
{
  "id": "E4",
  "rev": 1,
  "…": "…",
  "warnings": [
    { "path": "statements.start_time", "code": "required_missing",
      "message": "P4 is expected", "params": { "property": "P4", "schema": "S1" } },
    { "path": "statements.location[0].value", "code": "wrong_target_type",
      "message": "E3 is not of an expected type (E2)",
      "params": { "id": "E3", "expected": ["E2"], "schema": "S1" } }
  ]
}
```

| Code | |
|---|---|
| `required_missing` | A required field has no value. |
| `too_many_values` | A field with `multiple: false` has more than one value (for `text`: in one language; `params.lang`). |
| `wrong_target_type` | The linked item has none of the `target` types. |
| `target_type_unknown` | The linked item has no type, so it cannot be checked. |

How values are counted:

- `somevalue` and `novalue` count as values.
- Deprecated statements are not counted.

Warnings are also returned by [`POST /validate`](/api/validate) and by
[`GET /entities/{id}?check=true`](/api/entities/read#query-parameters), which
checks a stored item against the schemas as they are now. Changing a schema
does not change existing items; check them again to see the differences.

## In the control panel

The control panel builds its item form from the schemas:

- **New item:** "What is it?" lists the schemas. Choosing one sets the type
  statement (e.g. `instance_of: event`) and adds the schema's fields.
- **Editing an item:** the schemas that apply to its type put their fields
  first, in schema order, with an empty value to fill in. Fields are marked
  *required* or *one value*; a required field without a value is
  highlighted.
- An `item` field with a `target` suggests only items of those types (the
  picker searches with [`type`](/api/search)).
- Each statement of a field with `qualifiers` opens with an empty value for
  every expected qualifier.
- Empty fields and qualifiers are not saved, and a missing field never
  blocks saving: it only shows as a warning. Other properties can still be
  added freely.
- A *one value* field that already has a value offers no **+ Add value**.

![The form for a new item with the schema Person: instance of is set to human, and date of birth, place of birth, occupation and spouse wait for values; a note says that date of birth is expected and that saving is still allowed](../img/panel/item-new.png)

**Creating or editing a schema** needs no JSON. Choose **Schemas** in the menu,
then **Create schema**, or open a schema and click **Edit**:

- **Applies to:** the type property (by key, normally `instance_of`) and
  the types the schema is for, picked by name.
- **Fields**, in form order (↑ ↓ to reorder): the property (search, or type a
  new key with its datatype; it is created when the schema is saved),
  **Required**, **Several values**, and for `item` fields the types linked
  items should have.
- **+ Expected qualifier** adds qualifiers that each value of the field
  should carry, optionally required.

![The schema editor with the schema Person: it applies to items whose instance_of is human; below, each field has checkboxes for required and several values, the types of linked items, and the qualifier start time under spouse](../img/panel/schema.png)

**Edit as JSON** shows the same schema as `applies_to` and `fields`; a schema
that uses more than one type property can only be edited there.

## In SPARQL

Schemas are in the graph like everything else:

```sparql
PREFIX ob: <https://olobase.org/ns#>
SELECT ?schema ?property ?required WHERE {
  ?schema a ob:Schema ; ob:field ?f .
  ?f ob:property ?property ; ob:required ?required .
}
```

See the [RDF vocabulary](../sparql/rdf-vocabulary.md#schemas).

## Wikidata

Wikidata describes shapes with EntitySchemas written in ShEx. Olobase schemas
are a simple JSON subset of what ShEx can say, so they can be translated to
ShEx when needed.
