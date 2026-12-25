import type { RateUnit } from "./catalog";
import type { Messages } from "./i18n/en";

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount < 10) return `$${amount.toFixed(2)}`;
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatUnitLabel(unit: RateUnit, m: Messages): string {
  switch (unit) {
    case "per_door": return m.unitPerDoor;
    case "per_listing": return m.unitPerListing;
    case "per_user": return m.unitPerUser;
    case "per_applicant": return m.unitPerApplicant;
    case "flat_tier": return m.unitFlatTier;
    case "open_source": return m.unitOpenSource;
  }
}

export function formatPortfolioScale(doors: number, strUnits: number, hoaUnits: number, locale: string): string {
  if (locale === "zh") return `${doors} 套长租 · ${strUnits} 套短租 · ${hoaUnits} 户社区`;
  if (locale === "zh-tw") return `${doors} 套長租 · ${strUnits} 套短租 · ${hoaUnits} 戶社區`;
  return `${doors} ${doors === 1 ? "door" : "doors"} · ${strUnits} STR · ${hoaUnits} HOA`;
}
