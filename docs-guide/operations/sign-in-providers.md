---
title: Sign-in providers and members
sidebar_label: Sign-in and members
sidebar_custom_props:
  icon: log-in
description: "People sign in with an account they already have (Google, ORCID, GitHub, your institution's single sign-on); you decide who may edit."
---

# Sign-in providers and members

Olobase keeps no passwords. People sign in with an account they already have:

- **Google**, **ORCID**, **Microsoft** or any other **OpenID Connect** provider,
- your institution's single sign-on (Keycloak, Microsoft Entra ID, Okta, …),
- **GitHub**.

There is no sign-up form and no "forgot password": who someone is stays with
the provider. Olobase only keeps **members**: who has signed in, and whether
they may edit. Their edits show in the history under their name, with an
author like `oidc:orcid.org:0000-0002-1825-0097`.

Besides members there are two other ways to write: the built-in `admin`
account, for setting up and emergencies, and
[API keys](/api/authentication#api-keys) for scripts.

## Members

When someone signs in for the first time, they become a member. What happens
next is set per provider (**New members**):

- **Wait for an admin's approval** (the default): they can look around, but
  edit only once an admin approves them.
- **Can edit right away**: for your institution's own sign-in, where the
  institution already decides who has an account.

With Google, GitHub or ORCID, anyone in the world has an account: keep
approval on for them.

Admins manage members in the control panel under **Settings → Members**:

![Settings, tab Members: Bob Example is waiting for approval, with the buttons Approve and Remove](../img/panel/members.png)

| Action | Effect |
|---|---|
| **Approve** | A waiting member can edit |
| **Suspend** | They can no longer edit; their sessions end at once, on every server copy |
| **Reactivate** | A suspended member can edit again |
| **Make admin** | They can also manage members, sign-in providers and API keys |
| **Remove** | Forgets the member; their edits stay. If they sign in again, they start as a new member |

Making a few trusted members admins means daily work needs no shared
password; keep the built-in `admin` account for setting up and emergencies.

## Add a provider

As an admin, open **Settings → Sign-in providers** and click **Add a
provider**.

**Template** fills the form for a well-known provider: Google, ORCID, GitHub,
Microsoft (Entra ID), GitLab, NFDI AAI or Keycloak. It links to the page
where you create the client at that provider and notes what to watch out
for; Microsoft asks whose accounts may sign in and Keycloak for the realm URL. You then
only paste the client ID and secret. Every field stays editable.

![The upper part of the form for a new sign-in provider: the template ORCID has filled in the name and the issuer, and links to the page where you create the client](../img/panel/sign-in-provider.png)

| Field | What to enter |
|---|---|
| Provider | **OpenID Connect**, or **GitHub** |
| Name | How the list **Sign in with** on the sign-in page shows it |
| Issuer | OpenID Connect only: the provider's issuer URL, exactly as in its tokens (`iss`). It has a discovery document at `<issuer>/.well-known/openid-configuration` |
| Sign-in | **Through the server** or **In the browser** (see below) |
| Client ID | The client you registered at the provider |
| Client secret | Through the server: the client's secret. Stored encrypted, never shown again; leave the field empty later to keep it |
| Audience | In the browser: the `aud` value of the access tokens; often the client ID |
| New members | **Wait for an admin's approval** or **Can edit right away** |

Under **More**: scopes (default `openid profile email`; GitHub `read:user`),
the claim that identifies a person (default `sub`; GitHub `id`; it must never
change for a person) and the claim with the display name (default `name`).

**Test** asks the server to fetch the provider's discovery document and keys;
**Save** does the same check before it stores the provider. The server must
be able to reach the issuer, and the issuer must use `https` (plain `http` is
accepted only for `localhost`, for trying things out).

Changes apply at once, on every copy of the server. Disabling a provider ends
the sessions that came from it.

Programs can do the same through the API: see the API reference,
[Authentication](/api/authentication#openid-connect).

## Two ways to sign in

For each provider you choose how the sign-in works.

**Through the server** (recommended; the only way for Google, ORCID and
GitHub):

1. Someone picks the provider under **Sign in with** in the panel and goes there.
2. The provider sends them back to the **Olobase server**, which exchanges the
   code for tokens (with the client secret) and finds out who signed in.
3. If they are an active member, the server gives the panel its own session,
   valid for `OLOBASE_SESSION_TTL` (2 hours by default). After that, they click
   the button again; usually the provider remembers them and it takes one click.

**In the browser**:

1. The panel sends people to the provider and gets an access token back itself
   (as a public client, with PKCE).
2. It sends that token with every edit; the server checks its signature,
   issuer, audience and expiry, and that the person is an active member.
3. The panel keeps the token in memory only and renews it before it expires;
   after a page reload it signs in again without asking.

This works only with providers whose access tokens are JWTs: Keycloak,
Microsoft Entra ID, Auth0, Okta, Authentik and the like.

In both cases, signing out of the panel does not sign out of the provider.

### What the server needs

For sign-in through the server, the server's configuration needs:

| Variable | Why |
|---|---|
| `OLOBASE_SESSION_SECRET` | Signs the session tokens. Set together with the admin account. |
| `OLOBASE_SECRET_KEY` | Encrypts client secrets in the database. |
| `OLOBASE_PUBLIC_URL` | The server's address as browsers reach it, e.g. `https://data.example.org`. Providers send people back to `<OLOBASE_PUBLIC_URL>/auth/oidc/callback`. |
| `OLOBASE_CORS_ORIGINS` | The panel's address. The server hands the session token only to pages on these origins. |

The setup wizard sets all four. The providers page shows the exact redirect URI
to register at the provider.

## Examples

In these examples the server is at `https://data.example.org`, so the redirect
URI for sign-in through the server is
`https://data.example.org/auth/oidc/callback`.

### Google

1. In the [Google Cloud console](https://console.cloud.google.com/), choose
   **APIs & Services → Credentials → Create credentials → OAuth client ID**,
   type **Web application**.
2. **Authorized redirect URIs**: `https://data.example.org/auth/oidc/callback`.
3. Add the provider: issuer `https://accounts.google.com`, **Through the
   server**, the client ID and client secret Google shows, new members **Wait
   for an admin's approval**.

### ORCID

1. Sign in at [orcid.org](https://orcid.org/), open **Developer tools** and
   register a public API client.
2. **Redirect URIs**: `https://data.example.org/auth/oidc/callback`.
3. Add the provider: issuer `https://orcid.org`, **Through the server**, the
   client ID (`APP-…`) and client secret, scopes `openid` (the template sets
   this; ORCID offers no `email` scope).

The history then shows the ORCID iD itself: `oidc:orcid.org:0000-0002-1825-0097`.

### GitHub

1. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. **Authorization callback URL**: `https://data.example.org/auth/oidc/callback`.
3. Generate a client secret.
4. Add the provider: provider **GitHub**, the client ID and client secret.

The history shows the GitHub user ID (`oidc:github.com:583231`), which stays the
same when someone renames their account, and their name or login.

### Microsoft (Entra ID)

You choose whose accounts may sign in: in the app registration at Microsoft,
and under **Whose accounts** in Olobase's **Microsoft** template.

| Whose accounts | Supported account types at Microsoft | Issuer |
|---|---|---|
| Every organisation, and personal accounts | Any Entra ID Tenant + Personal Microsoft accounts | `https://login.microsoftonline.com/common/v2.0` |
| Every organisation (work and school accounts) | Multiple Entra ID tenants | `https://login.microsoftonline.com/organizations/v2.0` |
| Personal accounts (outlook.com, hotmail.com, …) | Personal accounts only, or the first type | `https://login.microsoftonline.com/9188040d-6c67-4c5b-b112-36a304b66dad/v2.0` |
| One organisation | Single tenant only | `https://login.microsoftonline.com/<tenant-id>/v2.0` |

1. In the [Microsoft Entra admin center](https://entra.microsoft.com/):
   **App registrations → New registration**, with the account type from the
   table, platform **Web** and the redirect URI
   `https://data.example.org/auth/oidc/callback`.
2. Under **Certificates & secrets**, create a client secret and copy its
   **Value** (not the Secret ID). It expires: note the date, and replace it in
   Olobase before then.
3. Add the provider with the **Microsoft** template. For one organisation, enter
   its **Directory (tenant) ID** from the overview page.

To change whose accounts may sign in later, edit the provider's issuer. Members
stay the same people.

Good to know when every organisation may sign in:

- An organisation can require that its own administrator agrees before its
  people use an app. They then see a message from Microsoft; Olobase cannot
  change that.
- Anyone can open an organisation at Microsoft and choose the names in it. So a
  name under **Members** is no proof of who someone is. An e-mail address is
  shown only for personal accounts, or if Microsoft says it is verified (the optional
  claim `xms_edov` of the app registration).
- The claim that identifies a person must be `sub`.

### GitLab

1. On GitLab: **Preferences → Applications → Add new application**, redirect
   URI `https://data.example.org/auth/oidc/callback`, scopes `openid`,
   `profile`, `email`.
2. Add the provider with the **GitLab** template (issuer `https://gitlab.com`)
   and the application ID and secret. For a self-hosted GitLab, use its address
   as the issuer.

### NFDI AAI

For research communities in Germany's National Research Data Infrastructure.
The template uses the NFDI Infrastructure Proxy,
`https://infraproxy.nfdi-aai.dfn.de`; a consortium's community AAI has its own
issuer, e.g. RegApp: `https://regapp.nfdi-aai.de/oidc/realms/nfdi`. How to
register a service differs per AAI: see the
[NFDI AAI documentation](https://doc.nfdi-aai.de/). Register the redirect URI
`https://data.example.org/auth/oidc/callback` and paste the client ID and
secret you receive. Since the AAI decides who has an account, new members can
edit right away.

### Keycloak (your institution)

With a realm called `main` on `https://id.example.org`, the issuer is
`https://id.example.org/realms/main`. Since the institution decides who has an
account, new members can usually edit right away.

**Through the server:** create a client with **Client authentication** on,
**Standard flow** on and the valid redirect URI
`https://data.example.org/auth/oidc/callback`. Copy its secret from the
**Credentials** tab and add the provider with it.

**In the browser:**

1. In the Keycloak admin console, choose the realm `main`, then
   **Clients → Create client**:
   - Client ID: `olobase-panel`;
   - **Client authentication**: off (public client); **Standard flow**: on;
   - **Valid redirect URIs**: the panel's address followed by
     `/auth/callback`, e.g. `https://panel.example.org/auth/callback`;
   - **Web origins**: `https://panel.example.org`.
2. In the client's **Advanced** tab, set **Proof Key for Code Exchange Code
   Challenge Method** to `S256`.
3. Keycloak's access tokens carry the audience `account` by default. To add
   `olobase-panel`: in the client, **Client scopes → olobase-panel-dedicated
   → Configure a new mapper → Audience**, with **Included Client Audience**
   `olobase-panel` and **Add to access token** on.
4. Add the provider: issuer `https://id.example.org/realms/main`, **In the
   browser**, client ID and audience `olobase-panel`.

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
| "Your membership is waiting for an admin's approval" | Expected for new members under approval. An admin approves them under **Settings → Members** (the bell at the top right shows how many wait) |
| "Your membership is suspended" | An admin suspended the member |
| The provider says the redirect URI is invalid | The redirect URI at the provider differs from the one on the providers page (scheme, port, path, trailing slash). Through the server, check `OLOBASE_PUBLIC_URL` |
| "The provider refused the code" | Wrong client secret, or the client at the provider is a public client while a secret is sent (or the other way round) |
| `return_to must be a page on an origin listed in OLOBASE_CORS_ORIGINS` | The panel's address is missing from `OLOBASE_CORS_ORIGINS` (or it is `*`) |
| In the browser: a network error after coming back | The panel's address is not an allowed web origin at the provider |
| In the browser: signed in at the provider, but the panel stays read-only | The access token's `aud` does not contain the audience set in Olobase, or its `iss` differs from the issuer. Or the provider's access tokens are not JWTs: sign in through the server |
| Test reports that the issuer cannot be reached | The server (not your browser) cannot reach the issuer: DNS, firewall, or a proxy in between |
| "The client secret cannot be read" | `OLOBASE_SECRET_KEY` changed. Enter the client secret again |
