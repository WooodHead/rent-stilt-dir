import { chromium } from "playwright-core";

const BASE = process.env.CHECK_URL || "https://rentstilt.windseed.app";
const MODE = process.argv[2] || "verify";

const checks = [
  ["/", 200, "RentStilt"],
  ["/zh", 200, "按套计费"],
  ["/ja", 200, "RentStilt"],
  ["/de", 200, "RentStilt"],
  ["/es", 200, "RentStilt"],
  ["/compare", 200, "Buildium vs AppFolio"],
  ["/compare/buildium-vs-appfolio", 200, "AppFolio"],
  ["/compare/payhoa-vs-easy-hoa", 200, "PayHOA"],
  ["/budget", 200, "25 Doors"],
  ["/budget/diy-landlord-10-doors-annual", 200, "10"],
  ["/guides", 200, "2026"],
  ["/guides/property-management-per-door-pricing-2026", 200, "<table"],
  ["/zh/guides/property-management-per-door-pricing-2026", 200, "<table"],
  ["/guides/open-source-property-management-audit-2026", 200, "MIT"],
  ["/tools/buildium", 200, "$65"],
  ["/tools/ownerrez", 200, "$40"],
  ["/tools/payhoa", 200, "$49"],
  ["/tools/microrealestate", 200, "MIT"],
  ["/pricing", 200, "$12"],
  ["/export", 200, "Excel"],
  ["/submit", 200, "29"],
  ["/account", 200, "Google"],
  ["/privacy", 200, "Dodo"],
  ["/terms", 200, "2026"],
  ["/refund", 200, "14"],
  ["/media-credits", 200, "trademark"],
  ["/api/health", 200, "rent-stilt-dir"],
  ["/api/discovery/items", 200, "items"],
  ["/robots.txt", 200, "sitemap.xml"],
  ["/llms.txt", 200, "RentStilt"],
  ["/this-route-does-not-exist-404-check", 404, "noindex"],
];

let pass = 0;
let fail = 0;
for (const [p, expectedStatus, needle] of checks) {
  const res = await fetch(`${BASE}${p}`);
  const txt = await res.text();
  const ok = res.status === expectedStatus && txt.toLowerCase().includes(String(needle).toLowerCase());
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${res.status} ${p}`);
  if (ok) pass++; else fail++;
}

if (MODE === "verify") {
  console.log(`VERIFY RESULT: ${pass}/${checks.length} PASS`);
  if (fail > 0) process.exit(1);
  console.log("ALL VERIFY CHECKS PASSED");
  process.exit(0);
}

// SM-08 browser integration check
const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle", timeout: 25000 });
  const h1 = await page.locator("h1").innerText();
  if (!h1 || h1.length < 10) throw new Error("Empty h1");

  // Click unit preset 100
  await page.getByRole("button", { name: "100", exact: true }).click();
  await page.waitForTimeout(200);
  // Switch category tab
  await page.getByRole("tab", { name: /HOA/i }).click();
  await page.waitForTimeout(200);
  // Switch ledger table view
  await page.getByRole("button", { name: /Ledger/i }).click();
  await page.waitForSelector("table.rs-table tbody tr");
  const rows = await page.locator("table.rs-table tbody tr").count();
  if (rows < 15) throw new Error(`Expected >= 15 HOA ledger rows, got ${rows}`);

  // Mobile 390 check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  if (!ov) throw new Error("Horizontal overflow on 390px");

  // Sample workbook check
  const sampleResp = await fetch(`${BASE}/api/export/workbook?mode=sample&doors=100`);
  if (sampleResp.status !== 200) throw new Error(`Sample download failed: ${sampleResp.status}`);

  // Pro gate 401
  const proResp = await fetch(`${BASE}/api/export/workbook?mode=pro`);
  if (proResp.status !== 401) throw new Error(`Pro gate failed: ${proResp.status}`);

  await ctx.close();
} finally {
  await browser.close();
}
if (errors.length) {
  console.error("ERRORS:", errors);
  process.exit(1);
}
console.log("[PASS] SM-08 integration checks (desktop + ledger + 390px + workbook + auth gate)");
