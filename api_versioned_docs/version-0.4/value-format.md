---
title: Value format
sidebar_custom_props:
  icon: braces
description: "Quick reference of every value type."
---

# Value format

Every value is an object with a `type`:

| `type` | Fields | Example |
|---|---|---|
| `item` | `value` | `{ "type": "item", "value": "E1" }` |
| `property` | `value` | `{ "type": "property", "value": "P5" }` |
| `string` | `value` | `{ "type": "string", "value": "978-0-14-043723-2" }` |
| `text` | `text`, `lang` | `{ "type": "text", "text": "Notes", "lang": "en" }` |
| `external_id` | `value` | `{ "type": "external_id", "value": "Q7259" }` |
| `url` | `value` | `{ "type": "url", "value": "https://example.org" }` |
| `quantity` | `amount`, `unit`?, `bounds`? | `{ "type": "quantity", "amount": "1.50", "unit": "E9" }` |
| `time` | `value`, `precision`, `calendar` | `{ "type": "time", "value": "1843", "precision": "year", "calendar": "gregorian" }` |
| `globe_coordinate` | `lat`, `lon`, `precision`, `globe`? | `{ "type": "globe_coordinate", "lat": 51.5, "lon": -0.12, "precision": 0.01 }` |
| `somevalue` | none | `{ "type": "somevalue" }` |
| `novalue` | none | `{ "type": "novalue" }` |

`?` marks optional fields. Rules and details for each type:
[Values](/guide/concepts/values).

A statement:

```json
{
  "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b",
  "rank": "normal",
  "value": { "type": "item", "value": "E1" },
  "qualifiers": { "start_time": [ { "type": "time", "value": "1843", "precision": "year", "calendar": "gregorian" } ] },
  "references": [ { "stated_in": [ { "type": "item", "value": "E100" } ] } ]
}
```

`id` is left out for new statements; `rank` defaults to `normal`;
`qualifiers` and `references` may be left out.
