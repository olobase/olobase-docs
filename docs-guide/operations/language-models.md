---
title: Language models
sidebar_custom_props:
  icon: sparkles
description: "Connect Claude, ChatGPT, Gemini, Qwen or a local model to help people write SPARQL."
---

# Language models

Olobase can help people with SPARQL: a language model writes a query from a
question, corrects a query, or explains one. This is optional. Without a
model, everything else works as before.

You choose the model: a commercial provider, a service of your institution,
or a model on your own machine. An admin sets it up once for everyone. Users
need no API key of their own, and never see yours.

## What you need

- `OLOBASE_SECRET_KEY` in the [configuration](./configuration.md), to store
  API keys encrypted. The setup wizard sets it. Models without a key, such as
  a local one, work without it.
- An API key of the provider. A subscription to a chat product (Claude Pro,
  ChatGPT Plus) does not include API use; providers bill that separately.

## Add a model

Models are managed with the [API](/api/ai#managing-models), with an admin's
token:

```bash
curl -s -X POST http://localhost:8080/admin/ai-models \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{ "name": "Claude", "api": "anthropic", "model": "claude-opus-5-6",
        "api_key": "…", "is_default": true }'
```

Send the same body to `/admin/ai-models/test` first to see whether the
address, the key and the model name are right.

| Provider | `api` | `base_url` |
|---|---|---|
| Anthropic (Claude) | `anthropic` | leave out |
| OpenAI (ChatGPT) | `openai` | leave out |
| Google (Gemini) | `openai` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| Alibaba Cloud (Qwen), Singapore | `openai` | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` |
| OpenRouter | `openai` | `https://openrouter.ai/api/v1` |
| GWDG SAIA (German academia) | `openai` | `https://chat-ai.academiccloud.de/v1` |
| Ollama, on your machine | `openai` | `http://localhost:11434/v1` |

Any other service with an OpenAI-compatible Chat Completions API should work
too. The provider's documentation lists the current model names.

### Local models

With a local model, nothing leaves your machine. Two things to know about
Ollama:

- **Context length.** The model is told about your properties and schemas,
  which can take ten thousand tokens or more. If Ollama's context is smaller,
  the instructions may be cut off and the queries become wrong. Set it on the
  Ollama server, for example `OLLAMA_CONTEXT_LENGTH=32768`.
- **Docker.** Inside a container, `localhost` is the container itself. Use an
  address of the host that the container can reach, and let Ollama listen on
  it (`OLLAMA_HOST`).

Small models make many more mistakes in SPARQL than large ones.

## What the provider receives

- The question, the query and the error message a user sends.
- Your data model: the IDs, keys, labels and datatypes of the properties (up
  to 300), the schemas, and the most used types.
- Labels and descriptions of entities whose names the model looks up, and
  labels of those the query mentions.

Statements, query results and user names are not sent. If your labels or
questions are confidential, use a local model or a provider your institution
has an agreement with.

## Costs and limits

Each user may send 60 requests an hour. Change this with `OLOBASE_AI_HOURLY`;
with several servers, each one counts for itself. One request may call the
model several times. The server log shows the user, the model and the tokens
of every request. Set a spending limit at the provider as well.

## Behind a reverse proxy

Answers can take longer than a proxy's usual time limit. For nginx, add a
location with a longer one next to `location /`, with the same `proxy_…`
settings:

```nginx
location /ai/ {
    proxy_pass http://127.0.0.1:8080;
    # … the settings of `location /`
    proxy_read_timeout 600s;
}
```

## Is it safe?

The model's answer is only text. Olobase shows it and does not run it for the
user. To check a query, the server sends it to the query engine, through the
same read-only way as `/sparql`; it cannot change data. Still, read a query
before you trust its result: it can work and answer a different question.
