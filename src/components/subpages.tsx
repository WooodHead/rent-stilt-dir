import { useEffect, useState, type FormEvent } from "react";
import { CATEGORIES, DEFAULT_INPUTS, type CategorySlug } from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { buildWindseedGoogleLoginUrl, createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";

const PRODUCT_ID = "rent-stilt-dir";
const PROD_ORIGIN = "https://rentstilt.windseed.app";
const WINDSEED_ORIGIN = "https://windseed.app";
export const useRentStiltAccount = createWindseedAccountHook(PRODUCT_ID, PROD_ORIGIN);

interface AccountOverview {
  loggedIn: boolean;
  email?: string;
  active?: boolean;
}

interface SavedPreset {
  id: string;
  label: string;
  doors: number;
  strUnits: number;
  hoaUnits: number;
  cycle: string;
  createdAt: string;
}

async function startCheckout(planSlug: "pro" | "featured", setErr: (msg: string) => void) {
  trackEvent("checkout_started", { planSlug });
  try {
    const resp = await fetch("/api/account/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planSlug, source: "pricing_page" }),
    });
    const data = (await resp.json().catch(() => null)) as { checkoutUrl?: string; url?: string; error?: string } | null;
    const url = data?.checkoutUrl || data?.url;
    if (resp.ok && url) {
      window.location.href = url;
      return;
    }
    if (resp.status === 401) {
      window.location.href = buildWindseedGoogleLoginUrl(PRODUCT_ID, WINDSEED_ORIGIN, PROD_ORIGIN, window.location.href);
      return;
    }
    setErr(data?.error || "Unable to open checkout. Please try again.");
  } catch {
    setErr("Network error. Please try again.");
  }
}

export function PricingPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [err, setErr] = useState("");
  useEffect(() => { trackEvent("pricing_view", { locale }); }, [locale]);

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{m.pricingPageTitle}</h1>
        <p>{m.pricingPageSub}</p>
      </section>

      {err && <div className="rs-disclaimer-bar" style={{ marginTop: 0, marginBottom: 18, color: "var(--rs-clay-ink)", background: "var(--rs-clay-tint)" }}>{err}</div>}

      <div className="rs-two-col">
        <div className="rs-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span className="rs-badge rs-badge-sage" style={{ width: "fit-content" }}>{m.proHighlight}</span>
          <h2 style={{ fontSize: 26 }}>{m.proTitle}</h2>
          <div className="rs-range-value">{m.proPrice} <span style={{ fontSize: 14, color: "var(--rs-ink-muted)", fontWeight: 400 }}>{m.proOnce}</span></div>
          <p style={{ margin: 0, color: "var(--rs-ink-muted)" }}>{m.proDesc}</p>
          <ul style={{ margin: "4px 0 8px", paddingLeft: 20, lineHeight: 1.7 }}>
            <li>{m.proBullet1}</li>
            <li>{m.proBullet2}</li>
            <li>{m.proBullet3}</li>
            <li>{m.proBullet4}</li>
          </ul>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
            <button type="button" className="rs-btn-primary" onClick={() => startCheckout("pro", setErr)}>{m.proBuyBtn}</button>
            <a href="/api/export/workbook?mode=sample" className="rs-btn-secondary">{m.downloadSample}</a>
          </div>
        </div>

        <div className="rs-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span className="rs-badge rs-badge-clay" style={{ width: "fit-content" }}>{m.featuredHighlight}</span>
          <h2 style={{ fontSize: 26 }}>{m.featuredTitle}</h2>
          <div className="rs-range-value">{m.featuredPrice} <span style={{ fontSize: 14, color: "var(--rs-ink-muted)", fontWeight: 400 }}>{m.featuredOnce}</span></div>
          <p style={{ margin: 0, color: "var(--rs-ink-muted)" }}>{m.featuredDesc}</p>
          <ul style={{ margin: "4px 0 8px", paddingLeft: 20, lineHeight: 1.7 }}>
            <li>{m.featuredBullet1}</li>
            <li>{m.featuredBullet2}</li>
            <li>{m.featuredBullet3}</li>
            <li>{m.featuredBullet4}</li>
          </ul>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
            <button type="button" className="rs-btn-primary" onClick={() => startCheckout("featured", setErr)}>{m.featuredBuyBtn}</button>
            <a href={localizePath("/submit", locale)} className="rs-btn-secondary">{m.navSubmit}</a>
          </div>
        </div>
      </div>
      <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>
    </div>
  );
}

