---
title: Sign-in providers
sidebar_custom_props:
  icon: log-in
description: "Let people sign in with their account at an OpenID Connect provider, e.g. Keycloak."
---

# Sign-in providers

Olobase keeps no user accounts. Besides the built-in `admin` account and
static tokens for scripts, people sign in with an account they already have
at an **OpenID Connect provider**: your institution's single sign-on,
Keycloak, Microsoft Entra ID, Google, and others.

Each revision then records who made it, as the provider knows them: an
author like `oidc:id.example.org:d31b30cc-…` and their display name.

## How it works

1. In the control panel, someone clicks **Sign in with …** and goes to the
   provider's sign-in page.
2. The provider sends them back to the panel with a code; the panel exchanges
   it for an access token (authorization code flow with PKCE, so the panel
   needs no client secret).
3. The panel sends the access token with every edit. The server checks its
   signature with the provider's published keys, its issuer, audience and
   expiry.

The panel keeps the token in memory only, not in the browser's storage. It
renews the token before it expires, and after a page reload it signs in again
without asking, as long as the session at the provider lasts. Signing out of
the panel does not sign out of the provider.

## Add a provider

You need two things:

1. **A client at the provider** for the control panel:
   - type: public client (no secret), authorization code flow, PKCE with `S256`;
   - redirect URI: the panel's address followed by `/auth/callback`, e.g.
     `https://panel.example.org/auth/callback`;
   - allowed web origin (CORS): the panel's address, e.g.
     `https://panel.example.org`, because the panel calls the provider's
     token endpoint from the browser;
   - access tokens must name an audience (`aud`) that you tell Olobase.
2. **The provider in Olobase:** sign in to the panel with the `admin`
   account, open **Settings → Manage sign-in providers** and click
   **Add a provider**. The page shows the exact redirect URI to register.

| Field | What to enter |
|---|---|
| Name | On the button: "Sign in with *Name*" |
| Issuer | The provider's issuer URL, exactly as in its tokens (`iss`). It has a discovery document at `<issuer>/.well-known/openid-configuration` |
| Client ID | The client from step 1 |
| Audience | The `aud` value of the access tokens; often the client ID |

Under **More**: scopes (default `openid profile email`), the claim that
identifies a person (default `sub`; it must never change for a person) and the
claim with the display name (default `name`).

**Test** asks the server to fetch the provider's discovery document and keys;
**Save** does the same check before it stores the provider. The server must
be able to reach the issuer, and the issuer must use `https` (plain `http` is
accepted only for `localhost`, for trying things out).

Changes apply at once, on every copy of the server. Disable a provider to stop
accepting its tokens without deleting it; past revisions keep their author
either way.

Programs can do the same through the API: see the API reference,
[Authentication](/api/authentication#openid-connect).

## Example: Keycloak

With a realm called `main` on `https://id.example.org`:

1. In the Keycloak admin console, choose the realm `main`, then
   **Clients → Create client**:
   - Client ID: `olobase-panel`;
   - **Client authentication**: off (public client); **Standard flow**: on;
   - **Valid redirect URIs**: `https://panel.example.org/auth/callback`;
   - **Web origins**: `https://panel.example.org`.
2. In the client's **Advanced** tab, set **Proof Key for Code Exchange Code
   Challenge Method** to `S256`.
3. Keycloak's access tokens carry the audience `account` by default. To add
   `olobase-panel`: in the client, **Client scopes → olobase-panel-dedicated
   → Configure a new mapper → Audience**, with **Included Client Audience**
   `olobase-panel` and **Add to access token** on.
4. In the Olobase panel, add the provider:

   | Field | Value |
   |---|---|
   | Name | `Company account` |
   | Issuer | `https://id.example.org/realms/main` |
   | Client ID | `olobase-panel` |
   | Audience | `olobase-panel` |

5. Sign out of the panel. The sign-in page now has a **Sign in with Company
   account** button.

The same with Keycloak's command line tool, `kcadm.sh`:

```bash
kcadm.sh create clients -r main -s clientId=olobase-panel -s publicClient=true \
  -s 'redirectUris=["https://panel.example.org/auth/callback"]' \
  -s 'webOrigins=["https://panel.example.org"]' \
  -s 'attributes={"pkce.code.challenge.method":"S256"}' -i
# prints the client's internal ID; use it below
kcadm.sh create clients/<id>/protocol-mappers/models -r main \
  -s name=audience -s protocol=openid-connect -s protocolMapper=oidc-audience-mapper \
  -s 'config={"included.client.audience":"olobase-panel","access.token.claim":"true"}'
```

## When sign-in fails

| What you see | Likely cause |
|---|---|
| The provider says the redirect URI is invalid | The redirect URI at the provider differs from the one on the providers page (scheme, port, trailing slash) |
| "Sign-in failed" with a network error after coming back | The panel's address is not an allowed web origin at the provider |
| Signed in at the provider, but the panel stays read-only | The access token's `aud` does not contain the audience set in Olobase, or its `iss` differs from the issuer (e.g. `http` vs `https`, a missing path) |
| Test reports that the issuer cannot be reached | The server (not your browser) cannot reach the issuer: DNS, firewall, or a proxy in between |
