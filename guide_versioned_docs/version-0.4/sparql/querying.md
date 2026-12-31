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
  changed since it was saved. If a language model wrote the query, your
  question is saved with it: the list shows it, and **Ask AI** has it again
  when you open the query.
- Tabs and saved queries are stored **in this browser only**, separately for
  each server. They are not on the server and other people do not see them;
  clearing the browser's data deletes them.
- **Link** copies an address (`/query?q=…`) that opens the query in a tab
  and runs it. Use it to share or bookmark a query.

- **Property keys**, next to the tabs, shows the key of each property after its
  ID, such as `obd:P2` *instance_of*, in the query and in its results. Items
  have none. The keys are only shown: they are not part of the query or of the
  downloads.

### Query builder

**Builder** writes a query from a form, without knowing SPARQL. The text
appears in the editor as you fill the form in.

![The query page with the builder open: the form on the left asks for persons whose occupation is novelist, born before 1980, sorted by date of birth; the SPARQL query it wrote is on the right, with four results below](../img/query/query-builder.png)

This example finds the novelists born before 1980, oldest first, with their
place of birth. The form is on the left, the query it wrote on the right, and
the result below it after a click on **Run**.

- **Items of type** lists your schemas and keeps only the items a schema
  applies to, those of [subtypes](../concepts/schemas.md#subtypes) too if the
  schema includes them.
- **Conditions** compare a property with a value. What is offered depends on
  the datatype:

  | Datatype | Comparisons |
  |---|---|
  | item, property | is, is not |
  | text | contains, starts with, is (in all languages, or in those you choose) |
  | string, external ID, URL | is, contains, starts with |
  | quantity | `=`, `>`, `≥`, `<`, `≤` (the number only; units are not compared) |
  | time | from, before, in / on (`1815`, `1815-12` or `1815-12-10`) |
  | all of these and coordinates | has a value, has no value |

  An item must meet all conditions. Two comparisons on the same property
  make a range: `population ≥ 1000` and `population < 5000`. *is not* also keeps
  items that have no value at all. *contains* and *starts with* ignore the
  difference between capital and small letters, and treat `İ`, `I`, `ı` and
  `i` as the same letter: `istanbul` finds `İstanbul`. **label** compares the
  item's own label.
- **Languages:** a condition on the label or on a text looks at all languages.
  Add one or more languages, such as `tr` and `en`, to look only at those;
  `en` includes `en-GB`. With *has no value* you find what is missing, for
  example the items without a German label. For two languages at once, such as
  a Turkish label *and* an English one, add two conditions.
- **Columns** are the properties to show. An item without a value for one
  stays in the list. Each column has its own languages: a language on the item,
  or on a property whose values are items, adds the name as a column of its
  own, which is useful in a CSV file. On a text it chooses the language shown.
  With several languages, the first one that has a text is used. Items without
  one stay in the list, with an empty cell; tick **Only items with a name in …**
  to leave them out.
- **Result:** the order, the number of rows, or only the number of items.

Conditions look at the best-ranked values (`obd:`). For qualifiers,
references and ranks, write the query yourself or continue from the text the
builder wrote.

The builder also reads queries. Paste one, let **Ask AI** write one, or change
the text by hand: if the form can show all of it, it fills itself in. If you
then change something in the form, it writes the query again in its own way,
without your comments and variable names; a test on a language such as
`LANG(?name) = "en"` may then include `en-GB`. If any part does not fit, such as a
second step from item to item, a qualifier or a group, the form stays closed,
so it never leaves out a condition without telling you.

### Ask AI

**Ask AI** lets a language model help with a query. The button is there when
the admin has [set up a provider or a model](../operations/language-models.md).
You need to be signed in, and outside providers need
[an API key of your own](../operations/language-models.md#add-your-own-api-key),
which you add under **Settings → My AI keys**. You choose the model
yourself from the list of the provider.

![The query page with Ask AI open: the question "How many books has each publisher published?" on the left with an explanation of the query, the query on the right, and two publishers with their number of books below](../img/query/ask-ai.webp)

- **Write query:** describe in your own words, in any language, what you want
  to find. The query opens in the editor, with a short explanation. If the
  open tab has a query already, the new one gets its own tab.
- **Change the open query:** say what should be different, e.g. "only those
  after 1900, newest first".
- **Fix** corrects the open query. After an error, **Fix with AI** next to the
  message does the same.
- **Explain** says in plain words what the open query does.

A change to a query you already have is shown line by line first; it replaces
your text only when you click **Use this query**, and Ctrl+Z takes it back.
Queries are never run by themselves. **The query engine accepts it** means
that the query works, not that it answers your question: read it, and look at
the results with a critical eye. If a query cannot work or finds nothing,
Olobase asks the model to look at it once more before you see it; the answer
then takes longer.

Your question, the query, and the names and structure of the data model are
sent to the model, but not the statements themselves and no results. See
[what the provider receives](../operations/language-models.md#what-the-provider-receives).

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
  query runs, the button becomes **Stop** and the result area shows the time
  passed.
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
| `P7` | subclass of | item |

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

### Several steps at once: property paths

A path follows one property after another, without a variable for each step.

| Path | Meaning |
|---|---|
| `obd:P6/obd:P6` | one step, then another: grandchildren |
| `obd:P6+` | one step or more: all descendants |
| `obd:P7*` | no step or more: the type itself and everything above it |
| `^obd:P6` | backwards: from a child to its parents |
| `obd:P2\|obd:P3` | one property or the other |

All descendants of an item:

```sparql
SELECT DISTINCT ?descendant WHERE {
  obe:E42 obd:P6+ ?descendant .
}
```

All items of a type, those of its [subtypes](../concepts/schemas.md#subtypes)
included: `E10` is the type *event*, and a concert is found too if *concert* is
a subclass of *event*.

```sparql
SELECT DISTINCT ?item WHERE {
  ?item obd:P1/obd:P7* obe:E10 .
}
```

Paths work with the shortcuts (`obd:`), so they follow the best-ranked values.
Start `+` and `*` from a known item where you can: with a variable at both ends
they can take long on large data.

### Labels that start with a text

```sparql
SELECT ?item ?label WHERE {
  ?item rdfs:label ?label .
  FILTER(STRSTARTS(?label, "Ist"))
}
```

Upper and lower case count. Write `STRSTARTS(?label, …)` rather than
`STRSTARTS(STR(?label), …)`: the result is the same, but it is much faster on
large data.

:::warning[Do not use `REGEX` with `^` for this]

In the QLever version that Olobase currently ships (`173d20c`), a filter such
as `REGEX(?label, "^Ist")` can miss results or return wrong ones for data that
was added or changed recently. The results are right again once QLever has
rebuilt its index in the background, but nothing in the result tells you
whether that has happened. `STRSTARTS` is always right.

This is a [reported bug in QLever](https://github.com/ad-freiburg/qlever/issues/4254). When a
QLever version with the fix is available, a new Olobase release will include it
and this warning will be removed: update Olobase then, as described in the
[release notes](/guide/release-notes).

:::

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
