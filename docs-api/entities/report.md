---
title: Schema report
sidebar_label: Schema report
sidebar_custom_props:
  icon: clipboard-check
description: "Check every item a schema applies to: how many have no start date, and which."
---

# Schema report

Checks **all** items a [schema](/guide/concepts/schemas) applies to, and keeps
what it found. Writes only warn about the item being written; the report also
finds what was [imported](/guide/operations/bulk-import), and what was fine
before the schema changed.

## Start a check

<span class="method post">POST</span> `/entities/{id}/report`

Needs a token. `{id}` is the schema.

```bash
curl -s -X POST http://localhost:8080/entities/S1/report \
  -H 'Authorization: Bearer <token>'
```

Answers `202` at once; the check runs on the server. One check runs at a
time: another one gets `409 report_running`.

## Read the report

<span class="method get">GET</span> `/entities/{id}/report`

```json
{
  "id": "S1",
  "result": {
    "finished_at": "2026-12-29T17:58:47Z",
    "schema_rev": 3,
    "outdated": false,
    "checked": 120,
    "with_findings": 14,
    "findings": [
      { "id": 12, "code": "required_missing", "property": "P4", "items": 14 },
      { "id": 13, "code": "duplicate_external_id", "property": "P7", "items": 2 }
    ]
  }
}
```

| Field | |
|---|---|
| `running` | Only while a check runs: `started_at`, and how far it is (`seen` of `total` items). |
| `result` | The last finished check. It stays until the next one is done; left out if there was none. |
| `failed_at` | The last check, started then, did not finish. Start it again. |

In `result`:

| Field | |
|---|---|
| `outdated` | `true`: the schema has changed since the check. |
| `checked` | Items the schema applies to. |
| `with_findings` | Items with at least one finding. |
| `findings` | One entry per kind of problem and place, in the order of the schema. `items` counts the items that have it. |

`code` is one of the [warning codes](/guide/concepts/schemas#warnings), or
`duplicate_external_id`: another item has the same value in this
`external_id` field, so the two are probably the same thing. The other item
can be of any type.

A finding names its `property`, for a qualifier also the `qualifier`, and for a
missing label the `lang`.

## The items of a finding

<span class="method get">GET</span> `/entities/{id}/report/items?finding={finding}`

```bash
curl -s 'http://localhost:8080/entities/S1/report/items?finding=13&lang=en'
```

```json
{
  "items": [
    { "id": "E12", "label": { "lang": "en", "value": "Winter Concert" },
      "value": "ev-6",
      "same_as": [ { "id": "E13", "label": { "lang": "en", "value": "Winter concert 2026" } } ] },
    { "id": "E13", "label": { "lang": "en", "value": "Winter concert 2026" },
      "value": "ev-6",
      "same_as": [ { "id": "E12", "label": { "lang": "en", "value": "Winter Concert" } } ] }
  ],
  "next": null
}
```

| Parameter | |
|---|---|
| `finding` | The `id` of a finding. It is valid until the next check is done, then `404`. |
| `after` | Next page: the `next` of the previous answer. |
| `limit` | 1 to 500, default 50. |
| `lang` | Language of the labels. |

`value` and `same_as` (at most 5 items) are only there for
`duplicate_external_id`. At most 10,000 items are kept per finding; the count
in the report is complete.

The list is from the time of the check: an item corrected since is still in it
until you check again.
