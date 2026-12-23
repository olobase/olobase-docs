---
title: Errors
sidebar_custom_props:
  icon: triangle-alert
description: "Error shape, status codes and validation codes."
---

# Errors

Every error has the same shape:

```json
{ "error": { "code": "not_found", "message": "E999 not found" } }
```

`code` is stable and meant for programs; `message` is English text for
people. User interfaces translate by `code`.

## Status codes

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | Not JSON, an unknown field, a wrong field type, a bad parameter. |
| 400 | `update_not_allowed`, `service_not_allowed` | Refused SPARQL requests. |
| 401 | `unauthorized` | A write without a token. |
| 401 | `invalid_credentials` | An unknown or malformed token. |
| 404 | `not_found` | No such entity or revision. |
| 409 | `edit_conflict` | The entity changed since `base_rev`. Has `current_rev`. |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 422 | `validation_failed` | The document is invalid. Has `violations`. |
| 500 | `internal` | A server error; details are in the server log. |
| 503 | `unavailable` | SPARQL is not configured or not reachable. |

## Validation errors

Validation does not stop at the first problem: all violations are returned at
once.

```json
{
  "error": {
    "code": "validation_failed",
    "message": "document has 2 validation errors",
    "violations": [
      { "path": "labels.en", "code": "surrounding_whitespace",
        "message": "text must not start or end with whitespace" },
      { "path": "statements.P1[0].value", "code": "entity_not_found",
        "message": "E999 does not exist", "params": { "id": "E999" } }
    ]
  }
}
```

| Field | |
|---|---|
| `path` | Where in the document: `labels.en`, `aliases.en[1]`, `statements.P2[0].qualifiers.P3[0]`, `statements.P1[0].references[0].P4[0]`. |
| `statement_id` | The ID of the statement concerned, when it has one. |
| `code` | What is wrong (below). |
| `message` | English text. |
| `params` | Values for building a translated message, e.g. `{ "max": 250, "length": 312 }`. |

## Violation codes

### Document

| Code | |
|---|---|
| `missing_datatype` | A property without `datatype`. |
| `unexpected_field` | A field that is not allowed here: `datatype` or `key` on an item; `formatter_url` / `equivalent_iri` on a property that is not `external_id`; `id` or `base_rev` on create. |
| `invalid_key` | A property key with the wrong format. |
| `key_not_unique` | The key belongs (or belonged) to another property. `params.conflicting_entity`. |
| `invalid_url_template` | `formatter_url` / `equivalent_iri` is not an http(s) URL containing `$1`. |
| `missing_field` | `base_rev` (or `rev`) missing on update. |
| `rev_mismatch` | `rev` and `base_rev` were both sent and differ. |
| `id_mismatch` | The `id` in the body differs from the URL. |
| `immutable_field` | `kind` or `datatype` changed. |

### Terms and text

| Code | |
|---|---|
| `language_not_allowed` | The language is not enabled on this installation. |
| `empty_text` | Empty text. |
| `surrounding_whitespace` | Leading or trailing whitespace. |
| `control_character` | Contains control characters. |
| `text_too_long` | Longer than allowed (terms 250, string values 1500, edit summary 500 characters). |
| `duplicate_alias` | The same alias twice in one language. |
| `alias_equals_label` | An alias equal to the label. |
| `property_label_not_unique` | Another property has this label in this language. `params.conflicting_entity`. |
| `label_description_not_unique` | Another item has this label and description in this language. `params.conflicting_entity`. |

### Statements and values

| Code | |
|---|---|
| `empty_list` | An empty list of statements or values for a property. |
| `empty_reference` | A reference without values. |
| `duplicate_statement_id` | The same statement ID twice. |
| `unknown_statement_id` | A statement ID that does not belong to this entity. Leave `id` out for new statements. |
| `statement_property_changed` | A statement moved to another property. |
| `property_not_found` | The property does not exist, or no property has this key and [creating properties](/guide/concepts/data-model#creating-properties-on-the-fly) is turned off. |
| `unknown_datatype` | The key is new and has no value that shows its datatype (only `somevalue` or `novalue`). |
| `duplicate_property` | The same property named twice in one map, e.g. by its ID and its key. |
| `datatype_mismatch` | The value type does not match the property's datatype. `params.expected`, `params.actual`. |
| `entity_not_found` | A referenced item or property does not exist. `params.id`. |
| `invalid_url` | Not an http(s) URL, or contains spaces. |
| `invalid_time` | Malformed time value for its precision. |
| `invalid_bounds` | Quantity bounds do not satisfy lower ≤ amount ≤ upper. |
| `invalid_coordinate` | Latitude, longitude or precision out of range. |
