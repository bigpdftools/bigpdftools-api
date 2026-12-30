<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/banner-dark.svg">
  <img alt="BigPDF API: PDF tools in one API call" src="./.github/assets/banner-light.svg" width="100%">
</picture>

<p align="center">
  <a href="https://developer.bigpdftools.com"><img alt="Get an API key" src="https://img.shields.io/badge/Get_an_API_key-developer.bigpdftools.com-f76640?style=for-the-badge"></a>
  <a href="https://developer.bigpdftools.com/docs"><img alt="Docs" src="https://img.shields.io/badge/Docs-read-29ab87?style=for-the-badge&logo=readthedocs&logoColor=white"></a>
  <a href="https://bigpdftools.com"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-bigpdftools.com-1f3d35?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
</p>

<p align="center">
  <img alt="Status: developer preview" src="https://img.shields.io/badge/status-developer_preview-f2c14e?style=flat-square">
  <img alt="API v1" src="https://img.shields.io/badge/API-v1-29ab87?style=flat-square">
  <img alt="OpenAPI 3.1" src="https://img.shields.io/badge/OpenAPI-3.1-6BA539?style=flat-square&logo=openapiinitiative&logoColor=white">
  <img alt="37 tools" src="https://img.shields.io/badge/tools-37-1f3d35?style=flat-square">
  <a href="LICENSE"><img alt="Examples: MIT" src="https://img.shields.io/badge/examples-MIT-blue?style=flat-square"></a>
</p>

<p align="center">
  <b>The PDF engine behind <a href="https://bigpdftools.com">BigPDFTools</a>, as a REST API.</b><br>
  Send a file, choose a tool, get the result back. Merge, compress, convert Office files,<br>
  OCR scanned pages in 123 languages, Hindi and other Indian languages included, redact, protect and more.
</p>

