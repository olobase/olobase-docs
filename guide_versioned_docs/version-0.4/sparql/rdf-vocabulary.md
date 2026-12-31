---
title: RDF vocabulary
sidebar_custom_props:
  icon: network
description: "Prefixes, rules and value mapping of the Olobase RDF."
---

# RDF vocabulary

Olobase publishes its data as RDF with its own vocabulary, built on standard
vocabularies where they fit. The same RDF is returned by
`GET /entities/{id}.ttl` (also `.nt`, `.rdf`, `.jsonld`; see
[Read an entity](/api/entities/read#rdf)) and indexed for SPARQL.

## Prefixes

`{BASE}` is the base IRI of the installation (`OLOBASE_BASE_IRI`, e.g.
`https://data.example.org`).

| Prefix | IRI | Used for |
|---|---|---|
| `ob:` | `https://olobase.org/ns#` | The Olobase ontology: classes, ranks, datatypes. The same in every installation. |
| `obe:` | `{BASE}/entity/` | Entities: `obe:E42`, `obe:P1`. |
| `obd:` | `{BASE}/prop/direct/` | Shortcut edges: entity → value ("truthy" values, see below). |
| `obp:` | `{BASE}/prop/` | Entity → statement node. |
| `obv:` | `{BASE}/prop/value/` | Statement → main value. |
| `obq:` | `{BASE}/prop/qualifier/` | Statement → qualifier value. |
| `obr:` | `{BASE}/prop/reference/` | Reference node → value. |
| `obs:` | `{BASE}/statement/` | Statement nodes. |
| `obno:` | `{BASE}/prop/novalue/` | "No value" classes. |
| `obvn:` | `{BASE}/prop/value-node/` | Statement → full value of a quantity (value node). |
| `obqn:` | `{BASE}/prop/qualifier-node/` | Statement → full value of a qualifier quantity. |
| `obrn:` | `{BASE}/prop/reference-node/` | Reference node → full value of a quantity. |

Standard vocabularies: `rdfs:label` (labels), `schema:description`
(descriptions), `skos:altLabel` (aliases), `owl:sameAs` (external
equivalents), `geo:wktLiteral` (coordinates), `xsd:` (literal types).

## Example

```turtle
obe:E42 a ob:Item ;
    rdfs:label "Ada Lovelace"@en ;
    schema:description "English mathematician"@en ;
    skos:altLabel "Augusta Ada King"@en ;
    obd:P1 obe:E5 ;
    obp:P1 obs:6f1c0b6e-… ;
    owl:sameAs <http://www.wikidata.org/entity/Q7259> .

obs:6f1c0b6e-… a ob:Statement ;
    ob:rank ob:NormalRank ;
    obv:P1 obe:E5 ;
    obq:P3 "1843"^^xsd:gYear ;
    ob:reference [ obr:P4 obe:E100 ] .

obe:P1 a ob:Property ;
    ob:datatype ob:Item ;
    ob:key "instance_of" ;
    rdfs:label "instance of"@en .
```

## Rules

- **Shortcut edges (`obd:`)** hold the "truthy" values of a property: its
  preferred statements if it has any, otherwise its normal statements;
  deprecated statements never.
- **Full statements** (`obp:` → statement node) are always written, with
  `ob:rank` set to `ob:PreferredRank`, `ob:NormalRank` or
  `ob:DeprecatedRank`.
- **Named graphs.** Every entity's triples live in a graph named after the
  entity (`obe:E42`). The default graph of a query is the union of all graphs.
- **Unknown value** is a blank node: `obv:P2 []`.
- **No value** is a class: the statement node is `a obno:P6`, and the entity
  is `a obno:P6` if that statement is truthy.
- **External identifiers** with an `equivalent_iri` on their property produce
  `owl:sameAs` links.
- **Property keys** are `ob:key` literals: find a property by its key with
  `?p ob:key "instance_of"`.
- **Properties** carry their datatype: `ob:datatype ob:Item | ob:Property |
  ob:String | ob:Text | ob:ExternalId | ob:Url | ob:Quantity | ob:Time |
  ob:GlobeCoordinate`.

## Schemas

A [schema](../concepts/schemas.md) is `a ob:Schema` with `ob:key`,
`ob:appliesTo` (one edge per type) and one blank node per field:

```turtle
obe:S1 a ob:Schema ;
  ob:key "event" ;
  ob:appliesTo obe:E1 ;
  ob:field [
    ob:property obe:P4 ; ob:datatype ob:Time ; ob:order 0 ;
    ob:required true ; ob:multiple false
  ] , [
    ob:property obe:P2 ; ob:datatype ob:Item ; ob:order 1 ;
    ob:required false ; ob:multiple true ;
    ob:target obe:E2 ;
    ob:qualifier [ ob:property obe:P3 ; ob:datatype ob:String ; ob:order 0 ;
                   ob:required false ; ob:multiple true ]
  ] .
```

Settings that are off are left out. When set, a schema also has
`ob:includeSubtypes true` and one `ob:language "en"^^xsd:language` per expected
language, and a field whose values should have a source has
`ob:referenceExpected true`.

## Value mapping

| Datatype | RDF |
|---|---|
| `item`, `property` | IRI (`obe:E5`) |
| `string`, `external_id` | `xsd:string` literal |
| `text` | language-tagged literal (`"…"@en`) |
| `url` | IRI |
| `quantity` | `xsd:decimal` literal (amount), plus a value node (below) |
| `time` | by precision: `xsd:dateTime`, `xsd:date`, `xsd:gYearMonth` or `xsd:gYear`. Julian dates of day precision or finer are converted to Gregorian. |
| `globe_coordinate` | `geo:wktLiteral` (`Point(lon lat)`); other celestial bodies get the globe IRI in front |

### Quantity value nodes

The simple value of a quantity (`obd:`, `obv:`, `obq:`, `obr:`) is its amount
only. The unit and the bounds are on a **value node**, reached with `obvn:`
(main value), `obqn:` (qualifier) or `obrn:` (reference):

```turtle
obs:6f1c… obv:P9  "1.5"^^xsd:decimal ;
          obvn:P9 [
            a ob:QuantityValue ;
            ob:amount     "1.5"^^xsd:decimal ;
            ob:unit       obe:E9 ;
            ob:lowerBound "1.45"^^xsd:decimal ;
            ob:upperBound "1.55"^^xsd:decimal
          ] .
```

`ob:unit` is left out for plain numbers, the bounds when there are none.
Heights in metres (`E9`):

```sparql
SELECT ?item ?height WHERE {
  ?item obp:P9 ?st .
  ?st obvn:P9 [ ob:amount ?height ; ob:unit obe:E9 ] .
}
```

