---
title: Authentication
sidebar_custom_props:
  icon: key-round
description: "Sign-in through OpenID Connect providers, the admin login, static tokens for scripts."
---

# Authentication

Reading (and `POST /validate`, which saves nothing) is public. Every write
(`POST /entities`, `PUT /entities/{id}`, `DELETE`, `restore`) needs a bearer
token: an access token from a [sign-in provider](#openid-connect) (OpenID
Connect), a session token from the [admin login](#admin-login), or a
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
| No admin password configured | `404` `login_disabled` |

Behind a reverse proxy, "address" is the client's, taken from `X-Forwarded-For`
only when the proxy is listed in `OLOBASE_TRUSTED_PROXIES`.

[`/health`](./health.md) says whether the login is available (`"login": true`).

To change the password, print a new hash and replace
`OLOBASE_ADMIN_PASSWORD_HASH` with it:

```bash
docker compose -f deploy/docker-compose.yml run --rm --no-deps olobase admin-password
```

## Who am I

<span class="method get">GET</span> `/auth/whoami`

```json
{ "id": "admin", "name": "admin", "admin": true }
```

Answers with the identity of the token sent, or `401`. Useful to check a
token. `admin` is `true` only for the built-in admin account.

## How to sign in

<span class="method get">GET</span> `/auth/config`

Public. Tells a client which sign-in options the server offers:

```json
{
  "password_login": true,
  "oidc": [
    {
      "id": "e9d000b3-a316-4b4a-ac1e-647de5f2e287",
      "name": "Company account",
      "issuer": "https://id.example.org/realms/main",
      "client_id": "olobase-panel",
      "scopes": "openid profile email"
    }
  ]
}
```

Only enabled providers are listed, with what a client needs to start a
sign-in; nothing in it is secret.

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

## OpenID Connect

People sign in with their account at an OpenID Connect provider: an
institution's single sign-on, Keycloak, Microsoft Entra ID, Google, … Olobase
keeps no user accounts; it only checks the provider's tokens. How to set one
up: user guide, [Sign-in providers](/guide/operations/sign-in-providers).

A client gets an access token from the provider (authorization code flow with
PKCE) and sends it like any other token:

```http
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6…
```

The server accepts it when:

- its `iss` is the issuer of an enabled provider;
- it is signed with one of that provider's keys (from its discovery document,
  `jwks_uri`); only asymmetric algorithms (RS…, PS…, ES…, EdDSA);
- its `aud` contains the provider's audience;
- it has not expired (`exp`), and `nbf`, if present, has passed; 60 seconds
  of clock difference are allowed.

Keys are cached and fetched again every hour, and at once when a token names
a key (`kid`) the server does not know yet, at most once a minute per
provider. So a provider can rotate its keys without anyone noticing.

Revisions record the author `oidc:<issuer host>:<id>`, where `<id>` is the
token's `sub` claim (or the provider's ID claim), and as display name the
`name` claim, else `preferred_username`, `email`, or the ID. Example:
`oidc:id.example.org:d31b30cc-c70c-4010-be71-160456c3840e`, "Ayşe Yılmaz".

A token that the server does not accept gets `401` `invalid_credentials`,
like any other.

### Managing providers

Only the built-in admin account manages providers (`403` `admin_only` for
every other token). Changes take effect at once on every server copy.

<span class="method get">GET</span> `/admin/oidc-providers`

```json
{
  "providers": [
    {
      "id": "e9d000b3-a316-4b4a-ac1e-647de5f2e287",
      "name": "Company account",
      "issuer": "https://id.example.org/realms/main",
      "audience": "olobase-panel",
      "client_id": "olobase-panel",
      "scopes": "openid profile email",
      "id_claim": "sub",
      "name_claim": "name",
      "enabled": true,
      "created_at": "2026-12-25T10:36:02Z",
      "updated_at": "2026-12-25T10:36:02Z",
      "keys": { "keys": 2 }
    }
  ]
}
```

`keys` is the number of cached signing keys, with `error` if the last fetch
failed; `null` for disabled providers.

<span class="method post">POST</span> `/admin/oidc-providers` creates one
(`201`), <span class="method put">PUT</span> `/admin/oidc-providers/{id}`
replaces one, <span class="method delete">DELETE</span>
`/admin/oidc-providers/{id}` removes it (`204`). The body of `POST` and `PUT`:

| Field | Required | Default | |
|---|---|---|---|
| `name` | yes | | Shown on the sign-in button |
| `issuer` | yes | | Exactly as in the tokens' `iss`; `https` (plain `http` only for `localhost`) |
| `audience` | yes | | Expected in the tokens' `aud` |
| `client_id` | yes | | The client registered at the provider (public client) |
| `scopes` | no | `openid profile email` | Must contain `openid` |
| `id_claim` | no | `sub` | Identifies a person in revisions; must never change |
| `name_claim` | no | `name` | Display name in revisions |
| `enabled` | no | `true` | Disabled providers accept no tokens and are not listed in `/auth/config` |

```bash
curl -s http://localhost:8080/admin/oidc-providers \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name": "Company account", "issuer": "https://id.example.org/realms/main",
       "audience": "olobase-panel", "client_id": "olobase-panel"}'
```

Before saving an enabled provider, the server fetches its discovery document
and keys; the discovery document's `issuer` must equal `issuer` exactly.

| Situation | Response |
|---|---|
| A missing or invalid field | `422` `validation_failed`, `violations` with `invalid_value` |
| Discovery document or keys cannot be fetched | `422` `validation_failed`, violation `provider_unreachable` on `issuer` |
| Another provider has this issuer | `422` `validation_failed`, violation `duplicate_issuer` on `issuer` |
| No such provider (`PUT`, `DELETE`) | `404` `not_found` |

Deleting a provider does not change past revisions: they keep their author.

<span class="method post">POST</span> `/admin/oidc-providers/test`

Checks an issuer without saving anything:

```bash
curl -s http://localhost:8080/admin/oidc-providers/test \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"issuer": "https://id.example.org/realms/main"}'
```

```json
{ "ok": true, "keys": 2 }
```

or `{ "ok": false, "error": "…" }` with the reason.
