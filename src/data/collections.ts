import type { CategorySlug } from "../lib/catalog";

export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  title: string;
  summary: string;
}

export interface BudgetScenario {
  slug: string;
  titleEn: string;
  titleZh: string;
  category: CategorySlug | "all";
  doors: number;
  strUnits: number;
  hoaUnits: number;
  cycle: "annual" | "monthly";
}

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  publishedDate: string;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "buildium-vs-appfolio", a: "buildium", b: "appfolio", title: "Buildium vs AppFolio", summary: "Flat starter tiers vs per-unit residential & commercial scaling." },
  { slug: "buildium-vs-doorloop", a: "buildium", b: "doorloop", title: "Buildium vs DoorLoop", summary: "Compare Buildium $65/$202/$420 tiers against DoorLoop One at $199/mo." },
  { slug: "appfolio-vs-doorloop", a: "appfolio", b: "doorloop", title: "AppFolio vs DoorLoop", summary: "Per-door Core pricing versus flat 10-unit annual bundles." },
  { slug: "buildium-vs-yardi-breeze", a: "buildium", b: "yardi-breeze", title: "Buildium vs Yardi Breeze", summary: "Tiered monthly fees versus $1/unit/mo with $100 minimum." },
  { slug: "yardi-breeze-vs-propertyware", a: "yardi-breeze", b: "propertyware", title: "Yardi Breeze vs Propertyware", summary: "Both start at $1/unit/mo with $100 vs $250 monthly minimums." },
  { slug: "tenantcloud-vs-turbotenant", a: "tenantcloud", b: "turbotenant", title: "TenantCloud vs TurboTenant", summary: "Free landlord tiers and $12.42/$16.58 annual upgrades compared." },
  { slug: "avail-vs-turbotenant", a: "avail", b: "turbotenant", title: "Avail vs TurboTenant", summary: "Free vs $9/unit Avail pricing compared with TurboTenant flat tiers." },
  { slug: "avail-vs-tenantcloud", a: "avail", b: "tenantcloud", title: "Avail vs TenantCloud", summary: "Per-door pricing vs flat-tier tools for DIY landlords." },
  { slug: "stessa-vs-baselane", a: "stessa", b: "baselane", title: "Stessa vs Baselane", summary: "Cash-flow bookkeeping and landlord banking tiers compared." },
  { slug: "stessa-vs-landlord-studio", a: "stessa", b: "landlord-studio", title: "Stessa vs Landlord Studio", summary: "Small-portfolio accounting plans starting at $12/mo annual." },
  { slug: "baselane-vs-azibo", a: "baselane", b: "azibo", title: "Baselane vs Azibo", summary: "Free ACH rent collection stacks with optional paid automations." },
  { slug: "rentec-direct-vs-managecasa", a: "rentec-direct", b: "managecasa", title: "Rentec Direct vs ManageCasa", summary: "Flat $25/mo starter versus $45–$175/mo growing tiers." },
  { slug: "rentvine-vs-rentpost", a: "rentvine", b: "rentpost", title: "Rentvine vs RentPost", summary: "$1.50/unit entry versus $29 base + $1.00/unit pricing." },
  { slug: "magicdoor-vs-unitconnect", a: "magicdoor", b: "unitconnect", title: "MagicDoor vs UnitConnect", summary: "Per-unit AI-assisted management versus $99/$179/$279 flat bands." },
  { slug: "hemlane-vs-tenantcloud", a: "hemlane", b: "tenantcloud", title: "Hemlane vs TenantCloud", summary: "Coordinated leasing & repair plans vs lower-cost DIY suites." },
  { slug: "rentastic-vs-landlord-studio", a: "rentastic", b: "landlord-studio", title: "Rentastic vs Landlord Studio", summary: "Low-cost accounting options starting at $5 vs $12/mo annual." },
  { slug: "property-meld-vs-showdigs", a: "property-meld", b: "showdigs", title: "Property Meld vs Showdigs", summary: "Maintenance dispatch ($1.50–$2/unit) vs leasing ops ($1.20/unit)." },
  { slug: "tenant-turner-vs-showdigs", a: "tenant-turner", b: "showdigs", title: "Tenant Turner vs Showdigs", summary: "Annual per-door showing schedulers compared at portfolio scale." },
  { slug: "rentspree-vs-leaserunner", a: "rentspree", b: "leaserunner", title: "RentSpree vs Leaserunner", summary: "Applicant-paid screening bundles from $17 to $39.99+/report." },
  { slug: "leadsimple-vs-buildium", a: "leadsimple", b: "buildium", title: "LeadSimple vs Buildium", summary: "Operations CRM at $199/mo (50 doors) vs full PMS pricing." },
  { slug: "hospitable-vs-ownerrez", a: "hospitable", b: "ownerrez", title: "Hospitable vs OwnerRez", summary: "Short-term rental automation bands vs stepped 1–5 property pricing." },
  { slug: "hospitable-vs-guesty", a: "hospitable", b: "guesty", title: "Hospitable vs Guesty", summary: "Fixed band plans vs Guesty starting from $9/listing/mo." },
  { slug: "ownerrez-vs-igms", a: "ownerrez", b: "igms", title: "OwnerRez vs iGMS", summary: "Stepped monthly tiers vs per-property pricing with 0% commission notes." },
  { slug: "pricelabs-vs-wheelhouse", a: "pricelabs", b: "wheelhouse", title: "PriceLabs vs Wheelhouse", summary: "Dynamic pricing per-listing flat rates vs 1% Flex revenue share." },
  { slug: "lodgix-vs-ownerrez", a: "lodgix", b: "ownerrez", title: "Lodgix vs OwnerRez", summary: "Small vacation rental bundles for 1–7 properties compared." },
  { slug: "payhoa-vs-easy-hoa", a: "payhoa", b: "easy-hoa", title: "PayHOA vs EasyHOA", summary: "Both start at $49/mo for 1–25 units — inspect scaling caps." },
  { slug: "payhoa-vs-condo-control", a: "payhoa", b: "condo-control", title: "PayHOA vs Condo Control", summary: "$49/mo (25 units) vs $67.50/mo (<50 units) community pricing." },
  { slug: "neigbrs-vinteum-vs-runhoa", a: "neigbrs-vinteum", b: "runhoa", title: "Neigbrs by Vinteum vs RunHOA", summary: "$0.79/unit ($79/mo min) vs fixed $399/year community software." },
  { slug: "clientlook-vs-realnex", a: "clientlook", b: "realnex", title: "ClientLook vs RealNex", summary: "Commercial brokerage CRMs at $89 vs $199 per user/month." },
  { slug: "microrealestate-vs-open-condo", a: "microrealestate", b: "open-condo", title: "MicroRealEstate vs Open Condo", summary: "MIT self-hosted rental accounting vs MIT HOA ticket & billing platform." },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "diy-landlord-5-doors-annual", titleEn: "DIY Landlord (5 Doors · Annual)", titleZh: "个人房东 5 套长租（年付）", category: "pms-residential", doors: 5, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "diy-landlord-10-doors-annual", titleEn: "Small Portfolio (10 Doors · Annual)", titleZh: "小型房东 10 套长租（年付）", category: "pms-residential", doors: 10, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "growing-landlord-25-doors-annual", titleEn: "Growing Landlord (25 Doors · Annual)", titleZh: "成长业主 25 套长租（年付）", category: "pms-residential", doors: 25, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "growing-landlord-25-doors-monthly", titleEn: "Growing Landlord (25 Doors · Monthly)", titleZh: "成长业主 25 套长租（月付）", category: "pms-residential", doors: 25, strUnits: 0, hoaUnits: 0, cycle: "monthly" },
  { slug: "boutique-pm-50-doors-annual", titleEn: "Boutique PM (50 Doors · Annual)", titleZh: "小型托管公司 50 套（年付）", category: "pms-residential", doors: 50, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "midsize-pm-100-doors-annual", titleEn: "Mid-Size PM (100 Doors · Annual)", titleZh: "中型物业公司 100 套（年付）", category: "pms-residential", doors: 100, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "scaling-pm-250-doors-annual", titleEn: "Scaling PM (250 Doors · Annual)", titleZh: "扩展期物业公司 250 套（年付）", category: "pms-residential", doors: 250, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "regional-pm-500-doors-annual", titleEn: "Regional PM (500 Doors · Annual)", titleZh: "区域物业集团 500 套（年付）", category: "pms-residential", doors: 500, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "leasing-team-25-doors", titleEn: "Leasing & Screening (25 Doors)", titleZh: "招租与背景筛查 25 套", category: "leasing-screening", doors: 25, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "leasing-team-100-doors", titleEn: "Leasing & Screening (100 Doors)", titleZh: "招租与背景筛查 100 套", category: "leasing-screening", doors: 100, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "leasing-team-250-doors", titleEn: "Leasing & Screening (250 Doors)", titleZh: "招租与背景筛查 250 套", category: "leasing-screening", doors: 250, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "solo-str-1-listing", titleEn: "Solo Airbnb Host (1 Listing)", titleZh: "单房源短租房东（1 套）", category: "short-term-rental", doors: 1, strUnits: 1, hoaUnits: 0, cycle: "annual" },
  { slug: "str-host-3-listings", titleEn: "STR Host (3 Listings · Annual)", titleZh: "短租运营 3 套房源（年付）", category: "short-term-rental", doors: 3, strUnits: 3, hoaUnits: 0, cycle: "annual" },
  { slug: "str-manager-5-listings", titleEn: "STR Portfolio (5 Listings · Annual)", titleZh: "短租组合 5 套房源（年付）", category: "short-term-rental", doors: 5, strUnits: 5, hoaUnits: 0, cycle: "annual" },
  { slug: "str-manager-15-listings", titleEn: "STR Manager (15 Listings · Monthly)", titleZh: "短租管理团队 15 套（月付）", category: "short-term-rental", doors: 15, strUnits: 15, hoaUnits: 0, cycle: "monthly" },
  { slug: "str-operator-50-listings", titleEn: "Vacation Operator (50 Listings)", titleZh: "度假屋运营商 50 套（年付）", category: "short-term-rental", doors: 50, strUnits: 50, hoaUnits: 0, cycle: "annual" },
  { slug: "hoa-self-managed-25-units", titleEn: "Self-Managed HOA (25 Units)", titleZh: "自治业委会 25 户（年付）", category: "hoa-community", doors: 25, strUnits: 0, hoaUnits: 25, cycle: "annual" },
  { slug: "hoa-board-50-units", titleEn: "Condo Association (50 Units)", titleZh: "公寓社区 50 户（年付）", category: "hoa-community", doors: 50, strUnits: 0, hoaUnits: 50, cycle: "annual" },
  { slug: "hoa-community-150-units", titleEn: "Mid-Size HOA (150 Units)", titleZh: "中型社区 150 户（年付）", category: "hoa-community", doors: 150, strUnits: 0, hoaUnits: 150, cycle: "annual" },
  { slug: "hoa-company-500-units", titleEn: "HOA Management Co. (500 Units)", titleZh: "社区托管公司 500 户（年付）", category: "hoa-community", doors: 500, strUnits: 0, hoaUnits: 500, cycle: "annual" },
  { slug: "cre-broker-team-50-doors", titleEn: "CRE Brokerage Team (2 Seats Est.)", titleZh: "商业地产经纪团队（约 2 席位）", category: "commercial-cre", doors: 50, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "cre-asset-team-250-doors", titleEn: "CRE Asset Team (10 Seats Est.)", titleZh: "商业资产管理团队（约 10 席位）", category: "commercial-cre", doors: 250, strUnits: 0, hoaUnits: 0, cycle: "annual" },
  { slug: "hybrid-25-ltr-5-str", titleEn: "Hybrid (25 Doors + 5 STR + 25 HOA)", titleZh: "混合组合（25 长租 + 5 短租 + 25 户）", category: "all", doors: 25, strUnits: 5, hoaUnits: 25, cycle: "annual" },
  { slug: "hybrid-100-ltr-15-str-150-hoa", titleEn: "Mixed Portfolio (100 LTR + 15 STR + 150 HOA)", titleZh: "综合管理（100 长租 + 15 短租 + 150 户）", category: "all", doors: 100, strUnits: 15, hoaUnits: 150, cycle: "annual" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "property-management-per-door-pricing-2026",
    titleEn: "2026 Property Management Per-Door Pricing & Minimum Fee Benchmark",
    titleZh: "2026 长租物业管理软件按套单价与最低月费基准报告",
    summaryEn: "Break-even tables across flat-tier and per-door PMS pricing from 5 to 500 units, plus ACH, card, and onboarding fee checks.",
    summaryZh: "对比 5 到 500 套房源规模下固定分档与按套计价的盈亏平衡点，附收款、背景筛查与上线费核对表。",
    publishedDate: "2026-12-25",
  },
  {
    slug: "short-term-rental-pms-cost-comparison-2026",
    titleEn: "2026 Short-Term Rental PMS, Channel Manager & Dynamic Pricing Costs",
    titleZh: "2026 短租民宿系统、渠道同步与动态定价费用对比指南",
    summaryEn: "Compare Hospitable, OwnerRez, Guesty, iGMS, Lodgix, PriceLabs, Wheelhouse, and Rentals United across 1 to 50 listings.",
    summaryZh: "横向对比 1 至 50 套短租房源下的主流预订管理系统、渠道工具与动态调价服务实际月费。",
    publishedDate: "2026-12-25",
  },
  {
    slug: "hoa-and-community-software-pricing-2026",
    titleEn: "2026 HOA & Community Association Software Pricing Guide",
    titleZh: "2026 业主委员会与社区管理软件定价选型指南",
    summaryEn: "Verified pricing across PayHOA, EasyHOA, Condo Control, Neigbrs by Vinteum, RunHOA, HOALife, and MIT-licensed alternatives.",
    summaryZh: "梳理自治业委会与物业托管公司常用软件的 2026 年公开分档与开源替代方案。",
    publishedDate: "2026-12-25",
  },
  {
    slug: "open-source-property-management-audit-2026",
    titleEn: "2026 Open-Source Property Management & Leasing Software Audit",
    titleZh: "2026 开源自托管物业管理、预订与租赁合同软件许可审查",
    summaryEn: "Audit of 19 verified GitHub repositories across MIT, Apache-2.0, GPL-3.0, AGPL-3.0, LGPL-3.0, and OSL-3.0 licenses plus hosting costs.",
    summaryZh: "逐项核对 19 个活跃开源项目的真实授权许可、GitHub 星标与自托管运维投入。",
    publishedDate: "2026-12-25",
  },
];
