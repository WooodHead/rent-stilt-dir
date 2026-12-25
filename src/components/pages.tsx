import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import {
  DEFAULT_INPUTS,
  bySlug,
  estimateMonthlyCost,
  items,
  safeExternalHref,
  type PortfolioInputs,
} from "../lib/catalog";
import type { GuideDoc } from "../lib/guides";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatCurrency, formatPortfolioScale, formatUnitLabel } from "../lib/labels";

function parseInputs(sp?: { doors?: string; strUnits?: string; hoaUnits?: string; cycle?: string }): PortfolioInputs {
  const num = (v: string | undefined, fb: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : fb;
  };
  return {
    doors: Math.max(1, num(sp?.doors, DEFAULT_INPUTS.doors)),
    strUnits: num(sp?.strUnits, DEFAULT_INPUTS.strUnits),
    hoaUnits: num(sp?.hoaUnits, DEFAULT_INPUTS.hoaUnits),
    cycle: sp?.cycle === "monthly" ? "monthly" : "annual",
  };
}

export function ComparePage({
  locale,
  m,
  pairSlug,
  searchParams,
}: {
  locale: SiteLocale;
  m: Messages;
  pairSlug?: string;
  searchParams?: { tools?: string; doors?: string; strUnits?: string; hoaUnits?: string; cycle?: string };
}) {
  const href = (p: string) => localizePath(p, locale);
  const inputs = parseInputs(searchParams);

  let selectedSlugs: string[] = [];
  let pairTitle = m.comparePageTitle;
  if (pairSlug) {
    const found = COMPARE_PAIRS.find((p) => p.slug === pairSlug);
    if (found) {
      selectedSlugs = [found.a, found.b];
      pairTitle = found.title;
    }
  } else if (searchParams?.tools) {
    selectedSlugs = searchParams.tools.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  }

  const chosen = selectedSlugs.map((s) => bySlug.get(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <a href={href("/")} className="rs-text-link" style={{ display: "inline-block", marginBottom: 12 }}>
          ← {m.backToDir}
        </a>
        <h1>{pairTitle}</h1>
        <p>{m.comparePageSub}</p>
      </section>

      {chosen.length >= 2 && (
        <div className="rs-table-wrap" style={{ marginBottom: 32 }}>
          <table className="rs-table">
            <thead>
              <tr>
                <th>Field</th>
                {chosen.map((it) => (
                  <th key={it.slug}>{it.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{m.colCategory}</strong></td>
                {chosen.map((it) => <td key={it.slug}>{it.cat}</td>)}
              </tr>
              <tr>
                <td><strong>{m.colModel}</strong></td>
                {chosen.map((it) => <td key={it.slug}>{it.model === "oss" ? it.license || "OSS" : it.rate ? m.badgeVerified : m.badgeQuote}</td>)}
              </tr>
              <tr>
                <td><strong>{m.tableUnitHeader}</strong></td>
                {chosen.map((it) => <td key={it.slug}>{it.rate ? formatUnitLabel(it.rate.unit, m) : m.customQuoteShort}</td>)}
              </tr>
              <tr>
                <td><strong>{m.colRate}</strong></td>
                {chosen.map((it) => (
                  <td key={it.slug} className="rs-mono">
                    {it.rate ? (it.rate.unit === "open_source" ? "$0" : formatCurrency(inputs.cycle === "annual" ? it.rate.annualMonthly : it.rate.monthlyRate)) : m.customQuoteShort}
                  </td>
                ))}
              </tr>
              <tr>
                <td><strong>{m.colEstMo}</strong> ({formatPortfolioScale(inputs.doors, inputs.strUnits, inputs.hoaUnits, locale)})</td>
                {chosen.map((it) => {
                  const est = estimateMonthlyCost(it, inputs);
                  return (
                    <td key={it.slug} className="rs-mono" style={{ fontWeight: 700, color: "var(--rs-ink)" }}>
                      {it.model === "oss" ? "$0" : est !== null ? formatCurrency(est) : m.customQuoteShort}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td><strong>{m.officialPricing}</strong></td>
                {chosen.map((it) => (
                  <td key={it.slug}>
                    <a href={safeExternalHref(it.pricingUrl || it.url)} target="_blank" rel="nofollow noopener" className="rs-text-link">
                      {m.visitSite} →
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {chosen.length < 2 && !pairSlug && (
        <div className="rs-panel" style={{ marginBottom: 24 }}>{m.noComparePair}</div>
      )}

      <div className="rs-three-col">
        {COMPARE_PAIRS.map((p) => (
          <a key={p.slug} href={href(`/compare/${p.slug}`)} className="rs-oss-item">
            <strong style={{ color: "var(--rs-ink)", fontSize: 15 }}>{p.title}</strong>
            <span style={{ fontSize: 13, color: "var(--rs-ink-muted)" }}>{p.summary}</span>
            <span className="rs-text-link" style={{ marginTop: "auto" }}>{m.openCompare} →</span>
          </a>
        ))}
      </div>
      <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>
    </div>
  );
}

export function BudgetPage({ locale, m, scenarioSlug }: { locale: SiteLocale; m: Messages; scenarioSlug?: string }) {
  const href = (p: string) => localizePath(p, locale);
  const active = scenarioSlug ? BUDGET_SCENARIOS.find((s) => s.slug === scenarioSlug) : null;
  const isZh = locale === "zh" || locale === "zh-tw";

  if (active) {
    const inp: PortfolioInputs = { doors: active.doors, strUnits: active.strUnits, hoaUnits: active.hoaUnits, cycle: active.cycle };
    const matched = items
      .filter((it) => it.rate && (active.category === "all" || it.cat === active.category))
      .map((it) => ({ it, est: estimateMonthlyCost(it, inp) ?? 0 }))
      .sort((a, b) => a.est - b.est);
    return (
      <div className="rs-container">
        <section className="rs-page-hero">
          <a href={href("/budget")} className="rs-text-link" style={{ display: "inline-block", marginBottom: 12 }}>
            ← {m.budgetPageTitle}
          </a>
          <h1>{isZh ? active.titleZh : active.titleEn}</h1>
          <p>{formatPortfolioScale(active.doors, active.strUnits, active.hoaUnits, locale)} · {active.cycle}</p>
        </section>
        <div className="rs-table-wrap">
          <table className="rs-table">
            <thead>
              <tr>
                <th>{m.colPlatform}</th>
                <th>{m.colCategory}</th>
                <th>{m.tableUnitHeader}</th>
                <th>{m.colEstMo}</th>
                <th>{m.perYearShort}</th>
              </tr>
            </thead>
            <tbody>
              {matched.map(({ it, est }) => (
                <tr key={it.slug}>
                  <td><a href={href(`/tools/${it.slug}`)} className="rs-text-link">{it.name}</a></td>
                  <td>{it.cat}</td>
                  <td>{it.rate ? formatUnitLabel(it.rate.unit, m) : "—"}</td>
                  <td className="rs-mono" style={{ fontWeight: 600 }}>{formatCurrency(est)}</td>
                  <td className="rs-mono">{formatCurrency(est * 12)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 20 }}>
          <a href={`/api/export/workbook?mode=sample&doors=${active.doors}&strUnits=${active.strUnits}&hoaUnits=${active.hoaUnits}&cycle=${active.cycle}`} className="rs-btn-secondary">
            {m.downloadSample}
          </a>
        </div>
        <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>
      </div>
    );
  }

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{m.budgetPageTitle}</h1>
        <p>{m.budgetPageSub}</p>
      </section>
      <div className="rs-three-col">
        {BUDGET_SCENARIOS.map((sc) => (
          <a key={sc.slug} href={href(`/budget/${sc.slug}`)} className="rs-oss-item">
            <strong style={{ color: "var(--rs-ink)", fontSize: 15 }}>{isZh ? sc.titleZh : sc.titleEn}</strong>
            <span style={{ fontSize: 13, color: "var(--rs-ink-muted)" }}>
              {formatPortfolioScale(sc.doors, sc.strUnits, sc.hoaUnits, locale)}
            </span>
            <span className="rs-text-link" style={{ marginTop: "auto" }}>{m.openScenario} →</span>
          </a>
        ))}
      </div>
      <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>
    </div>
  );
}

export function GuidesPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const href = (p: string) => localizePath(p, locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <h1>{m.guidesPageTitle}</h1>
        <p>{m.guidesPageSub}</p>
        <p style={{ marginTop: 8, fontSize: 13, color: "var(--rs-ink-muted)" }}>{m.guidesBilingualNotice}</p>
      </section>
      <div className="rs-two-col">
        {GUIDES.map((g) => (
          <a key={g.slug} href={href(`/guides/${g.slug}`)} className="rs-panel" style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 10 }}>
            <span className="rs-badge rs-badge-sage" style={{ width: "fit-content" }}>{g.publishedDate}</span>
            <h2 style={{ fontSize: 22 }}>{isZh ? g.titleZh : g.titleEn}</h2>
            <p style={{ margin: 0, color: "var(--rs-ink-muted)", fontSize: 14 }}>{isZh ? g.summaryZh : g.summaryEn}</p>
            <span className="rs-text-link" style={{ marginTop: "auto" }}>{m.readGuide} →</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function GuideDetailPage({ locale, m, slug, initialDoc }: { locale: SiteLocale; m: Messages; slug: string; initialDoc: GuideDoc | null }) {
  const href = (p: string) => localizePath(p, locale);
  if (!initialDoc) {
    return (
      <div className="rs-container" style={{ padding: "64px 24px" }}>
        <div className="rs-panel"><a href={href("/guides")} className="rs-text-link">← {m.guidesPageTitle}</a></div>
      </div>
    );
  }
  return (
    <div className="rs-container">
      <article className="rs-guide-body" style={{ paddingBottom: 24 }}>
        <section className="rs-page-hero">
          <a href={href("/guides")} className="rs-text-link" style={{ display: "inline-block", marginBottom: 12 }}>
            ← {m.guidesPageTitle}
          </a>
          <h1>{initialDoc.title}</h1>
          {initialDoc.subtitle && <p>{initialDoc.subtitle}</p>}
          <p style={{ marginTop: 10, fontSize: 13 }}>{initialDoc.publishedDate}</p>
        </section>

        {initialDoc.disclaimer && (
          <div className="rs-disclaimer-bar" style={{ marginTop: 0, marginBottom: 24 }}>{initialDoc.disclaimer}</div>
        )}

        {initialDoc.sections.map((sec, idx) => (
          <section key={idx}>
            <h2>{sec.heading}</h2>
            {sec.paragraphs?.map((para, pi) => <p key={pi}>{para}</p>)}
            {sec.bullets && (
              <ul>{sec.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>
            )}
            {sec.table && (
              <div className="rs-table-wrap" style={{ margin: "18px 0" }}>
                <table className="rs-table">
                  <thead>
                    <tr>{sec.table.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, ri) => (
                      <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        {initialDoc.faqs && initialDoc.faqs.length > 0 && (
          <section style={{ marginTop: 34 }}>
            <h2>{m.faqHeading}</h2>
            {initialDoc.faqs.map((fq, fi) => (
              <div key={fi} className="rs-faq-item">
                <h3>{fq.q}</h3>
                <p>{fq.a}</p>
              </div>
            ))}
          </section>
        )}

        {initialDoc.sources && initialDoc.sources.length > 0 && (
          <section style={{ marginTop: 34 }}>
            <h2>{m.sourcesHeading}</h2>
            <ul>
              {initialDoc.sources.map((src, si) => (
                <li key={si}>
                  <a href={safeExternalHref(src.url)} target="_blank" rel="nofollow noopener" className="rs-text-link">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}

export function ToolDetailPage({ locale, m, slug }: { locale: SiteLocale; m: Messages; slug: string }) {
  const href = (p: string) => localizePath(p, locale);
  const it = bySlug.get(slug);
  if (!it) {
    return (
      <div className="rs-container" style={{ padding: "64px 24px" }}>
        <div className="rs-panel"><a href={href("/")} className="rs-text-link">← {m.backToDir}</a></div>
      </div>
    );
  }
  const related = items.filter((x) => x.cat === it.cat && x.slug !== it.slug).slice(0, 6);
  const est = estimateMonthlyCost(it, DEFAULT_INPUTS);

  return (
    <div className="rs-container">
      <section className="rs-page-hero">
        <a href={href("/")} className="rs-text-link" style={{ display: "inline-block", marginBottom: 14 }}>
          ← {m.backToDir}
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
          <img src={`/media/items/logos/${it.slug}.png`} alt={`${it.name} logo`} className="rs-logo" width={48} height={48} />
          <div>
            <h1>{it.name}</h1>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <span className="rs-badge rs-badge-neutral">{it.cat}</span>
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
        <p>{it.desc}</p>
      </section>

      <div className="rs-two-col" style={{ marginBottom: 32 }}>
        <div className="rs-panel">
          <img src={`/media/items/previews/${it.slug}.jpg`} alt={`${it.name} homepage`} className="rs-preview-img" width={640} height={380} />
        </div>
        <div className="rs-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>{m.detailHighlights}</h2>
          {it.model === "oss" ? (
            <>
              <div className="rs-range-value">$0 / mo</div>
              <p style={{ margin: 0, color: "var(--rs-ink-muted)" }}>{m.detailOssNote}</p>
              <div style={{ fontSize: 14 }}>
                <strong>{m.toolLicenseLabel}:</strong> {it.license || "OSS"} · <strong>{m.toolStarsLabel}:</strong> {(it.stars || 0).toLocaleString("en-US")}
              </div>
            </>
          ) : it.rate ? (
            <>
              <div className="rs-range-value">
                {formatCurrency(it.rate.annualMonthly)} <span style={{ fontSize: 14, fontWeight: 400, color: "var(--rs-ink-muted)" }}>{formatUnitLabel(it.rate.unit, m)}</span>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "var(--rs-ink-muted)" }}>
                <strong>{it.rate.planName}:</strong> {it.rate.note}
              </p>
              {est !== null && (
                <p style={{ margin: 0, fontSize: 13, color: "var(--rs-ink)" }}>
                  {m.toolEstimateNote
                    .replace("{scale}", formatPortfolioScale(DEFAULT_INPUTS.doors, DEFAULT_INPUTS.strUnits, DEFAULT_INPUTS.hoaUnits, locale))
                    .replace("{cycle}", m.cycleAnnual)}{" "}
                  <strong className="rs-mono">{formatCurrency(est)}{m.perMonthShort}</strong>
                </p>
              )}
              <div style={{ fontSize: 13, color: "var(--rs-ink-muted)" }}>
                {m.toolVerifiedLabel}: {it.rate.verifiedDate}
              </div>
            </>
          ) : (
            <p style={{ margin: 0, color: "var(--rs-ink-muted)" }}>{m.detailNoRate}</p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto", paddingTop: 10 }}>
            <a href={safeExternalHref(it.pricingUrl || it.url)} target="_blank" rel="nofollow noopener" className="rs-btn-primary">
              {it.rate ? m.officialPricing : m.visitSite}
            </a>
            <a href={href(`/submit?slug=${encodeURIComponent(it.slug)}`)} className="rs-btn-secondary">
              {m.detailClaimCta}
            </a>
          </div>
        </div>
      </div>

      <section className="rs-section" style={{ paddingTop: 12 }}>
        <h2 style={{ fontSize: 22, marginBottom: 14 }}>{m.toolRelatedTitle}</h2>
        <div className="rs-three-col">
          {related.map((r) => (
            <a key={r.slug} href={href(`/tools/${r.slug}`)} className="rs-oss-item">
              <strong style={{ color: "var(--rs-ink)" }}>{r.name}</strong>
              <span style={{ fontSize: 13, color: "var(--rs-ink-muted)" }}>{r.desc.slice(0, 96)}</span>
            </a>
          ))}
        </div>
      </section>
      <div className="rs-disclaimer-bar">{m.disclaimerShort}</div>
    </div>
  );
}
