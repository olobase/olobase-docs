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

New to this? [Schemas by example](schemas-by-example.md) shows types, subtypes
and schemas step by step, in pictures.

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
| `include_subtypes` | `false` | Also for [subtypes](#subtypes) of the types in `applies_to` and `target`. |
| `languages` | | The languages a label is expected in, e.g. `["en", "tr"]`. The control panel opens a row for each of them. |
| `fields` | | The expected fields, in order. A client can show them as a form in this order. |

Each field:

| Field | Default | |
|---|---|---|
| `property` | | A property key or ID. |
| `type` | | The property's datatype. It must match the property. If the property does not exist yet, it is [created](data-model.md#creating-properties-on-the-fly) with this datatype. |
| `required` | `false` | At least one value is expected. |
| `multiple` | `true` | `false`: at most one value is expected. For `text`, one value per language. |
| `reference` | `false` | Every value is expected to name its source: at least one [reference](statements.md). Not for qualifiers, which have no references. |
| `target` | | `item` fields only: the types the linked items are expected to have. |
| `qualifiers` | | The expected qualifiers of each statement of this field, with the same fields (one level only). |

Properties that are not in the schema are allowed. An item can have several
types, and then every schema of each of its types applies.

### The type property

Schemas select items by one property: `instance_of` unless the installation
sets [`OLOBASE_TYPE_PROPERTY`](../operations/configuration.md#olobase_type_property). In
`applies_to` and `target`, write that property's key (or ID); any other
property is an error. It is an ordinary property: the first schema can create
it.

:::warning Choose it before you enter data
Changing `OLOBASE_TYPE_PROPERTY` later does not change the data: existing items
and schemas keep the old property, so the schemas no longer apply to them. See
[Before you enter data](../getting-started/installation.md#before-you-enter-data).
:::

### Subtypes

A concert is an event. Say so with a statement on the *type*:

```json
{ "kind": "item", "labels": { "en": "concert" },
  "statements": { "subclass_of": [ { "value": { "type": "item", "value": "E1" } } ] } }
```

A schema with `"include_subtypes": true` then also applies to concerts, and to
everything that is a subtype of "concert". The same goes for its `target`s: an
opera house will do where a venue is expected.

Without `include_subtypes`, types are matched exactly. The two cases side by
side: [Schemas by example](schemas-by-example.md#step-2-a-concert-is-an-event).

In the panel's query builder, **Items of type** follows the same setting. In
SPARQL you write it as a path, with your own IDs:
`?item obd:P1/obd:P18* obe:E3`. **Ask AI** knows about subtypes as soon as a
type in use has one above it.

The property is `subclass_of` unless the installation sets
[`OLOBASE_SUBTYPE_PROPERTY`](../operations/configuration.md#olobase_subtype_property). Deprecated
statements do not count. [`GET /supertypes`](/api/search#supertypes) tells what
a type is a subtype of.

### What makes a schema invalid

A schema is checked like any other write and rejected with `422` if a type in
`applies_to` or `target` does not exist, a property is listed twice, `type`
does not match the property's datatype, `target` is on a field that is not
`item`, `reference` is on a qualifier, or `applies_to`/`target` uses a property other than the type property.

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
| `reference_missing` | A value of a field with `reference: true` has no reference. |
| `label_missing` | There is no label in one of the schema's `languages` (`params.lang`). |

How values are counted:

- `somevalue` and `novalue` count as values.
- Deprecated statements are not counted.

Warnings are also returned by [`POST /validate`](/api/validate) and by
[`GET /entities/{id}?check=true`](/api/entities/read#query-parameters), which
checks a stored item against the schemas as they are now. Changing a schema
does not change existing items; check them again to see the differences.

## Checking all items

Warnings are about one item. To see how your data stands as a whole, open the
schema in the control panel and click **Check all items**. The answer looks
like this:

> **58 of 120 items** do not have everything.
>
> - No label in tr: 24 of 120
> - start date without a source: 26 of 120
> - No start date: 14 of 120
> - event ID that another item has too: 2 of 120

Click a line to see the items, 50 at a time. **Download CSV** saves the list
(ID, label and address of each item, up to 10,000) for a spreadsheet or a
script. This also covers imported data, for which
`olobase import` gives no schema warnings, and items written before the schema
changed.

The last line is only in the report: items with the same external ID (the same
ORCID, say) are probably the same thing entered twice.

The check runs on the server, and its result stays until the next one. In the
API: [Schema report](/api/entities/report).

## In the control panel

The control panel builds its item form from the schemas:

- **New item:** "What is it?" lists the schemas. Choosing one sets the type
  statement (e.g. `instance_of: event`) and adds the schema's fields.
- **Editing an item:** the schemas that apply to its type put their fields
  first, in schema order, with an empty value to fill in. Fields are marked
  *required*, *one value* or *with a source*; a required field without a value
  is highlighted. The description of the property stands under its name, so
  write there what belongs in the field.
- An `item` field with a `target` suggests only items of those types (the
  picker searches with [`type`](/api/search)).
- Each statement of a field with `qualifiers` opens with an empty value for
  every expected qualifier.
- Once you enter a value that should name its source, an empty reference opens
  below it. **+ Web address** adds a link (property `reference_url`, created
  on first use); next to it are the properties your references use most, such
  as *stated in* or *page*.
- Each of the schema's languages has a row for the label.
- Empty fields, qualifiers, references and language rows are not saved, and a missing field never
  blocks saving: it only shows as a warning. Other properties can still be
  added freely.
- A *one value* field that already has a value offers no **+ Add value**.

![The form for a new item with the schema Person: instance of is set to human; there are rows for an English and a German label; date of birth has a description, the value 1791 and an open reference below it; place of birth, occupation and spouse wait for values; a note lists what is still expected and says that saving is still allowed](../img/panel/item-new.png)

A **?** next to a term explains it: move the mouse over it, or click it.
If there is a [language model](../operations/language-models.md#ask-about-the-page),
**Ask AI** in the bubble answers further questions.

![The bubble of the question mark next to Source expected: a short explanation, an example, and the links Read more in the guide and Ask AI](../img/panel/help.png)

**Creating or editing a schema** needs no JSON. Choose **Schemas** in the menu,
then **Create schema**, or open a schema and click **Edit**:

- **Applies to:** the types the schema is for, picked by name. The form shows
  the type property in front of them (normally `instance_of`). **Include subtypes** adds
  their [subtypes](#subtypes).
- **Labels expected in:** languages, if you want to be reminded of missing
  translations.
- **Fields**, in form order (↑ ↓ to reorder): the property (search, or type a
  new key with its datatype; it is created when the schema is saved),
  **Required**, **Several values**, **Source expected**, and for `item` fields the types linked
  items should have.
- **+ Expected qualifier** adds qualifiers that each value of the field
  should carry, optionally required.

![The schema editor with the schema Person: it applies to items whose instance_of is human, with a checkbox to include subtypes, and expects labels in English and German; below, each field has checkboxes for required, several values and source expected, the types of linked items, and the qualifier start time under spouse](../img/panel/schema.png)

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