> [!NOTE]
> **Developer preview.** The website [bigpdftools.com](https://bigpdftools.com) is live and runs on this engine. The developer portal and `api.bigpdftools.com` are being prepared and are not open yet. **Watch** or **star** this repository to hear when they open.

<details>
<summary><b>Contents</b></summary>

- [Why BigPDF](#why-bigpdf)
- [Quickstart](#quickstart)
- [Tools](#tools)
- [How the API works](#how-the-api-works)
- [Endpoints](#endpoints)
- [Webhooks](#webhooks)
- [Errors and limits](#errors-and-limits)
- [Examples](#examples)
- [Plans](#plans)
- [FAQ](#faq)
- [Support](#support)

</details>

## Why BigPDF

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🛠️ Our own engine</h4>
      Built in-house, not a wrapper around another PDF service. The same engine serves bigpdftools.com every day.
    </td>
    <td width="50%" valign="top">
      <h4>🗺️ Made for India too</h4>
      OCR for Hindi and other Indian languages, bank statement to Excel, prices in rupees and GST invoices.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>💸 Simple, fair billing</h4>
      One successful job is one operation. Failed jobs are not billed. A free plan, and free test keys for building.
    </td>
    <td width="50%" valign="top">
      <h4>🔒 Your files are not kept</h4>
      Results stay downloadable for a limited time, then they are deleted. Job logs keep sizes and timings, never file contents.
    </td>
  </tr>
</table>

## Quickstart

**1. Get a key** at [developer.bigpdftools.com](https://developer.bigpdftools.com). `bk_test_…` keys are free and meant for building; `bk_live_…` keys count against your plan.

```bash
export BIGPDF_API_KEY=bk_test_...
```

**2. Run a tool.** `?wait=30` returns the finished job in the same request for most files.

<details open>
<summary><b>curl</b></summary>

```bash
curl -X POST "https://api.bigpdftools.com/v1/jobs?wait=30" \
  -H "Authorization: Bearer $BIGPDF_API_KEY" \
  -F tool=merge \
  -F "files=@a.pdf" -F "files=@b.pdf"
```

</details>

<details>
<summary><b>Node.js</b> (18+, no packages)</summary>

```js
import { readFile } from "node:fs/promises";

const form = new FormData();
form.append("tool", "compress");
form.append("params", JSON.stringify({ target_kb: 200 }));
form.append("files", new Blob([await readFile("scan.pdf")]), "scan.pdf");

const res = await fetch("https://api.bigpdftools.com/v1/jobs?wait=60", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.BIGPDF_API_KEY}` },
  body: form,
});
const job = await res.json();
console.log(job.status, job.result?.download_url);
```

</details>

<details>
<summary><b>Python</b> (<code>requests</code>)</summary>

```python
import json, os, requests

with open("scan.pdf", "rb") as f:
    job = requests.post(
        "https://api.bigpdftools.com/v1/jobs",
        params={"wait": 60},
        headers={"Authorization": f"Bearer {os.environ['BIGPDF_API_KEY']}"},
        data={"tool": "ocr-pdf", "params": json.dumps({"language": "eng+hin"})},
        files={"files": ("scan.pdf", f, "application/pdf")},
    ).json()

print(job["status"], job["result"]["download_url"])
```

</details>

**3. Download the result.**

```bash
curl -H "Authorization: Bearer $BIGPDF_API_KEY" -o merged.pdf \
  "https://api.bigpdftools.com/v1/jobs/job_RKMovBnQqCzsuEg4/result"
```

## Tools

| Group | Tools |
|---|---|
| 🗂️ **Organize** | Merge, Split, Rotate, Add pages |
| 📉 **Optimize** | Compress PDF, Compress image |
| 📄 **Convert to PDF** | Word, Excel, PowerPoint, images, Markdown, text, layout to PDF |
| 🔁 **Convert from PDF** | Word, Excel, PowerPoint, HTML, EPUB, text, SVG, JPG, PNG, PDF/A |
| 🔎 **Documents** | Bank statement to Excel, OCR PDF, image to text |
| ✏️ **Edit** | Watermark, page numbers, stamp, underlay, compare PDFs, clean scan, scan background, remove watermark |
| 🔐 **Security** | Protect, Unlock, Redact |

The live list, with every option of every tool, is always at `GET /v1/tools`: a JSON Schema per tool, no key needed.

## How the API works

```mermaid
sequenceDiagram
    participant App as Your app
    participant API as BigPDF API
    App->>API: POST /v1/jobs with tool, params and files
    API-->>App: Job id and status
    opt Long jobs
        App->>API: GET /v1/jobs/ID with wait=30
        API-->>App: Status succeeded
        API-->>App: Or a signed job.succeeded webhook
    end
    App->>API: GET /v1/jobs/ID/result
    API-->>App: The file, or a zip of several
```

Small jobs finish inside the first request when you add `?wait=30`. A finished job looks like this:

```json
{
  "id": "job_RKMovBnQqCzsuEg4",
  "object": "job",
  "tool": "merge",
  "status": "succeeded",
  "result": {
    "files": [{ "name": "merged.pdf", "size": 389573, "mime": "application/pdf" }],
    "download_url": "/v1/jobs/job_RKMovBnQqCzsuEg4/result",
    "meta": { "pages": 4 },
    "warnings": []
  },
  "error": null
}
```

Tools with options take them as JSON in `params`, for example compressing to a target size:

```bash
curl -X POST "https://api.bigpdftools.com/v1/jobs?wait=60" \
  -H "Authorization: Bearer $BIGPDF_API_KEY" \
  -F tool=compress \
  -F 'params={"target_kb": 200}' \
  -F "files=@scan.pdf"
```

## Endpoints

| Method | Path | |
|---|---|---|
| `GET` | `/v1/tools`, `/v1/tools/{slug}` | Tools and the JSON Schema of their options (no key needed) |
| `POST` | `/v1/jobs?wait=N` | Create a job (multipart: `tool`, `params`, `files`). Supports `Idempotency-Key` |
| `GET` | `/v1/jobs/{id}?wait=N` | Job status, with optional long polling |
| `GET` | `/v1/jobs/{id}/result` | Download the result (a zip when there are several files) |
| `DELETE` | `/v1/jobs/{id}` | Delete a job and its files now |
| `GET` | `/v1/usage` | This month's usage for your key |
| `GET` | `/v1/openapi.json` | OpenAPI 3.1 description (no key needed) |

Authenticate with `Authorization: Bearer <key>`. Send an `Idempotency-Key` header on `POST /v1/jobs` to retry safely: a repeat returns the first job with `Idempotent-Replayed: true`.

## Webhooks

Add an endpoint in the developer portal to receive `job.succeeded` and `job.failed` instead of polling. Failed deliveries are retried with backoff for about two days.

Every delivery is signed the same way Stripe signs its webhooks:

```
BigPDF-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<raw body>")>
```

<details>
<summary><b>Verify a signature</b> (Node.js)</summary>

```js
import { createHmac, timingSafeEqual } from "node:crypto";

export function verify(secret, rawBody, header, toleranceSec = 300) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > toleranceSec || !parts.v1) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex");
  return expected.length === parts.v1.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
}
```

Use the raw request body, before any JSON parsing. Each delivery also carries `BigPDF-Event-Id` (use it to skip duplicates) and `BigPDF-Event-Type`.

</details>

## Errors and limits

Errors have a stable `code` you can branch on, and every response carries an `X-Request-Id` header:

```json
{ "error": { "code": "quota_exceeded", "message": "…", "trace_id": "…" } }
```

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `invalid_params`, `invalid_input_count`, `unknown_tool` |
| `401` | `unauthorized` |
| `402` | `quota_exceeded`, `spend_cap_reached` |
| `403` | `account_suspended` |
| `404` | `job_not_found`, `file_not_found`, `unknown_tool` |
| `409` | `job_in_progress`, `result_not_ready` |
| `413` | `file_too_large`, `upload_too_large` |
| `415` | `unsupported_media_type` |
| `422` | `idempotency_key_reused` |
| `429` | `rate_limited` |

Job submissions are rate limited per key. Every answer carries `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`; a `429` adds `Retry-After` in seconds. File size and rate limits depend on your plan.

## Examples

Plain HTTP, no SDK needed. Each reads `BIGPDF_API_KEY` from the environment.

| Example | What it does |
|---|---|
| [`examples/curl/merge.sh`](examples/curl/merge.sh) | Merge two PDFs with curl |
| [`examples/node/compress.mjs`](examples/node/compress.mjs) | Compress a PDF to a target size, waiting for long jobs (Node.js 18+, no packages) |
| [`examples/python/ocr.py`](examples/python/ocr.py) | Make a scanned Hindi PDF searchable, then read its text back (Python, `requests`) |

Official SDKs for **Node.js**, **Python**, **PHP**, **Java** and **.NET** are on the way. Until they are published, any HTTP client works.

## Plans

| Plan | For |
|---|---|
| **Free** | Trying it out: a monthly quota, every tool, no watermark, no card needed |
| **Paid plans** | Production: higher quotas, bigger files, more requests per minute, longer result storage, pay as you go beyond the quota |
| **Prepaid packs** | Extra operations bought once, valid for 12 months |
| **Enterprise** | Volume pricing, an SLA, invoicing and self-hosted options. [Talk to us](https://developer.bigpdftools.com/enterprise) |

Current prices and limits: [developer.bigpdftools.com/pricing](https://developer.bigpdftools.com/pricing).

## FAQ

<details>
<summary><b>Is there a free plan?</b></summary>

Yes. The free plan has a monthly quota and every tool, with no watermark and no card. Test keys (`bk_test_…`) are free for building your integration.
</details>

<details>
<summary><b>What counts as one operation?</b></summary>

One successful job. Failed jobs are not billed.
</details>

<details>
<summary><b>Which languages does OCR support?</b></summary>

123 languages. English and Hindi; English together with Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, Odia, Urdu, Assamese, Nepali or Sanskrit; and 108 world languages such as Arabic, Chinese, Japanese and Spanish, each read on its own. Pass the code in `language`, for example `"eng+hin"`, `"eng+tam"` or `"spa"`. See the [full list](https://developer.bigpdftools.com/docs/ocr-languages).
</details>

<details>
<summary><b>How long are my files kept?</b></summary>

Results stay downloadable for a limited time that depends on your plan, then they are deleted. You can delete a job at once with `DELETE /v1/jobs/{id}`.
</details>

<details>
<summary><b>Can I run the engine on my own servers?</b></summary>

Self-hosted options are part of the Enterprise plan. [Talk to us](https://developer.bigpdftools.com/enterprise).
</details>

## Support

| | |
|---|---|
| 🧑‍💻 API, keys and billing | [developers@bigpdftools.com](mailto:developers@bigpdftools.com) |
| 🐞 A problem in the docs or examples | [Open an issue](https://github.com/bigpdftools/bigpdftools-api/issues/new/choose) |
| 🔐 A security problem | [Report it privately](https://github.com/bigpdftools/bigpdftools-api/security/advisories/new) |
| 📈 API status | [developer.bigpdftools.com/status](https://developer.bigpdftools.com/status) |

---

<p align="center">
  <sub>The engine and the developer portal are closed source. This repository holds the public documentation and examples; the example code is under the <a href="LICENSE">MIT License</a>.</sub><br>
  <sub>Made in India by <a href="https://github.com/bigpdftools">BigPDFTools</a> · <a href="https://bigpdftools.com">bigpdftools.com</a></sub>
</p>
