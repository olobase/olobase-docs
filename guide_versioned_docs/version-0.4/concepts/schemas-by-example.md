---
title: Schemas by Example
sidebar_custom_props:
  icon: shapes
description: "Events, concerts and venues: how types, subtypes and schemas work together, in pictures."
---

# Schemas by example

This page builds a small calendar of events and shows what a schema does at
each step. All fields and options are described under [Schemas](schemas.md).

## Item, type, schema

Three things work together:

```mermaid
flowchart LR
    I["<b>Item</b><br/>Book Fair"]
    T["<b>Type</b><br/>event"]
    S["<b>Schema</b><br/>Event"]

    I -- "instance of" --> T
    S -- "applies to" --> T
    S -. "expects these fields" .-> I

    classDef entity fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    classDef schema fill:#FFF4D1,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    class I,T entity
    class S schema
```

- The **item** is the thing you describe: the Book Fair.
- Its **type** says what it is. A type is an ordinary item too, here "event".
- The **schema** says what is expected of everything with that type.

The item never names its schema. It has a type, and the schema is found
through it. So a new schema also covers the items you already have.

## Step 1: a schema for events

In the control panel, choose **Schemas**, then **Create schema**:

| Setting | Value | Meaning |
|---|---|---|
| Applies to | `instance_of`: event | for every item that is an event |
| Labels expected in | en, de | each event should have a name in both languages |
| start date | Required, one value, Source expected | one date, and where it is from |
| location | item, linked items: venue | the place should be a venue |
| event ID | one value | the number in your ticket system, say |

**Create item** now offers "Event", and choosing it opens a form with these
fields.

## Step 2: a concert is an event

Next come concerts. They have a date and a place as well, but their type is
"concert", not "event". Tell Olobase how the two types relate, with one
statement on the item **concert**: `subclass of` → event.

The two properties are easy to mix up:

| Property | Joins | Read it as | Example |
|---|---|---|---|
| `instance_of` | a thing and its type | "is a" | Summer Concert *is a* concert |
| `subclass_of` | a type and a wider type | "every … is a …" | *every* concert *is an* event |

### Without subtypes

A schema matches its type exactly, unless you say otherwise. The concert is
left out:

```mermaid
flowchart BT
    S["<b>Schema Event</b><br/>Include subtypes: off"]
    E["event"]
    C["concert"]
    B["Book Fair<br/>✓ checked"]
    SC["Summer Concert<br/>not checked"]

    S == "applies to" ==> E
    C -- "subclass of" --> E
    B -- "instance of" --> E
    SC -- "instance of" --> C

    classDef on fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    classDef off fill:transparent,stroke:#8A8A8A,stroke-width:2px,stroke-dasharray:5 4,color:#7A7A7A
    classDef schema fill:#FFF4D1,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    class E,B on
    class C,SC off
    class S schema
```

### With subtypes

Edit the schema and turn on **Include subtypes**. Now it follows
`subclass of`, over any number of levels:

```mermaid
flowchart BT
    S["<b>Schema Event</b><br/>Include subtypes: on"]
    E["event"]
    C["concert"]
    B["Book Fair<br/>✓ checked"]
    SC["Summer Concert<br/>✓ checked"]

    S == "applies to" ==> E
    C -- "subclass of" --> E
    B -- "instance of" --> E
    SC -- "instance of" --> C

    classDef on fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    classDef schema fill:#FFF4D1,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    class E,B,C,SC on
    class S schema
```

This is why the form of a concert asks for a start date and a location:
they come from the schema Event.

The same setting works for linked items. If "opera house" is a
`subclass of` venue, an opera house is a good answer where the schema expects
a venue.

## Step 3: fields only concerts have

A concert also has a performer, which a book fair does not. Do not add it to
Event. Create a second schema, **Concert**, for the type "concert", with that
one field. Both schemas then apply, and nothing has to be written twice:

