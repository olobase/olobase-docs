---
title: First steps
sidebar_custom_props:
  icon: footprints
description: "Create a property and two items, read them back and query them with SPARQL."
---

# First steps

This page creates a small graph (a property, two items and a statement) and
queries it. It assumes the server from [Installation](./installation.md) is
running on `localhost:8080`.

```bash
T='Authorization: Bearer alice-token-0123456789'
```

## 1. Create a property

Properties describe relationships. Every property has a **datatype** that its
values must match. "instance of" points to other items, so its datatype is
`item`:

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "property",
  "datatype": "item",
  "key": "instance_of",
  "labels": { "en": "instance of", "tr": "örneği" }
}'
```

```json
{
  "id": "P1",
  "rev": 1,
  "kind": "property",
  "datatype": "item",
  "key": "instance_of",
  "labels": { "en": "instance of", "tr": "örneği" }
}
```

The server assigns the ID. Properties are numbered `P1`, `P2`, …; items `E1`,
`E2`, …. The **key** `instance_of` is the name you use for this property in
documents; if you leave it out, the server suggests one from the label. See
[Property keys](../concepts/data-model.md#property-keys).

:::tip

This step is optional. If you use a key that does not exist yet, the server
[creates the property](../concepts/data-model.md#creating-properties-on-the-fly)
for you.

:::

## 2. Create items

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "item",
  "labels": { "en": "human", "tr": "insan" }
}'
```

This returns `E1`. Now an item with a statement that uses `instance_of`
(writing `"P1"` instead works the same):

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician" },
  "statements": {
    "instance_of": [ { "value": { "type": "item", "value": "E1" } } ]
  }
}'
```

```json
{
  "id": "E2",
  "rev": 1,
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "descriptions": { "en": "English mathematician" },
  "statements": {
    "instance_of": [
      {
        "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b",
        "rank": "normal",
        "value": { "type": "item", "value": "E1" }
      }
    ]
  }
}
```

The server gave the statement an `id`. Send it back when you update the
statement later.

## 3. Read it back

```bash
curl -s 'http://localhost:8080/entities/E2?lang=tr&resolve_labels=true'
```

`resolve_labels=true` adds the labels of everything the entity refers to, so a
client can show "örneği: insan" without further requests:

```json
"referenced_labels": {
  "E1": { "lang": "tr", "value": "insan" },
  "instance_of": { "lang": "tr", "value": "örneği" }
}
```

As RDF:

```bash
curl -s http://localhost:8080/entities/E2.ttl
```

## 4. Make an invalid edit

Validation reports every problem at once, each with its path:

```bash
curl -s -X POST http://localhost:8080/entities -H "$T" -d '{
  "kind": "item",
  "labels": { "en": " Charles Babbage" },
  "statements": {
    "instance_of": [ { "value": { "type": "item", "value": "E999" } } ]
  }
}'
```

```json
{
  "error": {
    "code": "validation_failed",
    "message": "document has 2 validation errors",
    "violations": [
      { "path": "labels.en", "code": "surrounding_whitespace",
        "message": "text must not start or end with whitespace" },
      { "path": "statements.instance_of[0].value", "code": "entity_not_found",
        "message": "E999 does not exist", "params": { "id": "E999" } }
    ]
  }
}
```

## 5. Query with SPARQL

Within a second the sync worker has sent the changes to QLever:

```bash
curl -s http://localhost:8080/sparql \
  -H 'Accept: text/tab-separated-values' \
  --data-urlencode 'query=SELECT ?person ?name WHERE {
    ?person obd:P1 obe:E1 ;
            rdfs:label ?name .
  }'
```

```text
?person	?name
<http://localhost:8080/entity/E2>	"Ada Lovelace"@en
```

In RDF properties appear by ID (`obd:P1`), because IRIs must never change.
The prefixes `obd:`, `obe:` and `rdfs:` are predefined. See
[Querying](../sparql/querying.md).

## The same in the control panel

Everything above also works without code. Open the control panel
(`http://localhost:8081` with the setup wizard's defaults) and sign in.

**Create a property:** choose **Properties** in the menu on the left, then
**Create property**. Enter a label and choose the datatype. The key is made
from the English label if you leave it empty.

![The form for a new property: the label "date of death", the datatype "time" and an empty key field](../img/panel/property-new.png)

**Create an item:** choose **Items**, then **Create item**. Enter a label and a
description. Under **Statements**, search for a property and click **Add**,
then fill in its value. If there are [schemas](../concepts/schemas.md),
**What is it?** offers them, and choosing one adds its fields.

**Read it back:** after **Create** you see the item's page. **Edit** changes it,
**History** shows every [revision](../concepts/revisions.md), and the links at
the bottom download it as JSON or RDF.

![The page of the item Ada Lovelace: tabs for reading, editing and history, a note that the schema expects a source for the date of birth, the statements with their values, and the names in other languages](../img/panel/item.png)

**Query:** choose **Query**. You can write SPARQL there, or let the
[query builder](../sparql/querying.md) write it for you.

**Light or dark:** the moon or sun at the top right changes the colours. **Profile**, in
the menu under your name, has the same choice and **Auto**, which follows your
operating system. It is saved with your account. The built-in admin changes the
password there too.

![The profile page: name, identity, role and end of the session, the choice between Auto, Light and Dark, and the form to change the password](../img/panel/profile.png)
