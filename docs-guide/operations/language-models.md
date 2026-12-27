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

There are two ways, and you can use both:

- **AI providers**: outside services such as Anthropic or Google. An admin
  chooses the providers. Everyone uses them with **an API key of their own**
  and chooses the model; there is no shared key.
- **AI models**: models that you run yourself, for example with Ollama. They
  need no key and work for everyone who is signed in. The admin chooses the
  models, because they use your computing time.

## What you need

- `OLOBASE_SECRET_KEY` in the [configuration](./configuration.md), to store
  API keys encrypted. The setup wizard sets it. Models without a key work
  without it.
- For each person who wants to use a provider, an API key for it. A
  subscription to a chat product (Claude Pro, ChatGPT Plus) does not include
  API use; providers bill that separately.

## Add a provider

As an admin, open **Settings → AI providers** in the control panel and click
**Add a provider**.

1. **Provider** fills in the address for a well-known provider and links to
   the page where you create an API key.
2. **Your API key** is optional. It is only for **List models** and **Test**
   in this form and is not saved with the provider. To use the provider
   yourself, add your key in your profile, like everyone else.
3. **Default model** is used until someone picks another. **List models**
   asks the provider which ones it offers.
4. **Test** sends the model one short question, before you save anything. The
   log below the form shows each step as it happens; **Copy** it when you ask
   for help. The API key is never in it. Large models can take a minute or
   more even for one word; **Stop** ends the test. If it takes too long for
   you, choose a smaller, faster model of the same provider.
5. **People may choose any model** is on: everyone sees the models that the
   provider offers for their own key, so new models appear without your doing.
   Turn it off to name the models people may choose.
6. **Save**. The Query page now has an **Ask AI** button; see
   [Querying](../sparql/querying.md#ask-ai).

Tell the others to add their key, as described next. Scripts can manage
providers through the [API](/api/ai#managing-providers).

## Add your own API key

Everyone who is signed in does this for themselves:

1. Open your **Profile** from the user menu in the control panel. **AI keys**
   lists the providers that need a key.
2. **Create an API key** opens the provider's page for it, if Olobase knows
   the provider. Then click **Add key**, paste the key and save.
3. **Test** asks the model one short question and shows what the provider
   says if it refuses.

**Ask AI** on the Query page shows the model in use; **Change** lists the
others. The panel remembers your choice in this browser. Prices differ a lot
between models, and some in the list may be made for pictures or sound.

One key serves all models of a provider. **Replace** and **Delete** are
in the same place. Until you add a key, **Ask AI** on the Query page tells
you that one is missing.

### Who can see my key?

- Olobase never shows a key again, only its last four characters, and only to
  you. Admins cannot see it, nor whether you have one.
- It is stored encrypted, used only for your own requests, and sent only to
  the address shown next to it. If an admin gives the provider another address,
  your key does not go there; you have to enter one again.
- Deleting a member, or an [API key for scripts](/api/authentication#api-keys),
  deletes the keys they stored. Deleting a provider does not: the keys stay in
  the profile of their owners, who can delete them.
- The server needs the key in plain text to use it. Whoever has full access
  to the machine, with its database and `OLOBASE_SECRET_KEY`, could therefore
  decrypt it. Use a key made only for this, with a spending limit, and delete
  it at the provider when you no longer need it.

A static token that several people share also shares the keys stored with it.

## Providers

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

### Free of charge

Limits and terms change; check them at the provider. The limits count for each
person's own key.

- **GWDG SAIA** is for universities and research institutions; you need an
  Academic ID and [ask for a key](https://kisski.gwdg.de/en/leistungen/2-02-llm-service/).
- **OpenRouter** has models whose names end in `:free`: 50 requests a day, or
  1,000 once you have bought 10 credits.
- **Gemini** has a free tier for some models, such as `gemini-3.8-flash`.
  Google's [terms](https://ai.google.dev/gemini-api/terms) ask for the paid
  tier when you make it available to people in the European Economic Area,
  Switzerland or the United Kingdom, so there the free tier is only for
  trying it out yourself. Elsewhere, Google uses the content of the free tier to
  improve its products.

- **Qwen** (Alibaba Cloud Model Studio, Singapore region) gives new users a
  [free quota](https://www.alibabacloud.com/help/en/model-studio/new-free-quota)
  for 90 days, after an identity check. Turn on **Free Quota Only** there to
  avoid charges.

A provider that is busy for a moment (status 503) is asked again twice, after
1 and 4 seconds. A single request may take up to 180 seconds, and one question
can take several requests. When the provider's limit for your key is reached,
the panel says so.

## Models of your own

With a model on your own machine, nothing leaves it. As an admin, open
**Settings → AI models** and click **Add a model**. Enter the address of the
server, choose the **Default model**, and name the others people may choose,
if any. Two things to know about Ollama:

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

Statements, query results and user names are not sent. The provider knows
whose API key it is, though. If your labels or
questions are confidential, use a local model or a provider your institution
has an agreement with.

## Costs and limits

The provider bills the owner of each API key. A model without a key costs your
server's computing time, or whatever its address costs you.

Each user may send 60 requests an hour. Change this with `OLOBASE_AI_HOURLY`;
with several servers, each one counts for itself. One request may call the
model several times. The server log shows the user, the model and the tokens
of every request, never the key. Set a spending limit at the provider as well.

## Behind a reverse proxy

Answers can take longer than a proxy's usual time limit. Allow at least 10
minutes for paths under `/ai/`. Caddy waits for the answer without a limit
unless you set one.

## Is it safe?

The model's answer is only text. Olobase shows it and does not run it for the
user. To check a query, the server sends it to the query engine, through the
same read-only way as `/sparql`; it cannot change data. Still, read a query
before you trust its result: it can work and answer a different question.
