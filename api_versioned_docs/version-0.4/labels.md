---
title: Labels
sidebar_custom_props:
  icon: tags
description: "GET /labels: one label for each of many entities."
---

# Labels

<span class="method get">GET</span> `/labels?ids=E1,P2,S3`

One label for each entity, in the requested language or along its fallback
chain. Meant for showing many IDs at once, such as the rows of a SPARQL
result. No authentication.

```bash
curl -s 'http://localhost:8080/labels?ids=E5,P1,E999&lang=tr'
```

```json
{
  "labels": {
    "E5": { "lang": "tr", "value": "insan" },
    "P1": { "lang": "en", "value": "instance of" }
  }
}
```

IDs that do not exist, or have no label in any language of the chain, are
left out.

## Query parameters

| Parameter | |
|---|---|
| `ids` | Comma-separated entity IDs, at most 500. Duplicates are ignored. |
| `lang` | Preferred language (BCP 47). Without it, the server's fallback chain is used. |

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | An ID is malformed, there are more than 500, or `lang` is not a valid tag. |
