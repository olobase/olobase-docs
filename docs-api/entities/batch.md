---
title: Write many entities
sidebar_label: Batch
sidebar_custom_props:
  icon: layers
description: "POST /entities/batch: create and update up to 10,000 entities in one transaction."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Write many entities

<span class="method post">POST</span> `/entities/batch`

Creates and updates up to 10,000 entities with one request. Use it for
imports and bulk edits: it is much faster than one request per entity.
Needs a [token](../authentication.md).

- **All or nothing.** The batch is one transaction. If one entity is invalid,
  none is written.
- **The same rules as single writes.** Every entity is validated, gets its own
  revision, and shows up in the history, in search and in SPARQL.
- **New entities can link to each other**, with [local IDs](#local-ids).

## Request body

| Field | Type | |
|---|---|---|
| `entities` | entity[] | Required. At most 10,000. |
| `comment` | string | Edit summary for every entity that has none of its own. |

Each entry is an entity document, as for [create](./create.md#request-body)
and [update](./update.md#request-body). Its `id` decides what happens:

| `id` | |
|---|---|
| left out | A new entity is created. |
| `"_:name"` | A new entity is created. `_:name` is its [local ID](#local-ids) in this request. |
| `"E2"` | That entity is updated. Needs `base_rev` (or `rev`, as you read it). |

An entity can appear only once in a batch. An update replaces the whole
document, as with `PUT`.

| Query parameter | Default | |
|---|---|---|
| `dry_run` | `false` | `true`: check everything, write nothing. |
| `keys` | `true` | `false`: name properties by ID in the paths of `warnings`. |

```bash
curl -s -X POST http://localhost:8080/entities/batch \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{
    "comment": "import of the staff list",
    "entities": [
      { "id": "_:person", "kind": "item", "labels": { "en": "person" } },
      { "id": "_:ada", "kind": "item", "labels": { "en": "Ada Lovelace" },
        "statements": {
          "instance_of": [ { "value": { "type": "item", "value": "_:person" } } ]
        } },
      { "id": "E7", "base_rev": 3, "kind": "item", "labels": { "en": "Berlin" } }
    ]
  }'
```

## Response

`200 OK`. The results are in the order of the request:

```json
{
  "dry_run": false,
  "created": 2,
  "updated": 1,
  "unchanged": 0,
  "entities": [
    { "id": "E8", "rev": 1, "status": "created", "local_id": "_:person" },
    { "id": "E9", "rev": 1, "status": "created", "local_id": "_:ada" },
    { "id": "E7", "rev": 4, "status": "updated" }
  ]
}
```

`unchanged` means that the document is the same as the stored one; no
revision is created.

Two more fields appear when there is something to say:

- `created_properties`: properties created because the batch used their keys.
  See [Creating properties on the fly](/guide/concepts/data-model#creating-properties-on-the-fly).
- `warnings`: what a [schema](/guide/concepts/schemas) expected and did not
  find. Paths start with the entry: `entities[1].statements.email`.

## Local IDs

A new entity has no ID yet. Give it a local ID that starts with `_:`, and use
that wherever the request expects an entity ID:

- item and property values, in statements, qualifiers and references,
- the `unit` of a quantity and the `globe` of a coordinate,
- the types in a schema's `applies_to` and `target`.

The order of the entries does not matter. Local IDs are valid only within one
request and are not stored. In a value of type `string`, `_:name` is ordinary
text.

Properties in `statements` are named by key, not by local ID. A property
created in the same batch can be used by its key right away:

```json
{
  "entities": [
    { "kind": "property", "key": "born", "datatype": "time", "labels": { "en": "date of birth" } },
    { "kind": "item", "labels": { "en": "Ada Lovelace" },
      "statements": {
        "born": [ { "value": { "type": "time", "value": "1815-12-10",
                               "precision": "day", "calendar": "gregorian" } } ]
      } }
  ]
}
```

## Check first

`?dry_run=true` runs every check and returns the same answer or the same
errors, but writes nothing. New entities have no `id` in the result, and no
entry has a `rev`.

A rejected batch can use up ID numbers, so the next entity may skip some. A
dry run does not use any.

## Errors

All violations of all entities are returned at once. Each `path` starts with
the position of the entity in the request, counted from 0:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "document has 1 validation error",
    "violations": [
      { "path": "entities[1].statements.instance_of[0].value",
        "code": "entity_not_found", "message": "E999 does not exist",
        "params": { "id": "E999" } }
    ]
  }
}
```

Updates based on an older revision are merged, as in
[single updates](./update.md#edit-conflicts). If some cannot be merged, the
answer is `409 edit_conflict` and `entries` lists each of them:

```json
{
  "error": {
    "code": "edit_conflict",
    "message": "1 entity of the batch changed since their base revision and could not be merged",
    "entries": [
      { "index": 2, "id": "E7", "current_rev": 5,
        "conflicts": [ { "path": "labels.en", "base": "Berlin", "theirs": "Berlin (city)", "ours": "Berlin, Germany" } ] }
    ]
  }
}
```

Read those entities again, or leave them out, and send the batch again.

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Not JSON, unknown field, wrong field type. The message names the entry. |
| 401 | `unauthorized`, `invalid_credentials` | See [Authentication](../authentication.md). |
| 409 | `edit_conflict` | Updates that could not be merged; see `entries`. |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 413 | `too_large` | More than 10,000 entities or 64 MB. Split the batch. |
| 422 | `validation_failed` | One or more entities are invalid; see `violations`. |

## Large imports

To load hundreds of thousands of entities into a new installation, use the
command [`olobase import`](/guide/operations/bulk-import) instead: it takes
the whole file at once, and links can go anywhere in it.

Through the API, split the data into batches and send them one after another.
When entities in different batches link to each other, there are two ways:

- Create the targets first (types, units, places), then the entities that
  link to them. The response gives the IDs.
- Create all entities without the links, then add the links with updates.

A failed batch leaves nothing behind, so it can be corrected and sent again.
To make an import repeatable, store the source's own ID as an `external_id`
and [look it up](./find-by-external-id.md) before you write.

A reverse proxy in front of Olobase may have a lower limit for request
bodies; raise it to 64 MB. Caddy has no limit unless you set one, but
the [example](/guide/getting-started/installation#behind-a-reverse-proxy) ends
uploads after 10 minutes.

The body may be [compressed](../index.md#compression-and-http2); the 64 MB
limit counts the unpacked size.

### Example

The same import program in three languages. It reads `entities.ndjson`, a
file with one entity document per line (see [Request body](#request-body)),
and sends it in compressed batches of 5,000. The file is read line by line,
so it can be larger than the memory. At an error it prints every violation
and stops; the batches before it are saved.

<Tabs groupId="language">
<TabItem value="python" label="Python">

Needs `pip install requests`. Run it with `python import.py entities.ndjson`.

```python title="import.py"
import gzip, itertools, json, sys
import requests

API = "http://localhost:8080"
TOKEN = "alice-token-0123456789"
SIZE = 5000

http = requests.Session()  # one connection for all batches
http.headers.update({
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json",
    "Content-Encoding": "gzip",
})

def send(entities, first_line):
    body = json.dumps({"comment": "import", "entities": entities})
    r = http.post(f"{API}/entities/batch", data=gzip.compress(body.encode()), timeout=300)
    if r.ok:
        return r.json()
    print(f"Batch from line {first_line}: HTTP {r.status_code}", file=sys.stderr)
    try:
        error = r.json()["error"]
    except ValueError:
        sys.exit(r.text)  # not from Olobase, e.g. from a proxy
    for v in error.get("violations", []):
        print(f"  {v['path']}: {v['message']}", file=sys.stderr)
    sys.exit(error["message"])

with open(sys.argv[1], encoding="utf-8") as file:
    line = 1
    while lines := list(itertools.islice(file, SIZE)):
        result = send([json.loads(l) for l in lines], line)
        line += len(lines)
        print(f"{line - 1} lines: {result['created']} created, {result['updated']} updated")
```

</TabItem>
<TabItem value="php" label="PHP">

Needs PHP 8.1 or newer with the `curl` and `zlib` extensions. Run it with
`php import.php entities.ndjson`.

```php title="import.php"
<?php
declare(strict_types=1);

const API = 'http://localhost:8080';
const TOKEN = 'alice-token-0123456789';
const SIZE = 5000;

$http = curl_init(API . '/entities/batch'); // one connection for all batches
curl_setopt_array($http, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 300,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . TOKEN,
        'Content-Type: application/json',
        'Content-Encoding: gzip',
    ],
]);

/** @param string[] $lines JSON documents */
function send(CurlHandle $http, array $lines, int $firstLine): array
{
    // The lines are JSON already. Decoding them to PHP arrays would turn
    // an empty object {} into an empty list [].
    $body = '{"comment":"import","entities":[' . implode(',', $lines) . ']}';
    curl_setopt($http, CURLOPT_POSTFIELDS, gzencode($body));
    $response = curl_exec($http);
    if ($response === false) {
        fwrite(STDERR, curl_error($http) . "\n");
        exit(1);
    }
    $status = curl_getinfo($http, CURLINFO_RESPONSE_CODE);
    $result = json_decode($response, true);
    if ($status === 200) {
        return $result;
    }
    fwrite(STDERR, "Batch from line $firstLine: HTTP $status\n");
    foreach ($result['error']['violations'] ?? [] as $v) {
        fwrite(STDERR, "  {$v['path']}: {$v['message']}\n");
    }
    fwrite(STDERR, ($result['error']['message'] ?? $response) . "\n");
    exit(1);
}

$file = new SplFileObject($argv[1]);
$lines = [];
$count = 0;
while (!$file->eof()) {
    $line = trim($file->fgets());
    if ($line !== '') {
        $lines[] = $line;
    }
    if (count($lines) === SIZE || ($file->eof() && $lines !== [])) {
        $result = send($http, $lines, $count + 1);
        $count += count($lines);
        echo "$count lines: {$result['created']} created, {$result['updated']} updated\n";
        $lines = [];
    }
}
```

</TabItem>
<TabItem value="dotnet" label=".NET (C#)">

Needs no packages. With .NET 10, run the file directly:
`dotnet run import.cs entities.ndjson`. With .NET 8 or 9, use it as the
`Program.cs` of a console project.

```csharp title="import.cs"
using System.IO.Compression;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

const string Api = "http://localhost:8080";
const string Token = "alice-token-0123456789";
const int Size = 5000;

// One client, and so one connection, for all batches.
using var http = new HttpClient { Timeout = TimeSpan.FromMinutes(5) };
http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", Token);

var count = 0;
foreach (var lines in File.ReadLines(args[0]).Chunk(Size))
{
    using var result = await Send(lines, count + 1);
    if (result is null) return 1;
    count += lines.Length;
    var root = result.RootElement;
    Console.WriteLine($"{count} lines: {root.GetProperty("created")} created, {root.GetProperty("updated")} updated");
}
return 0;

async Task<JsonDocument?> Send(string[] lines, int firstLine)
{
    // The lines are JSON already: no need to parse them.
    var json = "{\"comment\":\"import\",\"entities\":[" + string.Join(",", lines) + "]}";
    var body = new MemoryStream();
    using (var gzip = new GZipStream(body, CompressionLevel.Fastest, leaveOpen: true))
        gzip.Write(Encoding.UTF8.GetBytes(json));
    body.Position = 0;

    using var content = new StreamContent(body);
    content.Headers.ContentType = new MediaTypeHeaderValue("application/json");
    content.Headers.ContentEncoding.Add("gzip");
    using var response = await http.PostAsync($"{Api}/entities/batch", content);
    var text = await response.Content.ReadAsStringAsync();
    if (response.IsSuccessStatusCode) return JsonDocument.Parse(text);

    Console.Error.WriteLine($"Batch from line {firstLine}: HTTP {(int)response.StatusCode}");
    if (response.Content.Headers.ContentType?.MediaType != "application/json")
    {
        Console.Error.WriteLine(text); // not from Olobase, e.g. from a proxy
        return null;
    }
    using var problem = JsonDocument.Parse(text);
    var error = problem.RootElement.GetProperty("error");
    if (error.TryGetProperty("violations", out var violations))
        foreach (var v in violations.EnumerateArray())
            Console.Error.WriteLine($"  {v.GetProperty("path")}: {v.GetProperty("message")}");
    Console.Error.WriteLine(error.GetProperty("message"));
    return null;
}
```

</TabItem>
</Tabs>

In the violations, `entities[12]` counts from 0 within the batch: in a batch
from line 5001 it is line 5013 of the file.

[Local IDs](#local-ids) work only within one batch. In a file that uses them,
entities that link to each other must be in the same batch. A `409` with
`key_conflict` means that other writes got in the way: send that batch again.
