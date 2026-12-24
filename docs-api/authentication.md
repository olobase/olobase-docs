---
title: Authentication
sidebar_custom_props:
  icon: key-round
description: "The admin login, static tokens for scripts; OpenID Connect is planned."
---

# Authentication

Reading (and `POST /validate`, which saves nothing) is public. Every write
(`POST /entities`, `PUT /entities/{id}`, `DELETE`, `restore`) needs a bearer
token: a session token from the [admin login](#admin-login), or a
[static token](#static-tokens-v01).

```http
Authorization: Bearer alice-token-0123456789
```

| Situation | Response |
|---|---|
| No `Authorization` header | `401` `unauthorized` |
| Unknown, malformed or expired token | `401` `invalid_credentials` |

## Admin login

Every installation has one built-in account, `admin`, whose password is set
by the setup wizard. Olobase stores only an argon2id hash of it, in the
configuration (`OLOBASE_ADMIN_PASSWORD_HASH`); there is no user table.

<span class="method post">POST</span> `/auth/login`

```bash
curl -s http://localhost:8080/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username": "admin", "password": "…"}'
```

```json
{
  "token": "olobase-session.admin.1798156800.5f0c…",
  "expires_at": "2026-12-25T00:00:00+00:00",
  "username": "admin"
}
```

Send the token as `Authorization: Bearer …` until it expires (2 hours by
default, `OLOBASE_SESSION_TTL`). The control panel shows the time left next
to the name and signs out when it runs out. Tokens are signed, not stored: every server
copy with the same `OLOBASE_SESSION_SECRET` accepts them, and changing the
secret ends all sessions. With the setup wizard's installation:
`./setup.sh sign-out-everywhere` writes a new secret and restarts the server. Revisions record the author `admin` and the display
name `OLOBASE_ADMIN_NAME`.

| Situation | Response |
|---|---|
| Wrong user name or password | `401` `invalid_credentials` |
| `OLOBASE_LOGIN_MAX_FAILURES` wrong passwords in a row from one address (default 5) | `429` `too_many_attempts` for `OLOBASE_LOGIN_LOCKOUT` seconds (default 300), with `retry_after` |
| More than `OLOBASE_LOGIN_RATE` attempts in a minute from one address (default 10) | `429` `too_many_attempts`, with `retry_after` |

Behind a reverse proxy, "address" is the client's, taken from `X-Forwarded-For`
only when the proxy is listed in `OLOBASE_TRUSTED_PROXIES`.
| No admin password configured | `404` `login_disabled` |

[`/health`](./health.md) says whether the login is available (`"login": true`).

To change the password, print a new hash and replace
`OLOBASE_ADMIN_PASSWORD_HASH` with it:

```bash
docker compose -f deploy/docker-compose.yml run --rm --no-deps olobase admin-password
```

## Who am I

<span class="method get">GET</span> `/auth/whoami`

```json
{ "id": "admin", "name": "admin" }
```

Answers with the identity of the token sent, or `401`. Useful to check a
token.

## Static tokens (v0.1)

For scripts, importers and bots: long-lived tokens configured on the server.

Create a token with the server binary:

```bash
olobase new-token import-bot
# token:  olobase_3f9c…            ← give this to the script; shown only once
# entry:  import-bot=sha256:7218…  ← add this to OLOBASE_TOKENS
```

With Docker: `docker compose -f deploy/docker-compose.yml run --rm --no-deps olobase new-token import-bot`.

```bash
OLOBASE_TOKENS=alice=sha256:7218b071…,import-bot=sha256:0c2e1a9d…
```

The server keeps only the SHA-256 digest, so a leaked configuration file does
not reveal the tokens. A plain `name=token` entry (at least 16 characters) is
still accepted for development; the server logs a warning at start. Revisions
made with a token record the author `static:<name>` and the display name
`<name>`. Give every person and every script its own token, so the history
shows who did what.

## Planned: OpenID Connect

Olobase keeps no user accounts besides the built-in admin. Login through an external identity provider
(OpenID Connect: an institution's single sign-on, ORCID, GitHub, …) is
planned. The provider's identifier and display name will then be recorded in
the revisions; the API itself does not change.
