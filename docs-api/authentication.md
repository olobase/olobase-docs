---
title: Authentication
sidebar_custom_props:
  icon: key-round
description: "Sign-in through OpenID Connect providers and GitHub, the admin login, API keys for scripts."
---

# Authentication

Reading (and `POST /validate`, which saves nothing) is public. Every write
(`POST /entities`, `PUT /entities/{id}`, `DELETE`, `restore`) needs a bearer
token:

- a session token from a [sign-in provider](#openid-connect) (OpenID Connect
  or GitHub, signed in through the server), or the provider's own access token
  (signed in in the browser);
- a session token from the [admin login](#admin-login);
- an [API key](#api-keys) or a [static token](#static-tokens) for scripts.

```http
Authorization: Bearer alice-token-0123456789
```

| Situation | Response |
|---|---|
| No `Authorization` header | `401` `unauthorized` |
| Unknown, malformed or expired token | `401` `invalid_credentials` |
| A valid sign-in of someone whose [membership](#members) awaits approval | `403` `membership_pending` |
| A valid sign-in of a suspended member | `403` `member_suspended` |

## Admin login

Every installation has one built-in account, `admin`, whose password is set
by the setup wizard and can be [changed](#change-the-admin-password) later.
Olobase stores only an argon2id hash of it; no other account has a password here.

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

In the control panel, the admin account has its own page, `/login/admin`: it
works even when a sign-in provider does not.

### Change the admin password

<span class="method put">PUT</span> `/auth/password`

```bash
curl -s -X PUT http://localhost:8080/auth/password \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"current_password": "…", "new_password": "…"}'
```

`$TOKEN` is a session token from the admin login. In the control panel: open
the menu under your name, then **Profile**.

The new password needs at least 12 characters. It works at once, without a
restart, on every server copy. All admin sessions end, including the one that
made the change; the answer has a new token, in the same form as the login's.
People who signed in through a provider, API keys and static tokens are not
affected.

| Situation | Response |
|---|---|
| The current password is wrong | `403` `wrong_password`; it counts as a failed login |
| Too many attempts, as for the login | `429` `too_many_attempts`, with `retry_after` |
| Not the built-in admin (members with the admin role have no password here) | `403` `admin_only` |
| The new password is too short | `422` `validation_failed` |

**If the password is forgotten**, set a new one on the machine the server runs
on:

```bash
./setup.sh admin-password
```

It asks for the new password, writes its hash to `deploy/.env`, adds the
session and encryption keys if they are missing, and restarts the server. This
also ends all admin sessions.

A password changed through the API is stored, as a hash, in the database. It
replaces `OLOBASE_ADMIN_PASSWORD_HASH` only while that setting stays the same:
a new hash in the configuration always wins.

## Who am I

<span class="method get">GET</span> `/auth/whoami`

```json
{ "id": "admin", "name": "admin", "admin": true }
```

Answers with the identity of the token sent, or `401` / `403`. Useful to check
a token. `admin` is `true` for the built-in admin account and for members with
the admin role.

## Your preferences

| Method | Path | |
|---|---|---|
| <span class="method get">GET</span> | `/auth/preferences` | What you chose for yourself, by name. |
| <span class="method put">PUT</span> | `/auth/preferences/{name}` | Store one: `{ "value": … }`; `null` removes it. Answers `204`. |

```json
{ "preferences": { "theme": "dark" } }
```

A small store for clients, so that a choice is the same on every computer. The
server does not interpret the values. The control panel keeps `theme` here
(`light`, `dark` or `auto`). Preferences belong to the identity of the token:
people who share a static token share them too. They are deleted with the member
or the API key.

A name has up to 64 characters (`a-z`, `0-9`, `.`, `_`, `-`), a value up to
2,000 bytes of JSON; 50 preferences for each identity.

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
      "kind": "oidc",
      "flow": "server",
      "issuer": "https://id.example.org/realms/main",
      "client_id": "olobase",
      "scopes": "openid profile email"
    }
  ]
}
```

Only enabled providers that can work are listed: one that signs in through
the server is left out while the server has no session key, or cannot read the
provider's client secret. Each comes with what a client needs to start a
sign-in; nothing in it is secret.

## Members

People who sign in through a [sign-in provider](#openid-connect) become
**members**. Olobase keeps no passwords, no sign-up form and no password
reset: who someone is stays with the provider. A member is only that
identity, a display name, the e-mail address the provider vouches for (if
any), a role and a status:

| `status` | Can write | |
|---|---|---|
| `active` | yes | |
| `pending` | no (`403` `membership_pending`) | Waits for an admin's approval |
| `disabled` | no (`403` `member_suspended`) | Suspended; their sessions end at once |

| `role` | |
|---|---|
| `editor` | Edits data |
| `admin` | Also manages members, sign-in providers and API keys |

What happens at someone's first sign-in depends on the provider's `signup`
setting: `open` makes them an active editor, `approval` (the default) a pending
member. Use `open` for your institution's own sign-in, where the institution
decides who has an account; keep `approval` for Google, GitHub or ORCID, where
anyone in the world has one.

The built-in `admin` account and API keys are not members.

<span class="method get">GET</span> `/admin/members?status=pending`

```json
{
  "members": [
    {
      "id": "5f1c2e9a-0d7b-4b8e-9a43-2c7f0e3d1b65",
      "identity": "oidc:orcid.org:0000-0002-1825-0097",
      "display_name": "Ayşe Yılmaz",
      "email": null,
      "provider_id": "e9d000b3-a316-4b4a-ac1e-647de5f2e287",
      "role": "editor",
      "status": "pending",
      "created_at": "2026-12-25T12:35:10Z",
      "last_seen_at": null
    }
  ]
}
```

Most recent first; `status` is optional. `identity` is what revisions record
as their author.

<span class="method put">PUT</span> `/admin/members/{id}` with
`{ "status": "active" }` approves, `{ "status": "disabled" }` suspends,
`{ "role": "admin" }` makes an admin (both fields optional). Changes apply at
once on every server copy.

<span class="method delete">DELETE</span> `/admin/members/{id}` forgets a
member (`204`). Their revisions stay; if they sign in again, they become a new
member (pending under `approval`).

Only admins manage members (`403` `admin_only`).

## API keys

For scripts, importers and bots: long-lived keys that an admin creates and revokes in the control panel (**Settings → API keys**) or through
the API below, without restarting the server. Each key has a name; revisions
made with it record the author `token:<name>` and the display name `<name>`.
Give every script its own key, so the history shows who did what and one can
be revoked without the others.

![Settings, tab API keys: the keys alice and bob with their dates and a Revoke button each, and the form for a new key](./img/panel/api-keys.png)

Only admins manage keys (`403` `admin_only` for every other token). The server keeps only a SHA-256 digest of each key: it is shown once,
when it is created.

<span class="method post">POST</span> `/admin/api-tokens`

```bash
curl -s http://localhost:8080/admin/api-tokens \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name": "import-bot", "expires_at": "2027-06-30T00:00:00Z"}'
```

```json
{
  "id": "3b0e6f0c-6a51-4c39-9d1e-0f4f5b3a8c21",
  "name": "import-bot",
  "prefix": "olobase_a049",
  "expires_at": "2027-06-30T00:00:00Z",
  "last_used_at": null,
  "created_at": "2026-12-25T12:20:41Z",
  "token": "olobase_a049e4…"
}
```

`name`: letters, digits, `-`, `_`, `.`, at most 64 characters, unique.
`expires_at` (optional): after it the key is refused; leave it out for a key
that does not expire.

<span class="method get">GET</span> `/admin/api-tokens` lists the keys
(`{ "tokens": [ … ] }`, as above but without `token`). `last_used_at` is
updated at most once a minute.

<span class="method delete">DELETE</span> `/admin/api-tokens/{id}` revokes a
key at once, on every server copy (`204`). Past revisions keep their author.

| Situation | Response |
|---|---|
| Invalid name, or an expiry in the past | `422` `validation_failed`, violation `invalid_value` on `name` or `expires_at` |
| Another key has this name | `422` `validation_failed`, violation `duplicate_name` on `name` |
| No such key (`DELETE`) | `404` `not_found` |
| An expired or revoked key | `401` `invalid_credentials` |

## Static tokens

Tokens in the server's configuration, for installations managed as code
(Docker, Kubernetes) and for scripts that must work before anyone signs in.
For everything else, [API keys](#api-keys) are easier: no restart, and they can
expire.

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

People sign in with an account they already have: an institution's single
sign-on, Google, ORCID, Microsoft, Keycloak, … (any OpenID Connect provider),
or GitHub. Olobase keeps no user accounts. How to set one up: user guide,
[Sign-in providers](/guide/operations/sign-in-providers).

Each provider signs people in one of two ways (`flow`):

| `flow` | Who talks to the provider | What the client sends | Works with |
|---|---|---|---|
| `server` | The Olobase server, with the client secret if there is one | An Olobase session token | Every OpenID Connect provider, and GitHub |
| `browser` | The client itself (public client, PKCE) | The provider's access token, a JWT | Providers whose access tokens are JWTs: Keycloak, Microsoft Entra ID, Auth0, Okta, Authentik, … |

Revisions record the author `oidc:<issuer host>:<id>`, where `<id>` is the
person's `sub` claim (or the provider's ID claim; GitHub: the numeric user ID),
and as display name the `name` claim, else `given_name` and `family_name`,
`preferred_username`, the GitHub `login`, `email`, or the ID. Examples:
`oidc:id.example.org:d31b30cc-c70c-4010-be71-160456c3840e` "Ayşe Yılmaz",
`oidc:orcid.org:0000-0002-1825-0097`, `oidc:github.com:583231`.

### Signing in through the server

<span class="method get">GET</span> `/auth/oidc/{id}/start?return_to=…`

Open it in the browser (a page navigation, not a fetch). The server sends the
browser to the provider; afterwards, the provider sends it back to

<span class="method get">GET</span> `/auth/oidc/callback`

which exchanges the code (authorization code flow with PKCE, and the client
secret), finds out who signed in (from the ID token, checked like an access
token below with the client ID as audience and the `nonce` of this sign-in;
for GitHub from its user API) and ends at `return_to` with the result in the
fragment, which never reaches a server:

```text
https://panel.example.org/auth/callback#token=olobase-session.ext-…&expires_at=2026-12-25T14:20:00Z
https://panel.example.org/auth/callback#error=The%20provider%20refused%20the%20sign-in
```

Only [active members](#members) get a session; a pending or suspended member
gets an `error` explaining why. The token is an Olobase session token, like the admin's: send it as
`Authorization: Bearer …` until `expires_at` (`OLOBASE_SESSION_TTL`, 2 hours by
default), then sign in again. It stops working at once when its provider is
disabled or removed, or the member is suspended.

- `return_to` must be a page on an origin listed in `OLOBASE_CORS_ORIGINS`
  (`400` otherwise): the session token is handed to it. With `*`, no origin
  qualifies.
- The provider's redirect URI is `<OLOBASE_PUBLIC_URL>/auth/oidc/callback`
  (without `OLOBASE_PUBLIC_URL`: `http://` and the request's `Host`). The admin
  list below shows it as `callback_url`.
- Between start and callback the server keeps the sign-in in a signed,
  `HttpOnly` cookie for 10 minutes. A callback without it, or a reused one,
  gets `400`.
- Needs `OLOBASE_SESSION_SECRET` (set with the admin account), and
  `OLOBASE_SECRET_KEY` to store client secrets.

### Access tokens from the browser

With `flow: "browser"`, a client gets an access token from the provider
itself and sends it like any other token:

```http
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6…
```

The server accepts it when:

- its `iss` is the issuer of an enabled provider (or of a tenant that
  [the provider covers](#managing-providers));
- it is signed with one of that provider's keys (from its discovery document,
  `jwks_uri`); only asymmetric algorithms (RS…, PS…, ES…, EdDSA);
- its `aud` contains the provider's audience;
- it has not expired (`exp`), and `nbf`, if present, has passed; 60 seconds
  of clock difference are allowed.

Keys are cached and fetched again every hour, and at once when a token names
a key (`kid`) the server does not know yet, at most once a minute per
provider. So a provider can rotate its keys without anyone noticing.

A token that the server does not accept gets `401` `invalid_credentials`,
like any other.

### Managing providers

Only admins manage providers (`403` `admin_only` for every other token). Changes take effect at once on every server copy.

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
      "kind": "oidc",
      "flow": "browser",
      "signup": "approval",
      "has_secret": false,
      "keys": { "keys": 2 }
    }
  ],
  "callback_url": "https://data.example.org/auth/oidc/callback",
  "server_sign_in": true,
  "secrets": true
}
```

`keys` is the number of cached signing keys, with `error` if the last fetch
failed; `null` for disabled providers and GitHub. `has_secret` says whether a
client secret is stored; the secret itself is never sent out. `callback_url`
is the redirect URI to register for providers with `flow: "server"`;
`server_sign_in` and `secrets` say whether the server is configured for that
(`OLOBASE_SESSION_SECRET`) and can store client secrets (`OLOBASE_SECRET_KEY`).

<span class="method post">POST</span> `/admin/oidc-providers` creates one
(`201`), <span class="method put">PUT</span> `/admin/oidc-providers/{id}`
replaces one, <span class="method delete">DELETE</span>
`/admin/oidc-providers/{id}` removes it (`204`). The body of `POST` and `PUT`:

| Field | Required | Default | |
|---|---|---|---|
| `name` | yes | | Shown on the sign-in button |
| `kind` | no | `oidc` | `oidc` or `github` |
| `flow` | no | `browser` | `server` or `browser`; always `server` for GitHub |
| `issuer` | yes, but not for GitHub | | Exactly as in the tokens' `iss`; `https` (plain `http` only for `localhost`) |
| `client_id` | yes | | The client (or GitHub OAuth app) registered at the provider |
| `client_secret` | GitHub: yes | | Its secret, for `flow: "server"`; stored encrypted. Leave it out to keep the stored one; `""` removes it |
| `audience` | `browser`: yes | the client ID | Expected in the access tokens' `aud` |
| `scopes` | no | `openid profile email`; GitHub `read:user` | Must contain `openid` (not for GitHub) |
| `id_claim` | no | `sub`; GitHub `id` | Identifies a person in revisions; must never change |
| `name_claim` | no | `name` | Display name in revisions |
| `signup` | no | `approval` | First sign-in: `open` (active editor right away) or `approval` (pending until an admin approves); see [Members](#members) |
| `enabled` | no | `true` | Disabled providers accept no tokens and are not listed in `/auth/config` |

```bash
curl -s http://localhost:8080/admin/oidc-providers \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name": "Company account", "issuer": "https://id.example.org/realms/main",
       "audience": "olobase-panel", "client_id": "olobase-panel"}'
```

```bash
curl -s http://localhost:8080/admin/oidc-providers \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name": "ORCID", "issuer": "https://orcid.org", "flow": "server",
       "client_id": "APP-ABCDEFGHIJKLMNOP", "client_secret": "…"}'
```

**Accounts of every organisation at Microsoft.** With the issuer
`https://login.microsoftonline.com/common/v2.0`, or `…/organizations/v2.0` for
work and school accounts only, one provider accepts the accounts of every
tenant. A token's `iss` must then be the issuer of the tenant in its `tid`
claim, and its key must be allowed to sign for that tenant. `id_claim` must be
`sub` (`422` otherwise), and an e-mail address is kept only for personal
accounts or with a true `xms_edov` claim.

Before saving an enabled OpenID Connect provider, the server fetches its
discovery document and keys; the discovery document's `issuer` must equal
`issuer` exactly (Microsoft's shared addresses above excepted). An issuer can belong to one provider only, so one provider
signs in either in the browser or through the server.

| Situation | Response |
|---|---|
| A missing or invalid field; a client secret without `OLOBASE_SECRET_KEY`; `flow: "server"` without `OLOBASE_SESSION_SECRET`; GitHub without a client secret | `422` `validation_failed`, `violations` with `invalid_value` |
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
