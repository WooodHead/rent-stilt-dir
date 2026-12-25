import rawCatalog from "../data/catalog.json";

export type CategorySlug =
  | "pms-residential"
  | "leasing-screening"
  | "short-term-rental"
  | "hoa-community"
  | "commercial-cre";

export type PricingModel = "commercial" | "freemium" | "oss" | "quote";

export type RateUnit =
  | "per_door"
  | "per_listing"
  | "per_user"
  | "per_applicant"
  | "flat_tier"
  | "open_source";

export interface RateBand {
  upTo: number;
  annualMonthly: number;
  monthlyRate: number;
}

export interface RateCard {
  unit: RateUnit;
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  baseMonthly?: number;
  minDoors?: number;
  minMonthly?: number;
  freeUpTo?: number;
  freeTier?: boolean;
  bands?: RateBand[];
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface CatalogItem {
  slug: string;
  name: string;
  url: string;
  pricingUrl: string;
  cat: CategorySlug;
  desc: string;
  model: PricingModel;
  rate?: RateCard;
  repo?: string;
  stars?: number;
  license?: string;
  pushedAt?: string;
}

export interface PortfolioInputs {
  doors: number;
  strUnits: number;
  hoaUnits: number;
  cycle: "annual" | "monthly";
  mix?: CategorySlug | "all";
}

export const DEFAULT_INPUTS: PortfolioInputs = {
  doors: 25,
  strUnits: 5,
  hoaUnits: 50,
  cycle: "annual",
  mix: "all",
};

export const CATEGORIES: Array<{ slug: CategorySlug; en: string; zh: string }> = [
  { slug: "pms-residential", en: "Residential PMS", zh: "长租物业系统" },
  { slug: "leasing-screening", en: "Leasing & Screening", zh: "招租与租客筛查" },
  { slug: "short-term-rental", en: "Short-Term Rental", zh: "短租与民宿运营" },
  { slug: "hoa-community", en: "HOA & Community", zh: "业主委员会社区" },
  { slug: "commercial-cre", en: "Commercial & CRE", zh: "商业地产运营" },
];

export const items: CatalogItem[] = (rawCatalog as { items: CatalogItem[] }).items;
export const bySlug = new Map<string, CatalogItem>(items.map((x) => [x.slug, x]));
export const pricedItems = items.filter((x) => Boolean(x.rate));
export const commercialItems = items.filter((x) => x.model !== "oss" && Boolean(x.rate));
export const ossItems = items.filter((x) => x.model === "oss");

export function safeExternalHref(url: string | undefined): string {
  if (!url) return "#";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

export function estimateMonthlyCost(item: CatalogItem, inputs: PortfolioInputs): number | null {
  const r = item.rate;
  if (!r) return null;
  if (r.unit === "open_source") return 0;

  const pick = (b: { annualMonthly: number; monthlyRate: number }) =>
    inputs.cycle === "annual" ? b.annualMonthly : b.monthlyRate;

  const activeUnits =
    item.cat === "short-term-rental"
      ? Math.max(1, inputs.strUnits || inputs.doors)
      : item.cat === "hoa-community"
        ? Math.max(1, inputs.hoaUnits || inputs.doors)
        : Math.max(1, inputs.doors);

  if (r.bands && r.bands.length > 0) {
    const matched = r.bands.find((b) => activeUnits <= b.upTo) || r.bands[r.bands.length - 1];
    const base = pick(matched);
    const minFee = r.minMonthly || 0;
    return Math.round(Math.max(minFee, base) * 100) / 100;
  }

  if (r.unit === "per_door") {
    if (r.freeUpTo && activeUnits <= r.freeUpTo) return 0;
    const billable = r.freeUpTo ? Math.max(0, activeUnits - r.freeUpTo) : Math.max(r.minDoors || 0, activeUnits);
    const total = (r.baseMonthly || 0) + billable * pick(r);
    return Math.round(Math.max(r.minMonthly || 0, total) * 100) / 100;
  }

  if (r.unit === "per_listing") {
    const total = (r.baseMonthly || 0) + Math.max(1, inputs.strUnits || inputs.doors) * pick(r);
    return Math.round(Math.max(r.minMonthly || 0, total) * 100) / 100;
  }

  if (r.unit === "per_user") {
    const seats = Math.max(1, Math.min(25, Math.ceil(inputs.doors / 25)));
    const total = (r.baseMonthly || 0) + seats * pick(r);
    return Math.round(Math.max(r.minMonthly || 0, total) * 100) / 100;
  }

  if (r.unit === "per_applicant") {
    const estApplicants = Math.max(1, Math.round(Math.max(1, inputs.doors) * 0.25));
    return Math.round(estApplicants * pick(r) * 100) / 100;
  }

  return Math.round(Math.max(r.minMonthly || 0, pick(r)) * 100) / 100;
}

export function portfolioCostRange(inputs: PortfolioInputs): { low: number; high: number; count: number } {
  const pool =
    inputs.mix && inputs.mix !== "all"
      ? commercialItems.filter((x) => x.cat === inputs.mix)
      : commercialItems;
  const costs = pool
    .map((x) => estimateMonthlyCost(x, inputs))
    .filter((v): v is number => v !== null && v > 0)
    .sort((a, b) => a - b);
  if (costs.length === 0) return { low: 0, high: 0, count: 0 };
  const q20 = costs[Math.floor(costs.length * 0.2)];
  const q80 = costs[Math.min(costs.length - 1, Math.floor(costs.length * 0.8))];
  return { low: q20, high: q80, count: costs.length };
}

export function categoryCounts(): Record<CategorySlug | "all", number> {
  const out: Record<CategorySlug | "all", number> = {
    all: items.length,
    "pms-residential": 0,
    "leasing-screening": 0,
    "short-term-rental": 0,
    "hoa-community": 0,
    "commercial-cre": 0,
  };
  for (const it of items) out[it.cat] = (out[it.cat] || 0) + 1;
  return out;
}
