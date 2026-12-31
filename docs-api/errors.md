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
| 400 | `confirmation_required` | [Delete all](./entities/delete.md#delete-all-entities-of-a-kind) without the exact `confirm` phrase. |
| 401 | `unauthorized` | A write without a token. |
| 401 | `invalid_credentials` | An unknown, malformed or expired token; a wrong password at login. |
| 403 | `admin_only` | Managing [members](./authentication.md#members), [sign-in providers](./authentication.md#managing-providers), [API keys](./authentication.md#api-keys) or [model providers](./ai.md#managing-providers) without being an admin. |
| 403 | `membership_pending` | A valid sign-in of someone whose [membership](./authentication.md#members) waits for an admin's approval. |
| 403 | `member_suspended` | A valid sign-in of a suspended member. |
| 403 | `wrong_password` | [Changing the admin password](./authentication.md#change-the-admin-password): the current one is wrong. |
| 403 | `ai_key_required` | The [model provider](./ai.md#your-api-keys) needs an API key of your own, and you have stored none, or it cannot be read any more. |
| 404 | `not_found` | No such entity, revision, sign-in provider, member, API key or model provider. |
| 404 | `login_disabled` | [Admin login](./authentication.md#admin-login) without an admin password configured. |
| 409 | `edit_conflict` | The entity changed since `base_rev` and the changes could not be merged. Has `current_rev` and `conflicts`; for a [batch](./entities/batch.md#errors), `entries`. |
| 409 | `entity_in_use` | [Delete](./entities/delete.md): other entities link to it. Has `linked_from`. |
| 409 | `not_deleted` | [Restore](./entities/delete.md#restore) of an entity that is not deleted. |
| 409 | `report_running` | [Schema report](./entities/report.md): another check of all items is running. Try again when it is done. |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 410 | `entity_deleted` | The entity was [deleted](./entities/delete.md). Has `rev`, `deleted_by`, `deleted_at`. |
| 413 | `too_large` | A [batch](./entities/batch.md) with too many entities or a too large body. |
| 422 | `validation_failed` | The document is invalid. Has `violations`. |
| 429 | `too_many_attempts` | Too many failed or too frequent logins from one address. Has `retry_after`. |
| 429 | `too_many_requests` | Too many requests for [AI help](./ai.md) within an hour. Has `retry_after`. |
| 500 | `internal` | A server error; details are in the server log. |
| 502 | `model_error` | The language model or its provider failed. |
| 503 | `search_timeout` | A [search](./search.md) in PostgreSQL took too long and was stopped. |
| 503 | `sort_timeout` | A [sorted list](./entities/list.md#sorting) took too long and was stopped. |
| 503 | `unavailable` | SPARQL is not configured or not reachable, or no [language model](./ai.md) is set up. |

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
| `missing_label` | A property or schema without a label in any language. Items may have none. |
| `unexpected_field` | A field that is not allowed here: `datatype` or `key` on an item; `formatter_url` / `equivalent_iri` on a property that is not `external_id`; `applies_to` / `fields` on anything but a schema; `statements` on a schema; `target` on a field that is not `item`; qualifiers of a qualifier field; `id` or `base_rev` on create. |
| `invalid_key` | A property or schema key with the wrong format. |
| `key_not_unique` | The key belongs (or belonged) to another property or schema. `params.conflicting_entity`. |
| `invalid_url_template` | `formatter_url` / `equivalent_iri` is not an http(s) URL containing `$1`. |
| `missing_field` | `base_rev` (or `rev`) missing on update; `applies_to` missing on a schema. |
| `rev_mismatch` | `rev` and `base_rev` were both sent and differ. |
| `id_mismatch` | The `id` in the body differs from the URL. |
| `immutable_field` | `kind` or `datatype` changed. |
| `unknown_revision` | The entity has no revision `base_rev`. |

### Batches

In a [batch](./entities/batch.md), every path starts with the entry:
`entities[3].labels.en`.

| Code | |
|---|---|
| `duplicate_id` | The same `id` twice in one batch. |
| `invalid_id` | An `id` that is neither an entity ID nor a local ID (`_:name`). |
| `unknown_local_id` | A local ID that no new entity of the batch has, or that belongs to an entity of the wrong kind. |
| `entity_not_found`, `entity_deleted` | At `id`: the entity to update does not exist or was deleted. |

### Schemas

See [Schemas](/guide/concepts/schemas#what-makes-a-schema-invalid). Also
`datatype_mismatch` (at `fields[i].type`), `property_not_found`,
`entity_not_found` and `empty_list`.

| Code | |
|---|---|
| `invalid_type_filter` | `applies_to` or `target` does not name exactly one property. |
| `not_type_property` | `applies_to` or `target` uses a property other than the type property. `params.type_property`. |
| `type_property_not_found` | The type property does not exist (and was not created by this write). |
| `duplicate_field` | A property listed twice in `fields` (or in one field's `qualifiers`). |
| `duplicate_value` | A type listed twice. |

Schema **warnings** (`required_missing`, `too_many_values`,
`wrong_target_type`, `target_type_unknown`, `reference_missing`,
`label_missing`) are not errors: the write
succeeds and lists them in `warnings`.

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
