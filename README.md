# BigPDF

**PDF tools from our own engine, as a website and as an API.**

BigPDF is the PDF engine behind [BigPDFTools](https://bigpdftools.com). The same engine is offered to developers as the **BigPDF API**: send a file, choose a tool, get the result back. Merge, split, compress, convert Office files, OCR scanned pages (English, Hindi and more Indian languages), redact, protect and more: 37 tools behind one REST API.

| | |
|---|---|
| **Try it live (no signup)** | [bigpdftools.com](https://bigpdftools.com) |
| **Get an API key** | [developer.bigpdftools.com](https://developer.bigpdftools.com) |
| **API docs** | [developer.bigpdftools.com/docs](https://developer.bigpdftools.com/docs) |
| **Pricing** | [developer.bigpdftools.com/pricing](https://developer.bigpdftools.com/pricing) |
| **Status** | [developer.bigpdftools.com/status](https://developer.bigpdftools.com/status) |

> **Status: developer preview.** The website [bigpdftools.com](https://bigpdftools.com) is live. The developer portal and the public API (`api.bigpdftools.com`) are being prepared and are not open yet. Watch or star this repository to hear when they open.

## Why BigPDF

- **Our own engine.** Built in-house, not a wrapper around another PDF service.
- **Made for India too.** OCR for Hindi and other Indian languages, bank statement to Excel, and GST invoices for Indian customers.
- **Simple pricing.** One successful job is one operation. Failed jobs are not billed. A free plan, and free test keys for building your integration.
- **Your files are not kept.** Files are processed, the result stays downloadable for a limited time, then it is deleted. Job logs keep sizes and timings, never file contents.

## Tools

| Group | Tools |
|---|---|
| **Organize** | Merge, Split, Rotate, Add pages |
| **Optimize** | Compress PDF, Compress image |
| **Convert to PDF** | Word, Excel, PowerPoint, images, Markdown, text, layout to PDF |
| **Convert from PDF** | Word, Excel, PowerPoint, HTML, EPUB, text, SVG, JPG, PNG, PDF/A |
| **Documents** | Bank statement to Excel, OCR PDF, image to text |
| **Edit** | Watermark, page numbers, stamp, underlay, compare PDFs, clean scan, scan background, remove watermark |
| **Security** | Protect, Unlock, Redact |

The live list, with every option of every tool, is always at `GET /v1/tools` (a JSON Schema per tool).

## How the API works

1. **Sign up** at [developer.bigpdftools.com](https://developer.bigpdftools.com) and create a key. `bk_test_…` keys are free and meant for building; `bk_live_…` keys count against your plan.
2. **Create a job:** `POST /v1/jobs` with the tool name, its options (`params`, JSON) and your files.
3. **Get the result:** add `?wait=30` to wait for small jobs in the same request, or poll `GET /v1/jobs/{id}`, or receive a signed webhook when the job finishes. Then download `GET /v1/jobs/{id}/result`.

```bash
curl -X POST "https://api.bigpdftools.com/v1/jobs?wait=30" \
  -H "Authorization: Bearer $BIGPDF_API_KEY" \
  -F tool=merge \
  -F "files=@a.pdf" -F "files=@b.pdf"
```

The response is a job:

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

```bash
curl -H "Authorization: Bearer $BIGPDF_API_KEY" -o merged.pdf \
  "https://api.bigpdftools.com/v1/jobs/job_RKMovBnQqCzsuEg4/result"
```

Tools with options take them as JSON in `params`, for example compressing to a target size:

```bash
curl -X POST "https://api.bigpdftools.com/v1/jobs?wait=60" \
  -H "Authorization: Bearer $BIGPDF_API_KEY" \
  -F tool=compress \
  -F 'params={"target_kb": 200}' \
  -F "files=@scan.pdf"
```

### Endpoints

| Method | Path | |
|---|---|---|
| `GET` | `/v1/tools`, `/v1/tools/{slug}` | Tools and the JSON Schema of their options (no key needed) |
| `POST` | `/v1/jobs?wait=N` | Create a job (multipart: `tool`, `params`, `files`). Supports `Idempotency-Key` |
| `GET` | `/v1/jobs/{id}?wait=N` | Job status, with optional long polling |
| `GET` | `/v1/jobs/{id}/result` | Download the result (a zip when there are several files) |
| `DELETE` | `/v1/jobs/{id}` | Delete a job and its files now |
| `GET` | `/v1/usage` | This month's usage for your key |
| `GET` | `/v1/openapi.json` | OpenAPI 3.1 description (no key needed) |

Errors look like `{ "error": { "code": "…", "message": "…", "trace_id": "…" } }`, and every response carries an `X-Request-Id` header.

## Examples

Plain HTTP, no SDK needed. Each reads `BIGPDF_API_KEY` from the environment.

| | |
|---|---|
| [examples/curl/merge.sh](examples/curl/merge.sh) | Merge two PDFs with curl |
| [examples/node/compress.mjs](examples/node/compress.mjs) | Compress a PDF to a target size (Node.js 18+, no packages) |
| [examples/python/ocr.py](examples/python/ocr.py) | Make a scanned Hindi PDF searchable (Python, `requests`) |

Official SDKs for **Node.js**, **Python** and **PHP** will be published when the API opens.

## Plans

- **Free:** a monthly quota of operations, every tool, no watermark on output, no card needed.
- **Paid plans:** higher quotas, bigger files, more requests per minute, longer result storage and pay-as-you-go beyond the quota.
- **Prepaid packs:** buy extra operations once, valid for 12 months.
- **Enterprise:** volume pricing, an SLA, invoicing, and self-hosted options. [Talk to us](https://developer.bigpdftools.com/enterprise).

Current prices and limits: [developer.bigpdftools.com/pricing](https://developer.bigpdftools.com/pricing).

## Contact

- Developers: [developers@bigpdftools.com](mailto:developers@bigpdftools.com)
- Found a problem in this repository? [Open an issue](../../issues).

The engine and the developer portal are closed source. This repository holds the public documentation and examples; the example code is under the [MIT License](LICENSE).
