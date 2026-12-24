// Compress a PDF to a target size with plain fetch (Node.js 18+, no packages).
// Usage: BIGPDF_API_KEY=bk_test_... node compress.mjs input.pdf 200
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const API = process.env.BIGPDF_API_URL ?? "https://api.bigpdftools.com";
const headers = { Authorization: `Bearer ${process.env.BIGPDF_API_KEY}` };
const [input = "input.pdf", targetKb = "200"] = process.argv.slice(2);

async function call(path, init = {}) {
  const res = await fetch(`${API}${path}`, { ...init, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`${res.status} ${body.error?.code ?? ""}: ${body.error?.message ?? res.statusText}`);
  }
  return res;
}

// 1. Create the job. ?wait=60 returns the finished job for most files.
const form = new FormData();
form.append("tool", "compress");
form.append("params", JSON.stringify({ target_kb: Number(targetKb) }));
form.append("files", new Blob([await readFile(input)], { type: "application/pdf" }), basename(input));
let job = await (await call("/v1/jobs?wait=60", { method: "POST", body: form })).json();

// 2. Big files may still be running: keep waiting.
while (job.status === "queued" || job.status === "processing") {
  job = await (await call(`/v1/jobs/${job.id}?wait=30`)).json();
}
if (job.status !== "succeeded") throw new Error(`Job ${job.id} failed: ${job.error?.message}`);

// 3. Download the result.
const out = input.replace(/\.pdf$/i, "") + `-${targetKb}kb.pdf`;
await writeFile(out, Buffer.from(await (await call(job.result.download_url)).arrayBuffer()));
const kb = Math.round(job.result.files[0].size / 1000);
console.log(`Saved ${out}: ${kb} KB`, job.result.meta?.target_met === false ? "(target not reachable)" : "");
