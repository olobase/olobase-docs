---
title: Search
sidebar_custom_props:
  icon: search
description: "GET /search: find entities by label, alias, statement value, ID or key; total and facet counts."
---

# Search

<span class="method get">GET</span> `/search?q={text}`

Finds entities by label or alias in any language, by statement value
(strings, external IDs, texts), by ID (`E12`) and by property or schema key
(`instance_of`). Built for search boxes and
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
  "next_offset": null,
  "total": { "value": 2, "exact": true }
}
```

`match` says what was found: `type` is `label`, `alias`, `value`, `id` or
`key`. A `value` match also names the statement's property, with its label:

```json
{ "id": "E9", "kind": "item",
  "match": { "type": "value", "text": "Q1234", "property": "P2",
             "property_label": { "lang": "en", "value": "Wikidata ID" } },
  "label": { "lang": "en", "value": "Ada Lovelace" } }
```

Searched values are the main values of statements that are not deprecated,
of the datatypes string, external ID and text (`lang` is set for texts).
Qualifiers and references are not searched.

`total` counts every match, not only this page. `exact` is `false` when the
search engine estimated the number (OpenSearch does above a large number of
matches).

In the control panel, the search field at the top of every page uses this
endpoint. It suggests entities while you type; Enter shows all results.

![Search results in the control panel for "ada": Ada Lovelace, E2, English mathematician](./img/panel/search.png)

## Did you mean

If nothing was found, `suggestion` may hold a corrected text:

```json
{ "results": [], "next_offset": null, "total": { "value": 0, "exact": true },
  "suggestion": "istanbul" }
```

It is made from the words of all labels and aliases, with every search
engine: words nobody has used are replaced by the closest known one (one
letter wrong, missing, added or swapped with its neighbour; more in longer
words). Searching for the suggestion with the same filters always finds
something. Words with fewer than three letters and words with digits are
left as they are. New words are known within about a second.

## Complete words

<span class="method get">GET</span> `/search/complete?q={text}`

Completes the last, unfinished word of a text. `/search` suggests entities
while someone types; this suggests words, the most used first. Only with the
[QLever search engine](/guide/operations/search-engines#qlever) (experimental);
with the others the list is always empty.

```bash
curl -s -G 'http://localhost:8080/search/complete' --data-urlencode 'q=istanbul ün' -d lang=tr
```

```json
{ "completions": [
    { "text": "istanbul üniversitesi", "word": "üniversitesi", "count": 12 },
    { "text": "istanbul ünlüleri", "word": "ünlüleri", "count": 3 }
] }
```

- `text` is `q` with its last word completed, `word` the word in lower case.
- `count` is the number of entities with that word in a label or alias,
  together with the words before it.
- Accents may be left out: `gu` finds `güneş`. Words spelled as typed come
  first.
- The list is empty after a space, and has no words that are already in the
  text.

| Parameter | |
|---|---|
| `q` | Required, at most 250 characters. |
| `kind`, `type`, `lang` | As for `/search`. |
| `limit` | 1 to 50, default 10. |

## Order

1. An entity ID or a key, exactly.
2. A label or alias equal to the text.
3. A label or alias that starts with the text.
4. A label or alias that contains the text.
5. A statement value equal to the text, then one that starts with it, then
   one that contains it.

Within each group labels come before aliases, then shorter texts. Each
entity appears once, with its best match.

**Case and language.** Text is compared without regard to case, using the
casing rules of the language: with `lang=tr`, `istanbul` finds `İstanbul`
and `ısparta` finds `ISPARTA`. Matches are found in every language; `lang`
decides only the case rules and the language of `label` and `description`.
Text values follow the rules of their own language; strings and external
IDs are compared without language-specific rules.
`%` and `_` have no special meaning. Descriptions are not searched.

**Accents.** With the default engine, accents may be left out or added:
`guvenc` finds `Güvenç`, `strasse` finds `Straße`, and `isparta` finds
`Isparta` in any language. Within a group, texts that match as spelled come
first. Marks that belong to a letter in other scripts count (`й` is not `и`).

**Engines.** With [QLever or OpenSearch](/guide/operations/search-engines)
the order and rules are the same, with differences: words may come in any
order, new entities appear within about a second, and pages end after the
first 1000 results. QLever matches whole words and word beginnings only
(`stan` does not find `Istanbul`). OpenSearch also finds words with typos in
labels and aliases, after all other matches, and accents count.

## Query parameters

| Parameter | Example | |
|---|---|---|
| `q` | `istanbul` | Required. Up to 250 characters. |
| `kind` | `property` | Only items, properties or schemas. |
| `type` | `E4,E5` | Only items with one of these types (by the type property, e.g. `instance_of`; deprecated statements do not count). For pickers that expect a certain kind of item. |
| `subtypes` | `true` | With `type`: also items of [subtypes](/guide/concepts/schemas#subtypes) of these types. Default `false`. |
| `lang` | `tr` | See above. Default: the installation's fallback chain. |
| `limit` | `10` | Results per page, 1–100. Default 20. |
| `offset` | `20` | The next page: pass the `next_offset` of the previous answer. |
| `facets` | `kind,type` | Also count all matches by these fields; see below. |

Deleted entities are not found.

## Facets

Facets count all matches, for filter panels next to a search box: how many
are items, properties and schemas, and how many of each type.

```bash
curl -s 'http://localhost:8080/search?q=ada&facets=kind,type&lang=en'
```

```json
{
  "results": [ ... ],
  "next_offset": 20,
  "total": { "value": 23, "exact": true },
  "facets": {
    "kind": [ { "value": "property", "count": 15 }, { "value": "item", "count": 8 } ],
    "type": [
      { "id": "E4", "count": 2, "label": { "lang": "en", "value": "venue" } },
      { "id": "E1", "count": 1, "label": { "lang": "en", "value": "human" } }
    ]
  }
}
```

| Facet | Counts by |
|---|---|
| `kind` | `item`, `property`, `schema`. |
| `type` | The values of the type property (`instance_of`) that are not deprecated, with their label. An item with two types counts for both. |

- The most frequent come first, then by value; at most 20 per facet.
- The counts follow the other filters (`kind`, `type`) and include exact ID
  and key matches. They do not depend on `limit` and `offset`.
- Facets are counted only when asked for.

For other statistics (averages, sums, histograms, counts by any property)
use [SPARQL](./sparql.md): see
[Counts and aggregations](/guide/operations/search-engines#counts-and-aggregations).

## Supertypes

<span class="method get">GET</span> `/supertypes?ids=E3,E5`

What types are [subtypes](/guide/concepts/schemas#subtypes) of, directly or
not. The control panel uses it to find the schemas for an item.

```json
{ "property": "subclass_of", "type_property": "instance_of", "supertypes": { "E3": ["E1", "E2"] } }
```

`property` is the key of the subtype property of this installation,
`type_property` that of the type property, which schemas use in `applies_to`
and `target`. Types without supertypes are left out. At most 500 `ids`.

## Errors

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | `q` missing or too long, an unknown `kind` or facet, `limit` outside 1–100, a negative `offset`. |
| 503 | `unavailable` | The search engine (QLever or OpenSearch) cannot be reached. |
| 503 | `search_timeout` | PostgreSQL search was stopped at its [time limit](/guide/operations/search-engines#time-limit). Try a longer or less common word. |