```mermaid
flowchart LR
    SE["<b>Schema Event</b><br/>start date<br/>location<br/>event ID"]
    SC["<b>Schema Concert</b><br/>performer"]
    F1["<b>Form of a book fair</b><br/>start date<br/>location<br/>event ID"]
    F2["<b>Form of a concert</b><br/>start date<br/>location<br/>event ID<br/>performer"]

    SE --> F1
    SE -- "Include subtypes" --> F2
    SC --> F2

    classDef entity fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    classDef schema fill:#FFF4D1,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    class F1,F2 entity
    class SE,SC schema
```

In the control panel, the small name under each field tells which schema it
comes from:

![The form for a new concert. Above the fields it says that they come from the schemas Event and Concert. Start date, location and event ID are marked Event, performer is marked Concert. A yellow box lists what is still expected: a label in German, a start date and a performer](../img/panel/schema-subtypes.png)

## Step 4: something is missing

Suppose you save this form without a performer. It is saved. A schema only
warns:

```mermaid
flowchart TB
    W["You save an item"] --> V{"Datatypes and<br/>links correct?"}
    V -- "no" --> X["<b>Refused</b><br/>with the reasons"]
    V -- "yes" --> D["<b>Saved</b>"]
    D --> C{"As the schemas<br/>expect?"}
    C -- "yes" --> OK["No warnings"]
    C -- "no" --> N["<b>Warnings</b><br/>in the form, the API<br/>and the report"]

    classDef saved fill:#EDBD2B,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    classDef warn fill:#FFF4D1,stroke:#B98900,stroke-width:2px,color:#1B1B1D
    class D saved
    class N warn
```

Real data has gaps: the date of a planned concert may not be known yet. An
entry with a gap is better than no entry, and you can find it again later.

## Step 5: check all items

Our calendar now has four entries. Open the schema Event and click **Check all
items**:

![The report of the schema Event: 3 of 4 items do not have everything. Summer Concert has no German label and no source for its start date, City Marathon has no start date, and City Marathon and Marathon 2027 have the same event ID EV-2](../img/panel/schema-report.png)

| Line | What happened | What to do |
|---|---|---|
| No label in de | Summer Concert has only an English name. | Add the German one. |
| start date without a source | Its date is there, but not where it is from. | Add a reference, e.g. **+ Web address**. |
| No start date | City Marathon has no date. | Fill it in. |
| event ID that another item has too | City Marathon and Marathon 2027 both have `EV-2`. | Probably one marathon entered twice, or a typing error. |

Summer Concert is in this list because the schema includes subtypes. That it
has no performer is not shown here: this is a check of the schema Concert, so
open that one and check there.

After correcting items, or after changing the schema, click **Check again**.

## Queries follow the types too

"All events" usually means concerts as well. The query builder uses the
schema's setting: with **Include subtypes** on, **Items of type: event** finds
them. In SPARQL, write the path yourself; the IDs are those of your own
`instance_of`, `subclass_of` and "event":

```sparql
SELECT ?item WHERE {
  ?item obd:P1/obd:P12* obe:E10 .
}
```

`obd:P12*` means "and up through any number of `subclass_of`". Without it, the
query finds only items whose type is exactly "event".

## Which change do I need?

| You want | Do this |
|---|---|
| the same fields for concerts, festivals and exhibitions | one schema for "event" with **Include subtypes**; a `subclass of` statement on each type |
| an extra field for concerts only | a second schema for "concert" |
| concerts without the event fields | turn off **Include subtypes** |
| a field on one single item | nothing: add the property to that item, a schema does not forbid it |
| a hint which places fit | set the types of linked items for the field, e.g. venue |
| an explanation for the people entering data | write it in the property's description; it stands under the field's name |

If a type's fields do not appear in the form, check these in order:

1. The item's `instance_of` names the type.
2. The type has a `subclass of` statement that leads to the schema's type.
   The property must have the datatype **item**, not string.
3. **Include subtypes** is on in the schema.