export function ExportPage({ m }: { locale: SiteLocale; m: Messages }) {
  const [doors, setDoors] = useState(DEFAULT_INPUTS.doors);
  const [strUnits, setStrUnits] = useState(DEFAULT_INPUTS.strUnits);
  const [hoaUnits, setHoaUnits] = useState(DEFAULT_INPUTS.hoaUnits);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [overview, setOverview] = useState<AccountOverview>({ loggedIn: false });
  const [err, setErr] = useState("");
  const { account } = useRentStiltAccount();
  const done = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("checkout") === "done";

  useEffect(() => {
    if (account.loading) return;
    setOverview({ loggedIn: account.loggedIn, email: account.email || undefined, active: account.active });
  }, [account.loading, account.loggedIn, account.email, account.active]);

  const qs = `doors=${doors}&strUnits=${strUnits}&hoaUnits=${hoaUnits}&cycle=${cycle}`;

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{m.exportPageTitle}</h1>
        <p>{m.exportPageSub}</p>
      </section>

      {done && <div className="rs-panel" style={{ marginBottom: 18, background: "var(--rs-sage-tint)", color: "var(--rs-sage-ink)" }}>{m.checkoutDoneBanner}</div>}
      {err && <div className="rs-disclaimer-bar" style={{ marginTop: 0, marginBottom: 18, color: "var(--rs-clay-ink)" }}>{err}</div>}

      <div className="rs-panel" style={{ maxWidth: 640 }}>
        <div className="rs-two-col">
          <div className="rs-field">
            <label htmlFor="ex-doors">{m.doorsLabel}</label>
            <input id="ex-doors" type="number" min={1} max={5000} value={doors} onChange={(e) => setDoors(Math.max(1, Number(e.target.value) || 1))} />
          </div>
          <div className="rs-field">
            <label htmlFor="ex-str">{m.strLabel}</label>
            <input id="ex-str" type="number" min={0} max={2000} value={strUnits} onChange={(e) => setStrUnits(Math.max(0, Number(e.target.value) || 0))} />
          </div>
          <div className="rs-field">
            <label htmlFor="ex-hoa">{m.hoaLabel}</label>
            <input id="ex-hoa" type="number" min={0} max={10000} value={hoaUnits} onChange={(e) => setHoaUnits(Math.max(0, Number(e.target.value) || 0))} />
          </div>
          <div className="rs-field">
            <label htmlFor="ex-cycle">{m.cycleLabel}</label>
            <div className="rs-select-wrap" style={{ width: "100%" }}>
              <select id="ex-cycle" style={{ width: "100%" }} value={cycle} onChange={(e) => setCycle(e.target.value as "annual" | "monthly")}>
                <option value="annual">{m.cycleAnnual}</option>
                <option value="monthly">{m.cycleMonthly}</option>
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </div>
          </div>
        </div>

        <p style={{ fontSize: 13, color: "var(--rs-ink-muted)", marginBottom: 16 }}>
          {overview.active ? m.accountProActive : m.signInRequiredExport}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {overview.active ? (
            <a href={`/api/export/workbook?mode=pro&${qs}`} className="rs-btn-primary" onClick={() => trackEvent("export_download")}>
              {m.proTitle} (Excel)
            </a>
          ) : (
            <button type="button" className="rs-btn-primary" onClick={() => startCheckout("pro", setErr)}>
              {m.proBuyBtn}
            </button>
          )}
          <a href={`/api/export/workbook?mode=sample&${qs}`} className="rs-btn-secondary" onClick={() => trackEvent("sample_download")}>
            {m.downloadSample}
          </a>
        </div>
      </div>
      <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>
    </div>
  );
}

