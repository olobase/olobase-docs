---
title: Release notes
sidebar_custom_props:
  icon: file-text
description: "What changed in each Olobase release, and how to upgrade."
---

# Release notes

## 0.4.3

- **More settings work with Docker Compose.** These were documented, but had no
  effect in `deploy/.env`: `OLOBASE_TYPE_PROPERTY`, `OLOBASE_SUBTYPE_PROPERTY`,
  `OLOBASE_CREATE_PROPERTIES`, `OLOBASE_SESSION_TTL`, `OLOBASE_SPARQL_TIMEOUT` and
  `OLOBASE_SEARCH_INDEX`.
- **Schema form:** **Applies to** shows the type property of your installation
  (normally `instance_of`) instead of asking you to type it.
- **Pickers** that add to a list, such as the types of a schema, are empty again
  after each choice.
- **Sign-in providers:** the browser no longer suggests your user name for the
  **Client ID**.
- [`GET /supertypes`](/api/search#supertypes) also returns the key of the type
  property (`type_property`).
- [Configuration](/guide/operations/configuration) explains every setting in
  detail, and which ones to choose before you enter data.

### Upgrading from 0.4.2

In the folder of your installation:

```bash
git fetch --tags
git checkout v0.4.3
docker compose -f deploy/docker-compose.yml up -d
```

If you once added one of the settings above to `deploy/.env`, it takes effect
now. Check the file before you upgrade: another `OLOBASE_TYPE_PROPERTY` than the
one your data uses would hide your schemas.

## 0.4.2

- **Sign in with a Microsoft account of any university or company.** Until now, a
  provider accepted the accounts of one organisation, or personal accounts. The Microsoft
  template now asks whose accounts may sign in; see
  [Sign-in providers](/guide/operations/sign-in-providers#microsoft-entra-id).

### Upgrading from 0.4.1

In the folder of your installation:

```bash
git fetch --tags
git checkout v0.4.2
docker compose -f deploy/docker-compose.yml up -d
```

An existing Microsoft provider keeps working as it is. To open it to every
organisation, edit it and set the issuer to
`https://login.microsoftonline.com/common/v2.0`; the app registration at Microsoft
must allow the same accounts.

## 0.4.1

Olobase no longer has to be built on your machine: installing and updating
takes a minute or two instead of ten or more.

- **Ready-made images** of the server and the panel, for Intel/AMD (`amd64`) and ARM (`arm64`)
  machines: `ghcr.io/olobase/olobase` and `ghcr.io/olobase/olobase-panel`. The setup
  wizard and `docker-compose.yml` use them. To build from the source as before,
  add `--build` to `docker compose up`.

The program and the data are the same as in 0.4.0.

### Upgrading from 0.4.0

In the folder of your installation:

```bash
git fetch --tags
git checkout v0.4.1
docker compose -f deploy/docker-compose.yml up -d
```

## 0.4.0 · Schemas and help on every page

### Schemas

- **Check all items:** a schema's page tells how many items lack something and
  lists them, imported ones included; each list can be downloaded as CSV. It also finds external IDs that two
  items share. API: [Schema report](/api/entities/report).
- **Sources:** a field can expect every value to have a reference. The form
  offers a web address and the properties used most in references with one
  click.
- **Subtypes:** a schema can include the subtypes of its types: one for events
  also covers concerts, in the query builder and Ask AI too. See [Schemas by example](/guide/concepts/schemas-by-example).
- **Languages:** a schema can say in which languages a label is expected. The
  form opens a row for each.
- The item form shows what a property is for (its description), and no longer
  offers the fields of a type whose statement is deprecated.

### Control panel

- **Ask AI on every page:** a chat beside the page answers questions about it, in
  your language. It takes the place of the **Feedback** button at the bottom right;
  **Feedback** stays in the menu. The open page is sent to the AI provider with your
  question; you can switch that off. For questions that go further, the model reads
  this documentation, and the answer links to what it read. See [Ask about the page](/guide/operations/language-models#ask-about-the-page).
- **Help in the forms:** a **?** next to a term, such as *Source expected* or
  *Rank*, explains it in two sentences, with an example and a link to this
  guide.
- **Clearer warnings:** what a schema expects is one list on the item's page, with
  the names of the properties instead of only their IDs.
- The sections of the forms for items, properties and schemas stand apart, each
  in its own frame. On a phone, the languages are listed below each other.
- The theme (light, dark, auto) can be chosen under **Profile** too, and is saved
  with your account: it is the same on every computer you sign in on. API:
  [Your preferences](/api/authentication#your-preferences).
- **+ Qualifier** and **+ Reference** are always visible in the form, not only
  under the mouse.

- The main menu has icons, and **Feedback** sends a message, with a screenshot if
  you like, to the makers of Olobase. Point it to your own address or switch it off with
  [`OLOBASE_FEEDBACK_URL`](/guide/operations/configuration).

### Query

- **The form reads queries:** paste or write a query, and the query builder fills
  its form from it, as far as the form can show it.
- **Property keys** (`instance_of` beside `obd:P1`) are shown from the start. The switch
  is next to the tabs.

### Fixed

- After a look at **Source (JSON)**, the form shows the empty fields of the
  schema again.

### Installation

- The panel and the API can run under paths of an existing site, like
  `https://example.org/olobase/`. See
  [Under a path of your site](/guide/getting-started/installation#under-a-path-of-your-site).

### Upgrading from 0.3

In the folder of your installation, after a
[backup](/guide/operations/backup):

```bash
git fetch --tags
git checkout v0.4.0
docker compose -f deploy/docker-compose.yml up -d --build
```

- The first start builds an index over all items: a few seconds per million.
  The server answers when it is done.
- If you build the panel yourself, use its tag `v0.4.0`.

## 0.3.3

Improvements to the control panel. The server and the data are the same as
in 0.3.2.

- **Sign-in:** people pick the provider from a list and see its logo, instead
  of one button per provider.
- **After an update:** a browser tab opened before the update loads the new
  version of the panel by itself. Before, some pages did not open until the tab
  was reloaded. This helps from the next update on.
- **Fixed:** the admin sign-in did not accept a password filled in by the
  browser until something was typed.

### Upgrading from 0.3.2

In the folder of your installation:

```bash
git fetch --tags
git checkout v0.3.3
docker compose -f deploy/docker-compose.yml up -d --build
```

If you build the panel yourself, use its tag `v0.3.3`.

## 0.3.2

The lists of the control panel can be sorted.

- **Sorting:** click the title of a column under **Items**, **Properties** or
  **Schemas**: ascending, descending, and back to the order of the IDs. API:
  `sort` and `order` in [List entities](/api/entities/list#sorting).

### Upgrading from 0.3.1

In the folder of your installation:

```bash
git fetch --tags
git checkout v0.3.2
docker compose -f deploy/docker-compose.yml up -d --build
```

If you build the panel yourself, use its tag `v0.3.2`.

## 0.3.1

A small release with one fix for the control panel. The server and the data
are the same as in 0.3.0.

- **Fixed:** the panel's form could not save an item after a change to a date
  or a quantity. The server answered with "unknown field `isTrusted`".
- `docker-compose.yml` now installs the panel of the same release. Before, it
  took the newest development version.

### Upgrading from 0.3.0

In the folder of your installation:

```bash
git fetch --tags
git checkout v0.3.1
docker compose -f deploy/docker-compose.yml up -d --build
```

If you build the panel yourself, use its tag `v0.3.1`.

## 0.3.0 · Search at scale and performance

Olobase now works with millions of entities: loading, searching and exporting
them. And people who do not know SPARQL can ask a language model to write the
query.

### Search

- **Choose the search engine:** PostgreSQL (default), QLever (experimental) or
  OpenSearch. Clients see the same API. [Search engines](/guide/operations/search-engines)
  compares them, with speeds measured with 4 million entities.
- **Finds more:** statement values (strings, external IDs, texts), and words
  without their accents (`zurich` finds `Zürich`; with OpenSearch only partly).
- **Tells more:** `total`, counts by kind and type (`facets`), and a corrected
  text in `suggestion` if nothing was found. With QLever,
  `GET /search/complete` completes words while typing. See
  [Search](/api/search).
- **Time limit:** a search in PostgreSQL is stopped after 10 seconds
  (`OLOBASE_SEARCH_TIMEOUT`) and answers `503 search_timeout`.

### Large data

- **Bulk import.** `olobase import` loads a file straight into PostgreSQL:
  1 million entities in about two minutes on a laptop. See
  [Bulk import](/guide/operations/bulk-import).
- **Batch writes.** `POST /entities/batch` creates and updates up to 10,000
  entities in one transaction. See [Batch](/api/entities/batch).
- **Export.** `GET /entities/export` streams every entity as NDJSON. See
  [Export](/api/entities/export).
- **Faster transfer:** SPARQL results are passed on as they arrive, responses
  and requests can be compressed (gzip, zstd), and the server speaks HTTP/2.
- **Faster synchronisation** of large changes to QLever.

### Help with SPARQL

- A language model writes a query from a question, corrects it or explains it:
  Claude, ChatGPT, Gemini, Qwen, or a model you run yourself. Admins choose the
  providers; everyone uses their own API key and chooses the model. Queries are
  checked, but only you run them. See
  [Language models](/guide/operations/language-models).

### API and administration

- **OpenAPI:** the API describes itself at `/openapi.json`.
- The admin password can be changed through the API and in the panel. That
  ends all admin sessions.
- The setup wizard compares the search engines and asks for one.

### Control panel

- A new query page that fills the window: tabs, saved queries, a visual query
  builder, **Ask AI**, the time passed and a stop button.
- The query builder can look for labels and texts in the languages you choose,
  find items without a label in a language, and finds `İstanbul` when you type
  `istanbul`.
- A switch shows the keys of the properties next to their IDs, in a
  query and in its results.
- The search box completes words (with QLever) and offers "Did you mean".
- A user menu, a profile page, and new tabs in Settings for AI providers, AI
  models and your own API keys.
- The Docker image serves the panel with static-web-server instead of nginx.
  Port and settings are the same.
- Fixed: the map for coordinates stayed empty in the Docker image.

### Upgrading from 0.2

1. Back up the database.
2. Update the server and the panel together, and use the new
   `docker-compose.yml`: it gives PostgreSQL the shared memory that large
   searches need.
3. Start the server. Migrations and the preparation of the new search data run
   once, before it answers requests; with a million labels that takes about a
   minute. Suggestions ("Did you mean") fill up in the background.

SPARQL data does not have to be rebuilt. PostgreSQL stays the search engine
unless you [choose another](/guide/operations/search-engines).

## 0.2.0 · Control panel

People who do not know the API can now find an entity in the browser, edit it
comfortably, and see their change in the history and as a diff.

### Server

- **Revision diffs.** `GET /entities/{id}/diff?from=&to=` compares any two
  revisions. See [History and diffs](/api/entities/history).
- **Revert.** `POST /entities/{id}/revert` brings back the content of an
  earlier revision as a new revision; nothing in the history is lost.
- **Three-way merge.** When two people edit the same entity, changes to
  different parts are merged. `409 edit_conflict` is returned only for real
  conflicts, with a `conflicts` list and the `merged` document.
- **Sign-in.** People sign in through Google, ORCID, GitHub or any OpenID
  Connect provider, and become members (editor or admin, active, pending or
  disabled). Olobase still stores no passwords. See
  [Sign-in providers](/guide/operations/sign-in-providers).
- **API keys**, created and revoked by admins, next to the static tokens of
  the configuration.
- **Search by type:** `GET /search?type=…`.
- **For query editors:** `GET /labels`, `GET /sparql/prefixes` and
  `GET /sparql/model`. See [Labels](/api/labels) and [SPARQL](/api/sparql).
- **Quantity value nodes in RDF.** A quantity's unit and bounds are now in
  the RDF, on a value node (`obvn:`, `obqn:`, `obrn:`). The simple values
  stay plain decimals. See
  [RDF vocabulary](/guide/sparql/rdf-vocabulary#quantity-value-nodes).
- `OLOBASE_TRUSTED_PROXIES`: client addresses from `X-Forwarded-For` are
  trusted only from these proxies.

### Control panel

- Revision diffs as a table, comparison of any two revisions, revert with a
  preview.
- Edit conflicts are resolved by choosing a side for each conflicting part.
- Item forms built from the schemas that apply to the item: expected fields,
  qualifiers, and suggestions limited to the target types. Schemas are edited
  in a form; JSON is optional.
- Value inputs: a map for coordinates, quantities with units (those already
  used by the property first), and dates by precision with BCE and Julian
  dates.
- A SPARQL query page: syntax highlighting, completion of prefixes, property
  keys, entities and values found in the data, hover information and
  warnings. The map tiles are configurable (`OLOBASE_MAP_TILES`).
- Settings: members (with a bell for members waiting for approval), sign-in
  providers with templates, and API keys.
- A light and a dark theme, and a Docker image that serves the panel.

### Upgrading from 0.1

1. Update the server and the panel. Database migrations run when the server
   starts.
2. Refill QLever once, because the RDF of quantities changed:

   ```bash
   olobase sync-reset 0
   ```

   See [Sync and rebuild](/guide/operations/sync-and-rebuild).

The REST API is backwards compatible: clients that handle `409` keep working
unchanged.

## 0.1.0 · Headless core

The first release: data model and validation, PostgreSQL storage, the REST
API (entities, history, search, lookup by external ID), revisions with
optimistic locking, synchronisation to QLever and read-only SPARQL, schemas,
RDF output (Turtle, N-Triples, RDF/XML, JSON-LD), a basic control panel and
Docker Compose deployment.
