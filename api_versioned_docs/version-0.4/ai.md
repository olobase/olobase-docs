---
title: AI help
sidebar_label: AI help
sidebar_custom_props:
  icon: sparkles
description: "Write, correct and explain SPARQL queries, and answer questions about the panel, with a language model."
---

# AI help

A language model can write a query from a question, correct a query, or
explain one, and [answer questions](#ask-about-the-panel) about the control panel. Admins choose the providers; everyone chooses a model there and
uses it with [an API key of their own](#your-api-keys). See
[Language models](/guide/operations/language-models) for the setup and for
what is sent to the provider.

The server never runs a generated query for the user. It only checks that the
query engine accepts it. Read it, then send it to [`/sparql`](./sparql.md)
yourself.

## Providers and models

<span class="method get">GET</span> `/ai/providers`

The providers to choose from, the default first. No authentication. An empty
list means that this installation offers no help. With `needs_key`, you need
[your own API key](#your-api-keys); without it, it is a model that the
installation runs itself. `model` is the default model; empty: there is none,
and you have to name one.

```json
{
  "providers": [
    {
      "id": "7f0c1f0e-3a52-4c39-9a51-0d6f5a2f7e11",
      "name": "Claude",
      "needs_key": true,
      "model": "claude-opus-5-6"
    }
  ]
}
```

<span class="method get">GET</span> `/ai/providers/{id}/models`

The models you may choose there. Needs a token. If the admin has not named
them, the server asks the provider with your key; the list may then hold
models that are not made for text.

```json
{ "models": ["claude-opus-5-6", "claude-sonnet-5-6"], "default": "claude-opus-5-6" }
```

## Your API keys

Everyone stores their own keys, with the same [token](./authentication.md)
they use otherwise. They are used only for requests with that identity;
there is no shared key to fall back to. A key belongs to the address of a
provider and serves all models there.

| Method | Path | |
|---|---|---|
| <span class="method get">GET</span> | `/ai/keys` | The addresses that need a key, and whether you have stored one. |
| <span class="method put">PUT</span> | `/ai/keys` | Store or replace your key for an address. |
| <span class="method delete">DELETE</span> | `/ai/keys?base_url=…` | Delete it. |
| <span class="method post">POST</span> | `/ai/keys/test` | Ask a provider's default model one short question with it; without a default model, ask for the list of models. |

```bash
curl -s http://localhost:8080/ai/keys \
  -H 'Authorization: Bearer alice-token-0123456789'
```

```json
{
  "keys": [
    {
      "base_url": "https://api.anthropic.com",
      "providers": [{ "id": "7f0c1f0e-3a52-4c39-9a51-0d6f5a2f7e11", "name": "Claude" }],
      "has_key": true,
      "key_hint": "wxyz"
    }
  ],
  "secrets": true
}
```

The key itself is never returned, only its last four characters. `providers`
is empty when none uses the address any more; you can still delete the key.
`secrets` tells whether the server can store keys (`OLOBASE_SECRET_KEY`).

```bash
curl -s -X PUT http://localhost:8080/ai/keys \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{ "base_url": "https://api.anthropic.com", "api_key": "…" }'
```

`base_url` must be one from the list, written the same way: the server sends
nothing to addresses that no admin has chosen. The answer is `204`.

`/ai/keys/test` takes `{ "provider": "…" }`, its ID, and answers
`{ "ok": true, "ms": 840 }` or `{ "ok": false, "error": "…" }`, with the
provider's own words. It counts as a request.

## Ask for help

<span class="method post">POST</span> `/ai/sparql`

Needs a [token](./authentication.md), although reading is public: every
request costs money or computing time. If the provider needs a key,
[your own](#your-api-keys) is used.

| Field | |
|---|---|
| `task` | `write`, `fix` or `explain`. Required. |
| `question` | What the query should find, in any language, up to 2,000 characters. Required with `write`; optional with `fix`. |
| `query` | The query to correct or explain, up to 20,000 characters. With `write`: a query to change. |
| `error` | With `fix`: the error message of the query engine. Without it, the model is told that the query runs but finds the wrong things. |
| `lang` | Language of the explanation. Default: the installation's first fallback language. |
| `provider` | ID from `/ai/providers`. Default: the default provider. |
| `model` | Name from `/ai/providers/{id}/models`. Default: the default model of the provider. |

```bash
curl -s -X POST http://localhost:8080/ai/sparql \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{ "task": "write", "question": "People born before 1900", "lang": "en" }'
```

```json
{
  "query": "SELECT ?person ?born WHERE {\n  ?person obd:P1 obe:E1 ;\n          obd:P2 ?born .\n  FILTER(YEAR(?born) < 1900)\n}\nLIMIT 100\n",
  "explanation": "Finds people with a date of birth before 1900.",
  "check": { "ok": true },
  "provider": { "id": "7f0c1f0e-3a52-4c39-9a51-0d6f5a2f7e11", "name": "Claude" },
  "model": "claude-opus-5-6",
  "usage": { "input_tokens": 3120, "output_tokens": 214 }
}
```

| Field | |
|---|---|
| `query` | The query. `null` with `explain`, or when the model wrote none; `explanation` then says what is missing. |
| `explanation` | Plain words, in `lang`. |
| `check` | `{ "ok": true }`: the engine accepts the query, and every entity in it exists. `{ "ok": false, "error": "…" }`: it does not work, even after one automatic correction. `null`: not known, for example because the query runs longer than 10 seconds. |
| `usage` | Tokens used by the whole request, for all its calls to the model. |

`check` says that a query works, not that it answers the question.

An answer usually takes some seconds. One request can call the model several
times, and each call may take up to two minutes, so use a generous timeout.

## Ask about the panel

<span class="method post">POST</span> `/ai/chat`

Answers questions about the control panel, its terms and an entity you send
along. The answer is text; nothing is changed or stored. The model may first
read sections of this documentation, but it cannot look into your data. Send
the whole conversation each time. Needs a [token](./authentication.md), like
`/ai/sparql`, and counts as one request.

| Field | |
|---|---|
| `messages` | The conversation, oldest first: 1 to 20 messages `{ "role": "user" \| "assistant", "text": "…" }` that take turns and begin and end with `user`. Up to 2,000 characters from `user`, 20,000 from `assistant`. Required. |
| `page` | What you look at. Leave it out to send nothing about it. |
| `page.name` | Its title. Required in `page`. |
| `page.document` | An entity document, also one that is not saved. The model gets the first 40,000 characters, and the labels and descriptions of the entities in it. |
| `page.notes` | Errors and warnings to explain, as text; the first 50 are used. |
| `lang` | Language of the labels the model gets. It answers in the language of the question. |
| `provider`, `model` | As above. |

```bash
curl -s -X POST http://localhost:8080/ai/chat \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{ "messages": [{ "role": "user", "text": "Why is there a warning?" }],
        "page": { "name": "Winter Concert",
                  "document": { "kind": "item", "labels": { "en": "Winter Concert" },
                                "statements": { "instance_of": [{ "value": { "type": "item", "value": "E3" } }] } },
                  "notes": ["start date (P3) is expected"] } }'
```

```json
{
  "text": "The schema **Event** expects a start date. Fill in the field, or choose “unknown value” if nobody knows it. You can save without it.",
  "sources": [{ "path": "guide/concepts/schemas#in-the-control-panel", "page": "Schemas", "title": "In the control panel" }],
  "provider": { "id": "7f0c1f0e-3a52-4c39-9a51-0d6f5a2f7e11", "name": "Claude" },
  "model": "claude-opus-5-6",
  "usage": { "input_tokens": 2480, "output_tokens": 41 }
}
```

`text` may contain simple Markdown: paragraphs, lists, bold and code. Do not
show it as HTML without escaping it.

`sources` lists the sections of the documentation that the model read for this
answer; empty if it read none. `path` is the address below the documentation
site. The documentation is part of the server, so it fits its version.

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | A missing or too long field, or a `model` that the admin does not allow. |
| 401 | `unauthorized` | No token. |
| 403 | `ai_key_required` | The provider needs an API key of your own, and you have stored none, or it cannot be read any more. |
| 404 | `not_found` | No enabled provider with this ID; no provider at this `base_url` that needs a key. |
| 429 | `too_many_requests` | Your requests of the last hour are used up (`OLOBASE_AI_HOURLY`). Has `retry_after`, in seconds. |
| 502 | `model_error` | The model or its provider failed. `message` says what to do. |
| 503 | `unavailable` | No provider is set up, or the server cannot store API keys. |

## Managing providers

Admins only. A provider has no API key here: everyone adds
[their own](#your-api-keys).

| Method | Path | |
|---|---|---|
| <span class="method get">GET</span> | `/admin/ai-providers` | All providers. `secrets`: whether the server can store the users' API keys. |
| <span class="method post">POST</span> | `/admin/ai-providers` | Add a provider. |
| <span class="method put">PUT</span> | `/admin/ai-providers/{id}` | Replace its settings. |
| <span class="method delete">DELETE</span> | `/admin/ai-providers/{id}` | Remove it. |
| <span class="method post">POST</span> | `/admin/ai-providers/test` | Try settings without saving them. |
| <span class="method post">POST</span> | `/admin/ai-providers/available` | List the models a provider offers. |

```bash
curl -s -X POST http://localhost:8080/admin/ai-providers \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{ "name": "Claude", "api": "anthropic", "model": "claude-opus-5-6",
        "is_default": true }'
```

| Field | |
|---|---|
| `name` | Shown to users; unique. |
| `api` | `anthropic` (Messages API) or `openai` (Chat Completions, which most other providers and local servers offer too). |
| `base_url` | Address of the API, without `/chat/completions` or `/v1/messages`. Default: Anthropic's or OpenAI's own. |
| `model` | The default model: its name at the provider. With `needs_key` you may leave it out; people then have to choose one. |
| `models` | The models people may choose; the default one always belongs to them. Leave it out, or `null`: all the provider offers. |
| `needs_key` | Whether it takes an API key. Default `true`. `false`: a server of your own, open to everyone who is signed in; name its `models`, unless all may be used. |
| `enabled` | Default `true`. |
| `is_default` | Default `false`. Setting it takes it away from the previous default. |

`test` takes the same fields, and optionally an `api_key` that is used for
this request only and not stored. Without it, your own key for this
`base_url` is used, if you have one. It sends one short question to the
default model and answers
`{ "ok": true, "ms": 840 }` or `{ "ok": false, "error": "…" }`.

Both this and `available` also return `log`: what happened, step by step, as
`{ "ms": 12, "text": "…" }`, without the API key.

A slow model can take minutes. With `Accept: application/x-ndjson`, `test`
sends each line of the log as soon as it is written, and the result (without
`log`) as the last line. Closing the connection ends the test.

`available` takes the same fields as `test`, of which only `api` is required,
and answers `{ "ok": true, "models": ["…"] }`: the names to use for `model`.
