import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  DEFAULT_INPUTS,
  categoryCounts,
  estimateMonthlyCost,
  items,
  portfolioCostRange,
  safeExternalHref,
  type CategorySlug,
  type PortfolioInputs,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatCurrency, formatUnitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import type { DiscoveredRepo } from "../worker/discovery";

const DOOR_STEPS = [10, 25, 50, 100, 250, 500];

export function DirectoryPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [inputs, setInputs] = useState<PortfolioInputs>(DEFAULT_INPUTS);
  const [cat, setCat] = useState<CategorySlug | "all">("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "priced" | "oss" | "quote">("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recommended" | "low" | "high" | "name" | "stars">("recommended");
  const [viewMode, setViewMode] = useState<"folio" | "ledger">("folio");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [presetMsg, setPresetMsg] = useState("");
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit", { locale });
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const d = raw as { items?: DiscoveredRepo[] } | null;
        if (d?.items?.length) setDiscovered(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, [locale]);

  const counts = useMemo(() => categoryCounts(), []);
  const range = useMemo(
    () => portfolioCostRange({ ...inputs, mix: cat }),
    [inputs, cat],
  );

  const catLabel = (slug: CategorySlug) => {
    switch (slug) {
      case "pms-residential": return m.catPms;
      case "leasing-screening": return m.catLeasing;
      case "short-term-rental": return m.catStr;
      case "hoa-community": return m.catHoa;
      case "commercial-cre": return m.catCre;
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (priceFilter === "priced" && !(it.rate && it.model !== "oss")) return false;
      if (priceFilter === "oss" && it.model !== "oss") return false;
      if (priceFilter === "quote" && it.model !== "quote") return false;
      if (q) {
        const hay = `${it.name} ${it.desc} ${it.cat} ${it.license || ""} ${it.rate?.planName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const out = [...list];
    out.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "stars") return (b.stars || 0) - (a.stars || 0);
      if (sortBy === "low" || sortBy === "high") {
        const ca = estimateMonthlyCost(a, inputs);
        const cb = estimateMonthlyCost(b, inputs);
        if (ca === null && cb === null) return a.name.localeCompare(b.name);
        if (ca === null) return 1;
        if (cb === null) return -1;
        return sortBy === "low" ? ca - cb : cb - ca;
      }
      const rank = (x: typeof a) => (x.model !== "oss" && x.rate ? 0 : x.model === "oss" ? 1 : 2);
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      return (b.stars || 0) - (a.stars || 0) || a.name.localeCompare(b.name);
    });
    return out;
  }, [cat, priceFilter, query, sortBy, inputs]);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      trackEvent("compare_added", { slug });
      return [...prev, slug];
    });
  }

  async function handleSavePreset() {
    const label = `${inputs.doors}d / ${inputs.strUnits}str / ${inputs.hoaUnits}hoa`;
    try {
      const resp = await fetch("/api/presets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          doors: inputs.doors,
          strUnits: inputs.strUnits,
          hoaUnits: inputs.hoaUnits,
          cycle: inputs.cycle,
        }),
      });
      if (resp.ok) {
        setPresetMsg(m.presetSaved);
        trackEvent("budget_saved", { doors: inputs.doors });
      } else {
        localStorage.setItem("rs_preset", JSON.stringify({ ...inputs, label }));
        setPresetMsg(m.presetsLocalHint);
      }
    } catch {
      localStorage.setItem("rs_preset", JSON.stringify({ ...inputs, label }));
      setPresetMsg(m.presetsLocalHint);
    }
    setTimeout(() => setPresetMsg(""), 3500);
  }

  const href = (p: string) => localizePath(p, locale);
  const sampleHref = `/api/export/workbook?mode=sample&doors=${inputs.doors}&strUnits=${inputs.strUnits}&hoaUnits=${inputs.hoaUnits}&cycle=${inputs.cycle}`;
  const compareHref = `${href("/compare")}?tools=${encodeURIComponent(compareSlugs.join(","))}&doors=${inputs.doors}&strUnits=${inputs.strUnits}&hoaUnits=${inputs.hoaUnits}&cycle=${inputs.cycle}`;

  return (
    <div className="rs-container">
      <section className="rs-hero">
        <div className="rs-eyebrow">
          <i className="ri-verified-badge-line" aria-hidden="true" />
          <span>{m.heroEyebrow.replace("{count}", String(items.length))}</span>
        </div>
        <h1>{m.heroTitle}</h1>
        <p className="rs-hero-sub">{m.heroSubtitle}</p>

        <div className="rs-ledger-strip" role="region" aria-label={m.doorsLabel}>
          <div>
            <div className="rs-strip-label">
              <span>{m.doorsLabel}</span>
              <span>{m.stepDoorsHint}</span>
            </div>
            <div className="rs-door-row">
              <input
                type="number"
                className="rs-door-input"
                aria-label={m.doorsLabel}
                min={1}
                max={5000}
                value={inputs.doors}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    doors: Math.max(1, Math.min(5000, Number(e.target.value) || 1)),
                  }))
                }
              />
              {DOOR_STEPS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="rs-pill-step"
                  data-active={inputs.doors === n ? "true" : "false"}
                  onClick={() => setInputs((prev) => ({ ...prev, doors: n }))}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="rs-sub-units">
            <div className="rs-mini-field">
              <label htmlFor="rs-str-input">{m.strLabel}</label>
              <input
                id="rs-str-input"
                type="number"
                min={0}
                max={2000}
                value={inputs.strUnits}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    strUnits: Math.max(0, Math.min(2000, Number(e.target.value) || 0)),
                  }))
                }
              />
            </div>
            <div className="rs-mini-field">
              <label htmlFor="rs-hoa-input">{m.hoaLabel}</label>
              <input
                id="rs-hoa-input"
                type="number"
                min={0}
                max={10000}
                value={inputs.hoaUnits}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    hoaUnits: Math.max(0, Math.min(10000, Number(e.target.value) || 0)),
                  }))
                }
              />
            </div>
          </div>

          <div className="rs-strip-summary">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--rs-ink-muted)" }}>{m.estRangeLabel}</span>
              <div className="rs-cycle-toggle" role="group" aria-label={m.cycleLabel}>
                <button
                  type="button"
                  className="rs-cycle-btn"
                  data-active={inputs.cycle === "annual" ? "true" : "false"}
                  onClick={() => setInputs((prev) => ({ ...prev, cycle: "annual" }))}
                >
                  {m.cycleAnnual}
                </button>
                <button
                  type="button"
                  className="rs-cycle-btn"
                  data-active={inputs.cycle === "monthly" ? "true" : "false"}
                  onClick={() => setInputs((prev) => ({ ...prev, cycle: "monthly" }))}
                >
                  {m.cycleMonthly}
                </button>
              </div>
            </div>
            <div className="rs-range-value">
              {range.count > 0 ? `${formatCurrency(range.low)} – ${formatCurrency(range.high)}` : "—"}
            </div>
            <div className="rs-range-meta">
              {m.pricedCountLabel.replace("{count}", String(range.count))} · {m.billingAnnualSave}
            </div>
            <div className="rs-strip-actions">
              <button type="button" className="rs-btn-secondary" onClick={handleSavePreset}>
                <i className="ri-bookmark-line" aria-hidden="true" />
                <span>{presetMsg || m.savePreset}</span>
              </button>
              <a href={href("/export")} className="rs-btn-primary">
                <i className="ri-file-excel-2-line" aria-hidden="true" />
                <span>{m.workbookCta}</span>
              </a>
              <a href={sampleHref} className="rs-btn-ghost" onClick={() => trackEvent("sample_download")}>
                {m.downloadSample}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="rs-cat-tabs" role="tablist" aria-label={m.mixLabel}>
        <button
          type="button"
          role="tab"
          aria-selected={cat === "all"}
          className="rs-cat-tab"
          data-active={cat === "all" ? "true" : "false"}
          onClick={() => setCat("all")}
        >
          <span>{m.allCategories}</span>
          <span className="rs-tab-count">{counts.all}</span>
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            role="tab"
            aria-selected={cat === c.slug}
            className="rs-cat-tab"
            data-active={cat === c.slug ? "true" : "false"}
            onClick={() => setCat(c.slug)}
          >
            <span>{catLabel(c.slug)}</span>
            <span className="rs-tab-count">{counts[c.slug]}</span>
          </button>
        ))}
      </div>

      <div className="rs-toolbar">
        <div className="rs-search-wrap">
          <i className="ri-search-line" aria-hidden="true" />
          <input
            type="search"
            className="rs-search-input"
            placeholder={m.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={m.searchPlaceholder}
          />
        </div>

        <div className="rs-toolbar-right">
          <div className="rs-select-wrap">
            <select
              aria-label={m.colModel}
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}
            >
              <option value="all">{m.filterAll}</option>
              <option value="priced">{m.filterPriced}</option>
              <option value="oss">{m.filterOss}</option>
              <option value="quote">{m.filterQuote}</option>
            </select>
            <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </div>

          <div className="rs-select-wrap">
            <select
              aria-label={m.sortRecommended}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            >
              <option value="recommended">{m.sortRecommended}</option>
              <option value="low">{m.sortCostLow}</option>
              <option value="high">{m.sortCostHigh}</option>
              <option value="name">{m.sortName}</option>
              <option value="stars">{m.sortStars}</option>
            </select>
            <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </div>

          <div className="rs-view-switch" role="group">
            <button
              type="button"
              className="rs-view-btn"
              data-active={viewMode === "folio" ? "true" : "false"}
              onClick={() => setViewMode("folio")}
            >
              <i className="ri-layout-grid-line" aria-hidden="true" />
              <span>{m.viewFolio}</span>
            </button>
            <button
              type="button"
              className="rs-view-btn"
              data-active={viewMode === "ledger" ? "true" : "false"}
              onClick={() => setViewMode("ledger")}
            >
              <i className="ri-table-line" aria-hidden="true" />
              <span>{m.viewLedger}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="rs-results-meta">
        <span>
          {m.showingCount
            .replace("{shown}", String(filtered.length))
            .replace("{total}", String(items.length))}
        </span>
        {(query || priceFilter !== "all" || cat !== "all") && (
          <button
            type="button"
            className="rs-btn-ghost"
            onClick={() => { setQuery(""); setPriceFilter("all"); setCat("all"); }}
          >
            {m.resetFilters}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rs-empty">
          <p>{m.emptyResults}</p>
          <button
            type="button"
            className="rs-btn-secondary"
            onClick={() => { setQuery(""); setPriceFilter("all"); setCat("all"); }}
          >
            {m.resetFilters}
          </button>
        </div>
      ) : viewMode === "folio" ? (
        <>
        <div className="rs-folio-grid">
          {(showAll || query.trim() || priceFilter !== "all" || cat !== "all" ? filtered : filtered.slice(0, 48)).map((it) => {
            const est = estimateMonthlyCost(it, inputs);
            const isChecked = compareSlugs.includes(it.slug);
            return (
              <article key={it.slug} className="rs-folio-card">
                <div className="rs-folio-top">
                  <div className="rs-folio-id">
                    <img
                      src={`/media/items/logos/${it.slug}.png`}
                      alt={`${it.name} logo`}
                      className="rs-logo"
                      width={40}
                      height={40}
                      loading="eager"
                    />
                    <div style={{ minWidth: 0 }}>
                      <a href={href(`/tools/${it.slug}`)} className="rs-folio-title">
                        {it.name}
                      </a>
                      <div className="rs-folio-badges">
                        <span className="rs-badge rs-badge-neutral">{catLabel(it.cat)}</span>
                        {it.model === "oss" ? (
                          <span className="rs-badge rs-badge-sage">{it.license || m.badgeOss}</span>
                        ) : it.rate ? (
                          <span className="rs-badge rs-badge-sage">{m.badgeVerified}</span>
                        ) : (
                          <span className="rs-badge rs-badge-clay">{m.badgeQuote}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="rs-folio-price">
                    <div className="rs-folio-cost">
                      {it.model === "oss" ? m.freeShort : est !== null ? formatCurrency(est) : m.customQuoteShort}
                    </div>
                    <div className="rs-folio-unit">
                      {it.model === "oss"
                        ? m.ossShort
                        : it.rate
                          ? `${formatUnitLabel(it.rate.unit, m)} · ${m.estMonthlyLabel}`
                          : m.badgeQuote}
                    </div>
                  </div>
                </div>

                <p className="rs-folio-desc">{it.desc}</p>

                <div className="rs-folio-foot">
                  <div className="rs-folio-links">
                    <a href={href(`/tools/${it.slug}`)} className="rs-text-link">{m.viewDetails}</a>
                    <a href={safeExternalHref(it.pricingUrl || it.url)} target="_blank" rel="nofollow noopener" className="rs-text-link" style={{ color: "var(--rs-ink-muted)" }}>
                      {it.rate ? m.officialPricing : m.visitSite}
                    </a>
                  </div>
                  <label className="rs-compare-chk">
                    <input type="checkbox" checked={isChecked} onChange={() => toggleCompare(it.slug)} />
                    <span>{m.compareToggle}</span>
                  </label>
                </div>
              </article>
            );
          })}
        </div>
        {!showAll && !query.trim() && priceFilter === "all" && cat === "all" && filtered.length > 48 && (
          <div style={{ textAlign: "center", marginTop: 22 }}>
            <button type="button" className="rs-btn-secondary" onClick={() => setShowAll(true)}>
              {locale === "zh" || locale === "zh-tw"
                ? `展开全部 ${filtered.length} 款平台`
                : `Show all ${filtered.length} platforms`}
            </button>
          </div>
        )}
        </>
      ) : (
        <div className="rs-table-wrap">
          <table className="rs-table">
            <thead>
              <tr>
                <th>{m.colPlatform}</th>
                <th>{m.colCategory}</th>
                <th>{m.tableUnitHeader}</th>
                <th>{m.colRate}</th>
                <th>{m.colEstMo}</th>
                <th>{m.colAction}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((it) => {
                const est = estimateMonthlyCost(it, inputs);
                const r = it.rate;
                const published = r
                  ? r.unit === "open_source"
                    ? it.license || "OSS"
                    : `${formatCurrency(inputs.cycle === "annual" ? r.annualMonthly : r.monthlyRate)}`
                  : m.customQuoteShort;
                return (
                  <tr key={it.slug}>
                    <td>
                      <div className="rs-table-brand">
                        <img src={`/media/items/logos/${it.slug}.png`} alt="" width={28} height={28} loading="lazy" />
                        <a href={href(`/tools/${it.slug}`)} className="rs-text-link">{it.name}</a>
                      </div>
                    </td>
                    <td>{catLabel(it.cat)}</td>
                    <td>{r ? formatUnitLabel(r.unit, m) : m.customQuoteShort}</td>
                    <td className="rs-mono">{published}</td>
                    <td className="rs-mono" style={{ fontWeight: 600, color: "var(--rs-ink)" }}>
                      {it.model === "oss" ? "$0" : est !== null ? formatCurrency(est) : "—"}
                    </td>
                    <td>
                      <a href={href(`/tools/${it.slug}`)} className="rs-text-link">{m.viewDetails}</a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {discovered.length > 0 && (
        <section className="rs-section">
          <div className="rs-section-head">
            <div>
              <h2>{m.ossDiscoveryHeading}</h2>
              <p>{m.ossDiscoverySub}</p>
            </div>
          </div>
          <div className="rs-oss-grid">
            {discovered.map((repo) => (
              <a
                key={repo.slug}
                href={safeExternalHref(repo.githubUrl || repo.website)}
                target="_blank"
                rel="nofollow noopener"
                className="rs-oss-item"
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ color: "var(--rs-ink)", fontSize: 15 }}>{repo.name}</strong>
                  <span className="rs-badge rs-badge-sage rs-mono">★ {repo.stars.toLocaleString("en-US")}</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--rs-ink-muted)", lineHeight: 1.5 }}>
                  {repo.description}
                </span>
                <div style={{ display: "flex", gap: 8, marginTop: "auto", fontSize: 12, color: "var(--rs-ink-muted)" }}>
                  <span>{repo.license}</span>
                  <span>·</span>
                  <span>{repo.sourceUpdatedAt}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>

      {compareSlugs.length > 0 && (
        <div className="rs-compare-dock" role="region" aria-label={m.compareOpen}>
          <span>{m.compareSelected.replace("{count}", String(compareSlugs.length))}</span>
          <a href={compareHref} className="rs-btn-primary" style={{ height: 30, padding: "0 12px" }}>
            {m.compareOpen}
          </a>
        </div>
      )}
    </div>
  );
}
