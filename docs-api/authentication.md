---
title: Authentication
sidebar_custom_props:
  icon: key-round
description: "Bearer tokens for writes; OpenID Connect is planned."
---

# Authentication

Reading (and `POST /validate`, which saves nothing) is public. Every write
(`POST /entities`, `PUT /entities/{id}`) needs a bearer token:

```http
Authorization: Bearer alice-token-0123456789
```

| Situation | Response |
|---|---|
| No `Authorization` header | `401` `unauthorized` |
| Unknown or malformed token | `401` `invalid_credentials` |

## Static tokens (v0.1)

In v0.1, tokens are configured on the server:

```bash
OLOBASE_TOKENS=alice=alice-token-0123456789,import-bot=another-long-random-token
```

Each entry is `name=token`; tokens must be at least 16 characters. Revisions
made with a token record the author `static:<name>` and the display name
`<name>`. Give every person and every script its own token, so the history
shows who did what.

Generate a token, for example:

```bash
openssl rand -base64 32
```

## Planned: OpenID Connect

Olobase keeps no user accounts. Login through an external identity provider
(OpenID Connect: an institution's single sign-on, ORCID, GitHub, …) is
planned. The provider's identifier and display name will then be recorded in
the revisions; the API itself does not change.
