---
title: Language models
sidebar_custom_props:
  icon: sparkles
description: "Connect Claude, ChatGPT, Gemini, Qwen or a local model to help people write SPARQL and use the control panel."
---

# Language models

A language model can help people in two places:

- On the **Query** page it writes a query from a question, corrects a query, or
  explains one.
- On every other page of the control panel, **Ask AI** at the bottom right
  answers questions about the page and the terms on it; see
  [Ask about the page](#ask-about-the-page).

This is optional. Without a model, everything else works as before, and the
buttons do not appear.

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
2. **People may choose any model** is on: everyone sees the models that the
   provider offers for their own key, so new models appear without your doing.
   Turn it off to name the models people may choose.
3. **Save**. **Ask AI** now appears on the Query page (see
   [Querying](../sparql/querying.md#ask-ai)) and at the bottom right of the other
   pages (see [Ask about the page](#ask-about-the-page)).

![The form for a new AI provider: Claude is chosen, name, API and address are filled in, and people may choose any model](../img/panel/ai-provider.png)

There is no API key and no model to set here: both belong to the people who
use the provider. To try it out yourself, add your key under
**My AI keys**.

Tell the others to add their key, as described next. Scripts can manage
providers through the [API](/api/ai#managing-providers).

## Add your own API key

Everyone who is signed in does this for themselves:

1. Open **Settings → My AI keys** in the control panel. It lists the providers that need a key.

   ![Settings, tab My AI keys: ChatGPT and Claude, both without a key yet, each with the address the key is sent to, a link to create a key, and the button Add key](../img/panel/my-ai-keys.png)

2. **Create an API key** opens the provider's page for it, if Olobase knows
   the provider. Then click **Add key**, paste the key and save.
3. **Test** asks the provider for its models with your key, and shows what it
   says if it refuses. That costs nothing. Whether your account has credit
   shows when you use a model. A few providers, such as OpenRouter, list their
   models without checking the key.

The first time you open **Ask AI**, choose a model from the list; you can pick
another later. The panel remembers your
choice in this browser. Prices differ a lot between models, and some in the
list may be made for pictures or sound.

One key serves all models of a provider. **Replace** and **Delete** are
in the same place. Until you add a key, **Ask AI** tells you
that one is missing.

### Who can see my key?

- Olobase never shows a key again, only its last four characters, and only to
  you. Admins cannot see it, nor whether you have one.
- It is stored encrypted, used only for your own requests, and sent only to
  the address shown next to it. If an admin gives the provider another address,
  your key does not go there; you have to enter one again.
- Deleting a member, or an [API key for scripts](/api/authentication#api-keys),
  deletes the keys they stored. Deleting a provider does not: the owners still
  see their keys under **My AI keys** and can delete them.
- The server needs the key in plain text to use it. Whoever has full access
  to the machine, with its database and `OLOBASE_SECRET_KEY`, could therefore
  decrypt it. Use a key made only for this, with a spending limit, and delete
  it at the provider when you no longer need it.

A static token that several people share also shares the keys stored with it.

## Ask about the page

**Ask AI** at the bottom right of the control panel opens a chat beside the
page: what a field means, why there is a warning, how to add a source. You can
write in your own language. In the forms, the bubble of each **?** has an
**Ask AI** link too, which opens the chat with a question about that term.

![The form of the schema Event with the chat open at the bottom right: it answers the question what Labels and descriptions means here, and how it differs from Labels expected in; below, a checkbox says that this page is sent along](../img/panel/chat.png)

The first time, the chat says what is sent and to whom, before anything leaves
the panel:

![The chat before the first question: it lists what is sent to the model, names the provider, and has the button Continue](../img/panel/chat-first.png)

- **It only explains.** It cannot change or save anything, nor look up other
  entries, and it can be wrong: check facts before you enter them.
- **It can read this documentation.** For a question that goes further, such as how to
  make a backup, it reads the sections it needs. Links to them are below the
  answer, so you can check it. Such an answer takes longer and costs two or
  three requests to the model.
- **This page is sent along.** With each question, the model gets the item,
  property or schema that is open, with what you have typed but not saved, and
  the warnings on the page. Clear the checkbox above the question to send only
  the question and the conversation; the panel remembers your choice in this browser.
- **Nothing is stored.** The conversation is kept only in the open window.
  **New chat**, a reload or signing out ends it. The provider has its own rules
  for what it keeps.
- **Without an API key**, the chat leads you to **My AI keys** to add one. If the
  admin has set up no provider, there is no button.

It uses the same provider and model as **Ask AI** on the Query page.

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
if any. **List models** asks the server for its models. **Test** sends the
model one short question and shows a log of each step; **Copy** it when you
ask for help. Large models can take a minute or more even for one word;
**Stop** ends the test. Two things to know about Ollama:

- **Context length.** The model is told about your properties and schemas,
  which can take ten thousand tokens or more. If Ollama's context is smaller,
  the instructions may be cut off and the queries become wrong. Set it on the
  Ollama server, for example `OLLAMA_CONTEXT_LENGTH=32768`.
- **Docker.** Inside a container, `localhost` is the container itself. Use an
  address of the host that the container can reach, and let Ollama listen on
  it (`OLLAMA_HOST`).

Small models make many more mistakes in SPARQL than large ones.

### Which model?

It matters more than anything else. In December 2026 we asked three models at
GWDG SAIA the same 30 questions about a small example graph:

| Model | Right answers |
|---|---|
| `glm-5.3` | 28 of 29 (one question without an answer in time) |
| `qwen3.8-27b` | 30 of 30 (one more question without an answer in time) |
| `qwen3-coder-next` | 7 of 30 |

`qwen3.8-27b` was measured with the instructions of version 0.3; before them it
had 24 of 30 right. The other two were measured before them. The instructions
were improved with these same questions, so expect somewhat less with your own.
Each number is from one run: a difference of one or two answers says nothing.
You can
[measure a model yourself](https://github.com/olobase/olobase/tree/main/evals/sparql).

## What the provider receives

From **Ask AI** on the Query page:

- The question, the query and the error message a user sends.
- Your data model: the IDs, keys, labels and datatypes of the properties (up
  to 300), the schemas, and the most used types.
- How the data is connected: which properties items of a type have, the types
  of their values, and the qualifiers in use, such as *event → located in →
  city*. No single items.
- If a query finds nothing: for the items in the query, the properties they
  are a value of.
- Labels and descriptions of entities whose names the model looks up, and
  labels of those the query mentions.

The statements themselves, query results and user names are not sent.

From **Ask AI** on the other pages:

- The questions and answers of the conversation.
- Unless you switch it off: the name of the page and, on the page or in the form of an
  item, property or schema, **all its content, statements included**, with changes that are not saved, and the messages on
  the page.
- Labels, descriptions and datatypes of what that content mentions.
- The schemas, with their fields, and the names of the types in them and their
  subtypes.
- The headings of this documentation, and the sections the model asks for. They
  are the same for everyone.

The provider knows whose API key it is. If your labels or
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
user. The chat shows links and HTML in an answer as plain text, too. To check a query, the server sends it to the query engine, through the
same read-only way as `/sparql`; it cannot change data. Still, read a query
before you trust its result: it can work and answer a different question.
