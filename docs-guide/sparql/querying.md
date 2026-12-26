---
title: Querying
sidebar_custom_props:
  icon: search-code
description: "The read-only SPARQL endpoint, with example queries."
---

# Querying with SPARQL

Olobase answers standard [SPARQL 1.1](https://www.w3.org/TR/sparql11-query/)
queries at `/sparql`. The endpoint is read-only; data is changed only through
the [REST API](/api).

```bash
curl -s http://localhost:8080/sparql \
  -H 'Accept: text/tab-separated-values' \
  --data-urlencode 'query=SELECT ?item ?label WHERE { ?item rdfs:label ?label } LIMIT 10'
```

- **Prefixes are predefined**: `ob:`, `obe:`, `obd:`, `obp:`, `obv:`, `obq:`,
  `obr:`, `obs:`, `obno:`, `obvn:`, `obqn:`, `obrn:`, `rdf:`, `rdfs:`, `xsd:`, `skos:`, `schema:`, `owl:`,
  `geo:`. You may still declare them; your declaration wins.
- **Result formats** follow the `Accept` header: JSON
  (`application/sparql-results+json`, the default), XML, CSV or TSV.
- **Freshness**: changes reach SPARQL shortly after they are saved, normally
  within a second. `GET /health` reports the current `sync_lag`.
- **Federated queries** (`SERVICE`) are disabled.

The vocabulary is described in [RDF vocabulary](./rdf-vocabulary.md).

## The query page in the panel

The control panel has a **Query** page (Tools → Query) for writing and running
queries in the browser. It takes the whole window: tools on the left, the
query in the middle, and the results below it once a query has run. Drag the
line between them to change their heights, or **Close** the results to give
the editor all the space. **Back to the panel** leaves the page.

### Tabs and saved queries

- **Tabs.** Each query has its own tab, with its own text, undo history and
  result; **+** opens a new one. Double-click a tab (or press F2) to rename
  it. Tabs are still there when you come back or reload; results are kept
  until the page is reloaded. Closing a tab whose text is not saved offers
  **Undo** for a few seconds.
- **Save** (Ctrl+S, ⌘+S on a Mac) keeps a query under a name; **Saved**
  lists them, to open, rename or delete. A dot on a tab means its text has
  changed since it was saved.
- Tabs and saved queries are stored **in this browser only**, separately for
  each server. They are not on the server and other people do not see them;
  clearing the browser's data deletes them.
- **Link** copies an address (`/query?q=…`) that opens the query in a tab
  and runs it. Use it to share or bookmark a query.

### Query builder

**Builder** writes a query from a form, without knowing SPARQL. The text
appears in the editor as you fill the form in.

- **Items of type** lists your schemas and keeps only the items a schema
  applies to.
- **Conditions** compare a property with a value. What is offered depends on
  the datatype:

  | Datatype | Comparisons |
  |---|---|
  | item, property | is, is not |
  | text | contains, starts with, is (in any language) |
  | string, external ID, URL | is, contains, starts with |
  | quantity | `=`, `>`, `≥`, `<`, `≤` (the number only; units are not compared) |
  | time | from, before, in / on (`1815`, `1815-12` or `1815-12-10`) |
  | all of these and coordinates | has a value, has no value |

  An item must meet all conditions. Two comparisons on the same property
  make a range: `population ≥ 1000` and `population < 5000`. *is not* also keeps
  items that have no value at all. *contains* and *starts with* ignore the
  difference between capital and small letters, but not language rules such
  as the Turkish `İ`/`i`. **name** compares the item's label.
- **Columns** are the properties to show. An item without a value for one
  stays in the list. **Name columns** adds the labels as columns of their
  own, which is useful in a CSV file.
- **Result:** the order, the number of rows, or only the number of items.

Conditions look at the best-ranked values (`obd:`). For qualifiers,
references and ranks, write the query yourself or continue from the text the
builder wrote. Once you change that text by hand, the form no longer replaces
it unless you ask it to.

### Writing queries

- **Suggestions from the data.** After a subject and a space, the editor
  lists the predicates that subject actually has, most frequent first; after
  a predicate, the values it has. The suggestions take the rest of the query
  into account: in `?item obd:P1 obe:E5 . ?item ` only the predicates of
  instances of `E5` are listed. Typing filters the list by name or label.
  They work after `;` and `,` too, and inside `OPTIONAL { … }`.
- **Suggestions from the model.** When the query says what type a subject
  is (`?e obd:P1 obe:E3`) and a schema applies to that type, the schema's
  fields come first, with their datatype and whether they are required.
  After `?e obp:P13 ?st . ?st ` the editor offers the parts of a statement:
  `obv:P13` (main value), `ob:rank`, the schema's qualifiers (`obq:…`) and
  `ob:reference`. After an item-valued property, typing a name looks up items
  of the type the schema expects (any item when none match); for other
  datatypes a variable named after the property's key is offered.
- **Hover** a property or entity (`obd:P1`, `obe:E5`) to see its label, key,
  datatype and the schemas that use it.
- **Warnings.** A key written where RDF needs an ID (`obd:instance_of`) is
  marked, with a one-click fix to `obd:P1`; so are property IDs that do not
  exist and item IDs after a property prefix.
- **Completion by name.** Type `obd:` (or `obp:`, `obq:`, `obr:`, `obv:`) followed by
  part of a property's label or key, and pick the property from the list;
  the editor inserts its ID (`obd:P1`). `obe:` does the same for items,
  properties and schemas. Keywords, prefixes, `ob:` terms and the variables
  already in the query are suggested too. Ctrl+Space opens the list.
- **Running.** Ctrl+Enter (⌘+Enter on a Mac) or the **Run** button. While a
  query runs, the button becomes **Stop**.
- **Results** show entities by their label in the panel's language, linked to
  their pages; other IRIs are shortened with the prefixes. **CSV** and
  **JSON** download the result. The table draws 500 rows at a time; the
  downloads have all of them.
- **Examples** give a starting point; **Help** lists the shortcuts and the
  prefixes.

## Examples

The examples use this small dataset:

| ID | Label | Datatype |
|---|---|---|
| `P1` | instance of | item |
| `P2` | date of birth | time |
| `P3` | start time | time |
| `P4` | stated in | item |
| `P5` | Wikidata ID | external_id |
| `P6` | child | item |

### All humans with their English names

```sparql
SELECT ?person ?name WHERE {
  ?person obd:P1 obe:E5 ;
          rdfs:label ?name .
  FILTER(LANG(?name) = "en")
}
```

### Labels in a preferred language, with a fallback

```sparql
SELECT ?person (COALESCE(?tr, ?en) AS ?name) WHERE {
  ?person obd:P1 obe:E5 .
  OPTIONAL { ?person rdfs:label ?tr FILTER(LANG(?tr) = "tr") }
  OPTIONAL { ?person rdfs:label ?en FILTER(LANG(?en) = "en") }
}
```

### People born before 1850

```sparql
SELECT ?person ?born WHERE {
  ?person obd:P2 ?born .
  FILTER(?born < "1850-01-01"^^xsd:date)
}
ORDER BY ?born
```

### Statements with their qualifiers and sources

```sparql
SELECT ?value ?start ?source WHERE {
  obe:E42 obp:P1 ?st .
  ?st obv:P1 ?value .
  OPTIONAL { ?st obq:P3 ?start }
  OPTIONAL { ?st ob:reference ?ref . ?ref obr:P4 ?source }
}
```

### Deprecated statements

The shortcut `obd:` never contains deprecated values; the full statements
do:

```sparql
SELECT ?item ?value WHERE {
  ?item obp:P2 ?st .
  ?st ob:rank ob:DeprecatedRank ;
      obv:P2 ?value .
}
```

### People known to have no children

```sparql
SELECT ?person WHERE {
  ?person obd:P1 obe:E5 ;
          a obno:P6 .
}
```

### Entities linked to Wikidata

```sparql
SELECT ?item ?wikidata WHERE {
  ?item owl:sameAs ?wikidata .
  FILTER(STRSTARTS(STR(?wikidata), "http://www.wikidata.org/entity/"))
}
```

### The graph of one entity

Each entity is stored in its own named graph, named after the entity. Queries
without `GRAPH` see all graphs together.

```sparql
SELECT ?s ?p ?o WHERE {
  GRAPH obe:E42 { ?s ?p ?o }
}
```