export function SubmitPage({ m }: { locale: SiteLocale; m: Messages }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [cat, setCat] = useState<CategorySlug>("pms-residential");
  const [pricingModel, setPricingModel] = useState<"commercial" | "freemium" | "oss" | "quote">("commercial");
  const [startingPrice, setStartingPrice] = useState("");
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [tier, setTier] = useState<"free" | "featured">("free");
  const [statusMsg, setStatusMsg] = useState("");
  const [isErr, setIsErr] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    setIsErr(false);
    try {
      const resp = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolName: name, website, category: cat, pricingModel, startingPrice, contactEmail: email, summary, tier }),
      });
      const data = (await resp.json().catch(() => null)) as { ok?: boolean; id?: string } | null;
      if (resp.ok && data?.id) {
        setStatusMsg(m.submitSuccess.replace("{id}", data.id));
        trackEvent("vendor_submitted", { tier });
        setName(""); setWebsite(""); setStartingPrice(""); setSummary("");
      } else {
        setIsErr(true); setStatusMsg(m.submitError);
      }
    } catch {
      setIsErr(true); setStatusMsg(m.submitError);
    }
  }

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{m.submitPageTitle}</h1>
        <p>{m.submitPageSub}</p>
      </section>
      <form className="rs-panel" style={{ maxWidth: 640 }} onSubmit={onSubmit}>
        <div className="rs-field">
          <label htmlFor="sub-name">{m.submitName}</label>
          <input id="sub-name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="rs-field">
          <label htmlFor="sub-web">{m.submitWebsite}</label>
          <input id="sub-web" required type="url" placeholder="https://yourplatform.com" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <div className="rs-two-col">
          <div className="rs-field">
            <label htmlFor="sub-cat">{m.submitCategory}</label>
            <div className="rs-select-wrap" style={{ width: "100%" }}>
              <select id="sub-cat" value={cat} onChange={(e) => setCat(e.target.value as CategorySlug)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.en}</option>)}
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </div>
          </div>
          <div className="rs-field">
            <label htmlFor="sub-model">{m.submitPricingModel}</label>
            <div className="rs-select-wrap" style={{ width: "100%" }}>
              <select id="sub-model" value={pricingModel} onChange={(e) => setPricingModel(e.target.value as typeof pricingModel)}>
                <option value="commercial">Commercial</option>
                <option value="freemium">Freemium</option>
                <option value="oss">Open Source</option>
                <option value="quote">Custom Quote</option>
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="rs-two-col">
          <div className="rs-field">
            <label htmlFor="sub-price">{m.submitStartingPrice}</label>
            <input id="sub-price" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} placeholder="$49/mo" />
          </div>
          <div className="rs-field">
            <label htmlFor="sub-email">{m.submitEmail}</label>
            <input id="sub-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="rs-field">
          <label htmlFor="sub-sum">{m.submitSummary}</label>
          <textarea id="sub-sum" required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div className="rs-field">
          <label htmlFor="sub-tier">{m.featuredTitle}</label>
          <div className="rs-select-wrap" style={{ width: "100%" }}>
            <select id="sub-tier" value={tier} onChange={(e) => setTier(e.target.value as "free" | "featured")}>
              <option value="free">{m.submitTierFree}</option>
              <option value="featured">{m.submitTierFeatured}</option>
            </select>
            <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </div>
        </div>
        <button type="submit" className="rs-btn-primary">{m.submitBtn}</button>
        {statusMsg && (
          <p style={{ marginTop: 14, color: isErr ? "var(--rs-clay-ink)" : "var(--rs-sage-ink)", fontWeight: 600 }}>
            {statusMsg}
          </p>
        )}
      </form>
    </div>
  );
}

