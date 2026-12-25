---
title: Search
sidebar_custom_props:
  icon: search
description: "GET /search: find entities by label, alias, ID or key."
---

# Search

<span class="method get">GET</span> `/search?q={text}`

Finds entities by label or alias in any language, by ID (`E12`) and by
property or schema key (`instance_of`). Built for search boxes and
autocomplete: best matches first, each with one label and description.

```bash
curl -s 'http://localhost:8080/search?q=istanbul&lang=tr'
```

```json
{
  "results": [
    { "id": "E2", "kind": "item",
      "match": { "type": "label", "lang": "tr", "text": "İstanbul" },
      "label": { "lang": "tr", "value": "İstanbul" },
      "description": { "lang": "tr", "value": "şehir" } },
    { "id": "E4", "kind": "item",
      "match": { "type": "alias", "lang": "en", "text": "Old Istanbul" },
      "label": { "lang": "en", "value": "Constantinople" } }
  ],
  "next_offset": null
}
```

`match` says what was found: `type` is `label`, `alias`, `id` or `key`.

## Order

1. An entity ID or a key, exactly.
2. A label or alias equal to the text.
3. A label or alias that starts with the text.
4. A label or alias that contains the text.

Within each group labels come before aliases, then shorter texts. Each
entity appears once, with its best match.

**Case and language.** Text is compared without regard to case, using the
casing rules of the language: with `lang=tr`, `istanbul` finds `İstanbul`
and `ısparta` finds `ISPARTA`. Matches are found in every language; `lang`
decides only the case rules and the language of `label` and `description`.
`%` and `_` have no special meaning. Descriptions are not searched.

**Engines.** With [Meilisearch or OpenSearch](/guide/operations/search-engines)
the order and rules are the same, with differences: words with typos are
found after all other matches, new entities appear within about a second,
and pages end after the first 1000 results. With Meilisearch the text must
match whole words or word beginnings (`stan` does not find `Istanbul`).

## Query parameters

| Parameter | Example | |
|---|---|---|
| `q` | `istanbul` | Required. Up to 250 characters. |
| `kind` | `property` | Only items, properties or schemas. |
| `type` | `E4,E5` | Only items with one of these types (by the type property, e.g. `instance_of`; deprecated statements do not count). For pickers that expect a certain kind of item. |
| `lang` | `tr` | See above. Default: the installation's fallback chain. |
| `limit` | `10` | Results per page, 1–100. Default 20. |
| `offset` | `20` | The next page: pass the `next_offset` of the previous answer. |

Deleted entities are not found.

## Errors

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | `q` missing or too long, an unknown `kind`, `limit` outside 1–100, a negative `offset`. |
| 503 | `unavailable` | The search engine (Meilisearch or OpenSearch) cannot be reached. |
