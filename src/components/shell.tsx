import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LOCALE_DESCRIPTORS,
  SUPPORTED_LOCALES,
  localizePath,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";

export function SiteShell({
  locale,
  barePath,
  searchStr = "",
  m,
  children,
}: {
  locale: SiteLocale;
  barePath: string;
  searchStr?: string;
  m: Messages;
  children: ReactNode;
}) {
  const [langOpen, setLangOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const desc = LOCALE_DESCRIPTORS[locale] || LOCALE_DESCRIPTORS.en;
  const href = (p: string) => localizePath(p, locale);
  const navItems = [
    { path: "/", label: m.navDirectory, active: barePath === "/" || barePath.startsWith("/tools/") },
    { path: "/compare", label: m.navCompare, active: barePath.startsWith("/compare") },
    { path: "/budget", label: m.navBudget, active: barePath.startsWith("/budget") },
    { path: "/guides", label: m.navGuides, active: barePath.startsWith("/guides") },
    { path: "/pricing", label: m.navPricing, active: barePath === "/pricing" || barePath === "/export" },
    { path: "/submit", label: m.navSubmit, active: barePath === "/submit" },
  ];

  return (
    <div className="rs-app">
      <header className="rs-header">
        <div className="rs-header-inner">
          <a href={href("/")} className="rs-brand">
            <span className="rs-monogram" aria-hidden="true">RS</span>
            <span className="rs-brand-name">RentStilt</span>
          </a>

          <nav className="rs-nav" aria-label="Primary">
            {navItems.map((it) => (
              <a
                key={it.path}
                href={href(it.path)}
                className="rs-nav-link"
                data-active={it.active ? "true" : "false"}
              >
                {it.label}
              </a>
            ))}
          </nav>

          <div className="rs-header-actions">
            <div className="rs-lang-wrap" ref={wrapRef}>
              <button
                type="button"
                className="rs-lang-btn"
                aria-expanded={langOpen}
                aria-label={m.langLabel}
                onClick={() => setLangOpen((v) => !v)}
              >
                <i className="ri-global-line" aria-hidden="true" />
                <span>{desc.shortLabel}</span>
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </button>
              {langOpen && (
                <div className="rs-lang-menu" role="menu">
                  {SUPPORTED_LOCALES.map((loc) => {
                    const d = LOCALE_DESCRIPTORS[loc];
                    const target = `${localizePath(barePath, loc)}${searchStr}`;
                    return (
                      <a
                        key={loc}
                        href={target}
                        role="menuitem"
                        className="rs-lang-item"
                        data-active={loc === locale ? "true" : "false"}
                        onClick={() => setLangOpen(false)}
                      >
                        {d.nativeLabel}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
            <a href={href("/account")} className="rs-account-btn" aria-label={m.navAccount}>
              <i className="ri-user-line" aria-hidden="true" />
              <span>{m.navAccount}</span>
            </a>
          </div>
        </div>

        <nav className="rs-mobile-nav" aria-label="Mobile Navigation">
          {navItems.map((it) => (
            <a
              key={it.path}
              href={href(it.path)}
              className="rs-nav-link"
              data-active={it.active ? "true" : "false"}
            >
              {it.label}
            </a>
          ))}
        </nav>
      </header>

      <main>{children}</main>

      <footer className="rs-footer">
        <div className="rs-container">
          <div className="rs-footer-top">
            <div>
              <strong style={{ color: "var(--rs-ink)", fontFamily: "var(--rs-font-display)", fontSize: 16 }}>
                RentStilt
              </strong>
              <span style={{ marginLeft: 10 }}>{m.brandTag} · 2026</span>
            </div>
            <div className="rs-footer-links">
              <a href={href("/compare")}>{m.navCompare}</a>
              <a href={href("/budget")}>{m.navBudget}</a>
              <a href={href("/guides")}>{m.navGuides}</a>
              <a href={href("/pricing")}>{m.navPricing}</a>
              <a href={href("/submit")}>{m.navSubmit}</a>
              <a href={href("/privacy")}>{m.footerPrivacy}</a>
              <a href={href("/terms")}>{m.footerTerms}</a>
              <a href={href("/refund")}>{m.footerRefund}</a>
              <a href={href("/media-credits")}>{m.footerCredits}</a>
            </div>
          </div>

          <p style={{ margin: "0 0 8px", lineHeight: 1.55 }}>{m.disclaimerShort}</p>
          <p style={{ margin: 0 }}>
            {m.footerCrossPromo}{" "}
            <a
              href="https://rentalroidesk.windseed.app"
              target="_blank"
              rel="noopener"
              style={{ color: "var(--rs-ink)", fontWeight: 600 }}
            >
              Rental ROI Desk
            </a>
          </p>

          <div className="rs-footer-locales" aria-label={m.langLabel}>
            {SUPPORTED_LOCALES.map((loc) => (
              <a key={loc} href={`${localizePath(barePath, loc)}${searchStr}`}>
                {LOCALE_DESCRIPTORS[loc].nativeLabel}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
