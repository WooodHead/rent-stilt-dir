import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { getSyncMessages } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";

export function MissingPage({ locale = "en", m }: { locale?: SiteLocale; m?: Messages }) {
  const msg = m || getSyncMessages(locale);
  const home = locale === "en" ? "/" : `/${locale}`;
  return (
    <div className="rs-container" style={{ padding: "72px 24px" }}>
      <div className="rs-panel" style={{ maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
        <h1 style={{ fontSize: 32, marginBottom: 12 }}>404</h1>
        <p style={{ color: "var(--rs-ink-muted)", marginBottom: 22 }}>
          {locale === "zh" || locale === "zh-tw"
            ? "未找到该页面，请返回目录浏览已核验平台。"
            : "This page could not be found. Return to the directory to browse verified platforms."}
        </p>
        <a href={home} className="rs-btn-primary">{msg.backToDir}</a>
      </div>
    </div>
  );
}
