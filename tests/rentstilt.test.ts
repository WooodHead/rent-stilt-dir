import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DEFAULT_INPUTS,
  bySlug,
  categoryCounts,
  commercialItems,
  estimateMonthlyCost,
  items,
  ossItems,
  portfolioCostRange,
} from "../src/lib/catalog";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { SUPPORTED_LOCALES, localizePath, stripLocalePrefix } from "../src/lib/i18n-prefix-seo";
import { buildProcurementWorkbook } from "../src/lib/workbook";
import { createApi } from "../src/worker/api";

test("catalog has >= 165 verified items with balanced categories and 1:1 local media", () => {
  assert.ok(items.length >= 165, `expected >= 165 items, got ${items.length}`);
  assert.ok(commercialItems.length >= 48, `expected >= 48 commercial priced items, got ${commercialItems.length}`);
  assert.ok(ossItems.length >= 18, `expected >= 18 OSS items, got ${ossItems.length}`);
  const counts = categoryCounts();
  for (const k of ["pms-residential", "leasing-screening", "short-term-rental", "hoa-community", "commercial-cre"] as const) {
    assert.ok(counts[k] >= 20, `category ${k} too small: ${counts[k]}`);
  }
  const logoDir = path.resolve("public/media/items/logos");
  const prevDir = path.resolve("public/media/items/previews");
  for (const it of items) {
    assert.ok(fs.existsSync(path.join(logoDir, `${it.slug}.png`)), `missing logo: ${it.slug}`);
    assert.ok(fs.existsSync(path.join(prevDir, `${it.slug}.jpg`)), `missing preview: ${it.slug}`);
  }
});

test("all compare pairs reference real catalog slugs", () => {
  assert.equal(COMPARE_PAIRS.length, 30);
  for (const p of COMPARE_PAIRS) {
    assert.ok(bySlug.has(p.a), `missing compare slug a: ${p.a}`);
    assert.ok(bySlug.has(p.b), `missing compare slug b: ${p.b}`);
    assert.notEqual(p.a, p.b);
  }
});

test("budget scenarios and guide slugs are unique", () => {
  assert.equal(BUDGET_SCENARIOS.length, 24);
  assert.equal(new Set(BUDGET_SCENARIOS.map((s) => s.slug)).size, 24);
  assert.equal(GUIDES.length, 4);
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, 4);
});

test("pricing estimator handles per_door minimums, bands, formulas, and OSS", () => {
  const yardi = bySlug.get("yardi-breeze")!;
  assert.equal(estimateMonthlyCost(yardi, { doors: 25, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 100);
  assert.equal(estimateMonthlyCost(yardi, { doors: 250, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 250);

  const rentpost = bySlug.get("rentpost")!;
  assert.equal(estimateMonthlyCost(rentpost, { doors: 50, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 79);

  const buildium = bySlug.get("buildium")!;
  assert.equal(estimateMonthlyCost(buildium, { doors: 25, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 65);
  assert.equal(estimateMonthlyCost(buildium, { doors: 200, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 202);
  assert.equal(estimateMonthlyCost(buildium, { doors: 600, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 420);

  const ownerrez = bySlug.get("ownerrez")!;
  assert.equal(estimateMonthlyCost(ownerrez, { doors: 1, strUnits: 1, hoaUnits: 0, cycle: "annual" }), 40);
  assert.equal(estimateMonthlyCost(ownerrez, { doors: 5, strUnits: 5, hoaUnits: 0, cycle: "annual" }), 88);

  const meld = bySlug.get("property-meld")!;
  assert.equal(estimateMonthlyCost(meld, { doors: 50, strUnits: 0, hoaUnits: 0, cycle: "annual" }), 225);

  const mre = bySlug.get("microrealestate")!;
  assert.equal(estimateMonthlyCost(mre, DEFAULT_INPUTS), 0);

  const range = portfolioCostRange(DEFAULT_INPUTS);
  assert.ok(range.count > 20 && range.low > 0 && range.high >= range.low);
});

test("workbook builds valid ZIP xlsx bytes for sample and pro modes", () => {
  const sample = buildProcurementWorkbook({ mode: "sample", inputs: DEFAULT_INPUTS });
  const proAnn = buildProcurementWorkbook({ mode: "pro", inputs: { ...DEFAULT_INPUTS, cycle: "annual" } });
  const proMon = buildProcurementWorkbook({ mode: "pro", inputs: { ...DEFAULT_INPUTS, cycle: "monthly" } });
  assert.equal(sample[0], 0x50);
  assert.equal(sample[1], 0x4b);
  assert.ok(proAnn.byteLength > sample.byteLength);
  assert.ok(proMon.byteLength > sample.byteLength);
});

test("16-locale path helpers round-trip cleanly", () => {
  assert.equal(SUPPORTED_LOCALES.length, 16);
  for (const loc of SUPPORTED_LOCALES) {
    const p = localizePath("/compare/buildium-vs-appfolio", loc);
    assert.equal(stripLocalePrefix(p), "/compare/buildium-vs-appfolio");
  }
});

test("API health returns catalog metrics", async () => {
  const app = createApi();
  const res = await app.request("https://rentstilt.windseed.app/api/health");
  assert.equal(res.status, 200);
  const body = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(body.ok, true);
  assert.equal(body.productId, "rent-stilt-dir");
  assert.equal(body.count, items.length);
  assert.ok(body.priced >= 65);
});

test("API rejects cross-origin POST and non-JSON payloads with content length", async () => {
  const app = createApi();
  const res403 = await app.request("https://rentstilt.windseed.app/api/submissions", {
    method: "POST",
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(res403.status, 403);

  const res415 = await app.request("https://rentstilt.windseed.app/api/submissions", {
    method: "POST",
    headers: { Origin: "https://rentstilt.windseed.app", "Content-Type": "text/plain", "Content-Length": "5" },
    body: "hello",
  });
  assert.equal(res415.status, 415);
});

test("API allows empty same-origin sign-out request without 415", async () => {
  const app = createApi();
  const res = await app.request("https://rentstilt.windseed.app/api/account/logout", {
    method: "POST",
    headers: { Origin: "https://rentstilt.windseed.app" },
  });
  assert.notEqual(res.status, 415);
  assert.notEqual(res.status, 403);
});

test("API enforces auth gates on pro export and presets", async () => {
  const app = createApi();
  const proRes = await app.request("https://rentstilt.windseed.app/api/export/workbook?mode=pro");
  assert.equal(proRes.status, 401);

  const sampleRes = await app.request("https://rentstilt.windseed.app/api/export/workbook?mode=sample&doors=25");
  assert.equal(sampleRes.status, 200);
  assert.ok((sampleRes.headers.get("content-type") || "").includes("spreadsheetml.sheet"));

  const preRes = await app.request("https://rentstilt.windseed.app/api/presets", {
    method: "POST",
    headers: { Origin: "https://rentstilt.windseed.app", "Content-Type": "application/json" },
    body: JSON.stringify({ label: "Test", doors: 25, strUnits: 5, hoaUnits: 50, cycle: "annual" }),
  });
  assert.equal(preRes.status, 401);
});
