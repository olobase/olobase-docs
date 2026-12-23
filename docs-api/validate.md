---
title: Validate
sidebar_custom_props:
  icon: circle-check
description: "Validate a document without saving it."
---

# Validate without saving

<span class="method post">POST</span> `/validate`

Runs the full validation of a document, exactly as a write would, but saves
nothing. Editors use it to show errors while the user types.

| Query parameter | |
|---|---|
| `for` | Optional. Validate as an update of this entity, e.g. `?for=E2`: statement IDs are checked against it and label uniqueness ignores the entity itself. Without it, the document is validated as a new entity. |

The body is the same as for [create](./entities/create.md) or
[update](./entities/update.md).

```bash
curl -s -X POST 'http://localhost:8080/validate?for=E2' -d '{
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "statements": { "instance_of": [ { "value": { "type": "string", "value": "human" } } ] }
}'
```

## Response

Valid: `200 OK`

```json
{ "valid": true }
```

If saving the document would
[create properties](/guide/concepts/data-model#creating-properties-on-the-fly),
they are listed. Nothing is created here:

```json
{ "valid": true, "new_properties": [ { "key": "part_of", "datatype": "item" } ] }
```

If [schemas](/guide/concepts/schemas) apply, the differences are listed as
`warnings`. They do not make the document invalid:

```json
{ "valid": true, "warnings": [ { "path": "statements.start_time", "code": "required_missing", "…": "…" } ] }
```

Invalid: `422`, the same body a write would return:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "document has 1 validation errors",
    "violations": [
      { "path": "statements.instance_of[0].value", "code": "datatype_mismatch",
        "message": "the property expects a `item` value, got `string`",
        "params": { "expected": "item", "actual": "string" } }
    ]
  }
}
```
