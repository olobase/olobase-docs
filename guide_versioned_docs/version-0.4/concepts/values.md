---
title: Values
sidebar_custom_props:
  icon: shapes
description: "The JSON format and the rules of every value type."
---

# Values

Every value is a JSON object with a `type` field. The type must match the
datatype of the property it is used with.

## item, property

```json
{ "type": "item", "value": "E1" }
{ "type": "property", "value": "P5" }
```

The target must exist.

## string

```json
{ "type": "string", "value": "978-0-14-043723-2" }
```

Text that is the same in every language. Not empty, no leading or trailing
whitespace, at most 1500 characters.

## text

```json
{ "type": "text", "text": "Notes on the Analytical Engine", "lang": "en" }
```

Text in one language (a title, a motto). `lang` is a BCP 47 language tag.

## external_id

```json
{ "type": "external_id", "value": "Q7259" }
```

An identifier in another database. Same rules as `string`. If the property has
an `equivalent_iri`, each value also produces an `owl:sameAs` link.

## url

```json
{ "type": "url", "value": "https://www.example.org/ada" }
```

Must start with `http://` or `https://` and contain no spaces.

## quantity

```json
{
  "type": "quantity",
  "amount": "1.50",
  "unit": "E9",
  "bounds": { "lower": "1.45", "upper": "1.55" }
}
```

| Field | |
|---|---|
| `amount` | A decimal number, **as a string**, so that no precision is lost. |
| `unit` | Optional. An item ("metre"). No unit means a plain number. |
| `bounds` | Optional. The uncertainty range; `lower ≤ amount ≤ upper`. |

In the control panel, the amount accepts a comma as decimal mark (`1,5`
becomes `1.5`); thousands separators are not allowed. Under the field, one-click buttons offer the units this property is already
used with (most frequent first) and the units you chose lately in this browser.
**± Range** sets the bounds, either as `± 0.05` around the amount or as
*from* and *to*; with a `±` range, changing the amount moves the bounds
along. Bounds are computed exactly, without rounding.

![The quantity field: 157.4 ± 0.1, the unit metre, and a button for the unit already used with this property](../img/panel/value-quantity.png)

## time

```json
{ "type": "time", "value": "1815-12-10", "precision": "day", "calendar": "gregorian" }
{ "type": "time", "value": "1843", "precision": "year", "calendar": "gregorian" }
{ "type": "time", "value": "-0500", "precision": "century", "calendar": "julian" }
```

| Field | |
|---|---|
| `value` | ISO 8601-like: `YYYY`, `YYYY-MM`, `YYYY-MM-DD` or `YYYY-MM-DDThh:mm:ssZ`, with as many components as the precision needs. Years are astronomical: `0000` is 1 BCE, `-0500` is 501 BCE. |
| `precision` | How much of the value is known. |
| `calendar` | `gregorian` or `julian`. |

Precisions, from coarse to fine: `billion_years`, `hundred_million_years`,
`ten_million_years`, `million_years`, `hundred_thousand_years`,
`ten_thousand_years`, `millennium`, `century`, `decade`, `year`, `month`,
`day`, `hour`, `minute`, `second`.

In RDF, Julian dates with day precision or finer are converted to the
Gregorian calendar, so that dates compare correctly in SPARQL.

In the control panel, pick the precision first; the fields follow it: year
(with **BCE** for years before the common era, so you never type the
astronomical number), month, day and time of day (UTC). A preview shows the
date as people read it ("19th century", "25 December 1642"). For Julian
days the Gregorian equivalent is shown too (25 December 1642 Julian is
4 January 1643), and a hint appears when a Gregorian day lies before the
calendar reform of 15 October 1582. 📅 opens the browser's calendar for
Gregorian dates of years 1 to 9999. **Type** switches to a single text field
(`1815-12-10`), which sets the precision from what you type.

![The time field with the precision day and the Julian calendar: 15 August 1248, and below it the Gregorian date 22 August 1248](../img/panel/value-time.png)

## globe_coordinate

```json
{ "type": "globe_coordinate", "lat": 51.5155, "lon": -0.1281, "precision": 0.0001 }
```

| Field | |
|---|---|
| `lat`, `lon` | Degrees; −90…90 and −180…180. |
| `precision` | In degrees; a positive number. |
| `globe` | Optional. An item for another celestial body (the Moon, Mars). Leave it out for Earth. |

In the control panel, **Map** next to the fields opens a map: click to set
the point, or drag the marker. The precision follows the zoom level (about
0.0001° when zoomed in to streets, 0.1° for a country), and the coordinates
are rounded to it. The map is offered for Earth only.

![The coordinate fields with the map open: a marker on Cologne Cathedral, with the text "Click the map to set the point, or drag the marker"](../img/panel/value-map.png)

## somevalue, novalue

```json
{ "type": "somevalue" }
{ "type": "novalue" }
```

"Unknown value" and "no value". Allowed in every value position, for every
datatype. See [Statements](./statements.md#unknown-value-and-no-value).
