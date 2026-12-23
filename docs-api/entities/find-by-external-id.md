---
title: Find by external ID
sidebar_custom_props:
  icon: search
description: "Find local entities by an external identifier."
---

# Find by external ID

<span class="method get">GET</span> `/entities?external={property}:{value}`

Finds the entities that have the given value for an `external_id` property,
e.g. the local item for a Wikidata ID:

```bash
curl -s 'http://localhost:8080/entities?external=P5:Q7259'
```

```json
{ "property": "P5", "value": "Q7259", "entities": ["E2"] }
```

The property can be given by ID or key (`?external=wikidata_id:Q7259`).
The value is matched exactly. Only values of preferred and normal statements
are indexed.

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Missing or malformed `external` parameter. |
