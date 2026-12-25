import { commercialItems, ossItems, type CatalogItem, type PortfolioInputs, estimateMonthlyCost } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export function buildProcurementWorkbook(opts: { mode: "sample" | "pro"; inputs: PortfolioInputs }): Uint8Array {
  const { mode, inputs } = opts;
  const activeRate = (it: CatalogItem) =>
    !it.rate ? 0 : inputs.cycle === "annual" ? it.rate.annualMonthly : it.rate.monthlyRate;

  const resComm = commercialItems.filter((x) => x.cat === "pms-residential" || x.cat === "leasing-screening");
  const strComm = commercialItems.filter((x) => x.cat === "short-term-rental");
  const hoaComm = commercialItems.filter((x) => x.cat === "hoa-community" || x.cat === "commercial-cre");

  const selectedRes = mode === "pro" ? resComm : resComm.slice(0, 6);
  const selectedStr = mode === "pro" ? strComm : strComm.slice(0, 4);
  const selectedHoa = mode === "pro" ? hoaComm : hoaComm.slice(0, 4);

  const hdr = (labels: string[]): Cell[] => labels.map((v) => ({ v, s: 1 }));
  const txt = (v: string): Cell => ({ v, s: 0 });
  const num = (v: number): Cell => ({ v, s: 0 });
  const cur = (v: number, f?: string): Cell => (f ? { v, f, s: 2 } : { v, s: 2 });
  const curBold = (v: number, f: string): Cell => ({ v, f, s: 3 });

  const buildVendorSheet = (name: string, list: CatalogItem[], unitRefCell: string, unitsVal: number): Sheet => {
    const rows: Cell[][] = [
      hdr(["Platform", "Category", "Billing Unit", "Plan", "Base $/mo", "Unit Rate $/mo", "Est. Monthly", "Est. Annual", "Verified Source"]),
    ];
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const r = it.rate!;
      const rowNum = i + 2;
      const base = r.baseMonthly || 0;
      const unitRate = activeRate(it);
      const isFlatOrBand = r.unit === "flat_tier" || Boolean(r.bands?.length);
      const isPerUser = r.unit === "per_user";
      const isPerApp = r.unit === "per_applicant";
      const estMo = estimateMonthlyCost(it, inputs) || 0;
      const minFee = r.minMonthly || 0;

      let fMo: string;
      if (isFlatOrBand) {
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum})` : `E${rowNum}+F${rowNum}`;
      } else if (isPerUser) {
        const seatsExpr = `MAX(1,MIN(25,ROUNDUP(${unitRefCell}/25,0)))`;
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum}*${seatsExpr})` : `E${rowNum}+F${rowNum}*${seatsExpr}`;
      } else if (isPerApp) {
        const appExpr = `MAX(1,ROUND(${unitRefCell}*0.25,0))`;
        fMo = `F${rowNum}*${appExpr}`;
      } else if (r.freeUpTo) {
        const qty = `MAX(0,${unitRefCell}-${r.freeUpTo})`;
        fMo = `MAX(${minFee},E${rowNum}+F${rowNum}*${qty})`;
      } else if (r.minDoors) {
        const qty = `MAX(${r.minDoors},${unitRefCell})`;
        fMo = `MAX(${minFee},E${rowNum}+F${rowNum}*${qty})`;
      } else {
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum}*${unitRefCell})` : `E${rowNum}+F${rowNum}*${unitRefCell}`;
      }

      const displayedBase = isFlatOrBand ? 0 : base;
      const displayedRate = isFlatOrBand ? estMo : unitRate;
      const estAnn = Math.round(estMo * 12 * 100) / 100;

      rows.push([
        txt(it.name),
        txt(it.cat),
        txt(r.unit),
        txt(r.planName),
        cur(displayedBase),
        cur(displayedRate),
        cur(estMo, fMo),
        cur(estAnn, `G${rowNum}*12`),
        txt(it.pricingUrl || it.url),
      ]);
    }
    const last = list.length + 1;
    const sumMo = Math.round(list.reduce((s, it) => s + (estimateMonthlyCost(it, inputs) || 0), 0) * 100) / 100;
    const avgMo = list.length ? Math.round((sumMo / list.length) * 100) / 100 : 0;
    const minMo = list.length ? Math.min(...list.map((it) => estimateMonthlyCost(it, inputs) || 0)) : 0;
    const maxMo = list.length ? Math.max(...list.map((it) => estimateMonthlyCost(it, inputs) || 0)) : 0;

    rows.push([
      txt("SUMMARY (Units: " + unitsVal + ")"),
      txt(""),
      txt(""),
      txt("Average"),
      cur(0),
      cur(0),
      curBold(avgMo, list.length ? `AVERAGE(G2:G${last})` : "0"),
      curBold(Math.round(avgMo * 12 * 100) / 100, list.length ? `AVERAGE(H2:H${last})` : "0"),
      txt(""),
    ]);
    rows.push([
      txt("Lowest / Highest Monthly"),
      txt(""),
      txt(""),
      txt("Min / Max"),
      cur(0),
      cur(0),
      curBold(minMo, list.length ? `MIN(G2:G${last})` : "0"),
      curBold(maxMo, list.length ? `MAX(G2:G${last})` : "0"),
      txt(""),
    ]);
    return { name, widths: [26, 20, 14, 24, 12, 14, 15, 16, 42], rows };
  };

  const resSheet = buildVendorSheet("Residential PMS", selectedRes, "'Inputs & Summary'!$B$3", inputs.doors);
  const strSheet = buildVendorSheet("STR & Vacation", selectedStr, "'Inputs & Summary'!$B$4", inputs.strUnits);
  const hoaSheet = buildVendorSheet("HOA & Commercial", selectedHoa, "'Inputs & Summary'!$B$5", inputs.hoaUnits);

  const resAvg = selectedRes.length
    ? Math.round((selectedRes.reduce((s, it) => s + (estimateMonthlyCost(it, inputs) || 0), 0) / selectedRes.length) * 100) / 100
    : 0;
  const strAvg = selectedStr.length
    ? Math.round((selectedStr.reduce((s, it) => s + (estimateMonthlyCost(it, inputs) || 0), 0) / selectedStr.length) * 100) / 100
    : 0;
  const hoaAvg = selectedHoa.length
    ? Math.round((selectedHoa.reduce((s, it) => s + (estimateMonthlyCost(it, inputs) || 0), 0) / selectedHoa.length) * 100) / 100
    : 0;
  const resLast = selectedRes.length + 2;
  const strLast = selectedStr.length + 2;
  const hoaLast = selectedHoa.length + 2;

  const summaryRows: Cell[][] = [
    hdr(["Parameter / Metric", "Value", "Annualized", "Notes"]),
    [txt("Workbook Edition"), txt(mode === "pro" ? "Pro Full Catalog (2026)" : "Free Sample Preview"), txt(""), txt("Informational estimate only — not legal, fair-housing, or tax advice.")],
    [txt("Long-Term Rental Doors"), num(inputs.doors), txt(""), txt("Drives Residential PMS & Leasing estimates")],
    [txt("Short-Term Rental Units"), num(inputs.strUnits), txt(""), txt("Drives STR & Vacation PMS estimates")],
    [txt("HOA / Community Units"), num(inputs.hoaUnits), txt(""), txt("Drives HOA & Community estimates")],
    [txt("Billing Cycle"), txt(inputs.cycle), txt(""), txt("Verified 2026 USD rate cards")],
    [txt("Avg. Residential / Leasing Stack"), cur(resAvg, `'Residential PMS'!G${resLast}`), cur(Math.round(resAvg * 12 * 100) / 100, "B7*12"), txt(`${selectedRes.length} commercial plans`)],
    [txt("Avg. Short-Term Rental Stack"), cur(strAvg, `'STR & Vacation'!G${strLast}`), cur(Math.round(strAvg * 12 * 100) / 100, "B8*12"), txt(`${selectedStr.length} commercial plans`)],
    [txt("Avg. HOA / Commercial Stack"), cur(hoaAvg, `'HOA & Commercial'!G${hoaLast}`), cur(Math.round(hoaAvg * 12 * 100) / 100, "B9*12"), txt(`${selectedHoa.length} commercial plans`)],
    [
      txt("Combined Benchmark Stack"),
      curBold(Math.round((resAvg + strAvg + hoaAvg) * 100) / 100, "SUM(B7:B9)"),
      curBold(Math.round((resAvg + strAvg + hoaAvg) * 12 * 100) / 100, "SUM(C7:C9)"),
      txt("Sum of category averages"),
    ],
    [txt("Verified Open-Source Options"), num(ossItems.length), txt(""), txt("Self-hosted alternatives listed on sheet 5")],
  ];

  const ossSheetRows: Cell[][] = [
    hdr(["Project", "Category", "License", "GitHub Stars", "Est. Software Fee", "Self-Hosted Note", "Repository"]),
    ...(mode === "pro" ? ossItems : ossItems.slice(0, 6)).map((it) => [
      txt(it.name),
      txt(it.cat),
      txt(it.license || "OSS"),
      num(it.stars || 0),
      cur(0),
      txt("Verify hosting, backups, and security updates internally."),
      txt(it.repo || it.url),
    ]),
  ];

  const feeSheet: Sheet = {
    name: "OSS & Fee Checklist",
    widths: [26, 20, 14, 14, 15, 42, 42],
    rows: [
      ...ossSheetRows,
      [txt(""), txt(""), txt(""), txt(""), txt(""), txt(""), txt("")],
      hdr(["Common Extra Fees to Verify", "Typical Billing", "Budget Check", "Who Pays?", "Est. Per Door", "Contract Question", "Category"]),
      [txt("Tenant screening report"), txt("Per applicant"), txt("Check credit+eviction bundle"), txt("Applicant or Landlord"), cur(35), txt("Confirm state fee-cap rules before passing through."), txt("leasing-screening")],
      [txt("ACH rent collection"), txt("Per payout"), txt("Often $0–$2.50"), txt("Owner or Tenant"), cur(1.5), txt("Ask if instant payout carries a % fee."), txt("pms-residential")],
      [txt("Credit/debit card rent fee"), txt("% of rent"), txt("Usually 2.9%–3.5%"), txt("Usually Tenant"), cur(0), txt("Verify convenience-fee disclosure rules."), txt("pms-residential")],
      [txt("Data migration & onboarding"), txt("One-time"), txt("$0–$1,000+"), txt("Management Co."), cur(0), txt("Confirm if waived on annual prepay."), txt("commercial-cre")],
    ],
  };

  return buildXlsxBytes([
    { name: "Inputs & Summary", widths: [34, 24, 16, 46], rows: summaryRows },
    resSheet,
    strSheet,
    hoaSheet,
    feeSheet,
  ]);
}
