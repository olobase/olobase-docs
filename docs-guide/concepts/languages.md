---
title: Languages
sidebar_custom_props:
  icon: languages
description: "Language tags, fallback chains and language-aware normalisation."
---

# Languages

Olobase is multilingual from the start.

## Language tags

Languages are identified by [BCP 47](https://www.rfc-editor.org/info/bcp47)
tags: `en`, `tr`, `de-AT`, `zh-Hant`, `sr-Latn`. Tags are stored in their
canonical spelling: `DE-at` becomes `de-AT`.

An installation may restrict the content languages with `OLOBASE_LANGUAGES`;
by default every language is accepted. A term in a language that is not
enabled is rejected (`language_not_allowed`).

## Fallback

A client asking for one language gets the best available term through a
**fallback chain**:

```text
de-AT  →  de  →  installation defaults (OLOBASE_FALLBACK, e.g. en)  →  any language
```

```bash
curl -s 'http://localhost:8080/entities/E2?lang=de-AT'
```

The response contains, for labels and descriptions, the single term that was
found, together with its actual language, so a client can mark text that is
not in the requested language.

## In the control panel

On an entity's **Edit** page, every language has a row with the label, the
description and the aliases (one per line). To add a language, type its tag
and click **Add language**.

![Labels and descriptions of Ada Lovelace in German, English and Turkish, with two aliases in English](../img/panel/terms.png)

The language you read the data in is chosen under **Settings → General**.

## Normalisation

To compare terms (uniqueness of labels, duplicate aliases) and to search,
Olobase normalises text in a language-aware way:

1. Unicode NFC normalisation.
2. Lower case **by the rules of the language**:
   - Turkish and Azerbaijani (and Crimean Tatar, Tatar, Bashkir, Kazakh):
     `I` → `ı` and `İ` → `i`. "İSTANBUL" and "istanbul" are the same; "ISPARTA"
     becomes "ısparta".
   - Greek: final sigma `ς` is treated as `σ`.
3. Runs of whitespace become a single space.

The stored text is never changed; normalisation is only used for comparison.

## API messages

Error messages of the API are in English and come with a stable `code` and
`params`. User interfaces translate them by code.