export function AccountPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [overview, setOverview] = useState<AccountOverview | null>(null);
  const [presets, setPresets] = useState<SavedPreset[]>([]);
  const { account } = useRentStiltAccount();

  useEffect(() => {
    if (account.loading) return;
    setOverview({ loggedIn: account.loggedIn, email: account.email || undefined, active: account.active });
    fetch("/api/presets").then((r) => (r.ok ? r.json() : { presets: [] })).then((raw) => setPresets((raw as { presets?: SavedPreset[] }).presets || [])).catch(() => {});
  }, [account.loading, account.loggedIn, account.email, account.active]);

  async function signOut() {
    await fetch("/api/account/logout", { method: "POST" });
    setOverview({ loggedIn: false });
    setPresets([]);
  }

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{m.accountTitle}</h1>
        <p>{overview?.loggedIn ? overview.email || m.accountProActive : m.accountSignedOut}</p>
      </section>

      <div className="rs-panel" style={{ maxWidth: 640, marginBottom: 24 }}>
        {!overview?.loggedIn ? (
          <a href={buildWindseedGoogleLoginUrl(PRODUCT_ID, WINDSEED_ORIGIN, PROD_ORIGIN, `${PROD_ORIGIN}${localizePath("/account", locale)}`)} className="rs-btn-primary">
            {m.accountSignIn}
          </a>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div>
              <strong>{overview.email}</strong>
              <div style={{ fontSize: 13, color: "var(--rs-ink-muted)" }}>
                {overview.active ? m.accountProActive : m.accountProMissing}
              </div>
            </div>
            <button type="button" className="rs-btn-secondary" onClick={signOut}>{m.accountSignOut}</button>
          </div>
        )}
      </div>

      <div className="rs-panel" style={{ maxWidth: 640 }}>
        <h2 style={{ fontSize: 20, marginBottom: 12 }}>{m.savedPresetsHeading}</h2>
        {presets.length === 0 ? (
          <p style={{ margin: 0, color: "var(--rs-ink-muted)" }}>{m.noPresetsYet}</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {presets.map((p) => (
              <li key={p.id} style={{ marginBottom: 6 }}>
                <strong>{p.label}</strong> — {p.doors} doors, {p.strUnits} STR, {p.hoaUnits} HOA ({p.cycle})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function LegalPage({ m, kind }: { locale: SiteLocale; m: Messages; kind: "privacy" | "terms" | "refund" | "media-credits" }) {
  const titles = {
    privacy: m.privacyTitle,
    terms: m.termsTitle,
    refund: m.refundTitle,
    "media-credits": m.creditsTitle,
  };
  const body: Record<typeof kind, string[]> = {
    privacy: [
      "RentStilt stores only what is needed to deliver account sign-in, saved portfolio presets, vendor submissions, and aggregate human traffic counts.",
      "Payment processing is handled directly by Dodo Payments via Windseed. RentStilt never receives or stores full payment card details.",
    ],
    terms: [
      m.disclaimerShort,
      "Published rate cards reflect official public USD pricing pages checked on 2026-12-25. Vendors may change pricing without notice; always verify current contracts before signing.",
    ],
    refund: [
      "If a downloaded Excel workbook is corrupted or inaccessible, contact support within 14 days for a prompt replacement or refund review.",
      "Priority vendor review fees cover manual editorial verification of submitted pricing and links; accepted listings keep their permanent dofollow official link.",
    ],
    "media-credits": [
      "Product logos and homepage preview thumbnails are fetched directly from each listed vendor's public website or verified GitHub repository for factual identification inside comparison listings.",
      "All trademarks belong to their respective owners. Request updates or removals via the vendor submission form.",
    ],
  };
  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{titles[kind]}</h1>
      </section>
      <div className="rs-panel" style={{ maxWidth: 740 }}>
        {body[kind].map((p, i) => <p key={i} style={{ lineHeight: 1.7 }}>{p}</p>)}
      </div>
    </div>
  );
}
