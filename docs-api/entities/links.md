---
title: Incoming links
sidebar_label: Links
sidebar_custom_props:
  icon: link-2
description: "Entities whose statements point to this one."
---

# Incoming links

<span class="method get">GET</span> `/entities/{id}/links`

The entities whose statements, qualifiers or references point to this entity.

```bash
curl -s http://localhost:8080/entities/E1/links
```

```json
{ "id": "E1", "linked_from": ["E2"] }
```

Useful before merging or retiring an entity, and for "what links here" views.
