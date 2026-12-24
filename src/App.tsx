import PickupCard from "./PickupCard";
import AdCare from "./AdCare";
import WeekList from "./WeekList";
import LoopPanel from "./LoopPanel";
import NextStepsPage from "./NextStepsPage";
import ScorecardPage from "./ScorecardPage";
import MarketingPage from "./MarketingPage";
import { ErrorBoundary } from "./ErrorBoundary";
import { RulesCard } from "./RulesCard";
import { RecoveryCard } from "./RecoveryCard";
import { SafetyCard } from "./SafetyCard";
import { ContentPage } from "./ContentPage";
import { ImagesPage } from "./ImagesPage";
import { ListingsPage } from "./ListingsPage";
import { SocialMediaPage } from "./SocialMediaPage";
import { MoneyPage, type MoneyResponse } from "./MoneyPage";
import { useBrand, BRANDS, brandLabel } from "./brand";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ButtonHTMLAttributes, CSSProperties, FormEvent, ReactNode, RefObject } from "react";
import "./App.css";
import "./theme-pro.css";
import {
  activityLogsApi,
  approvalExecutionApi,
  aiGatewayApi,
  alertCenterApi,
  competitorBenchmarkApi,
  daypartingApi,
  dataFreshnessApi,
  experimentsApi,
  getJson,
  launchChecklistApi,
  listingOptimizerApi,
  launchGateApi,
  liveExecutionApi,
  maintenanceApi,
  notificationOutboxApi,
  postJson,
  productionHealthApi,
  putJson,
  qaSmokeApi,
  rollbackApi,
  safetyControlApi,
  schedulerControlApi,
  securityGuardrailsApi,
  socialContentLogApi
} from "./api";
import type {
  ActionLedgerRow,
  ActionLedgerSummary,
  ActivityLogEvent,
  ActivityLogSummary,
  AmazonAdsDashboardDailyTrend,
  AmazonAdsDashboardSummary,
  AmazonAdsRecommendationItem,
  AmazonSpSalesSummary,
  AmazonSpSalesSummaryBySku,
  OrderEconomicsFeeBreakdown,
  OrderEconomicsOrderRow,
  OrderEconomicsProductRollup,
  OrderEconomicsResponse,
  AnyRecord,
  ApiRows,
  ApprovalExecutionSummary,
  ApprovalReadyAction,
  AiCostEstimate,
  AiCostSummary,
  AiGatewayStatus,
  AiLedgerRow,
  AlertEvent,
  AlertSummary,
  AplusContentReport,
  CompetitorBenchmarkCandidate,
  CompetitorBenchmarkCandidateSource,
  CompetitorBenchmarkData,
  CompetitorBenchmarkDimensionsCm,
  CompetitorBenchmarkImage,
  CompetitorBenchmarkRun,
  CostCompletionQueueItem,
  CostReductionOpportunitiesReport,
  CostReductionOpportunity,
  CreativeRecommendation,
  CreativeRecommendationSummary,
  DailyOrchestratorRun,
  DailyOrchestratorStatus,
  DataFreshnessRow,
  DataFreshnessSummary,
  EngineRegistryItem,
  EngineRunLog,
  ExecutionAttempt,
  ExecutionGatewayStatus,
  Experiment,
  ExperimentSummary,
  LearningEngineSummary,
  LearningEvent,
  LearningSummary,
  LaunchChecklistItem,
  LaunchChecklistSummary,
  LaunchGateCheck,
  LaunchGateSummary,
  LiveExecutionRun,
  LiveExecutionStatus,
  ListingDraft,
  ListingDraftSummary,
  MaintenanceRun,
  MaintenanceSummary,
  NotificationMessage,
  NotificationSettings,
  NotificationSummary,
  DaypartingHistoryResponse,
  DaypartingSettingsResponse,
  DaypartingStatusResponse,
  ProductionHealthModule,
  ProductionHealthSummary,
  PpcExecutionApiResult,
  PpcRecommendationResponse,
  PpcGuardrailCampaignGroup,
  PpcGuardrailProductGroup,
  PpcGuardrailTriageReport,
  BrandReadinessBrandResult,
  BrandReadinessResponse,
  BrandReadinessSection,
  AplusCoverageReport,
  AplusCoverageScanResult,
  BulkComplianceNotesResult,
  BulkPackageContentsResult,
  ProductEconomics,
  ProductPassport,
  ListingOptimizerAnalysis,
  ListingOptimizerSubScores,
  ListingOptimizerSubScoreResult,
  QaSmokeCheck,
  QaSmokeLatest,
  QaSmokeRun,
  Recommendation,
  RollbackSnapshot,
  RollbackSummary,
  SafetyAuditEvent,
  SafetyControlStatus,
  SchedulerJob,
  SchedulerSummary,
  SchemaReadinessReport,
  SecurityAuditEvent,
  SecurityGuardrailSummary,
  SocialContentLogRow,
  SocialContentPlatform,
  SocialContentStatus,
  TodayCommandSummary
} from "./types";

const SELLER_ID = "default";

const technicalTabs = [
  "Daily AI-CGO",
  "Engine Command Center",
  "Approval Execution",
  "Execution Gateway",
  "Live Execution",
  "Launch Gate",
  "Launch Checklist",
  "Scheduler",
  "Notification Outbox",
  "Security Guardrails",
  "Production Health",
  "QA Smoke",
  "Maintenance",
  "Activity Logs",
  "Rollback Center",
  "Data Freshness",
  "AI Gateway",
  "Alert Center",
  "Learning",
  "Experiments",
  "Safety Control",
  "Product Passport",
  "Listing Readiness",
  "Product Economics",
  "PPC Recommendations",
  "Order Profit & Loss",
  "Sales & Traffic",
  "Scorecard",
  "Marketing",
  "Next Steps",
  "Weekly Strategy",
  "Engine Coverage",
  "Playbooks",
  "Ad Dayparting",
  "Cost Reduction Opportunities",
  "Competitor Benchmark Tool",
  "Listing Optimizer",
  "PPC Guardrail Triage",
  "Social Media",
  "Money",
  "Content",
  "Images",
  "Listings",
  "Social Content Calendar",
  // "Approval Center" removed as its own tab 2026-10-16 -- it's now a section rendered inside
  // "Competitor Benchmark Tool" (see CompetitorBenchmarkToolPage). Every former
  // setActiveTab("Competitor Benchmark Tool") call elsewhere in this file now targets
  // "Competitor Benchmark Tool" instead.
  "Listing Drafts",
  "Image + A+",
  "CEO Report",
  "Settings"
] as const;

const founderTabs = ["Today", "Products", "AI Actions", "Growth Engine", "Brand Center", "Sales & Ads", "Reports"] as const;

type Tab = (typeof technicalTabs)[number];
type FounderTab = (typeof founderTabs)[number];
type LegacyFounderPage = "Approvals" | "Growth" | "Brand" | "More";
type AppPage = FounderTab | LegacyFounderPage | Tab | "Product Detail" | "Advanced Admin" | "Results";
type LoadState<T> = { data: T | null; loading: boolean; error: string | null };
type ProductPassportSection = "READINESS" | "COST_COMPLETION";

const emptyState = <T,>(): LoadState<T> => ({ data: null, loading: true, error: null });

function useApi<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<LoadState<T>>(emptyState<T>());
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((current) => ({ ...current, loading: true, error: null }));
    loader()
      .then((data) => {
        if (alive) setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        const message = err instanceof Error && err.message ? err.message : "Unable to load this section.";
        if (alive) setState({ data: null, loading: false, error: message });
      });

    return () => {
      alive = false;
    };
  }, [reloadKey, ...deps]);

  return {
    ...state,
    reload: () => setReloadKey((key) => key + 1)
  };
}

function rowsOf<T>(value: unknown): T[] {
  if (!value || typeof value !== "object") return [];
  const rows = (value as ApiRows<T>).rows;
  return Array.isArray(rows) ? rows : [];
}

function actionLedgerRowsOf(value: unknown): ActionLedgerRow[] {
  if (Array.isArray(value)) return value as ActionLedgerRow[];
  return rowsOf<ActionLedgerRow>(value);
}

function arrayOf(value: unknown): AnyRecord[] {
  return Array.isArray(value) ? (value as AnyRecord[]) : [];
}

function recordOf(value: unknown): AnyRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as AnyRecord) : {};
}

function readNumber(value: unknown): number {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric : 0;
}

function formatEmpty(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function formatShortId(value: unknown): string {
  const id = String(value ?? "").trim();
  if (!id) return "Unavailable";
  if (id.length <= 14) return id;
  return `${id.slice(0, 8)}...${id.slice(-6)}`;
}

function sanitizeActionError(error: unknown): string {
  const rawMessage = error instanceof Error ? error.message : String(error || "Unknown error.");
  const redacted = rawMessage
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1[redacted]")
    .replace(/\b(?:sk|pk|rk)_[A-Za-z0-9_-]{16,}\b/g, "[redacted]")
    .replace(/\bAKIA[0-9A-Z]{16}\b/g, "[redacted]")
    .replace(
      /\b([A-Za-z_]*(?:TOKEN|SECRET|KEY|PASSWORD|PASS|PWD|AUTH)[A-Za-z_]*)\s*([:=])\s*("[^"]+"|'[^']+'|[^,\s;]+)/gi,
      "$1$2[redacted]"
    )
    .replace(
      /(["']?[A-Za-z0-9_.-]*(?:TOKEN|SECRET|KEY|PASSWORD|PASS|PWD|AUTH)[A-Za-z0-9_.-]*["']?\s*:\s*)("[^"]+"|'[^']+'|[^,\s;}]+)/gi,
      "$1[redacted]"
    )
    .replace(/\b(access_token|refresh_token|api_key|client_secret|secret_key|auth_token)=([^&\s]+)/gi, "$1=[redacted]")
    .trim();
  return redacted || "Unknown error.";
}

function formatMoney(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(numeric);
}

function formatPercent(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return `${numeric.toFixed(2)}%`;
}

function asInputNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : undefined;
}

function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Button({ children, className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={className} {...props}>
      {children}
    </button>
  );
}

function StatusBadge({ value }: { value: unknown }) {
  const label = formatEmpty(value).toUpperCase();
  const tone = ["READY", "PASS", "APPROVED", "ACTIVE", "RUNNING", "SUCCESS", "SHADOW", "GOOD", "AVAILABLE", "LOW", "SAFE", "DISABLED", "REQUIRED", "FRESH", "WON"].includes(label)
    ? "good"
    : ["WATCH", "WARN", "STALE", "UNKNOWN", "NEEDS_FIX", "MONITORING", "WARNING", "NEW", "DRAFT", "DRAFTED", "NEEDS_COST_DATA", "MISSING_COST_DATA", "PARTIAL", "INCOMPLETE", "NEEDS_INPUT", "SUBCATEGORY MISSING", "MEDIUM", "INCONCLUSIVE", "APPROVAL REQUIRED", "APPROVAL_REQUIRED"].includes(label)
      ? "watch"
      : ["RISK", "ERROR", "FAIL", "FAILED", "REJECTED", "POOR", "BLOCKED", "HIGH", "CRITICAL", "VERY_HIGH", "LOST", "HIGH_RISK_APPROVAL", "FOUNDER_OVERRIDE_REQUIRED"].includes(label)
        ? "risk"
        : "neutral";
  return <Badge tone={tone}>{label}</Badge>;
}

function LoadingBlock({ text = "Loading..." }: { text?: string }) {
  return <div className="soft-state">{text}</div>;
}

function ErrorBlock({ text = "Could not load this section. Backend may still be deploying." }: { text?: string }) {
  return <div className="soft-state error-state">{text}</div>;
}

function EmptyBlock({ text = "No rows yet." }: { text?: string }) {
  return <div className="soft-state">{text}</div>;
}

function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="card">
      <div className="card-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function PageLayout({ title, subtitle, children, className = "" }: { title?: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`page founder-page ${className}`}>
      {title && subtitle ? <PageHeader title={title} subtitle={subtitle} /> : null}
      {children}
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="metric-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <label className="field readonly-field">
      <span>{label}</span>
      <div>{value}</div>
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field field-wide">
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function RecommendationCard({ item, footer }: { item: AnyRecord; footer?: ReactNode }) {
  return (
    <article className="item-card">
      <div className="item-top">
        <strong>{formatEmpty(item.entityValue ?? item.searchTerm ?? item.campaignName)}</strong>
        <StatusBadge value={item.riskLevel ?? item.status ?? "NEW"} />
      </div>
      <div className="item-meta">
        <span>{formatEmpty(item.recommendationType)}</span>
        <span>{formatEmpty(item.recommendedAction)}</span>
      </div>
      <div className="badge-row">
        <StatusBadge value={item.priorityLabel ?? "LOW"} />
        <StatusBadge value={item.confidenceLabel ?? "LOW"} />
        {item.status ? <StatusBadge value={item.status} /> : null}
      </div>
      <p>{formatEmpty(item.reason)}</p>
      {footer}
    </article>
  );
}

type FounderProduct = {
  key: string;
  id?: string;
  name: string;
  brand: string;
  sku: string;
  asin: string;
  category: string;
  price: unknown;
  netProfit: unknown;
  margin: unknown;
  profitStatus: unknown;
  readiness: unknown;
  costStatus: unknown;
  listingScore: unknown;
  inventory: unknown;
  status: unknown;
  bullets: string[];
  description: string;
  dimensions: unknown;
  weight: unknown;
  material: unknown;
  color: unknown;
  supplierName: unknown;
  raw: AnyRecord;
};

type FounderNavigate = (page: AppPage, product?: FounderProduct | null) => void;

function normalizeAppPage(page: AppPage): AppPage {
  if (page === "Approvals") return "AI Actions";
  if (page === "Growth") return "Growth Engine";
  if (page === "Brand") return "Brand Center";
  if (page === "More") return "Advanced Admin";
  return page;
}

function cleanFounderText(value: unknown, fallback = "Not available yet"): string {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(2);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") {
    const record = recordOf(value);
    const readable = readFirst(record, ["title", "name", "summary", "message", "recommendedAction", "reason"]);
    return readable ? cleanFounderText(readable, fallback) : fallback;
  }
  return String(value);
}

function isValidImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:") || trimmed.startsWith("/") || trimmed.startsWith("//");
}

function readImagePath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (current === null || current === undefined) return undefined;
    if (/^\d+$/.test(part)) return Array.isArray(current) ? current[Number(part)] : undefined;
    return recordOf(current)[part];
  }, source);
}

function firstValidImageUrl(value: unknown, depth = 0): string | null {
  if (depth > 5 || value == null) return null;

  if (typeof value === "string") {
    const v = value.trim();

    if (
      v.startsWith("http://") ||
      v.startsWith("https://")
    ) {
      return v;
    }

    return null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstValidImageUrl(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  if (typeof value === "object") {
    for (const item of Object.values(value)) {
      const found = firstValidImageUrl(item, depth + 1);
      if (found) return found;
    }
  }

  return null;
}

const productImagePaths = [
  "mainImageUrl",
  "imageUrl",
  "amazonImageUrl",
  "imageUrls.0",
  "images.0",
  "images.0.url",
  "images.0.link",
  "main_image_url",
  "image_url",
  "amazon_image_url",
  "productImageUrl",
  "product_image_url",
  "imageUrls",
  "image_urls.0",
  "image_urls",
  "media.mainImageUrl",
  "media.imageUrl",
  "metadata.mainImageUrl",
  "payload.mainImageUrl",
  "summaries.0.mainImage.link",
  "image",
  "images",
  "media.main_image_url",
  "metadata.imageUrl",
  "payload.imageUrl",
  "attributes.main_image_url",
  "attributes.image_url",
  "catalog.imageUrl",
  "catalog.mainImageUrl",
  "images.0.images.0.link",
  "includedData.images.0.images.0.link"
] as const;

const nestedProductImagePaths = [
  "product",
  "productData",
  "product_data",
  "productInfo",
  "product_info",
  "productPayload",
  "product_payload",
  "catalogProduct",
  "catalog_product",
  "listing",
  "listingData",
  "listing_data",
  "payload.product",
  "payload.productData",
  "metadata.product",
  "metadata.productData",
  "action.product",
  "action.productData"
] as const;

const productImageCollectionPaths = [
  "imageUrls",
  "images",
  "image_urls",
  "media.images",
  "metadata.images",
  "payload.images",
  "summaries.0.images",
  "summaries.0.mainImage",
  "includedData.images"
] as const;

type ProductImageResolution = {
  url: string;
  sourcePath: string;
};

function resolveProductImage(product: unknown, depth = 0): ProductImageResolution | null {
  const directImage = firstValidImageUrl(product);
  if (directImage) return { url: directImage, sourcePath: "direct" };

  for (const path of productImagePaths) {
    const image = firstValidImageUrl(readImagePath(product, path));
    if (image) return { url: image, sourcePath: path };
  }

  if (depth >= 2) return null;

  for (const path of nestedProductImagePaths) {
    const nested = readImagePath(product, path);
    if (!nested || nested === product) continue;
    const nestedImage = resolveProductImage(nested, depth + 1);
    if (nestedImage) return { ...nestedImage, sourcePath: `${path}.${nestedImage.sourcePath}` };
  }

  return null;
}

function getProductImage(product: unknown): string | null {
  return resolveProductImage(product)?.url ?? null;
}

function addUniqueImageUrl(urls: string[], value: unknown) {
  const image = firstValidImageUrl(value);
  if (image && !urls.includes(image)) urls.push(image);
}

function collectImageUrls(value: unknown, urls: string[], depth = 0) {
  if (depth > 3 || value === null || value === undefined) return;
  if (isValidImageUrl(value)) {
    addUniqueImageUrl(urls, value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectImageUrls(item, urls, depth + 1));
    return;
  }
  if (typeof value === "object") {
    const record = recordOf(value);
    [
      record.url,
      record.link,
      record.src,
      record.imageUrl,
      record.image_url,
      record.mainImageUrl,
      record.main_image_url,
      record.productImageUrl,
      record.product_image_url,
      record.amazonImageUrl,
      record.amazon_image_url,
      record.imageUrls,
      record.image_urls,
      record.images
    ].forEach((candidate) => collectImageUrls(candidate, urls, depth + 1));
  }
}

function getProductImages(product: unknown): string[] {
  const urls: string[] = [];
  const primary = getProductImage(product);
  addUniqueImageUrl(urls, primary);
  productImageCollectionPaths.forEach((path) => collectImageUrls(readImagePath(product, path), urls));
  nestedProductImagePaths.forEach((path) => {
    const nested = readImagePath(product, path);
    if (nested && nested !== product) getProductImages(nested).forEach((url) => addUniqueImageUrl(urls, url));
  });
  return urls.slice(0, 8);
}

function productImageDebugValue(product: unknown, keys: string[]): unknown {
  for (const key of keys) {
    const value = readImagePath(product, key);
    if (value !== null && value !== undefined && value !== "") return value;
  }
  return undefined;
}

function productImageDebugFields(product: unknown): Array<[string, ReactNode]> {
  const imageStatus = productImageDebugValue(product, [
    "imageStatus",
    "image_status",
    "media.imageStatus",
    "media.image_status",
    "metadata.imageStatus",
    "payload.imageStatus",
    "product.imageStatus",
    "product.image_status"
  ]);
  const mediaJoinMatched = productImageDebugValue(product, [
    "mediaJoinMatched",
    "media_join_matched",
    "media.mediaJoinMatched",
    "media.media_join_matched",
    "metadata.mediaJoinMatched",
    "payload.mediaJoinMatched",
    "product.mediaJoinMatched",
    "product.media_join_matched"
  ]);
  return [
    imageStatus !== undefined ? ["Image Status", formatEmpty(imageStatus)] : null,
    mediaJoinMatched !== undefined ? ["Media Join Matched", formatEmpty(mediaJoinMatched)] : null
  ].filter(Boolean) as Array<[string, ReactNode]>;
}

function ProductImageDebug({ product, compact = false }: { product: unknown; compact?: boolean }) {
  const fields = productImageDebugFields(product);
  if (!import.meta.env.DEV || fields.length === 0) return null;
  return (
    <div className={`product-image-debug ${compact ? "compact" : ""}`}>
      {fields.map(([label, value]) => (
        <span key={label}>{label}: {value}</span>
      ))}
    </div>
  );
}

function hasProductContext(value: unknown): boolean {
  return Boolean(readFirst(value, [
    "sku",
    "asin",
    "productName",
    "product_name",
    "product",
    "productData",
    "mainImageUrl",
    "imageUrl",
    "amazonImageUrl",
    "productImageUrl"
  ]));
}

function productKeyOf(row: AnyRecord, index = 0): string {
  const sku = cleanFounderText(readFirst(row, ["sku", "sellerSku"]), "");
  const asin = cleanFounderText(readFirst(row, ["asin"]), "");
  const id = cleanFounderText(readFirst(row, ["id", "key"]), "");
  return sku || asin || id || `product-${index}`;
}

function normalizeFounderProduct(source: AnyRecord, index = 0): FounderProduct {
  const economics = recordOf(source.economics);
  const name = cleanFounderText(readFirst(source, ["productName", "product_name", "itemName", "title", "name"]) ?? readFirst(economics, ["productName", "product_name"]), "Unnamed product");
  const rawBullets = readFirst(source, ["bullets", "bulletPoints", "features", "listingBullets", "keyFeatures", "key_features"]);
  const bullets = Array.isArray(rawBullets)
    ? rawBullets.map((item) => cleanFounderText(item, "")).filter(Boolean).slice(0, 6)
    : [];

  return {
    key: productKeyOf(source, index),
    id: cleanFounderText(readFirst(source, ["id", "key"]), ""),
    name,
    brand: cleanFounderText(readFirst(source, ["brand", "brandName", "manufacturer"]), "Leafy Dew"),
    sku: cleanFounderText(readFirst(source, ["sku", "sellerSku", "seller_sku"]), "-"),
    asin: cleanFounderText(readFirst(source, ["asin"]), "-"),
    category: cleanFounderText(readFirst(source, ["category", "subCategory", "subcategory", "sub_category", "productType"]) ?? readFirst(economics, ["category", "subCategory", "subcategory"]), "Not available yet"),
    price: readFirst(source, ["sellingPrice", "selling_price", "price"]) ?? readFirst(economics, ["sellingPrice", "selling_price", "price"]),
    netProfit: readFirst(source, ["netProfit", "net_profit"]) ?? readFirst(economics, ["netProfit", "net_profit", "netProfitBeforeAds"]),
    margin: readFirst(source, ["profitMargin", "margin", "profitMarginPercent"]) ?? readFirst(economics, ["profitMargin", "margin", "profitMarginPercent"]),
    profitStatus: readFirst(source, ["profitStatus", "currentProfitStatus", "current_profit_status"]) ?? readFirst(economics, ["profitStatus", "currentProfitStatus"]),
    readiness: readFirst(source, ["readiness", "readinessStatus", "listingReadiness", "status"]),
    costStatus: readFirst(source, ["costStatus", "cost_status", "profitDataStatus"]) ?? readFirst(economics, ["costStatus", "profitDataStatus"]),
    listingScore: readFirst(source, ["listingScore", "readinessScore", "passportScore", "score"]),
    inventory: readFirst(source, ["inventory", "inventoryStatus", "availableQuantity", "quantity"]),
    status: readFirst(source, ["status", "listingStatus", "productStatus"]),
    bullets,
    description: cleanFounderText(readFirst(source, ["description", "productDescription", "listingDescription"]), "No description available yet."),
    dimensions: readFirst(source, ["dimensions"]),
    weight: readFirst(source, ["weight"]),
    material: readFirst(source, ["material"]),
    color: readFirst(source, ["color"]),
    supplierName: readFirst(source, ["supplierName", "supplier_name"]),
    raw: source
  };
}

function mergeFounderProducts(...sources: unknown[]): FounderProduct[] {
  const byKey = new Map<string, AnyRecord>();

  sources.forEach((source) => {
    recordsOf(source).forEach((row, index) => {
      const key = productKeyOf(row, index);
      const existing = byKey.get(key) ?? {};
      byKey.set(key, { ...existing, ...row, economics: { ...recordOf(existing.economics), ...recordOf(row.economics) } });
    });
  });

  return Array.from(byKey.values()).map((row, index) => normalizeFounderProduct(row, index));
}

function productMatches(product: FounderProduct, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [product.name, product.sku, product.asin, product.category, product.brand]
    .some((value) => String(value ?? "").toLowerCase().includes(needle));
}

function productNeedsCost(product: FounderProduct): boolean {
  const state = normalizeState(product.costStatus);
  return state.includes("MISSING") || state.includes("NEEDS") || state.includes("PARTIAL") || state.includes("INPUT");
}

function productLowProfit(product: FounderProduct): boolean {
  const state = normalizeState(product.profitStatus);
  const margin = Number(product.margin ?? 0);
  return state.includes("LOW") || state.includes("RISK") || (Number.isFinite(margin) && margin > 0 && margin < 15);
}

type RealProfitSummary = {
  grossProfitBeforeAds: number;
  netProfitAfterAds: number;
  coveredUnits: number;
  missingUnits: number;
  missingSkuCount: number;
};

// Joins real per-SKU units sold (from Amazon SP-API sales-summary, confirmed orders only) with each
// product's per-unit "profit before ads" from the profit calculator, then subtracts the real ad spend
// for the same period. SKUs with no cost data yet are excluded from the total and counted separately,
// so the number is honest about what it does and doesn't cover.
function computeRealProfitSummary(bySku: AmazonSpSalesSummaryBySku[], economicsRows: ProductEconomics[], realAdSpend: number): RealProfitSummary {
  const economicsBySku = new Map<string, ProductEconomics>();
  economicsRows.forEach((row) => {
    const key = String(row.sku ?? "").trim().toLowerCase();
    if (key) economicsBySku.set(key, row);
  });

  let grossProfitBeforeAds = 0;
  let coveredUnits = 0;
  let missingUnits = 0;
  let missingSkuCount = 0;

  bySku.forEach((item) => {
    const units = readNumber(item.confirmedUnits);
    if (units <= 0) return;
    const key = String(item.sku ?? "").trim().toLowerCase();
    const econ = key ? economicsBySku.get(key) : undefined;
    const perUnitProfit = econ ? Number(econ.netProfitBeforeAds) : NaN;
    if (econ && Number.isFinite(perUnitProfit)) {
      grossProfitBeforeAds += perUnitProfit * units;
      coveredUnits += units;
    } else {
      missingUnits += units;
      missingSkuCount += 1;
    }
  });

  return {
    grossProfitBeforeAds,
    netProfitAfterAds: grossProfitBeforeAds - realAdSpend,
    coveredUnits,
    missingUnits,
    missingSkuCount
  };
}

function realProfitTrendText(summary: RealProfitSummary): string {
  if (summary.coveredUnits === 0 && summary.missingUnits === 0) return "No real order data yet for this period";
  if (summary.missingUnits > 0) return `${summary.missingSkuCount} product(s), ${summary.missingUnits} unit(s) missing cost data — not included`;
  return "Real sales minus costs minus real ad spend";
}

// Replaces the old static "Good morning, Founder" hero copy. Time-of-day is read from the
// founder's own browser clock (not the server), which is the right zone for a greeting they'll
// actually see at that moment.
function timeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function founderHeroCopy(
  greeting: string,
  attentionItems: Array<{ title: string; text: string }>
): { headline: string; subtext: string } {
  if (attentionItems.length === 0) {
    return {
      headline: `${greeting} — all clear right now`,
      subtext: "No urgent items today. Safe Mode is on and nothing needs your review."
    };
  }

  const count = attentionItems.length;
  return {
    headline: `${greeting} — ${count} thing${count === 1 ? "" : "s"} need${count === 1 ? "s" : ""} your review today`,
    subtext: attentionItems[0].text
  };
}

function productStatusTone(value: unknown): "good" | "watch" | "risk" | "neutral" {
  const state = normalizeState(value);
  if (["PASS", "READY", "COMPLETE", "ACTIVE", "HEALTHY", "GOOD", "SAFE", "APPROVED", "DONE"].some((token) => state.includes(token))) return "good";
  if (["HIGH", "RISK", "FAIL", "BLOCK", "URGENT", "REJECTED"].some((token) => state.includes(token))) return "risk";
  if (["MISSING", "NEEDS", "PARTIAL", "WATCH", "PENDING", "DRAFT"].some((token) => state.includes(token))) return "watch";
  return "neutral";
}

function FounderBadge({ value, tone }: { value: unknown; tone?: "good" | "watch" | "risk" | "neutral" }) {
  const label = cleanFounderText(value, "Not available yet");
  const displayLabel = /^[A-Z0-9]{1,4}$/.test(label.trim()) ? label.trim() : labelize(label);
  return <Badge tone={tone ?? productStatusTone(value)}>{displayLabel}</Badge>;
}

type FounderIconName = "spark" | "check" | "cost" | "box" | "approval" | "growth" | "brand" | "sales" | "report" | "shield" | "bell" | "arrow" | "chart";

function FounderIcon({ name }: { name: FounderIconName }) {
  const common = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 2 };
  const paths: Record<FounderIconName, ReactNode> = {
    spark: <><path {...common} d="M12 3l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5L12 3z" /><path {...common} d="M19 15l.8 2.7 2.7.8-2.7.8L19 23l-.8-2.7-2.7-.8 2.7-.8L19 15z" /></>,
    check: <><path {...common} d="M20 6L9 17l-5-5" /><path {...common} d="M21 12a9 9 0 1 1-3-6.7" /></>,
    cost: <><path {...common} d="M7 4h10a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2z" /><path {...common} d="M9 9h6M9 13h6" /></>,
    box: <><path {...common} d="M4 8l8-4 8 4-8 4-8-4z" /><path {...common} d="M4 8v8l8 4 8-4V8" /><path {...common} d="M12 12v8" /></>,
    approval: <><path {...common} d="M5 12l4 4L19 6" /><path {...common} d="M4 20h16" /></>,
    growth: <><path {...common} d="M4 19V5" /><path {...common} d="M4 19h16" /><path {...common} d="M7 15l4-4 3 3 5-7" /></>,
    brand: <><path {...common} d="M12 3l7 4v5c0 4.5-2.9 7.7-7 9-4.1-1.3-7-4.5-7-9V7l7-4z" /><path {...common} d="M9 12h6" /></>,
    sales: <><path {...common} d="M5 19V9" /><path {...common} d="M12 19V5" /><path {...common} d="M19 19v-7" /></>,
    report: <><path {...common} d="M7 3h7l5 5v13H7z" /><path {...common} d="M14 3v5h5" /><path {...common} d="M9 14h6M9 18h4" /></>,
    shield: <><path {...common} d="M12 3l7 4v5c0 4.5-2.9 7.7-7 9-4.1-1.3-7-4.5-7-9V7l7-4z" /><path {...common} d="M9 12l2 2 4-4" /></>,
    bell: <><path {...common} d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path {...common} d="M10 21h4" /></>,
    arrow: <><path {...common} d="M5 12h14" /><path {...common} d="M13 6l6 6-6 6" /></>,
    chart: <><path {...common} d="M4 19h16" /><path {...common} d="M7 16v-5" /><path {...common} d="M12 16V7" /><path {...common} d="M17 16v-8" /></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

type ProductThumbnailVariant = "small" | "medium" | "large" | "hero";
type ProductFallbackType = "product" | "brand" | "creative" | "listing";

function fallbackTypeForTitle(title: string, fallbackType: ProductFallbackType): ProductFallbackType {
  const normalized = title.toLowerCase();
  if (fallbackType !== "product") return fallbackType;
  if (/(image|a\+|creative|asset|lifestyle|infographic|video)/.test(normalized)) return "creative";
  if (/(brand|store|campaign)/.test(normalized)) return "brand";
  if (/(listing|keyword|bullet|content)/.test(normalized)) return "listing";
  return "product";
}

function ProductPlaceholder({
  title = "Product image",
  variant = "medium",
  fallbackType = "product",
  className = ""
}: {
  title?: string;
  variant?: ProductThumbnailVariant;
  fallbackType?: ProductFallbackType;
  className?: string;
}) {
  const resolvedFallback = fallbackTypeForTitle(title, fallbackType);
  return (
    <div className={`product-placeholder product-placeholder-${variant} product-placeholder-${resolvedFallback} ${className}`} aria-label={`${title} image placeholder`}>
      <FounderIcon name="box" />
      {variant !== "small" ? <span>No product data available</span> : null}
    </div>
  );
}

function ProductImage({
  src,
  product,
  mainImageUrl,
  imageUrl,
  amazonImageUrl,
  imageUrls,
  title,
  variant = "medium",
  fallbackType = "product",
  className = "",
  eager = false
}: {
  src?: unknown;
  product?: unknown;
  mainImageUrl?: unknown;
  imageUrl?: unknown;
  amazonImageUrl?: unknown;
  imageUrls?: unknown;
  title: string;
  variant?: ProductThumbnailVariant;
  fallbackType?: ProductFallbackType;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const image = firstValidImageUrl([mainImageUrl, imageUrl, amazonImageUrl, imageUrls, src]) ?? getProductImage(product);
  useEffect(() => {
    setFailed(false);
  }, [image]);
  if (!image || failed) return <ProductPlaceholder title={title} variant={variant} fallbackType={fallbackType} className={className} />;
  return <img loading={eager ? "eager" : "lazy"} decoding="async" className={`product-thumbnail product-thumbnail-${variant} ${className}`} src={image} alt={title} onError={() => setFailed(true)} />;
}

function relativeTimeFrom(iso: string | null): string {
  if (!iso) return "not yet run";
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "just now";
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hour${hours === 1 ? "" : "s"} ago`;
}

function BackgroundSyncStatus() {
  const status = useApi<{ ok: boolean; lastRunAt: string | null; lastRunSummary: string | null; isRunning: boolean }>(
    () => getJson(`/api/background-sync/status`)
  );

  if (status.loading || !status.data) {
    return <p className="background-sync-status">Auto-syncs with Amazon every 15 minutes.</p>;
  }

  return (
    <p className="background-sync-status" title={status.data.lastRunSummary ?? undefined}>
      <FounderIcon name="shield" />
      {status.data.isRunning ? "Syncing with Amazon now..." : `Auto-synced with Amazon · last run ${relativeTimeFrom(status.data.lastRunAt)}`}
    </p>
  );
}

function ProductThumbnail({
  src,
  title,
  variant = "medium",
  fallbackType = "product",
  className = "",
  eager = false
}: {
  src?: unknown;
  title: string;
  size?: number;
  variant?: ProductThumbnailVariant;
  fallbackType?: ProductFallbackType;
  className?: string;
  eager?: boolean;
}) {
  return <ProductImage src={src} title={title} variant={variant} fallbackType={fallbackType} className={className} eager={eager} />;
}

function ProductThumb({
  product,
  className = "",
  variant,
  fallbackType = "product"
}: {
  product: FounderProduct | AnyRecord;
  className?: string;
  variant?: ProductThumbnailVariant;
  fallbackType?: ProductFallbackType;
}) {
  const image = getProductImage("raw" in product ? product.raw : product);
  const inferredVariant = variant ?? (className.includes("main") ? "hero" : className.includes("growth") ? "large" : className.includes("thumb") ? "small" : "medium");
  const title = cleanFounderText("name" in product ? product.name : readFirst(product, ["productName", "title", "name"]), "Product");
  return <ProductImage product={"raw" in product ? product.raw : product} src={image} title={title} variant={inferredVariant} fallbackType={fallbackType} className={className} />;
}

function MetricCard({ label, value, badge, icon = "chart", trend = "Ready for review", tone = "green" }: { label: string; value: ReactNode; badge?: boolean; icon?: FounderIconName; trend?: string; tone?: "green" | "gold" | "blue" | "neutral" }) {
  return (
    <div className={`metric-card metric-card-${tone}`}>
      <div className="metric-card-top">
        <span>{label}</span>
        <span className="metric-icon"><FounderIcon name={icon} /></span>
      </div>
      <strong>{badge ? <FounderBadge value={value} /> : value}</strong>
      <em><i />{trend}</em>
    </div>
  );
}

function FounderMetric(props: { label: string; value: ReactNode; badge?: boolean; icon?: FounderIconName; trend?: string; tone?: "green" | "gold" | "blue" | "neutral" }) {
  return <MetricCard {...props} />;
}

type NavItem = { label: string; page: AppPage; note?: string };
type NavGroup = { title: string; items: NavItem[] };

// Simplified two-tier nav (2026-09-04): the 6 pages a founder actually opens most days are
// always visible with no grouping label needed. Everything else — the deeper, less-frequent,
// or power-user pages — lives under a single collapsed "Advanced Tools" disclosure so the
// sidebar isn't 35 items deep by default. Nothing was removed or merged; every page below still
// exists and works exactly as before, this only changes how much of the menu shows up front.
const essentialNavItems: NavItem[] = [
  { label: "Today", page: "Today", note: "Your one list of things to decide" },
  { label: "Products", page: "Listings", note: "One place for a product: health, competitors, pictures and text drafts" },
  { label: "Money", page: "Money", note: "Real profit from Amazon's settlement and your product costs" },
  { label: "Results", page: "Results", note: "What was changed and whether it helped" }
];

const advancedNavGroups: NavGroup[] = [
  { title: "Everyday", items: [
    { label: "Sales & Ads", page: "Sales & Ads" },
    { label: "Marketing", page: "Marketing" },
    { label: "Social Media", page: "Social Media" },
    { label: "Articles", page: "Products" },
    { label: "AI Actions", page: "AI Actions", note: "The older list of suggestions" },
    { label: "Reports", page: "Reports" }
  ] },
  { title: "Catalog & Listings", items: [
    { label: "Product Passport", page: "Product Passport", note: "Product truth and cost queue" },
    { label: "Listing Readiness", page: "Listing Readiness", note: "Score, gaps, next action" },
    { label: "Image + A+", page: "Image + A+", note: "Creative recommendations" },
    { label: "Listing Optimizer", page: "Listing Optimizer", note: "Conversion Score, gaps, and priorities -- scoring only, nothing applied to any listing" }
  ] },
  { title: "Growth & Ads", items: [
    { label: "Growth Engine", page: "Growth Engine" },
    { label: "Brand Center", page: "Brand Center" },
    { label: "PPC Recommendations", page: "PPC Recommendations" },
    { label: "Order Profit & Loss", page: "Order Profit & Loss", note: "Real per-order profit/loss, with real ad spend" },
    { label: "Weekly Strategy", page: "Weekly Strategy", note: "What to do with each product this week" },
    { label: "Playbooks", page: "Playbooks", note: "Ready-made fixes for low clicks, high ad cost, low sales, returns" },
    { label: "Next Steps", page: "Next Steps", note: "What to change next, how long to test it and the pass mark" },
    { label: "Scorecard", page: "Scorecard", note: "Break-even, safe bid and what to do next for each product" },
    { label: "Sales & Traffic", page: "Sales & Traffic", note: "Visits, conversion and sales per product from Amazon" },
    { label: "Ad Dayparting", page: "Ad Dayparting", note: "Auto pause/resume Sponsored Products campaigns by hour" },
    { label: "Cost Reduction Opportunities", page: "Cost Reduction Opportunities", note: "Where the real numbers show room to cut cost, ranked by rupees at stake" },
    { label: "PPC Guardrail Triage", page: "PPC Guardrail Triage", note: "The PPC guardrail backlog grouped by campaign/product, ranked by real rupees at risk" },
    { label: "Social Content Calendar", page: "Social Content Calendar", note: "Log what's posted or planned so the Social Content engines can check real gaps" },
    { label: "Experiments", page: "Experiments" },
    { label: "Business Alerts", page: "Alert Center" }
  ] },
  { title: "Approvals & Safety", items: [
    { label: "Action Preview", page: "Approval Execution" },
    { label: "Action Safety", page: "Execution Gateway" },
    { label: "Controlled Live Actions", page: "Live Execution" },
    { label: "Launch Readiness", page: "Launch Gate" },
    { label: "Launch Tasks", page: "Launch Checklist" },
    { label: "Security", page: "Security Guardrails" },
    { label: "Recovery Center", page: "Rollback Center" }
  ] },
  { title: "Automation", items: [
    { label: "Daily AI Run", page: "Daily AI-CGO" },
    { label: "AI Control Room", page: "Engine Command Center" },
    { label: "Engine Coverage", page: "Engine Coverage", note: "How much of the blueprint's 300 engines is built" },
    { label: "Automation Calendar", page: "Scheduler" },
    { label: "Learning", page: "Learning" }
  ] },
  { title: "System", items: [
    { label: "Business Health", page: "Production Health" },
    { label: "Readiness Check", page: "QA Smoke" },
    { label: "Housekeeping", page: "Maintenance" },
    { label: "Data Status", page: "Data Freshness" },
    { label: "Activity Timeline", page: "Activity Logs" },
    { label: "AI Budget", page: "AI Gateway" },
    { label: "Notifications", page: "Notification Outbox" },
    { label: "Settings", page: "Settings" }
  ] }
];

function isAdvancedNavPage(page: AppPage): boolean {
  return advancedNavGroups.some((group) => group.items.some((item) => item.page === page));
}

function TopNav({ activePage, onNavigate }: { activePage: AppPage; onNavigate: FounderNavigate }) {
  const [moreOpen, setMoreOpen] = useState(false);
  // The dropdown needs to render outside .g8-nav's own box: that element has overflow-x: auto
  // (so the tab row can scroll on narrow screens), and per the CSS overflow spec that silently
  // forces overflow-y to auto too -- which clips anything that pops out below the 34px-tall nav
  // bar, including this dropdown. Rendering it `position: fixed` and computing its coordinates
  // from the button's own rect (instead of `position: absolute` inside the clipped ancestor)
  // sidesteps that clipping entirely; see .g8-mega in theme-pro.css for the matching CSS.
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);
  const [megaPosition, setMegaPosition] = useState<{ top: number; left: number } | null>(null);
  useEffect(() => { setMoreOpen(false); }, [activePage]);
  useEffect(() => {
    if (!moreOpen || !moreButtonRef.current) return;
    const rect = moreButtonRef.current.getBoundingClientRect();
    setMegaPosition({ top: rect.bottom + 6, left: rect.left });
  }, [moreOpen]);
  const moreActive = isAdvancedNavPage(activePage);
  return (
    <nav className="g8-nav" aria-label="Primary navigation">
      {essentialNavItems.map((item) => {
        const isActive = activePage === item.page || (item.page === "Products" && activePage === "Product Detail");
        return (
          <button key={item.page} type="button" className={`g8-tab ${isActive ? "g8-tab-active" : ""}`} onClick={() => onNavigate(item.page)} title={item.note}>
            {isActive ? <i className="g8-dot" /> : null}{item.label}
          </button>
        );
      })}
      <div className="g8-more">
        <button
          type="button"
          ref={moreButtonRef}
          className={`g8-tab ${moreActive || moreOpen ? "g8-tab-active" : ""}`}
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
        >
          More ▾
        </button>
        {moreOpen && megaPosition ? (
          <div className="g8-mega" style={{ top: megaPosition.top, left: megaPosition.left }}>
            {advancedNavGroups.map((group) => (
              <div className="g8-mega-col" key={group.title}>
                <span className="g8-mega-title">{group.title}</span>
                {group.items.map((item) => (
                  <button key={item.page} type="button" className={`g8-mega-item ${activePage === item.page ? "g8-mega-item-active" : ""}`} onClick={() => onNavigate(item.page)} title={item.note}>
                    {item.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </nav>
  );
}

function BrandSwitch() {
  const [brand, setBrand] = useBrand();
  return (
    <label className="brand-switch" title="Choose which brand the screens show">
      <span className="brand-switch-label">Brand</span>
      <select value={brand} onChange={(e) => setBrand(e.target.value as typeof brand)} aria-label="Brand">
        {BRANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
      </select>
    </label>
  );
}

function AppShell({
  activePage,
  logoFailed,
  onLogoFailed,
  onNavigate,
  children,
  contentRef
}: {
  activePage: AppPage;
  logoFailed: boolean;
  onLogoFailed: () => void;
  onNavigate: FounderNavigate;
  children: ReactNode;
  contentRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="app-shell-v2 g8-shell">
      <div className="side-nav-main">
        <header className="g8-topbar">
          <Button className="g8-brand" onClick={() => onNavigate("Today")} aria-label="Open Today">
            {logoFailed ? (
              <div className="logo-fallback">LD</div>
            ) : (
              <img src="/ld-logo.png" alt="Leafy Dew" onError={onLogoFailed} />
            )}
            <span><strong>Leafy Dew</strong><small>AI-CGO</small></span>
          </Button>
          <TopNav activePage={activePage} onNavigate={onNavigate} />
          <div className="g8-topbar-right">
            <Button className="g8-top-action" onClick={() => window.dispatchEvent(new Event("ld:home"))} title="Back to the channel page">Home</Button>
            <Button className="g8-top-action" onClick={() => window.dispatchEvent(new Event("ld:logout"))} title="Sign out of the app">Logout</Button>
            <BrandSwitch />
            <span className="g8-sync"><i />AMAZON IN · SYNCED</span>
            <span className="safe-mode-pill" title="Nothing changes on Amazon without your approval and safety checks."><FounderIcon name="shield" />Safe Mode ON</span>
            <Button className="ai-status-pill" onClick={() => onNavigate("Safety Control")} title="Open advanced safety status">AI Status</Button>
            <Button className="icon-button" onClick={() => onNavigate("Notification Outbox")} aria-label="Notifications"><FounderIcon name="bell" /></Button>
            <Button className="icon-button" onClick={() => onNavigate("Settings")} aria-label="Settings" title="Founder Settings"><FounderIcon name="shield" /></Button>
          </div>
        </header>
        <main className="main-panel founder-main-panel">
          <div className="main-content page-container" ref={contentRef}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState<AppPage>("Today");
  const [selectedProduct, setSelectedProduct] = useState<FounderProduct | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const mainContentRef = useRef<HTMLDivElement | null>(null);

  // One-click handoff from the Competitor Benchmark Tool to Listing Drafts (built 2026-10-15, per
  // founder's "Add a one-click link to Listing Drafts" choice): Listing Drafts already generates
  // the AI title/bullets/description using saved SEO keywords, so this just jumps there with the
  // SKU pre-filled into its search box rather than building a separate "compiled listing" view.
  const [pendingDraftSkuFilter, setPendingDraftSkuFilter] = useState<string | null>(null);

  useEffect(() => {
    mainContentRef.current?.scrollTo({ top: 0 });
  }, [activePage]);

  function navigate(page: AppPage, product: FounderProduct | null = null) {
    if (product) setSelectedProduct(product);
    setActivePage(normalizeAppPage(page));
  }

  function setTechnicalTab(tab: Tab) {
    setActivePage(tab);
  }

  function openListingDraftsForSku(sku: string) {
    setPendingDraftSkuFilter(sku);
    setActivePage("Listing Drafts");
  }

  return (
    <AppShell
      activePage={activePage}
      logoFailed={logoFailed}
      onLogoFailed={() => setLogoFailed(true)}
      onNavigate={navigate}
      contentRef={mainContentRef}
    >
      <ErrorBoundary resetKey={activePage} label={activePage}>
          {activePage === "Today" && <><PickupCard sellerId={SELLER_ID} /><WeekList sellerId={SELLER_ID} /><AdCare sellerId={SELLER_ID} /><details><summary>More numbers</summary><TodayDashboard navigate={navigate} /></details></>}
          {activePage === "Results" && <div className="page founder-page"><h1>Results</h1><p className="section-note">What was changed, and whether it helped.</p><LoopPanel sellerId={SELLER_ID} refreshKey={0} /></div>}
          {activePage === "Products" && <ProductsPage navigate={navigate} />}
          {activePage === "Product Detail" && <ProductDetailPage product={selectedProduct} navigate={navigate} />}
          {activePage === "AI Actions" && <FounderApprovalsPage navigate={navigate} />}
          {activePage === "Growth Engine" && <GrowthPage navigate={navigate} />}
          {activePage === "Brand Center" && <BrandPage navigate={navigate} />}
          {activePage === "Sales & Ads" && <SalesAdsPage navigate={navigate} />}
          {activePage === "Reports" && <ReportsPage navigate={navigate} />}
          {activePage === "Advanced Admin" && <MoreToolsPage navigate={navigate} />}
          {activePage === "Daily AI-CGO" && <DailyAiCgoPage setActiveTab={setTechnicalTab} />}
          {activePage === "Product Passport" && <ProductPassportPage product={selectedProduct} />}
          {activePage === "Listing Readiness" && <ListingReadinessPage navigate={navigate} />}
          {activePage === "PPC Recommendations" && <PpcRecommendationsPage setActiveTab={setTechnicalTab} />}
          {activePage === "Order Profit & Loss" && <OrderEconomicsPage navigate={navigate} />}
          {activePage === "Sales & Traffic" && <SalesTrafficPage />}
          {activePage === "Scorecard" && <ScorecardPage sellerId={SELLER_ID} />}
          {activePage === "Marketing" && <MarketingPage sellerId={SELLER_ID} />}
          {activePage === "Next Steps" && <NextStepsPage
              sellerId={SELLER_ID}
              renderText={(sku) => <ListingDraftPanel sku={sku} rewrite />}
              renderPictures={(sku) => <ImagesPage forcedSku={sku} go={(page) => setTechnicalTab(page)} />}
            />}
          {activePage === "Weekly Strategy" && <WeeklyStrategyPage />}
          {activePage === "Engine Coverage" && <EngineCoveragePage />}
          {activePage === "Playbooks" && <PlaybooksPage />}
          {activePage === "Ad Dayparting" && <AdDaypartingPage />}
          {activePage === "Cost Reduction Opportunities" && <CostReductionOpportunitiesPage />}
          {activePage === "Competitor Benchmark Tool" && (
            <CompetitorBenchmarkToolPage onOpenListingDraftsForSku={openListingDraftsForSku} />
          )}
          {activePage === "Listing Optimizer" && <ListingOptimizerPage />}
          {activePage === "PPC Guardrail Triage" && <PpcGuardrailTriagePage />}
          {activePage === "Social Media" && (
            <div className="page">
              <PageHeader title="Social Media" subtitle="A team of agents that plans, writes, checks and schedules your social posts, and stops to ask you at every important step." />
              <SocialMediaPage onOpenCalendar={() => setTechnicalTab("Social Content Calendar")} />
            </div>
          )}
          {activePage === "Money" && (
            <div className="page">
              <PageHeader title="Money" subtitle="What you really earned: Amazon's own settlement numbers plus the product and packaging cost you entered. Read only." />
              <MoneyPage />
            </div>
          )}
          {activePage === "Content" && <ContentPage go={(page) => setTechnicalTab(page)} />}
          {activePage === "Listings" && (
            <ListingsPage
              renderCompetitors={(sku, onRunChanged) => <CompetitorBenchmarkToolPage onOpenListingDraftsForSku={openListingDraftsForSku} embedSku={sku} onRunChanged={onRunChanged} />}
              renderDrafts={(sku) => <ListingDraftPanel sku={sku} />}
            />
          )}
          {activePage === "Images" && <ImagesPage go={(page) => setTechnicalTab(page)} />}
          {activePage === "Social Content Calendar" && <SocialContentCalendarPage />}
          {activePage === "Engine Command Center" && <EngineCommandCenterPage />}
          {activePage === "Approval Execution" && <ApprovalExecutionPage setActiveTab={setTechnicalTab} />}
          {activePage === "Execution Gateway" && <ExecutionGatewayPage />}
          {activePage === "Live Execution" && <LiveExecutionPage />}
          {activePage === "Rollback Center" && <RollbackCenterPage />}
          {activePage === "Listing Drafts" && (
            <ListingDraftsPage
              setActiveTab={setTechnicalTab}
              initialSkuFilter={pendingDraftSkuFilter}
              onConsumeInitialSkuFilter={() => setPendingDraftSkuFilter(null)}
            />
          )}
          {activePage === "Image + A+" && <CreativeRecommendationsPage setActiveTab={setTechnicalTab} />}
          {activePage === "Safety Control" && <SafetyControlPage />}
          {activePage === "Launch Gate" && <LaunchGatePage />}
          {activePage === "Launch Checklist" && <LaunchChecklistPage />}
          {activePage === "Scheduler" && <SchedulerControlPage />}
          {activePage === "Notification Outbox" && <NotificationOutboxPage />}
          {activePage === "Security Guardrails" && <SecurityGuardrailsPage />}
          {activePage === "Alert Center" && <AlertCenterPage setActiveTab={setTechnicalTab} />}
          {activePage === "Experiments" && <ExperimentsPage />}
          {activePage === "Data Freshness" && <DataFreshnessPage />}
          {activePage === "AI Gateway" && <AiGatewayPage />}
          {activePage === "Production Health" && <ProductionHealthPage />}
          {activePage === "QA Smoke" && <QaSmokePage />}
          {activePage === "Maintenance" && <MaintenancePage />}
          {activePage === "CEO Report" && <CeoReportPage />}
          {activePage === "Learning" && <LearningPage />}
          {activePage === "Activity Logs" && <ActivityLogsPage />}
          {activePage === "Settings" && <SettingsPage />}
      </ErrorBoundary>
    </AppShell>
  );
}

function TodayDashboard({ navigate }: { navigate: FounderNavigate }) {
  const [brand] = useBrand();
  const today = useApi<TodayCommandSummary>(() => getJson(`/api/today-command/summary?sellerId=${SELLER_ID}`));
  const approvals = useApi<{ summary: ActionLedgerSummary; rows: ActionLedgerRow[] }>(() => fetchActionLedgerData());
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const costQueue = useApi<ApiRows<CostCompletionQueueItem>>(() => getJson(`/api/product-economics/cost-completion-queue?sellerId=${SELLER_ID}`));
  const adsSummary = useApi<AmazonAdsDashboardSummary>(() => getJson(`/api/amazon-ads/dashboard-summary?sellerId=${SELLER_ID}&days=7`));
  const salesSummary = useApi<AmazonSpSalesSummary>(() => getJson(`/api/amazon-sp/sales-summary?sellerId=${SELLER_ID}&days=7`));
  const alerts = useApi<AlertSummary>(() => alertCenterApi.summary(SELLER_ID));
  const moneyToday = useApi<MoneyResponse>(() => getJson(`/api/money/summary?sellerId=${SELLER_ID}&brand=${brand}`), [brand]);
  const moneyActions = useApi<{ ok: boolean; actions: Array<{ id: string; level: "HIGH" | "MEDIUM" | "LOW"; title: string; detail: string; where: "Money" | "Products" }> }>(() => getJson(`/api/money/actions?sellerId=${SELLER_ID}&brand=${brand}`), [brand]);
  const weekly = useApi<{ ok: boolean; thisWeek: { from: string; to: string }; lastWeek: { from: string; to: string }; note: string; rows: Array<{ key: string; label: string; thisWeek: number | null; lastWeek: number | null; unit: "count" | "rupees"; verdict: "BETTER" | "WORSE" | "SAME" | "UNKNOWN" }> }>(() => getJson(`/api/money/weekly?sellerId=${SELLER_ID}`));
  const morning = useApi<{ ok: boolean; yesterdayDate: string; adsLatestDay: string | null; yesterday: { orders: number; sales: number; adSpend: number; adOrders: number }; last7: { orders: number; sales: number; adSpend: number; adOrders: number }; cancel: { ratePercent: number; level: "OK" | "WATCH" | "AT_RISK"; cancelled: number; orders: number } }>(() => getJson(`/api/money/morning?sellerId=${SELLER_ID}&brand=${brand}`), [brand]);
  const strategy = useApi<StrategyResponse>(() => getJson(`/api/strategy/weekly?sellerId=${SELLER_ID}`));
  const brandHealthToday = useApi<BrandHealthResponse>(() => getJson(`/api/brand-health/summary?sellerId=${SELLER_ID}`));
  const poorTrustBrands = (brandHealthToday.data?.data?.brands ?? []).filter((b) => b.trustLabel === "POOR" && (brand === "BOTH" || (brand === "ZIRO_KART") === /ziro/i.test(b.brandName ?? "")));
  const inBrand = (p: { sku?: string | null; name?: string | null; productName?: string | null }) =>
    brand === "BOTH" || (brand === "ZIRO_KART") === isZiroKartProduct({ sku: p.sku, name: p.name ?? p.productName });
  const strategyProducts = (strategy.data?.data?.products ?? []).filter(inBrand);
  const strategyCounts: Record<string, number> = brand === "BOTH"
    ? (strategy.data?.data?.counts ?? {})
    : strategyProducts.reduce<Record<string, number>>((acc, p) => { acc[p.verdict] = (acc[p.verdict] ?? 0) + 1; return acc; }, {});
  const losingMoneyCount = readNumber(strategyCounts.LOSING_MONEY);
  const needsFixCount = readNumber(strategyCounts.FIX_LISTING) + readNumber(strategyCounts.INVESTIGATE);
  const pushCount = readNumber(strategyCounts.PUSH);
  const data = todayCommandSummaryOf(today.data);
  const products = mergeFounderProducts(passports.data, economics.data, costQueue.data).filter(inBrand);
  const productCount = products.length;
  const activeListings = products.filter((product) => normalizeState(product.status).includes("ACTIVE")).length;
  const missingCostCount = products.filter(productNeedsCost).length || todayCommandNumber(data, ["missingCostCount", "missingCosts", "missingCostData"]);
  const pendingApprovalCount = readNumber(approvals.data?.summary.pendingCount ?? todayCommandNumber(data, ["pendingApprovals", "pendingApprovalCount", "pendingCount"]));
  const listingIdeas = todayCommandNumber(data, ["listingDrafts", "totalListingDrafts", "listingIdeas"]);
  const ppcRisks = todayCommandNumber(data, ["ppcRisks", "highRiskApprovals", "highRiskCount"]);
  const profitRisks = products.filter(productLowProfit).length;
  const openAlertCount = readNumber(alerts.data?.openAlerts);
  const highAlertCount = readNumber(alerts.data?.highAlerts);

  const attentionItems = [
    poorTrustBrands.length > 0 ? { icon: "cost" as FounderIconName, title: "Returns are hurting a brand", text: `${poorTrustBrands.map((b) => `${b.brandName} (${b.trustDefectRatePct}% quality/mismatch returns)`).join(", ")}. Check the products with the most returns in Brand Center.`, priority: "High", action: "See Brand Center", page: "Brand Center" as AppPage } : null,
    // Sourced from the Alert Center, which now refreshes automatically once a day alongside
    // the Daily AI-CGO engine run (see background-sync.service.ts) — this is the one place on
    // the founder's default landing page that surfaces what those 300 engines actually found,
    // instead of it sitting unseen under Advanced Tools -> Business Alerts.
    openAlertCount > 0 ? { icon: "bell" as FounderIconName, title: "Business alerts need review", text: `${openAlertCount} open alert${openAlertCount === 1 ? "" : "s"} from your Daily AI checks${highAlertCount > 0 ? ` (${highAlertCount} high severity)` : ""}.`, priority: "High", action: "Open Alerts", page: "Alert Center" as AppPage } : null,
    losingMoneyCount > 0 ? { icon: "cost" as FounderIconName, title: "Products losing money", text: `${losingMoneyCount} product${losingMoneyCount === 1 ? "" : "s"} lose money on every sale even with no ads. Fix the price or cost, or stop selling.`, priority: "High", action: "See Strategy", page: "Weekly Strategy" as AppPage } : null,
    needsFixCount > 0 ? { icon: "sales" as FounderIconName, title: "Products need a fix", text: `${needsFixCount} product${needsFixCount === 1 ? "" : "s"} have visitors not buying, or sales falling.`, priority: "Watch", action: "See Strategy", page: "Weekly Strategy" as AppPage } : null,
    pushCount > 0 ? { icon: "spark" as FounderIconName, title: "Ready to grow", text: `${pushCount} product${pushCount === 1 ? "" : "s"} have healthy profit room for ads.`, priority: "Ready", action: "See Strategy", page: "Weekly Strategy" as AppPage } : null,
    missingCostCount > 0 ? { icon: "cost" as FounderIconName, title: "Missing cost data", text: `${missingCostCount} products need cost or fee data before profit guidance is reliable.`, priority: "High", action: "Fix Now", page: "Products" as AppPage } : null,
    pendingApprovalCount > 0 ? { icon: "approval" as FounderIconName, title: "AI actions waiting", text: `${pendingApprovalCount} recommendations are waiting for your decision.`, priority: "High", action: "Review Now", page: "AI Actions" as AppPage } : null,
    ppcRisks > 0 ? { icon: "sales" as FounderIconName, title: "PPC risk high", text: "Ad spend or ACOS needs a founder review before changes are made.", priority: "Watch", action: "Open Growth Engine", page: "Growth Engine" as AppPage } : null,
    listingIdeas > 0 ? { icon: "spark" as FounderIconName, title: "Listing ideas ready", text: "Content improvements are drafted for review.", priority: "Ready", action: "View Ideas", page: "Growth Engine" as AppPage } : null,
    profitRisks > 0 ? { icon: "chart" as FounderIconName, title: "Profit risk", text: "Some products may need pricing, cost, or ads attention.", priority: "Watch", action: "Open Products", page: "Products" as AppPage } : null
  ].filter(Boolean).slice(0, 6) as Array<{ icon: FounderIconName; title: string; text: string; priority: string; action: string; page: AppPage }>;

  const previewProducts = products.slice(0, 3);
  const heroCopy = founderHeroCopy(timeOfDayGreeting(), attentionItems);

  return (
    <div className="page founder-page today-page">
      <div className="g8-pagehead">
        <div>
          <span className="eyebrow">Command Center · Amazon IN</span>
          <h1>{heroCopy.headline}</h1>
          <p>{heroCopy.subtext}</p>
        </div>
        <div className="g8-pagehead-actions">
          <button type="button" onClick={() => navigate(pendingApprovalCount > 0 ? "AI Actions" : missingCostCount > 0 ? "Products" : "Daily AI-CGO")}>Start with Priority Work</button>
          <button type="button" className="secondary" onClick={() => navigate("Daily AI-CGO")}>Run Daily AI</button>
        </div>
      </div>

      <section aria-label="Morning snapshot" className="quick-status-strip g8-kpis">
        <FounderMetric label="Orders yesterday" value={morning.loading ? "…" : morning.data ? morning.data.yesterday.orders : "—"} icon="box" trend={morning.data ? `${morning.data.last7.orders} in the last 7 days` : "Loading"} />
        <FounderMetric label="Sales yesterday" value={morning.loading ? "…" : morning.data ? formatMoney(morning.data.yesterday.sales) : "—"} icon="sales" trend={morning.data ? `${formatMoney(morning.data.last7.sales)} in 7 days` : "Loading"} tone="green" />
        <FounderMetric label="Ad spend yesterday" value={morning.loading ? "…" : morning.data ? formatMoney(morning.data.yesterday.adSpend) : "—"} icon="growth" trend={morning.data ? `${formatMoney(morning.data.last7.adSpend)} in 7 days, ${morning.data.last7.adOrders} ad orders` : "Loading"} tone="blue" />
        <FounderMetric label="Real profit (settled)" value={moneyToday.loading ? "…" : moneyToday.error || !moneyToday.data?.totals ? "—" : formatMoney(moneyToday.data.totals.profitAfterAds)} icon="chart" trend={moneyToday.data?.window ? `After ads, ${moneyToday.data.window.startDate} to ${moneyToday.data.window.endDate}` : "Loading from Amazon settlements"} tone="gold" />
        <FounderMetric label={brand === "BOTH" ? "Account status" : "Account status (whole account)"} value={morning.loading ? "…" : morning.data ? (morning.data.cancel.level === "OK" ? "Healthy" : morning.data.cancel.level === "WATCH" ? "Watch" : "At risk") : "—"} icon="shield" trend={morning.data ? `Cancel rate ${morning.data.cancel.ratePercent}% (target under 2%)` : "Loading"} tone={morning.data?.cancel.level === "OK" ? "green" : "gold"} />
      </section>

      {moneyActions.data?.actions?.length ? (
        <section aria-label="What to do" style={{ margin: "0 0 14px", padding: "14px 16px", borderRadius: 14, border: "1px solid #dfe7df", background: "#fff" }}>
          <strong style={{ display: "block", marginBottom: 8 }}>What to do now</strong>
          {moneyActions.data.actions.slice(0, 3).map((a) => (
            <div key={a.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderTop: "1px solid #eef2ee" }}>
              <span style={{ flex: "0 0 auto", marginTop: 2, padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: a.level === "HIGH" ? "#fdecea" : a.level === "MEDIUM" ? "#fff8e1" : "#eef2ee", color: a.level === "HIGH" ? "#c0392b" : "#8a6d00" }}>{a.level === "HIGH" ? "Urgent" : a.level === "MEDIUM" ? "Soon" : "Later"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: 13, opacity: 0.8 }}>{a.detail}</div>
              </div>
              <button type="button" className="secondary" onClick={() => navigate(a.where)}>Open {a.where}</button>
            </div>
          ))}
        </section>
      ) : null}

      <RecoveryCard />

      {brand !== "BOTH" ? (
        <div style={{ margin: "0 0 14px", fontSize: 13, opacity: 0.75 }}>Showing {brandLabel(brand)} only. The week-over-week card and the account status are for the whole account, so switch to Both brands to see them.</div>
      ) : null}

      {brand === "BOTH" && weekly.data?.rows?.length ? (
        <section aria-label="This week vs last week" style={{ margin: "0 0 14px", padding: "14px 16px", borderRadius: 14, border: "1px solid #dfe7df", background: "#fff" }}>
          <strong style={{ display: "block", marginBottom: 2 }}>This week vs last week</strong>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{weekly.data.thisWeek.from} to {weekly.data.thisWeek.to}, against {weekly.data.lastWeek.from} to {weekly.data.lastWeek.to}</div>
          {weekly.data.rows.map((r) => {
            const show = (n: number | null) => (n === null ? "none" : r.unit === "rupees" ? formatMoney(n) : String(n));
            return (
              <div key={r.key} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0", borderTop: "1px solid #eef2ee" }}>
                <span style={{ flex: 1 }}>{r.label}</span>
                <span style={{ width: 90, textAlign: "right", fontWeight: 600 }}>{show(r.thisWeek)}</span>
                <span style={{ width: 90, textAlign: "right", opacity: 0.6 }}>{show(r.lastWeek)}</span>
                <span style={{ width: 64, textAlign: "center", padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: r.verdict === "BETTER" ? "#e5f4e4" : r.verdict === "WORSE" ? "#fdecea" : "#eef2ee", color: r.verdict === "BETTER" ? "#2e7d32" : r.verdict === "WORSE" ? "#c0392b" : "#555" }}>{r.verdict === "BETTER" ? "Better" : r.verdict === "WORSE" ? "Worse" : r.verdict === "SAME" ? "Same" : "-"}</span>
              </div>
            );
          })}
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>{weekly.data.note}</div>
        </section>
      ) : null}

      <details className="today-more" style={{ margin: "6px 0 0" }}>
        <summary style={{ cursor: "pointer", fontWeight: 600, padding: "10px 4px" }}>More detail: product health, attention list, catalog preview</summary>
      <section className="quick-status-strip g8-kpis">
        <FounderMetric label="Products" value={today.loading || passports.loading ? "..." : productCount || "-"} icon="box" trend={productCount ? `${activeListings || 0} active listings` : "No product data available"} />
        <FounderMetric label="Total Sales (7d)" value={salesSummary.loading ? "…" : formatMoney(salesSummary.data?.totalSales)} icon="sales" trend={salesSummary.error ? "Could not load real sales" : "Real store sales, all orders"} tone="green" />
        <FounderMetric label="Real Profit (settled)" value={moneyToday.loading ? "…" : moneyToday.error || !moneyToday.data?.totals ? "—" : formatMoney(moneyToday.data.totals.profitAfterAds)} icon="chart" trend={moneyToday.data?.window ? `After ads, ${moneyToday.data.window.startDate} to ${moneyToday.data.window.endDate}. Open Money for details.` : moneyToday.error ? "Could not load Money" : "Loading from Amazon settlements"} tone="gold" />
        <FounderMetric label="Ad Spend vs ACOS (7d)" value={adsSummary.loading ? "…" : formatPercent(adsSummary.data?.totals?.acos)} icon="growth" trend={`Ad sales ${adsSummary.loading ? "…" : formatMoney(adsSummary.data?.totals?.sales)}`} tone="blue" />
        <FounderMetric label="Waiting for you" value={pendingApprovalCount || "0"} icon="approval" trend={pendingApprovalCount ? "Recommendations to decide" : "Nothing pending"} />
      </section>

      <section className="g8-two-col">
        <div className="card g8-health">
          <h2>Profit health</h2>
          <p className="section-note">Every product, grouped by what it needs from you.</p>
          <div className="g8-health-body">
            <div
              className="g8-donut"
              style={{
                background: (() => {
                  const keys = ["PUSH", "HOLD", "ORGANIC_ONLY", "FIX_COSTS", "FIX_LISTING", "INVESTIGATE", "LOSING_MONEY"];
                  const total = keys.reduce((a, k) => a + readNumber(strategyCounts[k]), 0);
                  if (!total) return "#ececf1";
                  let acc = 0;
                  const stops = keys.map((k) => {
                    const start = (acc / total) * 100;
                    acc += readNumber(strategyCounts[k]);
                    return `${STRATEGY_COLOR[k]} ${start}% ${(acc / total) * 100}%`;
                  });
                  return `conic-gradient(${stops.join(", ")})`;
                })()
              }}
            >
              <div className="g8-donut-hole">
                <strong>{strategyProducts.length ? Math.round((readNumber(strategyCounts.PUSH) + readNumber(strategyCounts.HOLD)) / strategyProducts.length * 100) : 0}%</strong>
                <span>HEALTHY</span>
              </div>
            </div>
            <ul className="g8-buckets">
              {["LOSING_MONEY", "INVESTIGATE", "FIX_LISTING", "FIX_COSTS", "ORGANIC_ONLY", "HOLD", "PUSH"].map((k) => (
                <li key={k}>
                  <i style={{ background: STRATEGY_COLOR[k] }} />
                  <span>{STRATEGY_LABEL[k]}</span>
                  <b>{readNumber(strategyCounts[k])}</b>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" className="secondary" onClick={() => navigate("Weekly Strategy" as AppPage)}>Open weekly strategy →</button>
        </div>
        <ProductHeatMap products={strategyProducts} />
      </section>

      <section className="founder-section">
        <ReturnRateCard brand={brand} />
      </section>

      <section className="founder-section">
        <div className="section-heading">
          <h2>What needs attention today?</h2>
          <p>The highest-impact items your AI-CGO found.</p>
        </div>
        <div className="attention-list">
          {today.error && approvals.error ? <ErrorBlock text="Could not load today's summary." /> : attentionItems.length === 0 ? (
            <div className="attention-row attention-row-calm">
              <div className="row-icon"><FounderIcon name="shield" /></div>
              <div>
                <strong>No urgent founder decisions right now</strong>
                <p>Safe Mode is on. Run Daily AI to refresh recommendations whenever you want a new review.</p>
              </div>
              <FounderBadge value="Protected" tone="good" />
              <button type="button" className="secondary" onClick={() => navigate("Daily AI-CGO")}>Run Daily AI</button>
            </div>
          ) : attentionItems.map((item) => (
            <article className="attention-row" key={item.title}>
              <div className="row-icon"><FounderIcon name={item.icon} /></div>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
              <FounderBadge value={item.priority} />
              <button type="button" className="secondary" onClick={() => navigate(item.page)}>{item.action}</button>
            </article>
          ))}
        </div>
      </section>

      <section className="founder-section today-preview-section">
        <div className="section-heading">
          <h2>Today at a glance</h2>
          <p>A quick look at your catalog while you decide what to work on.</p>
        </div>
        <div className="today-glance-row">
          {previewProducts.length ? previewProducts.map((product) => (
            <button type="button" className="today-glance-card" key={product.key} onClick={() => navigate("Product Detail", product)}>
              <ProductThumb product={product} className="product-thumb" />
              <span className="today-glance-name">{product.name}</span>
              <span className="today-glance-meta">{cleanFounderText(product.sku, "SKU pending")}</span>
            </button>
          )) : (
            <div className="attention-row attention-row-calm">
              <span className="preview-empty">No product data available</span>
            </div>
          )}
          <button type="button" className="today-glance-card today-glance-more" onClick={() => navigate("Products")}>
            <span className="preview-metric">{productCount} products</span>
            <span>Open full catalog</span>
            <em>View all <FounderIcon name="arrow" /></em>
          </button>
        </div>
      </section>
      </details>
    </div>
  );
}

type BackgroundSyncStatus = {
  ok: boolean;
  lastRunAt: string | null;
  lastRunSummary: string | null;
  isRunning: boolean;
};

function timeAgo(iso: string | null): string {
  if (!iso) return "not yet run";
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes === 1) return "1 minute ago";
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
}

function BackgroundSyncStatusBar() {
  const [status, setStatus] = useState<BackgroundSyncStatus | null>(null);

  useEffect(() => {
    let alive = true;

    async function poll() {
      try {
        const result = await getJson<BackgroundSyncStatus>("/api/background-sync/status");
        if (alive) setStatus(result);
      } catch {
        // Stay quiet — this is a passive indicator, not worth alarming the founder over.
      }
    }

    poll();
    const interval = setInterval(poll, 60000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  if (!status) return null;

  return (
    <div className="background-sync-bar">
      <span className={`background-sync-dot${status.isRunning ? " background-sync-dot-active" : ""}`} />
      <span>
        {status.isRunning
          ? "Syncing with Amazon now..."
          : `Auto-synced with Amazon ${timeAgo(status.lastRunAt)}`}
      </span>
      {status.lastRunSummary ? <span className="background-sync-detail">{status.lastRunSummary}</span> : null}
    </div>
  );
}

// Second brand: Ziro kart SKUs start with "Ziro" or "ZK-"; everything else is Leafy Dew.
function isZiroKartProduct(product: { sku?: string | null; name?: string | null }): boolean {
  const sku = String(product.sku ?? "").trim().toLowerCase();
  return sku.startsWith("ziro") || sku.startsWith("zk-");
}

function ProductsPage({ navigate }: { navigate: FounderNavigate }) {
  const [globalBrand] = useBrand();
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const costQueue = useApi<ApiRows<CostCompletionQueueItem>>(() => getJson(`/api/product-economics/cost-completion-queue?sellerId=${SELLER_ID}`));
  const moneyRows = useApi<MoneyResponse>(() => getJson(`/api/money/summary?sellerId=${SELLER_ID}&brand=BOTH`));
  const returnRows = useApi<{ products: Array<{ sku: string; units: number }> }>(() => getJson(`/api/money/returns?sellerId=${SELLER_ID}`));
  const realBySku = new Map((moneyRows.data?.products ?? []).map((m) => [m.sku, m]));
  const returnsBySku = new Map((returnRows.data?.products ?? []).map((r) => [r.sku, r.units]));
  const realProfitCell = (sku: string): string => {
    const m = realBySku.get(sku);
    if (moneyRows.loading) return "…";
    if (!m) return "No sales yet";
    if (m.profitBeforeAds === null) return "Needs cost";
    return formatMoney(m.profitBeforeAds - (m.adSpend ?? 0));
  };
  const [subTab, setSubTab] = useState("All Products");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const products = mergeFounderProducts(passports.data, economics.data, costQueue.data);
  const hasRealProducts = products.length > 0;
  const filteredProducts = products.filter((product) => {
    if (!productMatches(product, query)) return false;
    if (globalBrand === "ZIRO_KART" && !isZiroKartProduct(product)) return false;
    if (globalBrand === "LEAFY_DEW" && isZiroKartProduct(product)) return false;
    if (subTab === "Missing Costs" && !productNeedsCost(product)) return false;
    if (filter === "Active" && !normalizeState(product.status).includes("ACTIVE")) return false;
    if (filter === "Leafy Dew" && isZiroKartProduct(product)) return false;
    if (filter === "Ziro kart" && !isZiroKartProduct(product)) return false;
    if (filter === "Missing Cost" && !productNeedsCost(product)) return false;
    if (filter === "Low Profit" && !productLowProfit(product)) return false;
    if (filter === "PPC Risk" && !normalizeState(product.profitStatus).includes("PPC")) return false;
    if (filter === "Listing Needs Work" && productStatusTone(product.readiness) === "good") return false;
    return true;
  });
  const activityOf = (sku: string) => (realBySku.has(sku) ? 2 : 0) + ((returnsBySku.get(sku) ?? 0) > 0 ? 1 : 0);
  filteredProducts.sort((x, y) => activityOf(y.sku) - activityOf(x.sku));
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize);
  const loading = passports.loading || economics.loading || costQueue.loading;

  return (
    <div className="page founder-page">
      <PageHeader title="Article Catalog" subtitle="Manage articles, costs, profit, listing readiness and approvals." />
      <div className="segmented founder-subtabs">
        {["All Products", "Missing Costs", "Profit Calculator", "Approval Center", "All Drafts"].map((label) => (
          <button type="button" key={label} className={subTab === label ? "active" : ""} onClick={() => { setSubTab(label); setPage(1); }}>{label}</button>
        ))}
      </div>
      {subTab === "Approval Center" ? <ApprovalCenterPage /> : null}
      {subTab === "All Drafts" ? <ListingDraftsPage setActiveTab={() => undefined} /> : null}
      {subTab === "Approval Center" || subTab === "All Drafts" ? null : (<>
      <section className="quick-status-strip g8-kpis">
        <FounderMetric label="Products" value={products.length} icon="box" trend="In your catalog" />
        <FounderMetric label="Active" value={products.filter((p) => normalizeState(p.status).includes("ACTIVE")).length} icon="check" trend="Live listings" tone="green" />
        <FounderMetric label="Missing Cost" value={products.filter(productNeedsCost).length} icon="cost" trend="Fill to unlock profit" tone="gold" />
        <FounderMetric label="Profit Watch" value={products.filter(productLowProfit).length} icon="chart" trend="Low or negative profit" />
        <FounderMetric label="Safe Mode" value={<span className="safe-inline">ON</span>} icon="shield" trend="Amazon changes locked" tone="blue" />
      </section>
      {subTab === "Profit Calculator" ? (
        <div className="soft-state">Use the advanced profit calculator when you need fee-level inputs. It keeps Amazon changes locked.</div>
      ) : null}
      <div className="catalog-controls">
        <label className="field">
          <span>Search by product, SKU, ASIN</span>
          <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        </label>
        <button type="button" className="secondary">Filters</button>
        <button type="button" onClick={() => navigate("Product Passport")}>Add Product</button>
      </div>
      <BackgroundSyncStatusBar />
      <div className="filter-pills">
        {["All", "Leafy Dew", "Ziro kart", "Active", "Missing Cost", "Low Profit", "PPC Risk", "Listing Needs Work"].map((label) => (
          <button type="button" key={label} className={filter === label ? "active" : ""} onClick={() => { setFilter(label); setPage(1); }}>{label}</button>
        ))}
      </div>
      <Card title="Products">
        {loading ? <LoadingBlock text="Loading products..." /> : !hasRealProducts ? <EmptyBlock text="No product data available" /> : filteredProducts.length === 0 ? <EmptyBlock text="No products match this filter." /> : (
          <>
            <div className="product-table">
              <div className="product-row pr-real product-row-head">
                <span>Product</span>
                <span>SKU</span>
                <span>ASIN</span>
                <span>Price</span>
                <span>Net Profit / Margin</span>
                <span>Profit Status</span>
                <span>Readiness</span>
                <span>Real profit (settled, before account charges)</span>
                <span>Returned</span>
                <span>Ads</span>
                <span>Action</span>
              </div>
              {pageRows.map((product) => (
                <div className="product-row pr-real" key={product.key}>
                  <div className="product-cell">
                    <ProductThumb product={product} className="product-thumb" />
                    <strong>{product.name}</strong>
                  </div>
                  <span>{product.sku}</span>
                  <span>{product.asin}</span>
                  <span>{formatMoney(product.price)}</span>
                  <span>{formatMoney(product.netProfit)} / {formatPercent(product.margin)}</span>
                  <span><FounderBadge value={product.profitStatus ?? "Not available yet"} /></span>
                  <span><FounderBadge value={product.readiness ?? product.costStatus ?? "Needs data"} /></span>
                  <span>{realProfitCell(product.sku)}</span>
                  <span>{returnRows.loading ? "…" : returnsBySku.get(product.sku) ?? 0}</span>
                  <span>{moneyRows.loading ? "…" : realBySku.get(product.sku)?.adSpend != null ? formatMoney(realBySku.get(product.sku)?.adSpend) : "—"}</span>
                  <span><button type="button" className="secondary" onClick={() => navigate("Product Detail", product)}>View</button></span>
                </div>
              ))}
            </div>
            <div className="catalog-pagination">
              <span>Showing {pageRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{(safePage - 1) * pageSize + pageRows.length} of {filteredProducts.length}</span>
              <div className="button-row compact">
                <button type="button" className="secondary" disabled={safePage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button>
                <button type="button" className="secondary" disabled={safePage >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}>Next</button>
              </div>
            </div>
          </>
        )}
      </Card>
      </>)}
    </div>
  );
}

function economicsDetailRows(row: ProductEconomics): Array<[string, ReactNode]> {
  const adDataAvailable = Boolean(row.realAdSpendDataAvailable);
  const realNetProfitAfterAds = readNumber(row.realNetProfitAfterAds);
  const referralConfidenceTone = row.referralFeeConfidence === "CONFIRMED" ? "good" : "watch";

  return [
    ["Selling Price", formatMoney(row.sellingPrice)],
    ["Buying Cost", formatMoney(row.buyingCost)],
    ["Landed Cost", formatMoney(row.landedCost)],
    ["Referral Fee", formatMoney(row.referralFee)],
    ["Referral Fee Confidence", <Badge key="referral-confidence" tone={referralConfidenceTone}>{formatEmpty(row.referralFeeConfidence ?? "UNVERIFIED_LEGACY")}</Badge>],
    ["Closing Fee", formatMoney(row.closingFee)],
    ["Closing Fee Channel", labelize(String(row.closingFeeChannelUsed ?? "easy_ship"))],
    ["Shipping Fee", formatMoney(row.shippingFee)],
    ["Refund Commission / Return", formatMoney(row.refundCommissionPerReturn)],
    ["Total Amazon Fees", formatMoney(row.totalAmazonFees)],
    ["Gross Profit", formatMoney(row.grossProfit)],
    ["Required Profit", formatMoney(row.requiredProfit)],
    ["Net Profit", formatMoney(row.netProfit)],
    ["Net Profit Before Ads", formatMoney(row.netProfitBeforeAds)],
    ["Profit Margin", formatPercent(row.profitMargin ?? row.profitMarginPercent)],
    ["Amazon Settlement Estimate", formatMoney(row.amazonSettlementEstimate)],
    ["TCS (Reclaimable)", formatMoney(row.tcsAmount)],
    ["Real Cash Today", formatMoney(row.realCashToday)],
    [
      "Real Ad Spend / Unit (30d)",
      adDataAvailable ? formatMoney(row.realAdSpendPerUnit) : <span key="ad-spend-unavailable" className="muted-text">Not synced yet</span>
    ],
    [
      "Real Net Profit After Ads",
      adDataAvailable ? (
        <span key="real-net-profit" className={realNetProfitAfterAds < 0 ? "value-negative" : undefined}>
          {formatMoney(row.realNetProfitAfterAds)}
          {realNetProfitAfterAds < 0 ? <Badge tone="risk"> LOSING MONEY</Badge> : null}
        </span>
      ) : (
        <span key="real-net-profit-unavailable" className="muted-text">Waiting on real ad-spend data</span>
      )
    ],
    ["Real Profit Margin", adDataAvailable ? formatPercent(row.realProfitMarginPercent) : "—"],
    ["Target ACOS", formatPercent(row.targetAcos)],
    ["Break-even ACOS", formatPercent(row.breakEvenAcos)],
    ["Profit Status", <StatusBadge key="profit-status" value={row.profitStatus ?? "NEEDS_INPUT"} />],
    ["Data Status", <StatusBadge key="data-status" value={row.profitDataStatus ?? "NEEDS_INPUT"} />],
    ["Fee Rules Version", formatEmpty(row.feeRulesVersion)]
  ];
}

function readinessMissingItemLabel(value: string): string {
  return labelize(value)
    .replace(/\bSeo\b/g, "SEO")
    .replace(/\bAcos\b/g, "ACOS")
    .replace(/\bPpc\b/g, "PPC");
}

function findByskuOrAsin<T extends { sku?: string | null; asin?: string | null }>(
  rows: T[],
  product: { sku?: unknown; asin?: unknown } | null
): T | null {
  if (!product) return null;
  const sku = product.sku ? String(product.sku) : "";
  const asin = product.asin ? String(product.asin) : "";
  if (sku) {
    const bySku = rows.find((row) => row.sku && String(row.sku) === sku);
    if (bySku) return bySku;
  }
  if (asin) {
    const byAsin = rows.find((row) => row.asin && String(row.asin) === asin);
    if (byAsin) return byAsin;
  }
  return null;
}

function ProductDetailPage({ product, navigate }: { product: FounderProduct | null; navigate: FounderNavigate }) {
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const readiness = useApi<ListingReadinessSummary>(() => getJson(`/api/listing-readiness?sellerId=${SELLER_ID}`));
  const adsSummary = useApi<AmazonAdsDashboardSummary>(() => getJson(`/api/amazon-ads/dashboard-summary?sellerId=${SELLER_ID}&days=30`));
  const ppc = useApi<PpcRecommendationResponse>(() => getJson(`/api/amazon-ads/ppc-recommendations?sellerId=${SELLER_ID}&days=30&targetAcos=35`));
  const [activeTab, setActiveTab] = useState("Overview");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const products = mergeFounderProducts(passports.data, economics.data);
  const detailProduct = product ?? products[0] ?? null;
  const detailAsin = detailProduct?.asin ? String(detailProduct.asin).trim() : "";
  const detailSku = detailProduct?.sku ? String(detailProduct.sku).trim() : "";
  const ledgerFilter = detailAsin
    ? `&asin=${encodeURIComponent(detailAsin)}`
    : detailSku
    ? `&sku=${encodeURIComponent(detailSku)}`
    : "";
  const actionLedger = useApi<ApiRows<ActionLedgerRow>>(
    () => (ledgerFilter ? getJson(`/api/action-ledger?sellerId=${SELLER_ID}&limit=100${ledgerFilter}`) : Promise.resolve({ rows: [] })),
    [ledgerFilter]
  );

  const [schemaCheckState, setSchemaCheckState] = useState<{
    loading: boolean;
    report: SchemaReadinessReport | null;
    error: string | null;
  }>({ loading: false, report: null, error: null });

  async function handleCheckAmazonReadiness() {
    if (!detailProduct?.sku) return;
    setSchemaCheckState({ loading: true, report: null, error: null });
    try {
      const report = await getJson<SchemaReadinessReport>(
        `/api/listing-schema/check?sellerId=${SELLER_ID}&sku=${encodeURIComponent(String(detailProduct.sku))}`
      );
      setSchemaCheckState({ loading: false, report, error: null });
    } catch (error) {
      setSchemaCheckState({
        loading: false,
        report: null,
        error: error instanceof Error ? error.message : "Could not check Amazon readiness."
      });
    }
  }

  const [aplusState, setAplusState] = useState<{
    loading: boolean;
    report: AplusContentReport | null;
    error: string | null;
  }>({ loading: false, report: null, error: null });

  async function handleLoadAplusContent(forceRefresh = false) {
    if (!detailProduct?.asin) return;
    setAplusState({ loading: true, report: null, error: null });
    try {
      const refreshParam = forceRefresh ? "&refresh=true" : "";
      const report = await getJson<AplusContentReport>(
        `/api/aplus-content/preview?sellerId=${SELLER_ID}&asin=${encodeURIComponent(String(detailProduct.asin))}${refreshParam}`
      );
      setAplusState({ loading: false, report, error: null });
    } catch (error) {
      setAplusState({
        loading: false,
        report: null,
        error: error instanceof Error ? error.message : "Could not load A+ Content."
      });
    }
  }

  useEffect(() => {
    if (detailProduct?.asin) {
      handleLoadAplusContent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailProduct?.asin]);

  if (passports.loading || economics.loading) {
    return (
      <PageLayout title="Product Detail" subtitle="Live Amazon product workspace.">
        <LoadingBlock text="Loading product data..." />
      </PageLayout>
    );
  }

  if (!detailProduct) {
    return (
      <PageLayout title="Product Detail" subtitle="Live Amazon product workspace.">
        <EmptyBlock text="No product data available" />
      </PageLayout>
    );
  }

  const detailImageSource = detailProduct.raw;
  const galleryImages = getProductImages(detailImageSource);
  const gallery = galleryImages.length ? galleryImages : [null, null, null];
  const bullets = detailProduct.bullets.filter((line) => line.trim().length > 0);
  const imageDebugFields = productImageDebugFields(detailImageSource);
  const safeActiveImageIndex = activeImageIndex < gallery.length ? activeImageIndex : 0;
  const detailRows: Array<[string, unknown]> = [
    ["ASIN", detailProduct.asin],
    ["SKU", detailProduct.sku],
    ["Category", detailProduct.category],
    ["Brand", detailProduct.brand],
    ["Color", detailProduct.color],
    ["Material", detailProduct.material],
    ["Dimensions", detailProduct.dimensions],
    ["Weight", detailProduct.weight],
    ["Supplier", detailProduct.supplierName]
  ];

  const economicsRows = rowsOf<ProductEconomics>(economics.data);
  const readinessRows = readiness.data?.rows ?? [];
  const matchedEconomics = findByskuOrAsin(economicsRows, detailProduct);
  const matchedReadiness = findByskuOrAsin(readinessRows, detailProduct);
  const matchedCampaigns = detailAsin
    ? (adsSummary.data?.campaigns ?? []).filter((campaign) => campaignNameMatchesAsin(campaign.campaignName, detailAsin))
    : [];
  const matchedRecommendations = detailAsin
    ? allPpcRecommendationItems(ppc.data).filter(
        (item) =>
          (item.searchTerm && String(item.searchTerm).toUpperCase() === detailAsin.toUpperCase()) ||
          campaignNameMatchesAsin(item.campaignName, detailAsin)
      )
    : [];
  const matchedAdsTotals = matchedCampaigns.reduce(
    (totals, campaign) => ({
      impressions: totals.impressions + readNumber(campaign.impressions),
      clicks: totals.clicks + readNumber(campaign.clicks),
      cost: totals.cost + readNumber(campaign.cost),
      sales: totals.sales + readNumber(campaign.sales),
      orders: totals.orders + readNumber(campaign.orders)
    }),
    { impressions: 0, clicks: 0, cost: 0, sales: 0, orders: 0 }
  );
  const matchedAdsAcos = matchedAdsTotals.sales > 0 ? (matchedAdsTotals.cost / matchedAdsTotals.sales) * 100 : null;
  const matchedAdsRoas = matchedAdsTotals.cost > 0 ? matchedAdsTotals.sales / matchedAdsTotals.cost : null;
  const ledgerRows = actionLedger.data?.rows ?? [];
  const pendingLedgerRows = ledgerRows
    .filter((row) => normalizeState(row.approvalStatus ?? row.state).includes("PENDING") || normalizeState(row.state).includes("WAITING"))
    .sort((a, b) => new Date(String(b.createdAt ?? 0)).getTime() - new Date(String(a.createdAt ?? 0)).getTime());
  const resolvedLedgerRows = ledgerRows
    .filter((row) => !pendingLedgerRows.includes(row))
    .sort((a, b) => new Date(String(b.createdAt ?? 0)).getTime() - new Date(String(a.createdAt ?? 0)).getTime());

  return (
    <div className="page founder-page">
      <div className="detail-topline">
        <button type="button" className="secondary" onClick={() => navigate("Products")}>Back to Products</button>
        <FounderBadge value={detailProduct.status ?? "Safe preview"} />
      </div>
      <p className="section-note amazon-preview-disclaimer">
        Laid out the way this listing looks on Amazon, using the data your Product Passport has on file — not a live copy of your actual Amazon page.
      </p>
      <div className="amazon-preview">
        <div className="amazon-preview-gallery">
          <div className="amazon-preview-thumbs">
            {gallery.map((image, index) => (
              <button
                type="button"
                key={index}
                className={`amazon-preview-thumb${index === safeActiveImageIndex ? " amazon-preview-thumb-active" : ""}`}
                aria-label={`Thumbnail ${index + 1}`}
                aria-pressed={index === safeActiveImageIndex}
                onClick={() => setActiveImageIndex(index)}
              >
                <ProductThumbnail src={image} title={`${detailProduct.name} thumbnail ${index + 1}`} variant="small" className="product-thumb" />
              </button>
            ))}
          </div>
          <div className="amazon-preview-main-image">
            <ProductThumbnail src={gallery[safeActiveImageIndex] ?? null} title={detailProduct.name} className="product-main-img" />
          </div>
        </div>

        <div className="amazon-preview-details">
          <span className="amazon-preview-brand">Visit the {cleanFounderText(detailProduct.brand, "Brand")} Store</span>
          <h1 className="amazon-preview-title">{detailProduct.name}</h1>
          <div className="badge-row">
            <FounderBadge value={detailProduct.readiness ?? "Listing readiness pending"} />
            <FounderBadge value={detailProduct.profitStatus ?? "Profit data pending"} />
          </div>
          <div className="amazon-preview-price-block">
            <span className="amazon-preview-price">{formatMoney(detailProduct.price)}</span>
            <span className="amazon-preview-tax-note">Inclusive of all taxes</span>
          </div>

          <h3>About this item</h3>
          {bullets.length > 0 ? (
            <ul className="amazon-preview-bullets">
              {bullets.map((line, index) => <li key={index}>{line}</li>)}
            </ul>
          ) : (
            <EmptyBlock text="No product data available" />
          )}
          {detailProduct.description ? <p className="product-description">{detailProduct.description}</p> : null}

          <div className="amazon-preview-product-info">
            <h3>Product information</h3>
            <table>
              <tbody>
                {detailRows.map(([label, value]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{cleanFounderText(value, "Not available yet")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="product-side-panel">
          <div className="product-health-card">
            <h2>Product Health</h2>
            <MetricRow label="Profit Margin" value={formatPercent(detailProduct.margin)} />
            <MetricRow label="Net Profit" value={formatMoney(detailProduct.netProfit)} />
            <MetricRow label="Cost Status" value={<FounderBadge value={detailProduct.costStatus ?? "Needs data"} />} />
            <MetricRow label="PPC Safe" value={<FounderBadge value="Safe Mode" tone="good" />} />
            <MetricRow label="Inventory" value={cleanFounderText(detailProduct.inventory)} />
            <MetricRow label="Listing Score" value={cleanFounderText(detailProduct.listingScore)} />
            <MetricRow label="Safe Mode" value={<span className="safe-inline">ON</span>} />
          </div>
          <div className="quick-actions-card">
            <h2>Quick Actions</h2>
            <button type="button" onClick={() => navigate("Growth Engine")}>Optimize Listing</button>
            <button type="button" onClick={() => navigate("Sales & Ads")}>Manage PPC & Ads</button>
            <button type="button" onClick={() => navigate("Growth Engine")}>Image & A+ Ideas</button>
            <button type="button" onClick={() => navigate("Products")}>Fix Cost</button>
            <button type="button" onClick={() => navigate("Competitor Benchmark Tool")}>Profit Calculator</button>
            <BackgroundSyncStatus />
          </div>

          <div className="quick-actions-card schema-readiness-card">
            <h2>Amazon Readiness Check</h2>
            <p className="schema-readiness-intro">Checks your Product Passport against Amazon's real schema for this product's category.</p>
            <button type="button" onClick={handleCheckAmazonReadiness} disabled={schemaCheckState.loading}>
              {schemaCheckState.loading ? "Checking with Amazon..." : "Check Amazon Readiness"}
            </button>
            {schemaCheckState.error ? <p className="error-text">{schemaCheckState.error}</p> : null}
            {schemaCheckState.report ? (
              <div className="schema-readiness-result">
                <p className={schemaCheckState.report.readyForSubmission ? "success-text" : "warning-text"}>
                  {schemaCheckState.report.summaryMessage}
                </p>
                {schemaCheckState.report.attributes.length > 0 ? (
                  <ul className="schema-attribute-list">
                    {schemaCheckState.report.attributes.map((item) => (
                      <li key={item.attribute} className={`schema-attribute-${item.status.toLowerCase()}`}>
                        <span className="schema-attribute-dot" />
                        <span>{item.label}</span>
                        <em>{item.status === "KNOWN" ? "On file" : item.status === "MISSING" ? "Missing" : "Not tracked yet"}</em>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <section className="aplus-storefront-section">
        <div className="section-heading">
          <h2>Product Description &amp; A+ Content</h2>
          <p>Pulled directly from this ASIN's live A+ Content on Amazon.</p>
        </div>
        {!detailProduct.asin ? (
          <p className="error-text">This product has no ASIN on file yet, so A+ Content can't be looked up.</p>
        ) : aplusState.loading ? (
          <LoadingBlock text="Loading A+ Content from Amazon..." />
        ) : aplusState.error ? (
          <p className="error-text">{aplusState.error}</p>
        ) : aplusState.report ? (
          aplusState.report.warning ? (
            <p className="warning-text">{aplusState.report.warning}</p>
          ) : aplusState.report.moduleCount === 0 ? (
            <EmptyBlock text="No A+ Content found for this product on Amazon." />
          ) : (
            <div className="aplus-preview">
              <div className="aplus-preview-meta">
                <span>{aplusState.report.moduleCount} module(s) · status: {aplusState.report.status} · {aplusState.report.source === "CACHED" ? "from cache" : "freshly loaded"}</span>
                <button type="button" className="secondary" onClick={() => handleLoadAplusContent(true)}>Refresh</button>
              </div>
              {aplusState.report.modules.map((module, index) => (
                <div className="aplus-module" key={index}>
                  <span className="aplus-module-type">{module.type}</span>
                  {module.headline ? <h3>{module.headline}</h3> : null}
                  {module.images.length > 0 ? (
                    <div className="aplus-module-images">
                      {module.images.map((url, imgIndex) => (
                        <img
                          key={imgIndex}
                          src={url}
                          alt={`${module.type} image ${imgIndex + 1}`}
                          loading="eager"
                          decoding="async"
                          className="aplus-image"
                        />
                      ))}
                    </div>
                  ) : null}
                  {module.body ? <p>{module.body}</p> : null}
                  {module.items.length > 0 ? (
                    <div className="aplus-module-items">
                      {module.items.map((item, itemIndex) => (
                        <div className="aplus-module-item" key={itemIndex}>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.headline ?? `Block ${itemIndex + 1}`}
                              loading="eager"
                              decoding="async"
                              className="aplus-block-image"
                            />
                          ) : null}
                          {item.headline ? <strong>{item.headline}</strong> : null}
                          {item.body ? <p>{item.body}</p> : null}
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {!module.headline && !module.body && module.images.length === 0 && module.items.length === 0 ? (
                    <p className="section-note">
                      This section didn't include readable text or images from Amazon's response.
                      {module.debugKeys && module.debugKeys.length > 0 ? ` (fields Amazon sent: ${module.debugKeys.join(", ")})` : ""}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )
        ) : null}
      </section>

      <div className="bottom-tabs">
        {["Overview", "Content", "Pricing & Profit", "PPC", "Recommendations", "History"].map((tab) => (
          <button type="button" key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>{tab}</button>
        ))}
      </div>
      <Card title={activeTab}>
        {activeTab === "Overview" ? (
          <div className="detail-tab-overview">
            <div className="detail-grid">
              <MetricRow label="Readiness Score" value={matchedReadiness ? `${matchedReadiness.overallScore} / 100` : "Not scored yet"} />
              <MetricRow label="Readiness Status" value={<StatusBadge value={matchedReadiness?.readinessStatus ?? "NOT_SCORED"} />} />
              <MetricRow label="Profit Status" value={<StatusBadge value={matchedEconomics?.profitStatus ?? detailProduct.profitStatus ?? "NEEDS_INPUT"} />} />
              <MetricRow label="Selling Price" value={formatMoney(matchedEconomics?.sellingPrice ?? detailProduct.price)} />
              <MetricRow label="Category" value={cleanFounderText(matchedReadiness?.category ?? detailProduct.category)} />
              <MetricRow label="Listing Status" value={cleanFounderText(detailProduct.status)} />
            </div>
            {matchedReadiness?.nextBestAction ? (
              <div className="callout-card next-best-action-card">
                <strong>Next best action</strong>
                <p>{matchedReadiness.nextBestAction}</p>
              </div>
            ) : null}
            {!matchedReadiness && !matchedEconomics ? (
              <p className="section-note">This product hasn't been scored for readiness or profit yet. Add cost data in Product Passport to get started.</p>
            ) : null}
          </div>
        ) : activeTab === "Content" ? (
          <div className="detail-tab-content">
            {matchedReadiness ? (
              <>
                <div className="detail-grid">
                  <MetricRow label="Content Readiness Score" value={`${matchedReadiness.overallScore} / 100`} />
                  <MetricRow label="Status" value={<StatusBadge value={matchedReadiness.readinessStatus} />} />
                </div>
                {matchedReadiness.topMissingItems.length > 0 ? (
                  <div className="missing-items-card">
                    <strong>What's missing from this listing's content</strong>
                    <ul className="missing-items-list">
                      {matchedReadiness.topMissingItems.map((item) => (
                        <li key={item}>{readinessMissingItemLabel(item)}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="success-text">No content gaps found for this listing.</p>
                )}
                {matchedReadiness.nextBestAction ? (
                  <div className="callout-card next-best-action-card">
                    <strong>Next best action</strong>
                    <p>{matchedReadiness.nextBestAction}</p>
                  </div>
                ) : null}
              </>
            ) : (
              <EmptyBlock text="No content readiness data yet for this product." />
            )}
          </div>
        ) : activeTab === "Pricing & Profit" ? (
          <div className="detail-tab-pricing">
            {matchedEconomics ? (
              <>
                <div className="detail-grid">
                  {economicsDetailRows(matchedEconomics).map(([label, value]) => (
                    <MetricRow key={label} label={label} value={value} />
                  ))}
                </div>
                {matchedEconomics.reason ? <p className="warning-text">{matchedEconomics.reason}</p> : null}
                {matchedEconomics.notes ? (
                  <details className="technical-accordion">
                    <summary>Full fee &amp; cost notes</summary>
                    <p className="section-note notes-block">{matchedEconomics.notes}</p>
                  </details>
                ) : null}
              </>
            ) : (
              <div className="pricing-empty-state">
                <EmptyBlock text="No cost or profit data yet for this product." />
                <button type="button" className="secondary" onClick={() => navigate("Products")}>Fix Cost</button>
              </div>
            )}
          </div>
        ) : activeTab === "PPC" ? (
          <div className="detail-tab-ppc">
            {!detailAsin ? (
              <EmptyBlock text="This product has no ASIN on file yet, so ad campaigns can't be matched to it." />
            ) : adsSummary.loading || ppc.loading ? (
              <LoadingBlock text="Loading ad campaign data..." />
            ) : (
              <>
                <p className="section-note">
                  Campaigns are matched to this product by looking for its ASIN ({detailAsin}) inside the campaign name (last 30 days). Some campaigns advertise more than one product and may not show up here.
                </p>
                {matchedCampaigns.length > 0 ? (
                  <>
                    <div className="detail-grid">
                      <MetricRow label="Matched Campaigns" value={matchedCampaigns.length} />
                      <MetricRow label="Ad Spend (30d)" value={formatMoney(matchedAdsTotals.cost)} />
                      <MetricRow label="Ad Sales (30d)" value={formatMoney(matchedAdsTotals.sales)} />
                      <MetricRow label="Ad Orders (30d)" value={cleanFounderText(matchedAdsTotals.orders, "0")} />
                      <MetricRow label="ACOS" value={formatPercent(matchedAdsAcos)} />
                      <MetricRow label="ROAS" value={matchedAdsRoas != null ? `${matchedAdsRoas.toFixed(2)}x` : "—"} />
                    </div>
                    <div className="card-list">
                      {matchedCampaigns.map((campaign) => (
                        <article className="item-card compact-card" key={campaign.campaignId}>
                          <strong>{cleanFounderText(campaign.campaignName, "Unnamed campaign")}</strong>
                          <p>{formatMoney(campaign.cost)} spend · {formatMoney(campaign.sales)} sales · {formatPercent(campaign.acos)} ACOS · {readNumber(campaign.clicks)} clicks</p>
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <EmptyBlock text="No ad campaigns matched to this ASIN in the last 30 days." />
                )}
                <div className="missing-items-card">
                  <strong>PPC recommendations for this product</strong>
                  {matchedRecommendations.length > 0 ? (
                    <div className="card-list">
                      {matchedRecommendations.slice(0, 6).map((item, index) => (
                        <article className="item-card compact-card" key={`${item.searchTerm}-${item.campaignId}-${index}`}>
                          <strong>{PPC_RECOMMENDATION_CATEGORY_LABELS[item.category] ?? item.category}</strong>
                          <p>{cleanFounderText(item.reason)}</p>
                          <span className="section-note">{cleanFounderText(item.campaignName, "Unnamed campaign")}</span>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="section-note">No PPC recommendations are tied to this ASIN right now.</p>
                  )}
                </div>
              </>
            )}
          </div>
        ) : activeTab === "Recommendations" ? (
          <div className="detail-tab-recommendations">
            {!detailAsin && !detailSku ? (
              <EmptyBlock text="This product has no SKU or ASIN on file yet, so recommendations can't be matched to it." />
            ) : actionLedger.loading ? (
              <LoadingBlock text="Loading recommendations..." />
            ) : pendingLedgerRows.length === 0 ? (
              <EmptyBlock text="No open recommendations for this product right now." />
            ) : (
              <>
                <p className="section-note">Recommendations waiting for a decision, pulled from your Approval Center for this product only.</p>
                <div className="card-list">
                  {pendingLedgerRows.map((row) => (
                    <article className="item-card compact-card" key={row.id}>
                      <div className="badge-row">
                        <StatusBadge value={row.riskLevel ?? "MEDIUM"} />
                        <span className="section-note">{formatLocalDateTime(row.createdAt)}</span>
                      </div>
                      <strong>{cleanFounderText(row.title, "Recommendation")}</strong>
                      <p>{cleanFounderText(row.summary)}</p>
                    </article>
                  ))}
                </div>
                <button type="button" className="secondary" onClick={() => navigate("Competitor Benchmark Tool")}>Review in Approval Center</button>
              </>
            )}
          </div>
        ) : activeTab === "History" ? (
          <div className="detail-tab-history">
            {!detailAsin && !detailSku ? (
              <EmptyBlock text="This product has no SKU or ASIN on file yet, so history can't be matched to it." />
            ) : actionLedger.loading ? (
              <LoadingBlock text="Loading history..." />
            ) : resolvedLedgerRows.length === 0 ? (
              <EmptyBlock text="No decided actions yet for this product." />
            ) : (
              <div className="card-list">
                {resolvedLedgerRows.map((row) => (
                  <article className="item-card compact-card" key={row.id}>
                    <div className="badge-row">
                      <StatusBadge value={row.approvalStatus ?? row.state ?? "UNKNOWN"} />
                      <span className="section-note">{formatLocalDateTime(row.createdAt)}</span>
                    </div>
                    <strong>{cleanFounderText(row.title, "Action")}</strong>
                    <p>{cleanFounderText(row.summary)}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="section-note">Business-ready details for {activeTab.toLowerCase()} will appear here as the connected Amazon, economics, ads, and recommendation data grows.</p>
        )}
        <details className="technical-accordion">
          <summary>Advanced Details</summary>
          <div className="detail-grid">
            <MetricRow label="Internal Key" value={detailProduct.key} />
            <MetricRow label="Data Status" value={cleanFounderText(detailProduct.costStatus)} />
            {imageDebugFields.map(([label, value]) => (
              <MetricRow key={label} label={label} value={value} />
            ))}
          </div>
          <ProductImageDebug product={detailImageSource} />
        </details>
      </Card>
    </div>
  );
}

function FounderApprovalsPage({ navigate }: { navigate: FounderNavigate }) {
  const [filter, setFilter] = useState("Inbox");
  const [processing, setProcessing] = useState<{ id: string; action: LedgerAction } | null>(null);
  const [openHistory, setOpenHistory] = useState("");
  const approvals = useApi<{ summary: ActionLedgerSummary; rows: ActionLedgerRow[] }>(() => fetchActionLedgerData());
  const rows = approvals.data?.rows ?? [];
  const summary = approvals.data?.summary ?? {};
  const filteredRows = rows.filter((row) => {
    const state = normalizeState(row.approvalStatus ?? row.state);
    if (filter === "Pending") return state.includes("PENDING") || state.includes("WAITING");
    if (filter === "Approved") return state.includes("APPROVED");
    if (filter === "Rejected") return state.includes("REJECTED");
    if (filter === "Watch") return state.includes("MONITOR");
    if (filter === "Done") return state.includes("COMPLETED") || state.includes("DONE");
    return true;
  }).slice(0, 12);

  async function act(row: ActionLedgerRow, action: LedgerAction) {
    const id = row.id;
    const paths: Record<LedgerAction, string> = {
      approve: `/api/action-ledger/${id}/approve`,
      approveExecute: `/api/action-ledger/${id}/approve`,
      approveExecuteListing: `/api/action-ledger/${id}/approve`,
      approveSavePassport: `/api/action-ledger/${id}/approve`,
      reject: `/api/action-ledger/${id}/reject`,
      monitor: `/api/action-ledger/${id}/monitor`,
      complete: `/api/action-ledger/${id}/complete`
    };
    setProcessing({ id, action });
    try {
      await postJson(paths[action], { note: `${labelize(action)} from founder decision inbox`, actor: "founder" });
      approvals.reload();
    } finally {
      setProcessing(null);
    }
  }

  return (
    <div className="page founder-page">
      <PageHeader title="AI Actions" subtitle="These are recommendations. You decide what happens." />
      <div className="warning-card founder-safety-banner">
        <p>Approving does not automatically change Amazon unless live execution is enabled and all safety checks pass.</p>
      </div>
      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Pending" value={approvals.loading ? "..." : readNumber(summary.pendingCount)} icon="approval" trend="Waiting for your decision" />
        <FounderMetric label="High Priority" value={readNumber(summary.highRiskCount)} icon="shield" trend="Review carefully" tone="gold" />
        <FounderMetric label="Approved Today" value={readNumber(summary.approvedCount)} icon="check" trend="Still safety-gated" />
        <FounderMetric label="Watched" value={readNumber(summary.monitoringCount)} icon="chart" trend="Kept under review" tone="blue" />
      </div>
      <div className="filter-pills approval-filter-pills">
        {["Inbox", "Pending", "Approved", "Rejected", "Watch", "Done", "History", "Type", "Priority"].map((label) => (
          <button type="button" key={label} className={filter === label ? "active" : ""} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      {approvals.loading ? <LoadingBlock text="Loading approvals..." /> : approvals.error ? <ErrorBlock text="Could not load approvals." /> : filteredRows.length === 0 ? <EmptyBlock text="No recommendations match this view." /> : (
        <div className="approval-inbox">
          {filteredRows.map((row) => {
            const id = row.id;
            const title = cleanFounderText(row.title ?? row.recommendedAction ?? row.summary, "Review recommendation");
            return (
              <article className="approval-card" key={id}>
                <div className="approval-row">
                  <ProductThumb product={row as unknown as AnyRecord} className="approval-thumb" variant="small" />
                  <div>
                    <div className="badge-row">
                      <FounderBadge value={row.riskLevel ?? "Watch"} />
                      <FounderBadge value={row.approvalStatus ?? row.state ?? "Pending"} />
                    </div>
                    <h2>{title}</h2>
                    <p>{cleanFounderText(row.summary ?? row.recommendedAction ?? row.actionType, "AI has prepared a recommendation for review.")}</p>
                    <div className="approval-meta-grid">
                      <MetricRow label="Product / Campaign" value={cleanFounderText(row.sku ?? row.asin ?? row.entityId)} />
                      <MetricRow label="Why" value={cleanFounderText(row.summary ?? row.recommendedAction)} />
                      <MetricRow label="Expected impact" value={cleanFounderText(row.confidenceLabel ?? "Not available yet")} />
                      <MetricRow label="Suggested by" value={cleanFounderText(row.source ?? "AI system")} />
                      <MetricRow label="Created" value={formatLocalDateTime(row.createdAt)} />
                    </div>
                    {openHistory === id ? <p className="history-note">History is available in the advanced approval center. This inbox keeps the founder view simple.</p> : null}
                  </div>
                  <div className="approval-actions">
                    <button type="button" disabled={Boolean(processing)} onClick={() => act(row, "approve")}>{processing?.id === id && processing.action === "approve" ? "Approving..." : "Approve"}</button>
                    <button type="button" className="secondary" disabled={Boolean(processing)} onClick={() => act(row, "reject")}>Reject</button>
                    <button type="button" className="secondary" disabled={Boolean(processing)} onClick={() => act(row, "monitor")}>Watch</button>
                    <button type="button" className="secondary" onClick={() => setOpenHistory(openHistory === id ? "" : id)}>History</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <div className="button-row">
        <button type="button" className="secondary" onClick={() => navigate("Competitor Benchmark Tool")}>Open Advanced Approval Center</button>
      </div>
    </div>
  );
}

function GrowthPage({ navigate }: { navigate: FounderNavigate }) {
  const ppc = useApi<AnyRecord>(() => getJson(`/api/amazon-ads/ppc-recommendations?sellerId=${SELLER_ID}&days=30&targetAcos=35`));
  const drafts = useApi<ApiRows<ListingDraft>>(() => getJson(`/api/listing-drafts?sellerId=${SELLER_ID}&limit=20`));
  const creative = useApi<ApiRows<CreativeRecommendation>>(() => getJson(`/api/creative-recommendations?sellerId=${SELLER_ID}&limit=20`));
  const experiments = useApi<ApiRows<Experiment>>(() => experimentsApi.list(SELLER_ID, 20));
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const products = mergeFounderProducts(passports.data, economics.data, drafts.data, creative.data);
  const [tab, setTab] = useState("All Ideas");
  const ppcIdeas = [
    ...arrayOf(ppc.data?.scaleOpportunities),
    ...arrayOf(ppc.data?.exactMatchOpportunities),
    ...arrayOf(ppc.data?.productTargetingOpportunities),
    ...arrayOf(ppc.data?.watchlistRisks)
  ];
  const cards = [
    ...listingDraftRowsOf(drafts.data).map((row) => ({ type: "Listing Improvements", title: cleanFounderText(row.draftType, "Listing improvement"), productName: row.productName, why: row.reason ?? row.proposedValue, impact: row.confidenceLabel, risk: row.riskLevel, row })),
    ...ppcIdeas.map((row, index) => ({ type: "PPC Opportunities", title: cleanFounderText(readFirst(row, ["title", "recommendationType", "recommendedAction"]), "PPC opportunity"), productName: readFirst(row, ["productName", "campaignName", "entityValue"]), why: readFirst(row, ["reason", "summary", "recommendedAction"]), impact: readFirst(row, ["expectedImpact", "confidenceLabel"]), risk: readFirst(row, ["riskLevel"]), row: { ...row, id: `ppc-${index}` } })),
    ...creativeRecommendationRowsOf(creative.data).map((row) => ({ type: "Content & Creative", title: cleanFounderText(row.title ?? row.recommendationType, "Creative idea"), productName: row.productName, why: row.summary ?? row.recommendedAction, impact: row.confidenceLabel, risk: row.riskLevel, row })),
    ...experimentRowsOf(experiments.data).map((row) => ({ type: "Experiments", title: cleanFounderText(row.name ?? row.experimentName, "Experiment"), productName: row.sku ?? row.asin, why: row.hypothesis ?? row.description, impact: row.expectedResult ?? row.successMetric, risk: row.priority, row }))
  ].filter((card) => tab === "All Ideas" || card.type === tab).slice(0, 18);

  return (
    <div className="page founder-page">
      <PageHeader title="Growth Engine" subtitle="AI-powered ideas to grow traffic, conversion, and profit." />
      <SafetyBanner text="Nothing changes on Amazon automatically from this page." />
      <div className="segmented founder-subtabs">
        {["All Ideas", "Listing Improvements", "PPC Opportunities", "Content & Creative", "Experiments"].map((label) => (
          <button type="button" key={label} className={tab === label ? "active" : ""} onClick={() => setTab(label)}>{label}</button>
        ))}
      </div>
      {ppc.loading || drafts.loading || creative.loading || passports.loading || economics.loading ? <LoadingBlock text="Loading growth ideas..." /> : (
        <div className="growth-grid">
          {cards.length === 0 ? <EmptyBlock text="No product data available" /> : cards.map((card, index) => {
            const cardSku = cleanFounderText(readFirst(card.row, ["sku", "sellerSku"]), "");
            const cardAsin = cleanFounderText(readFirst(card.row, ["asin"]), "");
            const cardProductName = cleanFounderText(card.productName, "");
            const product = products.find((item) => (
              (cardSku && item.sku === cardSku)
              || (cardAsin && item.asin === cardAsin)
              || (cardProductName && item.name === cardProductName)
            ));
            const imageProduct = product ? { ...product, raw: { ...product.raw, ...recordOf(card.row) } } : recordOf(card.row);
            return (
              <article className="growth-card" key={String(readFirst(card.row, ["id"]) ?? index)}>
                <ProductThumb product={imageProduct} className="growth-img" />
                <div>
                  <FounderBadge value={card.type} />
                  <h2>{card.title}</h2>
                  <p className="muted-line">{cleanFounderText(card.productName, "Product not linked yet")}</p>
                  <p>{cleanFounderText(card.why, "AI found a growth opportunity worth reviewing.")}</p>
                  <div className="badge-row">
                    <FounderBadge value={card.impact ?? "Impact pending"} />
                    <FounderBadge value={card.risk ?? "Low risk"} />
                  </div>
                  <button type="button" onClick={() => navigate("AI Actions")}>View Suggestion</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function brandReadinessTone(status: string | undefined): "good" | "watch" | "risk" | "neutral" {
  if (status === "STRONG") return "good";
  if (status === "NEEDS_WORK") return "watch";
  if (status === "WEAK") return "risk";
  return "neutral";
}

const BRAND_READINESS_SECTION_LABELS: Record<string, string> = {
  brandConsistency: "Brand Consistency",
  trustReadiness: "Trust Readiness",
  premiumFeel: "Premium Feel",
  productRangeClarity: "Product Range Clarity",
  bundleOpportunity: "Bundle Opportunity",
  socialContentOpportunity: "Social Content Opportunity",
  storeReadiness: "Store Readiness"
};

function BrandReadinessCard({ brand }: { brand: BrandReadinessBrandResult }) {
  const sectionEntries = Object.entries(brand.sections) as Array<[string, BrandReadinessSection]>;

  return (
    <article className="brand-card brand-readiness-card">
      <div className="brand-readiness-card-header">
        <div>
          <h2>{brand.brandName}</h2>
          <p>{brand.summary.productCount} products &middot; {brand.summary.activeProductCount} active</p>
        </div>
        <div className="brand-readiness-score">
          <strong>{brand.overallScore}</strong>
          <span>/ 100</span>
          <FounderBadge value={labelize(brand.readinessStatus)} tone={brandReadinessTone(brand.readinessStatus)} />
        </div>
      </div>
      <div className="brand-readiness-sections">
        {sectionEntries.map(([key, section]) => (
          <div className="brand-readiness-section-row" key={key}>
            <span className="brand-readiness-section-label">{BRAND_READINESS_SECTION_LABELS[key] ?? labelize(key)}</span>
            <div className="brand-readiness-bar-track">
              <div className="brand-readiness-bar-fill" style={{ width: `${Math.max(0, Math.min(100, section.score))}%` }} />
            </div>
            <span className="brand-readiness-section-score">{section.score}</span>
          </div>
        ))}
      </div>
      <div className="brand-readiness-next-action">
        <span>Next Best Action</span>
        <strong>{brand.nextBestAction.title}</strong>
        <p>{brand.nextBestAction.reason}</p>
      </div>
      {brand.topBrandGaps.length > 0 && (
        <div className="brand-readiness-gaps">
          <span>Top gaps</span>
          <ul>
            {brand.topBrandGaps.slice(0, 5).map((gap) => <li key={gap}>{gap}</li>)}
          </ul>
        </div>
      )}
    </article>
  );
}

type BrandHealthRowView = { worstReturnProducts?: Array<{ asin: string; sku: string | null; unitsSold: number; unitsReturned: number; returnRatePercent: number; topReason: string | null }>; brandName: string; unitsSold: number; returnedUnits: number; returnRatePct: number | null; trustDefectRatePct: number | null; aplusCoveragePct: number | null; trustLabel: string; notMeasured: string[] };
type BrandHealthResponse = { data?: { days: number; brands: BrandHealthRowView[] } };

function BrandPage({ navigate }: { navigate: FounderNavigate }) {
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const creative = useApi<CreativeRecommendationSummary>(() => getJson(`/api/creative-recommendations/summary?sellerId=${SELLER_ID}`));
  const brandReadiness = useApi<BrandReadinessResponse>(() => getJson(`/api/brand-readiness?sellerId=${SELLER_ID}`));
  const aplusCoverage = useApi<AplusCoverageReport>(() => getJson(`/api/aplus-content/coverage?sellerId=${SELLER_ID}`));
  const brandHealth = useApi<BrandHealthResponse>(() => getJson(`/api/brand-health/summary?sellerId=${SELLER_ID}`));
  const products = mergeFounderProducts(passports.data, economics.data);
  const topProducts = products.slice(0, 4);
  const creativeAssetCount = readNumber(readFirst(creative.data, ["totalRecommendations", "total"]));
  const brands = brandReadiness.data?.brands ?? [];
  const primaryBrand = brands[0];

  const aplusBrands = aplusCoverage.data?.brands ?? [];
  const aplusTotalHasContent = aplusBrands.reduce((sum, brand) => sum + brand.hasContentCount, 0);
  const aplusTotalNoContent = aplusBrands.reduce((sum, brand) => sum + brand.noContentCount, 0);
  const aplusTotalUnchecked = aplusCoverage.data?.uncheckedCount ?? 0;
  const aplusTotalProducts = aplusTotalHasContent + aplusTotalNoContent + aplusTotalUnchecked;

  const [isScanningAplus, setIsScanningAplus] = useState(false);
  const [aplusScanMessage, setAplusScanMessage] = useState("");
  const [showAllAplusMissing, setShowAllAplusMissing] = useState(false);

  const complianceNotesMissingCount = (passports.data?.rows ?? []).filter(
    (product) => !product.complianceNotes && product.status !== "ARCHIVED"
  ).length;
  const [isApplyingComplianceNotes, setIsApplyingComplianceNotes] = useState(false);
  const [complianceNotesMessage, setComplianceNotesMessage] = useState("");

  const TEST_TUBE_PLANTER_FAMILY_NAME_PATTERN = /wooden wall hanging acrylic test tube planter/i;
  const packageContentsMissingCount = (passports.data?.rows ?? []).filter(
    (product) =>
      !product.packageContents &&
      product.status !== "ARCHIVED" &&
      TEST_TUBE_PLANTER_FAMILY_NAME_PATTERN.test(product.productName ?? "")
  ).length;
  const [isApplyingPackageContents, setIsApplyingPackageContents] = useState(false);
  const [packageContentsMessage, setPackageContentsMessage] = useState("");

  async function scanAplusContent() {
    setIsScanningAplus(true);
    setAplusScanMessage("");
    try {
      const result = await postJson<AplusCoverageScanResult>(`/api/aplus-content/coverage/scan?sellerId=${SELLER_ID}`, {});
      setAplusScanMessage(
        result.scannedCount === 0
          ? "Every product has already been checked for A+ Content."
          : `Checked ${result.scannedCount} more product${result.scannedCount === 1 ? "" : "s"}: ${result.hasContentCount} have A+ Content, ${result.noContentCount} don't. ${result.remainingUncheckedCount} left to check.`
      );
      aplusCoverage.reload();
    } catch {
      setAplusScanMessage("Could not run the A+ Content scan. Try again in a moment.");
    } finally {
      setIsScanningAplus(false);
    }
  }

  // Founder-confirmed statement, not AI-drafted -- see bulkApplyStandardComplianceNotes on the
  // backend. Saves directly to every eligible Product Passport in one click; never overwrites a
  // product that already has compliance notes on file.
  async function applyStandardComplianceNotes() {
    setIsApplyingComplianceNotes(true);
    setComplianceNotesMessage("");
    try {
      const result = await postJson<BulkComplianceNotesResult>(
        `/api/product-passports/compliance-notes/bulk-apply?sellerId=${SELLER_ID}`,
        {}
      );
      setComplianceNotesMessage(
        result.eligibleCount === 0
          ? "Every product already has compliance notes on file."
          : `Applied to ${result.updatedCount} of ${result.eligibleCount} eligible products.${
              result.failedCount > 0 ? ` ${result.failedCount} could not be updated -- try again.` : ""
            }`
      );
      passports.reload();
      brandReadiness.reload();
    } catch {
      setComplianceNotesMessage("Could not apply compliance notes. Try again in a moment.");
    } finally {
      setIsApplyingComplianceNotes(false);
    }
  }

  // Founder-confirmed on 2026-09-22: these design/color variants are the same physical product as
  // the already-documented Test Tube Planter wall-hanging siblings -- see
  // bulkApplyTestTubePlanterPackageContents on the backend. Never overwrites a product that already
  // has package contents on file, and only touches this one product family.
  async function applyTestTubePlanterPackageContents() {
    setIsApplyingPackageContents(true);
    setPackageContentsMessage("");
    try {
      const result = await postJson<BulkPackageContentsResult>(
        `/api/product-passports/package-contents/bulk-apply?sellerId=${SELLER_ID}`,
        {}
      );
      setPackageContentsMessage(
        result.eligibleCount === 0
          ? "Every product in this family already has package contents on file."
          : `Applied to ${result.updatedCount} of ${result.eligibleCount} eligible products.${
              result.failedCount > 0 ? ` ${result.failedCount} could not be updated -- try again.` : ""
            }`
      );
      passports.reload();
      brandReadiness.reload();
    } catch {
      setPackageContentsMessage("Could not apply package contents. Try again in a moment.");
    } finally {
      setIsApplyingPackageContents(false);
    }
  }

  return (
    <div className="page founder-page">
      <PageHeader title="Brand Center" subtitle="Track brand health, content, assets, and top products." />
      {brandHealth.data?.data && brandHealth.data.data.brands.length > 0 ? (
        <Card title="Brand health (last 30 days)">
          <div className="card-list">
            {brandHealth.data.data.brands.map((b) => (
              <article className="item-card compact-card" key={b.brandName}>
                <div className="item-top"><strong>{b.brandName}</strong><StatusBadge value={b.trustLabel === "GOOD" ? "Trust good" : b.trustLabel === "WATCH" ? "Trust: watch" : b.trustLabel === "POOR" ? "Trust: poor" : "Not enough data"} /></div>
                <p>Units sold: {b.unitsSold} · Returned: {b.returnedUnits} · Return rate: {b.returnRatePct === null ? "—" : `${b.returnRatePct}%`} · Quality/mismatch returns: {b.trustDefectRatePct === null ? "—" : `${b.trustDefectRatePct}%`} · A+ coverage: {b.aplusCoveragePct === null ? "not checked yet" : `${b.aplusCoveragePct}%`}</p>
                {b.worstReturnProducts && b.worstReturnProducts.length > 0 ? (
                  <>
                    <p className="section-note">Products with the most returns (last 90 days):</p>
                    <ul>{b.worstReturnProducts.map((w) => <li key={w.asin}>{w.sku ?? w.asin}: {w.unitsReturned} of {w.unitsSold} returned ({w.returnRatePercent}%){w.topReason ? `, mostly ${w.topReason}` : ""}</li>)}</ul>
                  </>
                ) : null}
              </article>
            ))}
          </div>
          <p className="section-note">Not measured yet: {brandHealth.data.data.brands[0].notMeasured.join(", ")}.</p>
        </Card>
      ) : null}
      <section className="brand-hero-card">
        <div>
          <span className="eyebrow">{primaryBrand ? `${primaryBrand.brandName} Brand Workspace` : "Leafy Dew Brand Workspace"}</span>
          <h2>Protect the brand, improve creative, and turn top products into stronger storefront assets.</h2>
          <p>Brand Store, A+ content, product imagery, and campaign ideas stay founder-approved and safe.</p>
        </div>
        <div className="brand-hero-score">
          <span>Brand Readiness Score</span>
          <strong>{brandReadiness.loading ? "…" : primaryBrand ? primaryBrand.overallScore : "—"}</strong>
          <FounderBadge value={primaryBrand ? labelize(primaryBrand.readinessStatus) : "Not available yet"} tone={primaryBrand ? brandReadinessTone(primaryBrand.readinessStatus) : "neutral"} />
        </div>
      </section>
      <div className="brand-grid">
        <FounderMetric label="Brand Readiness Score" value={brandReadiness.loading ? "…" : primaryBrand ? `${primaryBrand.overallScore} / 100` : "Not available yet"} />
        <FounderMetric label="A+ Content Status" value={readNumber(readFirst(creative.data, ["aplusContentReviews", "aPlusContentReviews"])) > 0 ? "Needs review" : "Not available yet"} badge />
        <FounderMetric label="Store Status" value="Not connected yet" badge />
        <FounderMetric label="Creative Assets" value={creativeAssetCount} />
        <FounderMetric label="Brand Insights" value={creativeAssetCount > 0 ? "Available" : "Not available yet"} badge />
        <FounderMetric label="Top Brand Products" value={topProducts.length} />
      </div>
      <section className="brand-sections">
        <article className="brand-card brand-store-card">
          <h2>Brand Store</h2>
          <ProductThumbnail title="Leafy Dew Brand Store" variant="large" fallbackType="brand" className="brand-store-preview" />
          <p>Status: Not Connected / Needs Setup</p>
          <button type="button" onClick={() => navigate("Image + A+")}>Open Brand Plan</button>
        </article>
        <article className="brand-card">
          <h2>A+ Content</h2>
          {aplusCoverage.loading ? <EmptyBlock text="Checking A+ Content coverage…" /> :
            aplusCoverage.error ? <ErrorBlock text="Could not load A+ Content coverage." /> : (
            <>
              <p>
                <strong>{aplusTotalHasContent}</strong> of <strong>{aplusTotalProducts}</strong> products have A+ Content.{" "}
                {aplusTotalNoContent > 0 && `${aplusTotalNoContent} confirmed missing.`}
                {aplusTotalUnchecked > 0 && ` ${aplusTotalUnchecked} not checked yet.`}
              </p>
              <button type="button" onClick={scanAplusContent} disabled={isScanningAplus || aplusTotalUnchecked === 0}>
                {isScanningAplus ? "Scanning…" : aplusTotalUnchecked === 0 ? "All products checked" : `Scan next batch (${Math.min(20, aplusTotalUnchecked)})`}
              </button>
              {aplusScanMessage && <p className="brand-card-note">{aplusScanMessage}</p>}
              {(aplusCoverage.data?.missingProducts?.length ?? 0) > 0 && (
                <>
                  <ul className={showAllAplusMissing ? "brand-card-list brand-card-list-scroll" : "brand-card-list"}>
                    {(aplusCoverage.data?.missingProducts ?? [])
                      .slice(0, showAllAplusMissing ? undefined : 6)
                      .map((product) => (
                        <li key={`${product.asin ?? product.sku}`}>
                          {product.productName || product.sku || product.asin} <span className="muted-line">({product.brand})</span>
                        </li>
                      ))}
                  </ul>
                  {(aplusCoverage.data?.missingProducts?.length ?? 0) > 6 && (
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => setShowAllAplusMissing((value) => !value)}
                    >
                      {showAllAplusMissing
                        ? "Show fewer"
                        : `Show all ${aplusCoverage.data?.missingProducts?.length ?? 0} missing products`}
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </article>
        <article className="brand-card">
          <h2>Compliance Notes</h2>
          <p>
            {complianceNotesMissingCount === 0
              ? "Every eligible product already has compliance notes on file."
              : `${complianceNotesMissingCount} product${complianceNotesMissingCount === 1 ? "" : "s"} missing compliance notes.`}{" "}
            Since these are standard household items with no certification or regulatory audit requirement, apply one
            founder-confirmed statement to every eligible product at once instead of drafting one per product.
          </p>
          <button
            type="button"
            onClick={applyStandardComplianceNotes}
            disabled={isApplyingComplianceNotes || complianceNotesMissingCount === 0}
          >
            {isApplyingComplianceNotes
              ? "Applying…"
              : complianceNotesMissingCount === 0
                ? "All products covered"
                : `Apply to all ${complianceNotesMissingCount} eligible products`}
          </button>
          {complianceNotesMessage && <p className="brand-card-note">{complianceNotesMessage}</p>}
        </article>
        <article className="brand-card">
          <h2>Package Contents — Test Tube Planter family</h2>
          <p>
            {packageContentsMissingCount === 0
              ? "Every eligible product in this family already has package contents on file."
              : `${packageContentsMissingCount} Wooden Wall Hanging Test Tube Planter variant${
                  packageContentsMissingCount === 1 ? "" : "s"
                } missing package contents.`}{" "}
            These are the same physical product as the already-documented siblings in this family, just a
            different print or color -- apply the same confirmed contents to all of them at once instead of
            one at a time.
          </p>
          <button
            type="button"
            onClick={applyTestTubePlanterPackageContents}
            disabled={isApplyingPackageContents || packageContentsMissingCount === 0}
          >
            {isApplyingPackageContents
              ? "Applying…"
              : packageContentsMissingCount === 0
                ? "All products covered"
                : `Apply to all ${packageContentsMissingCount} eligible products`}
          </button>
          {packageContentsMessage && <p className="brand-card-note">{packageContentsMessage}</p>}
        </article>
        <article className="brand-card creative-assets-card">
          <h2>Creative Assets</h2>
          {topProducts.length === 0 ? <EmptyBlock text="No product data available" /> : (
            <div className="asset-grid">
              {topProducts.map((product) => (
                <ProductThumb key={product.key} product={product} variant="medium" fallbackType="creative" className="asset-placeholder" />
              ))}
            </div>
          )}
        </article>
        <article className="brand-card top-products-card">
          <h2>Top Brand Products</h2>
          {topProducts.length === 0 ? <EmptyBlock text="No product data available" /> : topProducts.map((product) => (
            <button type="button" className="brand-product-row" key={product.key} onClick={() => navigate("Product Detail", product)}>
              <ProductThumb product={product} className="product-thumb" />
              <span>{product.name}</span>
              <strong>{formatMoney(product.price)}</strong>
              <FounderBadge value={product.profitStatus ?? "Needs data"} />
            </button>
          ))}
        </article>
        <article className="brand-card campaign-card">
          <h2>Brand Ideas & Campaigns</h2>
          <p>Seasonal bundles, brand story refresh, and creative opportunities can be prepared for founder approval.</p>
          <button type="button" onClick={() => navigate("Growth Engine")}>Open Growth Engine</button>
        </article>
      </section>

      <section className="founder-section brand-readiness-overview">
        <div className="section-heading">
          <h2>Brand Readiness by Brand</h2>
          <p>Computed from your real Product Passport data &mdash; one score per brand you sell under.</p>
        </div>
        {brandReadiness.loading ? <EmptyBlock text="Loading brand readiness…" /> :
          brandReadiness.error ? <ErrorBlock text="Could not load brand readiness." /> :
          brands.length === 0 ? <EmptyBlock text="No product data available" /> : (
            <div className="brand-readiness-grid">
              {brands.map((brand) => <BrandReadinessCard key={brand.brandName} brand={brand} />)}
            </div>
          )}
      </section>
    </div>
  );
}

const PPC_RECOMMENDATION_CATEGORY_LABELS: Record<string, string> = {
  exactMatchOpportunities: "Exact match opportunity",
  productTargetingOpportunities: "Product targeting opportunity",
  watchlistWasteTerms: "Watchlist (possible waste)",
  negativeKeywordCandidates: "Negative keyword candidate",
  negativeProductTargetCandidates: "Negative product target candidate",
  bidDownCandidates: "Bid-down candidate",
  productPageCheckWarnings: "Check listing page",
  profitRiskWarnings: "Profit risk warning",
  monitorOnlyTerms: "Monitor only"
};

function allPpcRecommendationItems(
  ppc: PpcRecommendationResponse | null | undefined
): Array<AmazonAdsRecommendationItem & { category: string }> {
  if (!ppc) return [];
  const combined: Array<AmazonAdsRecommendationItem & { category: string }> = [];
  for (const category of Object.keys(PPC_RECOMMENDATION_CATEGORY_LABELS)) {
    const items = (ppc as AnyRecord)[category];
    if (Array.isArray(items)) {
      for (const item of items) combined.push({ ...(item as AmazonAdsRecommendationItem), category });
    }
  }
  return combined.sort((a, b) => readNumber(b.priorityScore) - readNumber(a.priorityScore));
}

function campaignNameMatchesAsin(name: string | null | undefined, asin: string): boolean {
  if (!name || !asin) return false;
  return name.toUpperCase().includes(asin.toUpperCase());
}

function ppcRiskItems(ppc: PpcRecommendationResponse | null | undefined): AmazonAdsRecommendationItem[] {
  if (!ppc) return [];
  const combined = [
    ...(ppc.profitRiskWarnings ?? []),
    ...(ppc.negativeKeywordCandidates ?? []),
    ...(ppc.negativeProductTargetCandidates ?? []),
    ...(ppc.watchlistWasteTerms ?? [])
  ];
  return combined.sort((a, b) => readNumber(b.priorityScore) - readNumber(a.priorityScore));
}

function SalesAdsPage({ navigate }: { navigate: FounderNavigate }) {
  const adsSummary = useApi<AmazonAdsDashboardSummary>(() => getJson(`/api/amazon-ads/dashboard-summary?sellerId=${SELLER_ID}&days=7`));
  const ppc = useApi<PpcRecommendationResponse>(() => getJson(`/api/amazon-ads/ppc-recommendations?sellerId=${SELLER_ID}&days=30&targetAcos=35`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const salesSummary = useApi<AmazonSpSalesSummary>(() => getJson(`/api/amazon-sp/sales-summary?sellerId=${SELLER_ID}&days=7`));
  const totals = adsSummary.data?.totals;
  const dailyTrend = adsSummary.data?.dailyTrend ?? [];
  const ppcRisks = ppcRiskItems(ppc.data).slice(0, 4);
  const products = mergeFounderProducts(economics.data);
  const salesTrend = dailyTrend.map((day: AmazonAdsDashboardDailyTrend) => readNumber(day.sales));
  const adsTrend = dailyTrend.map((day: AmazonAdsDashboardDailyTrend) => readNumber(day.cost));
  const salesMax = Math.max(...salesTrend, 0);
  const adsMax = Math.max(...adsTrend, 0);
  const hasAdsError = Boolean(adsSummary.error);
  const topSellingSku = [...(salesSummary.data?.bySku ?? [])].sort((a, b) => readNumber(b.sales) - readNumber(a.sales)).slice(0, 5);
  const realProfit = computeRealProfitSummary(salesSummary.data?.bySku ?? [], rowsOf<ProductEconomics>(economics.data), readNumber(totals?.cost));
  const realProfitLoading = salesSummary.loading || economics.loading || adsSummary.loading;

  return (
    <div className="page founder-page">
      <PageHeader title="Sales & Ads" subtitle="Ad-attributed sales, spend, and ACOS from Amazon Ads (last 7 days)." />
      {hasAdsError ? <SafetyBanner text="Amazon Ads data could not be loaded right now. Showing whatever is available." /> : null}
      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Ad Sales (7d)" value={adsSummary.loading ? "…" : formatMoney(totals?.sales)} />
        <FounderMetric label="Ad Orders (7d)" value={adsSummary.loading ? "…" : cleanFounderText(totals?.orders, "0")} />
        <FounderMetric label="Ad Spend (7d)" value={adsSummary.loading ? "…" : formatMoney(totals?.cost)} />
        <FounderMetric label="ACOS" value={adsSummary.loading ? "…" : formatPercent(totals?.acos)} />
        <FounderMetric label="ROAS" value={adsSummary.loading ? "…" : totals?.roas != null ? `${Number(totals.roas).toFixed(2)}x` : "—"} />
        <FounderMetric label="PPC Risk" value={ppc.loading ? "…" : ppcRisks.length} />
      </div>
      <p className="section-note">"Ad Sales" and "Ad Orders" count only sales Amazon attributes to ads — not your total store sales.</p>

      <div className="section-heading">
        <h2>Total Store Sales</h2>
        <p>Real orders from your Amazon Seller account (not just ad-attributed).</p>
      </div>
      {salesSummary.error ? <SafetyBanner text="Real store sales could not be loaded right now. Showing whatever is available." /> : null}
      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Total Sales (7d)" value={salesSummary.loading ? "…" : formatMoney(salesSummary.data?.totalSales)} tone="green" />
        <FounderMetric label="Total Orders (7d)" value={salesSummary.loading ? "…" : cleanFounderText(salesSummary.data?.totalOrders, "0")} />
        <FounderMetric label="Total Units (7d)" value={salesSummary.loading ? "…" : cleanFounderText(salesSummary.data?.confirmedUnits, "0")} />
        <FounderMetric label="Avg Order Value" value={salesSummary.loading ? "…" : formatMoney(salesSummary.data?.averageOrderValue)} />
        <FounderMetric label="Pending Sales" value={salesSummary.loading ? "…" : formatMoney(salesSummary.data?.pendingSales)} />
        <FounderMetric label="Cancelled Sales" value={salesSummary.loading ? "…" : formatMoney(salesSummary.data?.cancelledSales)} />
      </div>
      <p className="section-note">"Total Sales" counts confirmed orders only. Pending and cancelled orders are shown separately above and are not included in the total.</p>

      <div className="section-heading">
        <h2>Real Profit</h2>
        <p>Real sales minus per-unit product costs minus real ad spend (last 7 days).</p>
      </div>
      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Real Gross Profit (7d)" value={realProfitLoading ? "…" : formatMoney(realProfit.grossProfitBeforeAds)} trend="Before ad spend" tone="gold" />
        <FounderMetric label="Real Net Profit (7d)" value={realProfitLoading ? "…" : formatMoney(realProfit.netProfitAfterAds)} trend="After real ad spend" tone="gold" />
      </div>
      <p className="section-note">{realProfitLoading ? "Loading real profit…" : realProfitTrendText(realProfit)}</p>
      <div className="button-row">
        <button type="button" className="secondary" onClick={() => navigate("Order Profit & Loss")}>See which orders are actually losing money</button>
      </div>

      <Card title="Top Products by Real Sales (7d)">
        {salesSummary.loading ? <LoadingBlock /> : topSellingSku.length === 0 ? <EmptyBlock text="No real order data available yet for this period." /> : (
          <div className="card-list">
            {topSellingSku.map((item) => (
              <article className="item-card compact-card" key={item.sku}>
                <div className="item-top">
                  <ProductThumb product={item} className="action-ledger-thumb" variant="small" />
                  <strong>{cleanFounderText(item.title, item.sku)}</strong>
                </div>
                <p>{formatMoney(item.sales)} sales · {readNumber(item.orders)} orders · {readNumber(item.units)} units</p>
                <span className="section-note">{cleanFounderText(item.sku, "No SKU on file")}</span>
              </article>
            ))}
          </div>
        )}
      </Card>

      <div className="sales-layout">
        <Card title="Ad Sales Trend (daily)">
          {adsSummary.loading ? <LoadingBlock /> : salesTrend.length === 0 ? <EmptyBlock text="No ad sales data available yet." /> : (
            <div className="simple-chart">
              {salesTrend.map((value: number, index: number) => <span key={index} style={{ height: `${salesMax > 0 ? Math.max(8, (value / salesMax) * 100) : 8}%` }} />)}
            </div>
          )}
        </Card>
        <Card title="Ad Spend Trend (daily)">
          {adsSummary.loading ? <LoadingBlock /> : adsTrend.length === 0 ? <EmptyBlock text="No ad spend data available yet." /> : (
            <div className="simple-chart ads-chart">
              {adsTrend.map((value: number, index: number) => <span key={index} style={{ height: `${adsMax > 0 ? Math.max(8, (value / adsMax) * 100) : 8}%` }} />)}
            </div>
          )}
        </Card>
        <Card title="Top PPC Risks">
          {ppc.loading ? <LoadingBlock /> : ppcRisks.length === 0 ? <EmptyBlock text="No PPC risks returned yet." /> : (
            <div className="card-list">
              {ppcRisks.map((risk, index) => (
                <article className="item-card compact-card" key={`${risk.searchTerm}-${risk.campaignId}-${index}`}>
                  <strong>{cleanFounderText(risk.searchTerm, "Search term")}</strong>
                  <p>{cleanFounderText(risk.reason)}</p>
                  <span className="section-note">{cleanFounderText(risk.campaignName, "Unnamed campaign")}</span>
                </article>
              ))}
            </div>
          )}
        </Card>
        <Card title="Profit Warnings">
          {products.filter(productLowProfit).slice(0, 4).map((product) => (
            <button type="button" className="brand-product-row" key={product.key} onClick={() => navigate("Product Detail", product)}>
              <ProductThumb product={product} className="product-thumb" />
              <span>{product.name}</span>
              <FounderBadge value={product.profitStatus ?? "Watch"} />
            </button>
          ))}
          {products.filter(productLowProfit).length === 0 ? <EmptyBlock text="No profit warnings are visible yet." /> : null}
        </Card>
      </div>
      <div className="button-row">
        <button type="button" className="secondary" onClick={() => navigate("CEO Report")}>Open CEO Report</button>
        <button type="button" className="secondary" onClick={() => navigate("PPC Recommendations")}>Open PPC Recommendations</button>
      </div>
    </div>
  );
}

function orderProfitTone(status: unknown): "good" | "watch" | "risk" | "neutral" {
  const label = formatEmpty(status).toUpperCase();
  if (label === "PROFIT") return "good";
  if (label === "LOSS") return "risk";
  if (label === "BREAKEVEN") return "watch";
  return "neutral";
}

// A minimal, valid FounderProduct built from just a sku/asin/name — enough
// to deep-link into Product Passport's Cost Completion Queue and have it
// pre-filter to that exact product. The queue re-derives everything else
// (price, fees, etc.) itself once it loads.
function founderProductStub(sku: string | null, asin: string | null, productName: string | null): FounderProduct {
  const key = sku ? `sku:${sku}` : asin ? `asin:${asin}` : "unknown";
  return {
    key,
    name: productName ?? sku ?? asin ?? "Product",
    brand: "",
    sku: sku ?? "",
    asin: asin ?? "",
    category: "",
    price: null,
    netProfit: null,
    margin: null,
    profitStatus: null,
    readiness: null,
    costStatus: null,
    listingScore: null,
    inventory: null,
    status: null,
    bullets: [],
    description: "",
    dimensions: null,
    weight: null,
    material: null,
    color: null,
    supplierName: null,
    raw: {}
  };
}

function goToCostCompletion(navigate: FounderNavigate, sku: string | null, asin: string | null, productName: string | null) {
  navigate("Product Passport", founderProductStub(sku, asin, productName));
}

function feeBreakdownRows(breakdown: OrderEconomicsFeeBreakdown | null): Array<[string, number]> {
  if (!breakdown) return [];
  return [
    ["Landed / product cost", breakdown.landedCost],
    ["Referral fee", breakdown.referralFee],
    ["Closing fee", breakdown.closingFee],
    ["Shipping fee", breakdown.shippingFee],
    ["Pick & pack fee", breakdown.pickAndPackFee],
    ["Storage fee", breakdown.storageFee],
    ["GST on Amazon fees", breakdown.gstOnAmazonFees],
    ["Return reserve", breakdown.returnReservePerUnit]
  ];
}

function profitBasisLabel(basis: OrderEconomicsOrderRow["profitBasis"]) {
  if (basis === "ACTUAL") return "Actual from Amazon";
  if (basis === "RETURN_IN_PROGRESS") return "Return in progress";
  return "Estimate";
}

function OrderDetailSheet({
  order,
  onClose,
  navigate
}: {
  order: OrderEconomicsOrderRow;
  onClose: () => void;
  navigate: FounderNavigate;
}) {
  const shipTo = [order.shipToCity, order.shipToState, order.shipToPostalCode, order.shipToCountry].filter(Boolean).join(", ");

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet-panel" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Order calculation detail">
        <div className="sheet-header">
          <div>
            <strong>Order {formatShortId(order.amazonOrderId)}</strong>
            <p className="section-note">{order.purchaseDate ? order.purchaseDate.slice(0, 10) : "—"} · <StatusBadge value={order.orderStatus} /></p>
          </div>
          <button type="button" className="secondary" onClick={onClose}>Close</button>
        </div>

        <div className="detail-grid">
          <MetricRow label="Customer / ship-to" value={shipTo || "Not available from Amazon for this order"} />
          <MetricRow
            label="Repeat customer"
            value={
              order.isRepeatShipTo ? (
                <Badge tone="repeat">Same address, {order.shipToOrderCount} orders</Badge>
              ) : (
                "No other orders found at this ship-to address"
              )
            }
          />
          <MetricRow label="Fulfillment channel" value={formatEmpty(order.fulfillmentChannel)} />
          <MetricRow label="Sales channel" value={formatEmpty(order.salesChannel)} />
          <MetricRow label="Order revenue" value={formatMoney(order.orderRevenue)} />
          <MetricRow label="Figures" value={profitBasisLabel(order.profitBasis)} />
          <MetricRow label="Fees, taxes + cost" value={order.orderNonAdCost === null ? "Needs cost data" : formatMoney(order.orderNonAdCost)} />
          <MetricRow label="Real ad spend (pooled)" value={formatMoney(order.orderAdSpend)} />
          <MetricRow label="Profit/loss" value={order.orderEstimatedProfit === null ? "Needs cost data" : formatMoney(order.orderEstimatedProfit)} />
          <MetricRow label="Status" value={<Badge tone={orderProfitTone(order.profitStatus)}>{order.profitStatus.replace(/_/g, " ")}</Badge>} />
        </div>

        {order.isRepeatShipTo ? (
          <>
            <div className="page-section-label">Buying history at this address</div>
            <p className="section-note">
              Matched by ship-to postal code + city/state, not by a confirmed Amazon buyer identity (Amazon
              doesn't share buyer name/email with this app) — see the note at the bottom of this page.
            </p>
            <div className="card-list">
              {order.otherOrdersAtAddress.map((other) => (
                <article className="item-card compact-card" key={other.amazonOrderId}>
                  <strong>{formatShortId(other.amazonOrderId)}</strong>
                  <p>{cleanFounderText(other.productSummary, "Products unknown")}</p>
                  <span className="section-note">
                    {other.purchaseDate ? other.purchaseDate.slice(0, 10) : "—"} · {formatMoney(other.orderRevenue)}
                  </span>
                </article>
              ))}
            </div>
          </>
        ) : null}

        <div className="page-section-label">Products in this order</div>
        {order.lines.map((line) => (
          <div className="sheet-line-card" key={line.orderItemId}>
            <div className="sheet-line-head">
              <ProductThumb product={{ mainImageUrl: line.imageUrl, imageUrl: line.imageUrl, name: line.productName } as AnyRecord} className="product-thumb" variant="small" />
              <div>
                <strong>{cleanFounderText(line.productName, line.sku ?? line.asin ?? "Unknown product")}</strong>
                <p className="section-note">SKU {cleanFounderText(line.sku, "—")} · ASIN {cleanFounderText(line.asin, "—")} · Qty {line.quantityOrdered}</p>
              </div>
              {line.profitStatus === "NEEDS_COST_DATA" ? (
                <button type="button" className="secondary" onClick={() => goToCostCompletion(navigate, line.sku, line.asin, line.productName)}>
                  Fill Cost Data
                </button>
              ) : (
                <Badge tone={orderProfitTone(line.profitStatus)}>{line.profitStatus.replace(/_/g, " ")}</Badge>
              )}
            </div>

            <div className="detail-grid">
              <MetricRow label="Item price" value={formatMoney(line.itemRevenue + line.promotionDiscount)} />
              <MetricRow label="Promotion discount" value={formatMoney(line.promotionDiscount)} />
              <MetricRow label="Net revenue (this line)" value={formatMoney(line.itemRevenue)} />
              <MetricRow label="Item tax collected" value={formatMoney(line.itemTax)} />
              <MetricRow label="Real allocated ad spend" value={formatMoney(line.allocatedAdSpend)} />
              {!line.hasAdSpendDataForAsinDate ? <MetricRow label="Ad spend note" value="No ad spend recorded for this product on this date" /> : null}
            </div>

            {line.actualBreakdown ? (
              <>
                <p className="section-note">Worked out from Amazon&apos;s settlement for this order:</p>
                <div className="detail-grid">
                  {line.actualBreakdown.map((row) => (
                    <MetricRow key={row.label} label={row.label} value={formatMoney(row.amount)} />
                  ))}
                  <MetricRow label="Real allocated ad spend" value={formatMoney(-line.allocatedAdSpend)} />
                </div>
              </>
            ) : line.feeBreakdownTotal ? (
              <>
                <p className="section-note">Estimated Amazon fees &amp; costs for this line (from Product Economics):</p>
                <div className="detail-grid">
                  {feeBreakdownRows(line.feeBreakdownTotal).map(([label, value]) => (
                    <MetricRow key={label} label={label} value={formatMoney(value)} />
                  ))}
                  <MetricRow label="Total incl. GST on sale, less GST credit" value={formatMoney(line.nonAdCostTotal)} />
                </div>
              </>
            ) : (
              <div className="warning-card">
                <strong>No saved cost data for this product</strong>
                <p>{cleanFounderText(line.missingCostDataReason, "Add cost data in Product Economics to see a real profit/loss number.")}</p>
              </div>
            )}

            <div className="detail-grid">
              <MetricRow label="Profit/loss (this line)" value={line.estimatedProfit === null ? "Needs cost data" : formatMoney(line.estimatedProfit)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type SalesTrafficProduct = {
  asin: string; sku: string | null; sessions: number; pageViews: number; unitsOrdered: number; orderedSales: number;
  conversionPct: number | null; avgBuyBoxPct: number | null; sessionsChangePct: number | null; unitsChangePct: number | null;
  adSpend: number; adSales: number; organicSalesEstimate: number; tacosPct: number | null; flags: string[];
};
type SalesTrafficResponse = {
  data?: {
    days: number; hasData: boolean; lastSnapshotDate: string | null; missingTrafficDays?: string[];
    totals: { sessions: number; pageViews: number; unitsOrdered: number; orderedSales: number; conversionPct: number | null };
    products: SalesTrafficProduct[];
  };
};

const SALES_TRAFFIC_FLAG_TEXT: Record<string, string> = {
  LOW_CONVERSION: "Visitors are not buying",
  SALES_DROP: "Sales dropped",
  TRAFFIC_DROP: "Visits dropped",
  LOW_BUY_BOX: "Losing the Buy Box"
};

type StrategicView = { score: number | null; positioning: string; positioningNote: string; doNot: string[]; notMeasured: string[] };
type FestivalView = { name: string; daysAway: number; inPrepWindow: boolean; advice: string };
type StrategyRowView = { verdict: string; headline: string; action: string; sku: string | null; asin: string | null; productName: string | null; sessions: number; unitsOrdered: number; strategic?: StrategicView };
type StrategyResponse = { data?: { counts: Record<string, number>; products: StrategyRowView[]; festivals?: FestivalView[] } };
const STRATEGY_LABEL: Record<string, string> = {
  PUSH: "Push with ads", HOLD: "Hold, small ad budget", ORGANIC_ONLY: "Organic only, no ads", LOSING_MONEY: "Losing money",
  FIX_LISTING: "Fix listing", INVESTIGATE: "Investigate", FIX_COSTS: "Fill costs"
};

const STRATEGY_COLOR: Record<string, string> = {
  LOSING_MONEY: "#e11d48", INVESTIGATE: "#f97316", FIX_LISTING: "#fb923c", FIX_COSTS: "#a1a1aa",
  ORGANIC_ONLY: "#f5b84b", HOLD: "#45a2f6", PUSH: "#00a326"
};

function ProductHeatMap({ products }: { products: StrategyRowView[] }) {
  const legend = ["LOSING_MONEY", "INVESTIGATE", "FIX_LISTING", "FIX_COSTS", "ORGANIC_ONLY", "HOLD", "PUSH"];
  return (
    <div className="card heatmap-card">
      <h2>Catalogue heat map</h2>
      <p className="section-note">One hexagon is one product. Hover to see what to do.</p>
      <div className="heatmap-grid">
        {products.map((p) => (
          <div
            key={`${p.asin}-${p.sku}`}
            className="heatmap-hex"
            style={{ background: STRATEGY_COLOR[p.verdict] ?? "#d4d4d8" }}
            title={`${p.productName ?? p.sku ?? p.asin} — ${STRATEGY_LABEL[p.verdict] ?? p.verdict}: ${p.action}`}
          />
        ))}
      </div>
      <div className="heatmap-legend">
        {legend.map((k) => (
          <span key={k}><i style={{ background: STRATEGY_COLOR[k] }} />{STRATEGY_LABEL[k]}</span>
        ))}
      </div>
    </div>
  );
}

function WeeklyStrategyPage() {
  const st = useApi<StrategyResponse>(() => getJson(`/api/strategy/weekly?sellerId=${SELLER_ID}`));
  const d = st.data?.data ?? null;
  return (
    <div className="page founder-page">
      <PageHeader title="Weekly Strategy" subtitle="One clear recommendation for every product, based on its real profit room and how visitors behave. Advice only — nothing is changed on Amazon." />
      {st.error ? <SafetyBanner text="Strategy could not be loaded right now." /> : null}
      <div className="quick-status-strip g8-kpis">
        {Object.keys(STRATEGY_LABEL).map((k) => (
          <FounderMetric key={k} label={STRATEGY_LABEL[k]} value={st.loading ? "…" : String(d?.counts[k] ?? 0)} />
        ))}
      </div>
      {d && d.festivals && d.festivals.length > 0 ? (
        <Card title="Festival calendar (India)">
          <div className="card-list">
            {d.festivals.map((f) => (
              <article className="item-card compact-card" key={f.name}>
                <div className="item-top"><strong>{f.name}</strong><StatusBadge value={f.inPrepWindow ? "Prepare now" : `${f.daysAway} days`} /></div>
                <p>{f.advice}</p>
              </article>
            ))}
          </div>
          <p className="section-note">Dates are approximate. Confirm each year before planning stock.</p>
        </Card>
      ) : null}
      {d && d.products.length > 0 ? <ProductHeatMap products={d.products} /> : null}
      {d && d.products.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>Verdict</th><th>Why</th><th>What to do</th><th>Approach</th><th>Do not</th><th>Score</th><th>Visits (7d)</th><th>Units (7d)</th></tr></thead>
            <tbody>
              {d.products.map((p) => (
                <tr key={`${p.asin}-${p.sku}`}>
                  <td>{p.productName ?? p.sku ?? p.asin}</td>
                  <td><StatusBadge value={STRATEGY_LABEL[p.verdict] ?? p.verdict} /></td>
                  <td>{p.headline}</td>
                  <td>{p.action}</td>
                  <td>{p.strategic ? (p.strategic.positioning === "DIFFERENTIATE" ? "Differentiate" : p.strategic.positioning === "COST_EFFICIENCY" ? "Cost efficiency" : "Not decided") : "—"}</td>
                  <td>{p.strategic && p.strategic.doNot.length ? p.strategic.doNot.join(" ") : "—"}</td>
                  <td>{p.strategic?.score ?? "—"}</td>
                  <td>{p.sessions}</td>
                  <td>{p.unitsOrdered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

type CoverageEngine = { engine_no: number; engine_name: string; brain_group: string; mapped_template: string | null; build_status: string; status_note: string | null };
type CoverageResponse = { data?: { total: number; byStatus: Record<string, number>; byBrain: Record<string, Record<string, number>>; engines: CoverageEngine[] } };
const COVERAGE_LABEL: Record<string, string> = { PARTIAL_CHECK: "Partly covered", WAITING_FOR_DATA: "Waiting for data", PLANNED: "Planned", LIVE: "Built" };

type PlaybookHitView = { key: string; title: string; trigger: string; actions: string[]; approvalTier: string };
type PlaybooksResponse = { data?: { counts: Record<string, number>; products: Array<{ asin: string; sku: string | null; productName: string | null; hits: PlaybookHitView[] }> } };
const PLAYBOOK_LABEL: Record<string, string> = { LOW_CTR: "Low click rate", HIGH_ACOS: "Ads cost too much", LOW_CONVERSION: "Visitors not buying", RETURN_REDUCTION: "Too many returns" };

function PlaybooksPage() {
  const pb = useApi<PlaybooksResponse>(() => getJson(`/api/playbooks/weekly?sellerId=${SELLER_ID}`));
  const d = pb.data?.data ?? null;
  return (
    <div className="page founder-page">
      <PageHeader title="Playbooks" subtitle="Ready-made fixes for products that match a known problem. Advice only — nothing is changed on Amazon without your approval." />
      {pb.error ? <SafetyBanner text="Playbooks could not be loaded right now." /> : null}
      <div className="quick-status-strip g8-kpis">
        {Object.keys(PLAYBOOK_LABEL).map((k) => (
          <FounderMetric key={k} label={PLAYBOOK_LABEL[k]} value={pb.loading ? "…" : String(d?.counts[k] ?? 0)} />
        ))}
      </div>
      {!pb.loading && d && d.products.length === 0 ? <EmptyBlock text="No product matches a playbook right now. This uses the last 7 days of ads, visits and returns." /> : null}
      <div className="card-list">
        {(d?.products ?? []).map((p) => (
          <article className="item-card" key={p.asin}>
            <div className="item-top"><strong>{p.productName ?? p.sku ?? p.asin}</strong></div>
            {p.hits.map((h) => (
              <div key={h.key}>
                <p><StatusBadge value={PLAYBOOK_LABEL[h.key] ?? h.title} /> {h.trigger}</p>
                <ul>{h.actions.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
            ))}
          </article>
        ))}
      </div>
    </div>
  );
}

function EngineCoveragePage() {
  const cov = useApi<CoverageResponse>(() => getJson("/api/blueprint-engines/coverage"));
  const [brain, setBrain] = useState("All");
  const d = cov.data?.data ?? null;
  const brains = d ? Object.keys(d.byBrain) : [];
  const shown = d ? d.engines.filter((e) => brain === "All" || e.brain_group === brain) : [];
  return (
    <div className="page founder-page">
      <PageHeader title="Engine Coverage" subtitle="The blueprint lists 300 engines in six groups. This shows how much of each group is built, partly covered by shared checks, waiting for data, or still planned." />
      {cov.error ? <SafetyBanner text="Engine coverage could not be loaded right now." /> : null}
      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Blueprint engines" value={cov.loading ? "…" : String(d?.total ?? 0)} />
        {Object.keys(COVERAGE_LABEL).map((k) => (
          <FounderMetric key={k} label={COVERAGE_LABEL[k]} value={cov.loading ? "…" : String(d?.byStatus[k] ?? 0)} />
        ))}
      </div>
      <div className="button-row">
        {["All", ...brains].map((b) => (
          <button key={b} type="button" className={brain === b ? "" : "secondary"} onClick={() => setBrain(b)}>{b}</button>
        ))}
      </div>
      {d ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>No.</th><th>Engine</th><th>Group</th><th>Status</th><th>Note</th></tr></thead>
            <tbody>
              {shown.map((e) => (
                <tr key={e.engine_no}>
                  <td>{e.engine_no}</td>
                  <td>{e.engine_name}</td>
                  <td>{e.brain_group}</td>
                  <td><StatusBadge value={COVERAGE_LABEL[e.build_status] ?? e.build_status} /></td>
                  <td>{e.status_note ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

function SalesTrafficPage() {
  const [days, setDays] = useState(14);
  const st = useApi<SalesTrafficResponse>(() => getJson(`/api/sales-traffic/summary?sellerId=${SELLER_ID}&days=${days}`), [days]);
  const d = st.data?.data ?? null;
  const fmtPct = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v}%`);
  const fmtChange = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v > 0 ? "+" : ""}${v}%`);
  return (
    <div className="page founder-page">
      <PageHeader title="Sales & Traffic" subtitle="How many people visit each product on Amazon, and how many buy. Data comes straight from Amazon's own report." />
      {st.error ? <SafetyBanner text="Sales & traffic could not be loaded right now." /> : null}
      <div className="button-row">
        {[7, 14, 30].map((option) => (
          <button key={option} type="button" className={days === option ? "" : "secondary"} onClick={() => setDays(option)}>Last {option} days</button>
        ))}
      </div>
      {!st.loading && d?.missingTrafficDays?.length ? (
        <div className="warning-card">
          <strong>Amazon has not sent visitor counts for {d.missingTrafficDays.length} of these days</strong>
          <p>{d.missingTrafficDays.join(", ")}. These days are left out of the figures below, including their units and sales. The app asks Amazon for them again each day.</p>
        </div>
      ) : null}
      {!st.loading && d && !d.hasData ? (
        <div className="warning-card">
          <strong>No Amazon traffic data yet</strong>
          <p>The first report is requested by the daily Amazon sync. Numbers will appear here after it runs.</p>
        </div>
      ) : null}
      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Visits (sessions)" value={st.loading ? "…" : String(d?.totals.sessions ?? 0)} />
        <FounderMetric label="Page Views" value={st.loading ? "…" : String(d?.totals.pageViews ?? 0)} />
        <FounderMetric label="Units Ordered" value={st.loading ? "…" : String(d?.totals.unitsOrdered ?? 0)} />
        <FounderMetric label="Ordered Sales" value={st.loading ? "…" : formatMoney(d?.totals.orderedSales)} tone="green" />
        <FounderMetric label="Conversion" value={st.loading ? "…" : fmtPct(d?.totals.conversionPct)} tone="gold" />
      </div>
      {d && d.products.length > 0 ? (
        <p className="section-note">Organic is an estimate: total ordered sales minus sales Amazon credits to ads. "Ad cost / total sales" shows how much of your sales money goes back into ads.</p>
      ) : null}
      {d && d.products.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product (ASIN)</th><th>Visits</th><th>vs before</th><th>Units</th><th>vs before</th><th>Sales</th><th>Conversion</th><th>Buy Box</th><th>Ad spend</th><th>Ad sales</th><th>Organic (est.)</th><th>Ad cost / total sales</th><th>Watch</th></tr>
            </thead>
            <tbody>
              {d.products.map((p) => (
                <tr key={p.asin}>
                  <td>{p.sku ? `${p.sku} · ` : ""}{p.asin}</td>
                  <td>{p.sessions}</td>
                  <td>{fmtChange(p.sessionsChangePct)}</td>
                  <td>{p.unitsOrdered}</td>
                  <td>{fmtChange(p.unitsChangePct)}</td>
                  <td>{formatMoney(p.orderedSales)}</td>
                  <td>{fmtPct(p.conversionPct)}</td>
                  <td>{fmtPct(p.avgBuyBoxPct)}</td>
                  <td>{formatMoney(p.adSpend)}</td>
                  <td>{formatMoney(p.adSales)}</td>
                  <td>{formatMoney(p.organicSalesEstimate)}</td>
                  <td>{fmtPct(p.tacosPct)}</td>
                  <td>{p.flags.length ? p.flags.map((f) => SALES_TRAFFIC_FLAG_TEXT[f] ?? f).join(", ") : "OK"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

function OrderEconomicsPage({ navigate }: { navigate: FounderNavigate }) {
  const [days, setDays] = useState(7);
  const [selectedOrder, setSelectedOrder] = useState<OrderEconomicsOrderRow | null>(null);
  const orderEconomics = useApi<OrderEconomicsResponse>(
    () => getJson(`/api/order-economics/summary?sellerId=${SELLER_ID}&days=${days}`),
    [days]
  );

  const summary = orderEconomics.data?.summary ?? null;
  const orders = orderEconomics.data?.orders ?? [];
  const topLossProducts = orderEconomics.data?.topLossProducts ?? [];
  const topProfitProducts = orderEconomics.data?.topProfitProducts ?? [];
  const productsNeedingCostData = orderEconomics.data?.productsNeedingCostData ?? [];
  const caveats = orderEconomics.data?.caveats ?? [];

  function onStatusClick(order: OrderEconomicsOrderRow) {
    if (order.profitStatus === "NEEDS_COST_DATA") {
      const needsDataLine = order.lines.find((line) => line.profitStatus === "NEEDS_COST_DATA") ?? order.lines[0] ?? null;
      goToCostCompletion(navigate, needsDataLine?.sku ?? null, needsDataLine?.asin ?? null, needsDataLine?.productName ?? null);
      return;
    }
    setSelectedOrder(order);
  }

  // Worst losses first, so the founder sees the orders that need attention
  // without having to sort a long list themselves.
  const sortedOrders = [...orders].sort((a, b) => {
    const aProfit = a.orderEstimatedProfit ?? Number.POSITIVE_INFINITY;
    const bProfit = b.orderEstimatedProfit ?? Number.POSITIVE_INFINITY;
    return aProfit - bProfit;
  });
  const visibleOrders = sortedOrders.slice(0, 100);

  return (
    <div className="page founder-page">
      <PageHeader
        title="Order Profit & Loss"
        subtitle="Settled orders use Amazon's actual payment lines; newer orders are estimates. Ad spend is included."
      />
      {orderEconomics.error ? <SafetyBanner text="Order profit/loss could not be loaded right now. Showing whatever is available." /> : null}

      <div className="button-row">
        {[7, 14, 30, 60, 90].map((option) => (
          <button
            key={option}
            type="button"
            className={days === option ? "" : "secondary"}
            onClick={() => setDays(option)}
          >
            Last {option} days
          </button>
        ))}
      </div>

      <div className="quick-status-strip g8-kpis">
        <FounderMetric label="Orders Considered" value={orderEconomics.loading ? "…" : cleanFounderText(summary?.ordersConsidered, "0")} />
        <FounderMetric label="Total Revenue" value={orderEconomics.loading ? "…" : formatMoney(summary?.totalRevenue)} tone="green" />
        <FounderMetric label="Ad Spend inside Orders" value={orderEconomics.loading ? "…" : formatMoney(summary?.totalAdSpend)} />
        <FounderMetric label="Profit from Orders" value={orderEconomics.loading ? "…" : formatMoney(summary?.totalEstimatedProfit)} />
        <FounderMetric label="Net Profit (all costs)" value={orderEconomics.loading ? "…" : formatMoney(summary?.netProfit ?? summary?.totalEstimatedProfit)} tone="gold" />
        <FounderMetric label="Loss-Making Orders" value={orderEconomics.loading ? "…" : cleanFounderText(summary?.lossOrderCount, "0")} />
        <FounderMetric label="Needs Cost Data" value={orderEconomics.loading ? "…" : cleanFounderText(summary?.needsCostDataOrderCount, "0")} />
      </div>
      <p className="section-note">Cancelled orders are excluded ({orderEconomics.loading ? "…" : cleanFounderText(summary?.cancelledOrdersExcluded, "0")} excluded this period).</p>

      {summary && summary.netProfit !== undefined ? (
        <p className="section-note">
          Net profit = profit from orders ({formatMoney(summary.totalEstimatedProfit)}) − ad spend not inside those orders ({formatMoney(summary.unallocatedAdSpend)}) − cancellation charges ({formatMoney(summary.cancellationCharges)}).
          {" "}{summary.actualOrderCount} orders use Amazon&apos;s actual figures, {summary.estimatedOrderCount} are estimates.
        </p>
      ) : null}

      {summary && summary.zeroConversionAdSpend > 0 ? (
        <div className="warning-card">
          <strong>{formatMoney(summary.zeroConversionAdSpend)} in ad spend had zero real orders</strong>
          <p>
            Across {summary.zeroConversionAsinDateCount} product/day combinations this period, ads spent money on a
            product that got no real Amazon order that same day. This is the clearest sign of "ads spending all day
            with no sale" — check these products' campaigns and dayparting first.
          </p>
        </div>
      ) : null}

      <div className="sales-layout">
        <Card title="Products Losing the Most Money">
          {orderEconomics.loading ? <LoadingBlock /> : topLossProducts.length === 0 ? <EmptyBlock text="No loss-making products in this period." /> : (
            <div className="card-list">
              {topLossProducts.map((product: OrderEconomicsProductRollup) => (
                <article className="item-card compact-card" key={`${product.sku ?? product.asin}`}>
                  <strong>{cleanFounderText(product.productName, product.sku ?? product.asin ?? "Unknown product")}</strong>
                  <p>{formatMoney(product.totalEstimatedProfit)} across {product.orderCount} orders ({product.unitsSold} units)</p>
                  <span className="section-note">{cleanFounderText(product.sku, "No SKU on file")} · {formatMoney(product.totalAdSpend)} ad spend</span>
                </article>
              ))}
            </div>
          )}
        </Card>
        <Card title="Most Profitable Products">
          {orderEconomics.loading ? <LoadingBlock /> : topProfitProducts.length === 0 ? <EmptyBlock text="No profitable products found yet." /> : (
            <div className="card-list">
              {topProfitProducts.map((product: OrderEconomicsProductRollup) => (
                <article className="item-card compact-card" key={`${product.sku ?? product.asin}`}>
                  <strong>{cleanFounderText(product.productName, product.sku ?? product.asin ?? "Unknown product")}</strong>
                  <p>{formatMoney(product.totalEstimatedProfit)} across {product.orderCount} orders ({product.unitsSold} units)</p>
                  <span className="section-note">{cleanFounderText(product.sku, "No SKU on file")} · {formatMoney(product.totalAdSpend)} ad spend</span>
                </article>
              ))}
            </div>
          )}
        </Card>
        <Card
          title="Products Needing Cost Data"
          action={<button type="button" className="secondary" onClick={() => navigate("Product Passport")}>Open Cost Queue</button>}
        >
          {orderEconomics.loading ? <LoadingBlock /> : productsNeedingCostData.length === 0 ? <EmptyBlock text="Every product with a recent order has cost data on file." /> : (
            <div className="card-list">
              {productsNeedingCostData.map((product) => (
                <button
                  type="button"
                  className="item-card compact-card clickable-card"
                  key={`${product.sku ?? product.asin}`}
                  onClick={() => goToCostCompletion(navigate, product.sku, product.asin, product.productName)}
                >
                  <strong>{cleanFounderText(product.productName, product.sku ?? product.asin ?? "Unknown product")}</strong>
                  <p>{product.orderCount} recent orders can't show real profit/loss yet. Click to fill in cost data.</p>
                  <span className="section-note">{cleanFounderText(product.sku, "No SKU on file")}</span>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title={`Orders (worst loss first, ${visibleOrders.length} of ${orders.length} shown) — click a status to see the full calculation`}>
        {orderEconomics.loading ? <LoadingBlock /> : visibleOrders.length === 0 ? <EmptyBlock text="No real orders found for this period." /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Revenue</th>
                  <th>Fees, Taxes + Cost</th>
                  <th>Ad Spend</th>
                  <th>Profit/Loss</th>
                  <th>Customer</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order: OrderEconomicsOrderRow) => (
                  <tr key={order.amazonOrderId} className="clickable-row" onClick={() => onStatusClick(order)}>
                    <td>{formatShortId(order.amazonOrderId)}</td>
                    <td>{order.purchaseDate ? order.purchaseDate.slice(0, 10) : "—"}</td>
                    <td>{formatMoney(order.orderRevenue)}</td>
                    <td>{order.orderNonAdCost === null ? "—" : formatMoney(order.orderNonAdCost)}</td>
                    <td>{formatMoney(order.orderAdSpend)}</td>
                    <td>
                      {order.orderEstimatedProfit === null ? "—" : formatMoney(order.orderEstimatedProfit)}
                      {order.profitBasis && order.profitBasis !== "ACTUAL" ? <span className="section-note"> {profitBasisLabel(order.profitBasis).toLowerCase()}</span> : null}
                    </td>
                    <td>
                      {order.isRepeatShipTo ? (
                        <Badge tone="repeat">Repeat ({order.shipToOrderCount}x)</Badge>
                      ) : (
                        <span className="section-note">—</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="badge-button"
                        onClick={(event) => { event.stopPropagation(); onStatusClick(order); }}
                      >
                        <Badge tone={orderProfitTone(order.profitStatus)}>{order.profitStatus.replace(/_/g, " ")}</Badge>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title="How to read this page">
        <ul className="section-note-list">
          {caveats.map((caveat, index) => (
            <li key={index}>{caveat}</li>
          ))}
        </ul>
      </Card>

      {selectedOrder ? <OrderDetailSheet order={selectedOrder} onClose={() => setSelectedOrder(null)} navigate={navigate} /> : null}
    </div>
  );
}

function ReportsPage({ navigate }: { navigate: FounderNavigate }) {
  const reports = [
    { title: "CEO Report", page: "CEO Report" as AppPage },
    { title: "Daily Summary", page: "Today" as AppPage },
    { title: "Weekly Summary", page: "CEO Report" as AppPage },
    { title: "Profit Report", page: "Competitor Benchmark Tool" as AppPage },
    { title: "PPC Report", page: "PPC Recommendations" as AppPage },
    { title: "Product Readiness Report", page: "Product Passport" as AppPage }
  ];
  return (
    <div className="page founder-page">
      <PageHeader title="Reports" subtitle="Founder summaries and business reports." />
      <div className="reports-grid">
        {reports.map((report) => (
          <button type="button" className="report-card" key={report.title} onClick={() => navigate(report.page)}>
            <span className="report-icon">R</span>
            <strong>{report.title}</strong>
            <span>Open report</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function MoreToolsPage({ navigate }: { navigate: FounderNavigate }) {
  const groups: Array<{ title: string; tools: Array<{ label: string; page: AppPage; note: string }> }> = [
    { title: "Settings & Controls", tools: [
      { label: "Settings", page: "Settings", note: "Workspace preferences" },
      { label: "Safety Settings", page: "Safety Control", note: "Safe mode and approval rules" },
      { label: "AI Budget", page: "AI Gateway", note: "AI budget and usage" },
      { label: "Notifications", page: "Notification Outbox", note: "Queued messages" }
    ] },
    { title: "Operations", tools: [
      { label: "Business Health", page: "Production Health", note: "Operating readiness" },
      { label: "Readiness Check", page: "QA Smoke", note: "Internal checks" },
      { label: "Housekeeping", page: "Maintenance", note: "Safe housekeeping" },
      { label: "Data Status", page: "Data Freshness", note: "Source status" },
      { label: "Activity Timeline", page: "Activity Logs", note: "Recent events" }
    ] },
    { title: "Automation", tools: [
      { label: "Daily AI Run", page: "Daily AI-CGO", note: "Generate safe recommendations" },
      { label: "AI Control Room", page: "Engine Command Center", note: "Advanced AI controls" },
      { label: "Engine Coverage", page: "Engine Coverage", note: "Blueprint engines built vs planned" },
      { label: "Automation Calendar", page: "Scheduler", note: "Automation schedule" },
      { label: "Learning", page: "Learning", note: "Recommendation feedback" }
    ] },
    { title: "Launch & Safety", tools: [
      { label: "Controlled Live Actions", page: "Live Execution", note: "Gated execution only" },
      { label: "Launch Readiness", page: "Launch Gate", note: "Live readiness gate" },
      { label: "Launch Tasks", page: "Launch Checklist", note: "Readiness tasks" },
      { label: "Security", page: "Security Guardrails", note: "Safety blocks and audits" },
      { label: "Recovery Center", page: "Rollback Center", note: "Recovery snapshots" }
    ] },
    { title: "Advanced Growth", tools: [
      { label: "Action Preview", page: "Approval Execution", note: "Approved action preview" },
      { label: "Action Safety", page: "Execution Gateway", note: "Shadow action checks" },
      { label: "Business Alerts", page: "Alert Center", note: "Business alerts" },
      { label: "Experiments", page: "Experiments", note: "Growth experiments" },
      { label: "Product Readiness", page: "Product Passport", note: "Product truth and cost queue" },
      { label: "Listing Readiness", page: "Listing Readiness", note: "Score, gaps, next action per SKU" },
      { label: "Ads Recommendations", page: "PPC Recommendations", note: "Ads ideas" },
      { label: "Image + A+", page: "Image + A+", note: "Creative recommendations" }
    ] }
  ];

  return (
    <div className="page founder-page">
      <PageHeader title="Advanced Admin" subtitle="Internal controls and operating checks for administrators." />
      <div className="warning-card founder-safety-banner">
        <p>Advanced tools are for system checking, launch readiness, and debugging. Daily users usually do not need them.</p>
      </div>
      <div className="more-tool-grid">
        {groups.map((group) => (
          <section className="more-tool-card" key={group.title}>
            <h2>{group.title}</h2>
            <div className="more-tool-list">
              {group.tools.map((tool) => (
                <button type="button" key={`${group.title}-${tool.label}`} onClick={() => navigate(tool.page)}>
                  <strong>{tool.label}</strong>
                  <span>{tool.note}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function todayCommandSummaryOf(value: unknown): TodayCommandSummary {
  const root = recordOf(value);
  return recordOf(root.todayCommand ?? root.summary ?? root.data ?? root.result ?? root) as TodayCommandSummary;
}

function todayCommandNumber(data: AnyRecord, keys: string[]): number {
  const countSources = [
    data,
    recordOf(data.counts),
    recordOf(data.summaryCounts),
    recordOf(data.metrics),
    recordOf(data.actionCounts),
    recordOf(data.engineCounts),
    recordOf(data.learningCounts),
    recordOf(data.executionCounts),
    recordOf(data.listingDraftSummary),
    recordOf(data.creativeRecommendationSummary),
    recordOf(data.alertSummary),
    recordOf(data.alertCenter),
    recordOf(data.experimentSummary),
    recordOf(data.experiments),
    recordOf(data.dataFreshnessSummary),
    recordOf(data.dataFreshness),
    recordOf(data.aiCostSummary),
    recordOf(data.aiGateway),
    recordOf(data.productionHealthSummary),
    recordOf(data.productionReadiness),
    recordOf(data.activityLogs),
    recordOf(data.activityLogsSummary),
    recordOf(data.rollback),
    recordOf(data.rollbackSummary),
    recordOf(data.approvalExecution),
    recordOf(data.approvalExecutionSummary),
    recordOf(data.liveExecution),
    recordOf(data.liveExecutionSummary),
    recordOf(data.launchGate),
    recordOf(data.launchGateSummary),
    recordOf(data.launchChecklist),
    recordOf(data.launchChecklistSummary),
    recordOf(data.scheduler),
    recordOf(data.schedulerSummary),
    recordOf(data.schedulerControl),
    recordOf(data.notificationOutbox),
    recordOf(data.notificationSummary),
    recordOf(data.securityGuardrails),
    recordOf(data.securityGuardrailSummary),
    recordOf(data.maintenance),
    recordOf(data.maintenanceSummary),
    recordOf(data.qaSmoke),
    recordOf(data.qaSmokeLatest),
    recordOf(data.qaSmokeSummary)
  ];
  for (const source of countSources) {
    const value = readFirst(source, keys);
    if (value !== undefined && value !== null && value !== "") return readNumber(value);
  }
  return 0;
}

function SafetyBanner({ text }: { text: string }) {
  return (
    <div className="warning-card approval-warning safety-banner">
      <p>{text}</p>
    </div>
  );
}

function dailyRoot(value: unknown): AnyRecord {
  const root = recordOf(value);
  return recordOf(root.status ?? root.summary ?? root.data ?? root.result ?? root);
}

function dailyRunResultOf(value: unknown): DailyOrchestratorRun {
  const root = recordOf(value);
  return recordOf(root.run ?? root.result ?? root.data ?? root) as DailyOrchestratorRun;
}

function dailyRunRowsOf(value: unknown): DailyOrchestratorRun[] {
  if (Array.isArray(value)) return value as DailyOrchestratorRun[];
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  const rows = root.rows ?? root.runs ?? root.items ?? data.rows ?? data.runs ?? data.items ?? result.rows ?? result.runs ?? result.items;
  return recordsOf(rows) as DailyOrchestratorRun[];
}

function dailyField(source: unknown, keys: string[]): unknown {
  const root = recordOf(source);
  return readFirst(root, keys);
}

function dailyNumber(source: unknown, keys: string[]): number {
  return readNumber(dailyField(source, keys));
}

function dailyList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (value === null || value === undefined || value === "") return [];
  const rows = rowsOf<unknown>(value);
  if (rows.length > 0) return rows;
  return [value];
}

function dailyStatusList(source: AnyRecord, keys: string[]): unknown[] {
  for (const key of keys) {
    const value = dailyField(source, [key]);
    const list = dailyList(value);
    if (list.length > 0) return list;
  }
  return [];
}

function formatDailyListItem(item: unknown): string {
  if (item === null || item === undefined || item === "") return "No details provided.";
  if (typeof item !== "object") return String(item);
  const row = recordOf(item);
  const preferred = row.message ?? row.title ?? row.recommendation ?? row.recommendedAction ?? row.reason ?? row.summary ?? row.description;
  if (preferred !== undefined && preferred !== null && preferred !== "") return String(preferred);
  return JSON.stringify(row);
}

function readinessLabel(value: unknown): string {
  if (typeof value === "boolean") return value ? "READY" : "NOT_READY";
  if (typeof value === "number") return value > 0 ? "READY" : "NOT_READY";
  const normalized = normalizeState(value).replace(/\s+/g, "_");
  if (!normalized) return "UNKNOWN";
  if (["TRUE", "YES", "Y", "1", "READY", "PASS", "PASSED", "GOOD", "AVAILABLE", "COMPLETE", "COMPLETED", "CONNECTED", "OK"].includes(normalized)) {
    return "READY";
  }
  if (["PARTIAL", "WARNING", "WARN", "WATCH", "INCOMPLETE", "NEEDS_INPUT", "NEEDS_COST_DATA", "MISSING_COST_DATA"].includes(normalized)) {
    return "PARTIAL";
  }
  if (["FALSE", "NO", "N", "0", "NOT_READY", "UNREADY", "MISSING", "FAILED", "ERROR", "DISCONNECTED", "BLOCKED", "UNAVAILABLE"].includes(normalized)) {
    return "NOT_READY";
  }
  return normalized;
}

function ReadinessBadge({ value }: { value: unknown }) {
  const label = readinessLabel(value);
  const tone = label === "READY" ? "good" : label === "PARTIAL" || label === "UNKNOWN" ? "watch" : "risk";
  return <Badge tone={tone}>{label}</Badge>;
}

function DailyAiCgoPage({ setActiveTab }: { setActiveTab: (tab: Tab) => void }) {
  const status = useApi<DailyOrchestratorStatus>(() => getJson(`/api/daily-orchestrator/status?sellerId=${SELLER_ID}`));
  const runs = useApi<unknown>(() => getJson(`/api/daily-orchestrator/runs?sellerId=${SELLER_ID}&limit=20`));
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<DailyOrchestratorRun | null>(null);
  const [runError, setRunError] = useState("");
  const [approvalRefreshMessage, setApprovalRefreshMessage] = useState("");

  const statusRoot = dailyRoot(status.data);
  const statusCounts = recordOf(statusRoot.counts);
  const dataReadiness = recordOf(statusRoot.dataReadiness);
  const recentRuns = useMemo(() => dailyRunRowsOf(runs.data), [runs.data]);
  const warnings = dailyStatusList(statusRoot, ["warnings"]);
  const mode = dailyField(statusRoot, ["mode", "executionMode", "runMode"]) ?? "SHADOW";
  const statusCards = [
    { label: "Mode", value: <StatusBadge value={mode} /> },
    { label: "Total Engines", value: status.loading && !status.data ? "..." : dailyNumber(statusCounts, ["totalEngines"]) },
    { label: "Enabled Engines", value: status.loading && !status.data ? "..." : dailyNumber(statusCounts, ["enabledEngines"]) },
    { label: "Pending Approvals", value: status.loading && !status.data ? "..." : dailyNumber(statusCounts, ["pendingApprovals"]) },
    { label: "Last 24h Engine Runs", value: status.loading && !status.data ? "..." : dailyNumber(statusCounts, ["last24hEngineRuns"]) },
    { label: "Last 24h Actions Created", value: status.loading && !status.data ? "..." : dailyNumber(statusCounts, ["last24hActionsCreated"]) },
    { label: "Product Passport Ready", value: <ReadinessBadge value={dailyField(dataReadiness, ["productPassportAvailable"])} /> },
    { label: "Product Economics Ready", value: <ReadinessBadge value={dailyField(dataReadiness, ["productEconomicsAvailable"])} /> },
    { label: "Approval Center Ready", value: <ReadinessBadge value={dailyField(dataReadiness, ["approvalCenterReady"])} /> }
  ];

  async function refreshApprovalSummaryIfAvailable() {
    try {
      const data = await fetchActionLedgerData();
      setApprovalRefreshMessage(`Approval Center refreshed. Pending approvals: ${readNumber(data.summary.pendingCount)}.`);
    } catch {
      setApprovalRefreshMessage("");
    }
  }

  async function runDailyAiCgo() {
    const confirmed = window.confirm("Run Daily AI-CGO in shadow mode? No external action will be executed.");
    if (!confirmed) return;

    setRunning(true);
    setRunError("");
    setApprovalRefreshMessage("");
    try {
      const response = await postJson<unknown>("/api/daily-orchestrator/run", {
        sellerId: SELLER_ID,
        actor: "founder",
        limit: 25,
        runType: "MANUAL"
      });
      setRunResult(dailyRunResultOf(response));
      status.reload();
      runs.reload();
      await refreshApprovalSummaryIfAvailable();
    } catch {
      setRunError("Could not run daily AI-CGO");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page daily-ai-cgo">
      <PageHeader
        title="Daily AI-CGO"
        subtitle="Run the daily AI growth operating system in shadow mode. Recommendations go to Approval Center only."
      />
      <div className="warning-card approval-warning daily-safety-banner">
        <p>Shadow mode active. No Amazon, Ads, Listing, Image, A+, Store, or Social action is executed.</p>
      </div>

      {status.loading && !status.data ? <LoadingBlock text="Loading daily AI-CGO status..." /> : null}
      {status.error ? <ErrorBlock text="Could not load daily status" /> : null}

      <div className="summary-strip daily-status-grid" aria-label="Daily AI-CGO status">
        {statusCards.map((card) => (
          <MetricTile key={card.label} label={card.label} value={card.value} />
        ))}
      </div>

      <div className="daily-command-grid">
        <Card
          title="Run Daily AI-CGO"
          action={(
            <button type="button" onClick={runDailyAiCgo} disabled={running}>
              {running ? "Running daily AI-CGO..." : "Run Daily AI-CGO"}
            </button>
          )}
        >
          <p className="section-note">This creates approval-first recommendations only. No external action executed.</p>
          {running ? <div className="soft-state compact-state">Running daily AI-CGO...</div> : null}
          {runError ? <div className="soft-state error-state compact-state">{runError}</div> : null}
          {approvalRefreshMessage ? <div className="soft-state success-state compact-state">{approvalRefreshMessage}</div> : null}
        </Card>

        <Card title="Quick Links">
          <div className="quick-link-grid">
            <button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>Open Approval Center</button>
            <button type="button" onClick={() => setActiveTab("Engine Command Center")}>Open Engine Command Center</button>
            <button type="button" onClick={() => setActiveTab("Product Passport")}>Open Product Passport Cost Queue</button>
            <button type="button" onClick={() => setActiveTab("CEO Report")}>Open CEO Report</button>
          </div>
        </Card>
      </div>

      <Card title="Warnings">
        {status.loading && !status.data ? (
          <LoadingBlock text="Loading daily AI-CGO status..." />
        ) : status.error ? (
          <ErrorBlock text="Could not load daily status" />
        ) : warnings.length === 0 ? (
          <EmptyBlock text="No daily AI-CGO warnings right now." />
        ) : (
          <ul className="clean-list daily-list">
            {warnings.map((warning, index) => (
              <li key={index}>{formatDailyListItem(warning)}</li>
            ))}
          </ul>
        )}
      </Card>

      {runResult ? <DailyRunResultPanel result={runResult} /> : null}

      <Card
        title="Recent Runs"
        action={<button type="button" className="secondary" onClick={runs.reload}>Refresh Runs</button>}
      >
        {runs.loading ? <LoadingBlock text="Loading recent runs..." /> : runs.error ? (
          <ErrorBlock text="Could not load recent runs" />
        ) : recentRuns.length === 0 ? (
          <EmptyBlock text="No Daily AI-CGO runs yet." />
        ) : (
          <div className="daily-run-list">
            {recentRuns.map((run, index) => {
              const runId = dailyField(run, ["runId", "id", "dailyRunId", "run_id"]) ?? index;
              return (
                <article className="item-card daily-run-card" key={String(runId)}>
                  <div className="item-top">
                    <strong>{formatShortId(runId)}</strong>
                    <StatusBadge value={dailyField(run, ["runStatus", "status", "run_status"])} />
                  </div>
                  <div className="detail-grid">
                    <MetricRow label="Started At" value={formatLocalDateTime(dailyField(run, ["startedAt", "started_at"]))} />
                    <MetricRow label="Finished At" value={formatLocalDateTime(dailyField(run, ["finishedAt", "finished_at"]))} />
                    <MetricRow label="Run Type" value={formatEmpty(dailyField(run, ["runType", "run_type"]))} />
                    <MetricRow label="Engines Planned" value={formatEmpty(dailyField(run, ["enginesPlanned", "plannedEngines", "engines_planned"]))} />
                    <MetricRow label="Engines Run" value={formatEmpty(dailyField(run, ["enginesRun", "enginesRunCount", "engines_run"]))} />
                    <MetricRow label="Actions Created" value={formatEmpty(dailyField(run, ["actionsCreated", "actionsCreatedCount", "actions_created"]))} />
                    <MetricRow label="Skipped Count" value={formatEmpty(dailyField(run, ["skippedCount", "skipped", "skipped_count"]))} />
                    <MetricRow label="Failed Count" value={formatEmpty(dailyField(run, ["failedCount", "failed", "failed_count"]))} />
                    <MetricRow label="Approval Pending Before" value={formatEmpty(dailyField(run, ["approvalPendingBefore", "pendingBefore", "approval_pending_before"]))} />
                    <MetricRow label="Approval Pending After" value={formatEmpty(dailyField(run, ["approvalPendingAfter", "pendingAfter", "approval_pending_after"]))} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

function DailyRunResultPanel({ result }: { result: DailyOrchestratorRun }) {
  const actionsCreated = dailyNumber(result, ["actionsCreated", "actionsCreatedCount", "actions_created"]);
  const warnings = dailyStatusList(result, ["warnings", "warningMessages", "alerts"]);
  const recommendations = dailyStatusList(result, ["recommendations", "recommendedActions", "topRecommendations"]);
  const message = dailyField(result, ["message", "summary", "statusMessage"]);
  const rows: Array<[string, ReactNode]> = [
    ["runId", formatEmpty(dailyField(result, ["runId", "id", "dailyRunId", "run_id"]))],
    ["runStatus", <StatusBadge key="run-status" value={dailyField(result, ["runStatus", "status", "run_status"])} />],
    ["mode", <StatusBadge key="mode" value={dailyField(result, ["mode", "executionMode", "runMode"]) ?? "SHADOW"} />],
    ["enginesPlanned", formatEmpty(dailyField(result, ["enginesPlanned", "plannedEngines", "engines_planned"]))],
    ["enginesRun", formatEmpty(dailyField(result, ["enginesRun", "enginesRunCount", "engines_run"]))],
    ["actionsCreated", formatEmpty(dailyField(result, ["actionsCreated", "actionsCreatedCount", "actions_created"]))],
    ["skippedCount", formatEmpty(dailyField(result, ["skippedCount", "skipped", "skipped_count"]))],
    ["failedCount", formatEmpty(dailyField(result, ["failedCount", "failed", "failed_count"]))],
    ["approvalPendingBefore", formatEmpty(dailyField(result, ["approvalPendingBefore", "pendingBefore", "approval_pending_before"]))],
    ["approvalPendingAfter", formatEmpty(dailyField(result, ["approvalPendingAfter", "pendingAfter", "approval_pending_after"]))]
  ];

  return (
    <Card title="Run Result">
      <div className="soft-state success-state daily-shadow-note">No external action executed.</div>
      {actionsCreated === 0 ? (
        <div className="soft-state compact-state">No new actions were created. Existing pending recommendations may already cover today's risks.</div>
      ) : null}
      <div className="detail-grid daily-result-grid">
        {rows.map(([label, value]) => (
          <MetricRow key={label} label={label} value={value} />
        ))}
      </div>
      <div className="daily-result-sections">
        <DailyTextList title="Warnings" rows={warnings} emptyText="No warnings returned for this run." />
        <DailyTextList title="Recommendations" rows={recommendations} emptyText="No recommendations returned for this run." />
      </div>
      {message ? <p className="section-note daily-message">{formatEmpty(message)}</p> : null}
    </Card>
  );
}

function DailyTextList({ title, rows, emptyText }: { title: string; rows: unknown[]; emptyText: string }) {
  return (
    <div className="daily-text-list">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="section-note">{emptyText}</p>
      ) : (
        <ul className="clean-list daily-list">
          {rows.map((item, index) => (
            <li key={index}>{formatDailyListItem(item)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductPassportPage({ product }: { product?: FounderProduct | null } = {}) {
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const readiness = useApi<AnyRecord>(() => getJson(`/api/product-passports/readiness/summary?sellerId=${SELLER_ID}`));
  const readinessRef = useRef<HTMLDivElement | null>(null);
  const [section, setSection] = useState<ProductPassportSection>("COST_COMPLETION");
  // Deep-link support: arriving here with a specific product (e.g. from Order
  // Profit & Loss's "Needs Cost Data" status) always lands on the Cost
  // Completion Queue, pre-filtered to that exact product.
  useEffect(() => {
    if (product?.sku || product?.asin) setSection("COST_COMPLETION");
  }, [product]);
  const [openForm, setOpenForm] = useState(false);
  const [selectedPassport, setSelectedPassport] = useState<ProductPassport | null>(null);
  const [detail, setDetail] = useState<LoadState<AnyRecord>>({ data: null, loading: false, error: null });
  const [form, setForm] = useState({
    productName: "",
    brand: "Leafy Dew",
    category: "",
    subCategory: "",
    productType: "",
    sellingPrice: "",
    targetCustomer: "",
    useCase: "",
    material: "",
    color: "",
    dimensions: "",
    weight: "",
    packageContents: "",
    brandPositioning: ""
  });

  const summary = recordOf(readiness.data?.summary);
  const rows = rowsOf<ProductPassport>(passports.data);

  async function loadReadiness(row: ProductPassport) {
    setSelectedPassport(row);
    setDetail({ data: null, loading: true, error: null });
    window.setTimeout(() => {
      readinessRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      readinessRef.current?.focus({ preventScroll: true });
    }, 0);
    try {
      const data = await getJson<AnyRecord>(`/api/product-passports/${row.id}/readiness`);
      setDetail({ data, loading: false, error: null });
    } catch {
      setDetail({ data: null, loading: false, error: "Unable to load this section." });
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    await postJson("/api/product-passports", {
      sellerId: SELLER_ID,
      ...form,
      sellingPrice: asInputNumber(form.sellingPrice)
    });
    setOpenForm(false);
    setForm({ ...form, productName: "", sku: "" } as typeof form);
    passports.reload();
    readiness.reload();
  }

  return (
    <div className="page">
      <PageHeader title="Product Passport" subtitle="Keep product truth, listing readiness, and founder context in one place." />

      <div className="product-passport-tabs segmented" aria-label="Product Passport sections">
        <button
          type="button"
          className={section === "READINESS" ? "active" : ""}
          onClick={() => setSection("READINESS")}
        >
          Product Readiness
        </button>
        <button
          type="button"
          className={section === "COST_COMPLETION" ? "active" : ""}
          onClick={() => setSection("COST_COMPLETION")}
        >
          Cost Completion Queue
        </button>
      </div>

      {section === "READINESS" ? (
        <section className="product-passport-section" aria-labelledby="product-readiness-heading">
          <div className="page-section-label" id="product-readiness-heading">Product Readiness</div>
          <div className="summary-strip">
            <MetricTile label="Product count" value={readNumber(readiness.data?.productCount ?? summary.productCount ?? rows.length)} />
            <MetricTile label="Ready count" value={readNumber(summary.readyCount)} />
            <MetricTile label="Needs fix count" value={readNumber(summary.needsFixCount)} />
            <MetricTile label="Missing economics" value={readNumber(summary.missingEconomicsCount)} />
          </div>
          <Card title="Products" action={<button type="button" onClick={() => setOpenForm((value) => !value)}>Add Product</button>}>
            {openForm ? (
              <form className="form-grid" onSubmit={submit}>
                {Object.entries(form).map(([key, value]) =>
                  key === "brandPositioning" || key === "targetCustomer" || key === "useCase" ? (
                    <TextArea key={key} label={labelize(key)} value={value} onChange={(next) => setForm({ ...form, [key]: next })} />
                  ) : (
                    <TextInput
                      key={key}
                      label={labelize(key)}
                      value={value}
                      type={key === "sellingPrice" ? "number" : "text"}
                      onChange={(next) => setForm({ ...form, [key]: next })}
                    />
                  )
                )}
                <button type="submit">Save Product</button>
              </form>
            ) : null}
            {passports.loading ? <LoadingBlock /> : passports.error ? <ErrorBlock /> : rows.length === 0 ? <EmptyBlock /> : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>SKU</th>
                      <th>ASIN</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td>{formatEmpty(row.productName)}</td>
                        <td>{formatEmpty(row.sku)}</td>
                        <td>{formatEmpty(row.asin)}</td>
                        <td>{formatEmpty(row.category)}</td>
                        <td><StatusBadge value={row.status} /></td>
                        <td><button type="button" onClick={() => loadReadiness(row)}>View Readiness</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          <div ref={readinessRef} tabIndex={-1} className="readiness-detail-anchor">
            <Card title="Readiness Details">
              {detail.loading ? <LoadingBlock text="Loading readiness..." /> : detail.error ? <ErrorBlock /> : detail.data ? (
                <ReadinessDetail data={detail.data} product={selectedPassport} />
              ) : (
                <EmptyBlock text="Choose a product to view readiness." />
              )}
            </Card>
          </div>
        </section>
      ) : (
        <CostCompletionQueueSection initialSearchSku={product?.sku ?? null} />
      )}
    </div>
  );
}

function ReadinessDetail({ data, product }: { data: AnyRecord; product: ProductPassport | null }) {
  const row = recordOf(data.row ?? data.readiness ?? data);
  const missing = normalizeMissingFields(row.missingFields);
  return (
    <div className="detail-grid">
      <MetricRow label="SKU" value={formatEmpty(row.sku ?? product?.sku)} />
      <MetricRow label="ASIN" value={formatEmpty(row.asin ?? product?.asin)} />
      <MetricRow label="Product name" value={formatEmpty(row.productName ?? row.title ?? product?.productName)} />
      <MetricRow label="Passport score" value={formatEmpty(row.passportScore ?? row.score)} />
      <MetricRow label="Economics status" value={<StatusBadge value={row.economicsStatus} />} />
      <MetricRow label="Profit status" value={<StatusBadge value={row.profitStatus} />} />
      <MetricRow label="Ad readiness status" value={<StatusBadge value={row.adReadinessStatus ?? row.readinessStatus} />} />
      <MetricRow label="Next best action" value={formatEmpty(recordOf(row.nextBestAction).title ?? row.nextBestAction)} />
      <MetricRow label="Missing fields" value={missing.length ? missing.map(String).join(", ") : "—"} />
    </div>
  );
}

type CostCompletionSummary = {
  totalSkus?: number | string | null;
  completeCount?: number | string | null;
  incompleteCount?: number | string | null;
  missingCostCount?: number | string | null;
  missingRequiredProfitCount?: number | string | null;
  missingSubcategoryCount?: number | string | null;
  pendingCostActionCount?: number | string | null;
};

type CostQueueFilter = "ALL" | "INCOMPLETE" | "COMPLETE" | "MISSING_COST" | "MISSING_REQUIRED_PROFIT" | "MISSING_SUBCATEGORY";

const costQueueFilterOptions: Array<{ id: CostQueueFilter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "INCOMPLETE", label: "Incomplete" },
  { id: "COMPLETE", label: "Complete" },
  { id: "MISSING_COST", label: "Missing Cost" },
  { id: "MISSING_REQUIRED_PROFIT", label: "Missing Required Profit" },
  { id: "MISSING_SUBCATEGORY", label: "Missing Subcategory" }
];

const editableCostFields = [
  "productCost",
  "landedCost",
  "packagingCost",
  "shippingCost",
  "otherCost",
  "requiredProfit",
  "subcategory"
] as const;

type EditableCostField = (typeof editableCostFields)[number];
type CostEditState = Record<EditableCostField, string>;
type DirtyCostFields = Partial<Record<EditableCostField, true>>;

type NormalizedCostCompletionRow = {
  key: string;
  sku: string;
  asin: string;
  productName: string;
  title: string;
  subcategory: unknown;
  sellingPrice: unknown;
  productCost: unknown;
  landedCost: unknown;
  packagingCost: unknown;
  shippingCost: unknown;
  otherCost: unknown;
  requiredProfit: unknown;
  missingFields: string[];
  costStatus: unknown;
  currentProfitStatus: unknown;
  targetAcos: unknown;
  breakEvenAcos: unknown;
};

type CostCompletionPayloadItem = {
  sku: string | null;
  asin: string | null;
  productCost: number | null;
  landedCost: number | null;
  packagingCost: number | null;
  shippingCost: number | null;
  otherCost: number | null;
  requiredProfit: number | null;
  subcategory: string | null;
};

const COST_COMPLETION_PAGE_SIZE = 25;

function costCompletionRowsOf(value: unknown): CostCompletionQueueItem[] {
  if (Array.isArray(value)) return value as CostCompletionQueueItem[];
  const rows = rowsOf<CostCompletionQueueItem>(value);
  if (rows.length > 0) return rows;
  const root = recordOf(value);
  const result = recordOf(root.result);
  const nestedData = recordOf(root.data);
  return arrayOf(
    root.items ??
    root.queue ??
    root.products ??
    root.updatedRows ??
    root.rows ??
    result.items ??
    result.queue ??
    result.products ??
    result.updatedRows ??
    result.rows ??
    nestedData.items ??
    nestedData.queue ??
    nestedData.products ??
    nestedData.updatedRows ??
    nestedData.rows
  ) as CostCompletionQueueItem[];
}

function normalizeMissingFields(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item ?? "").trim()).filter(Boolean);
  if (typeof value === "string") return value.split(",").map((item) => item.trim()).filter(Boolean);
  return [];
}

function normalizeCostCompletionRow(item: CostCompletionQueueItem, index: number): NormalizedCostCompletionRow {
  const raw = item as unknown as AnyRecord;
  const economics = recordOf(raw.economics);
  const sku = String(readFirst(raw, ["sku", "sellerSku", "seller_sku"]) ?? "");
  const asin = String(readFirst(raw, ["asin"]) ?? "");
  const key = String(readFirst(raw, ["key", "id"]) ?? (sku ? `sku:${sku}` : asin ? `asin:${asin}` : `row:${index}`));

  return {
    key,
    sku,
    asin,
    productName: String(readFirst(raw, ["productName", "product_name", "itemName"]) ?? readFirst(economics, ["productName", "product_name"]) ?? readFirst(raw, ["title"]) ?? ""),
    title: String(readFirst(raw, ["title", "itemName"]) ?? readFirst(raw, ["productName", "product_name"]) ?? readFirst(economics, ["productName", "product_name"]) ?? ""),
    subcategory: readFirst(raw, ["subcategory", "subCategory", "sub_category"]) ?? readFirst(economics, ["subcategory", "subCategory", "sub_category"]),
    sellingPrice: readFirst(raw, ["sellingPrice", "selling_price", "price"]) ?? readFirst(economics, ["sellingPrice", "selling_price"]),
    productCost: readFirst(raw, ["productCost", "product_cost", "buyingCost", "buying_cost"]) ?? readFirst(economics, ["productCost", "product_cost", "buyingCost", "buying_cost"]),
    landedCost: readFirst(raw, ["landedCost", "landed_cost"]) ?? readFirst(economics, ["landedCost", "landed_cost"]),
    packagingCost: readFirst(raw, ["packagingCost", "packaging_cost"]) ?? readFirst(economics, ["packagingCost", "packaging_cost"]),
    shippingCost: readFirst(raw, ["shippingCost", "shipping_cost"]) ?? readFirst(economics, ["shippingCost", "shipping_cost"]),
    otherCost: readFirst(raw, ["otherCost", "other_cost", "otherCostPerUnit", "other_cost_per_unit", "otherFees", "other_fees"]) ?? readFirst(economics, ["otherCost", "other_cost", "otherCostPerUnit", "other_cost_per_unit", "otherFees", "other_fees"]),
    requiredProfit: readFirst(raw, ["requiredProfit", "required_profit", "targetProfit", "target_profit"]) ?? readFirst(economics, ["requiredProfit", "required_profit", "targetProfit", "target_profit"]),
    missingFields: normalizeMissingFields(readFirst(raw, ["missingFields", "missing_fields"])),
    costStatus: readFirst(raw, ["costStatus", "cost_status", "costDataStatus", "profitDataStatus", "profitData_status", "currentProfitStatus", "current_profit_status", "status"]) ?? readFirst(economics, ["costStatus", "cost_status", "profitDataStatus", "profit_data_status", "currentProfitStatus", "current_profit_status"]),
    currentProfitStatus: readFirst(raw, ["currentProfitStatus", "current_profit_status", "profitStatus", "profit_status"]) ?? readFirst(economics, ["currentProfitStatus", "current_profit_status", "profitStatus", "profit_status"]),
    targetAcos: readFirst(raw, ["targetAcos", "target_acos"]) ?? readFirst(economics, ["targetAcos", "target_acos"]),
    breakEvenAcos: readFirst(raw, ["breakEvenAcos", "break_even_acos"]) ?? readFirst(economics, ["breakEvenAcos", "break_even_acos"])
  };
}

function inputValueOf(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function editStateForRow(row: NormalizedCostCompletionRow): CostEditState {
  return {
    productCost: inputValueOf(row.productCost),
    landedCost: inputValueOf(row.landedCost),
    packagingCost: inputValueOf(row.packagingCost),
    shippingCost: inputValueOf(row.shippingCost),
    otherCost: inputValueOf(row.otherCost),
    requiredProfit: inputValueOf(row.requiredProfit),
    subcategory: inputValueOf(row.subcategory)
  };
}

function normalizedMissingToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function rowMissingField(row: NormalizedCostCompletionRow, field: "cost" | "requiredProfit" | "subcategory"): boolean {
  const missingTokens = row.missingFields.map(normalizedMissingToken);
  if (field === "requiredProfit") {
    return missingTokens.includes("requiredprofit");
  }
  if (field === "subcategory") {
    return missingTokens.includes("subcategory") || missingTokens.includes("category");
  }
  return missingTokens.includes("productcost") || missingTokens.includes("landedcost");
}

function isCostRowComplete(row: NormalizedCostCompletionRow): boolean {
  return normalizeState(row.costStatus) === "COMPLETE";
}

function filterCostCompletionRows(rows: NormalizedCostCompletionRow[], filter: CostQueueFilter): NormalizedCostCompletionRow[] {
  if (filter === "ALL") return rows;
  if (filter === "COMPLETE") return rows.filter(isCostRowComplete);
  if (filter === "INCOMPLETE") return rows.filter((row) => ["INCOMPLETE", "PARTIAL"].includes(normalizeState(row.costStatus)));
  if (filter === "MISSING_COST") return rows.filter((row) => rowMissingField(row, "cost"));
  if (filter === "MISSING_REQUIRED_PROFIT") return rows.filter((row) => rowMissingField(row, "requiredProfit"));
  return rows.filter((row) => rowMissingField(row, "subcategory"));
}

function searchCostCompletionRows(rows: NormalizedCostCompletionRow[], query: string): NormalizedCostCompletionRow[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return rows;
  return rows.filter((row) => [
    row.sku,
    row.asin,
    row.productName,
    row.title,
    row.subcategory,
    row.missingFields.join(" "),
    row.costStatus
  ].some((value) => String(value ?? "").toLowerCase().includes(normalizedQuery)));
}

function parseNullableNumber(value: unknown, label: string): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const text = String(value);
  if (text.trim() === "") return null;
  const numeric = Number(text);
  if (!Number.isFinite(numeric)) {
    throw new Error(`${label} must be a valid number.`);
  }
  return numeric;
}

function editedFieldValue(row: NormalizedCostCompletionRow, edits: CostEditState, dirtyFields: DirtyCostFields, field: EditableCostField): unknown {
  if (dirtyFields[field]) return edits[field];
  return row[field];
}

function nullableTextValue(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text || null;
}

function buildCostPayload(row: NormalizedCostCompletionRow, edits: CostEditState, dirtyFields: DirtyCostFields = {}): CostCompletionPayloadItem {
  return {
    sku: row.sku || null,
    asin: row.asin || null,
    productCost: parseNullableNumber(editedFieldValue(row, edits, dirtyFields, "productCost"), "Product Cost"),
    landedCost: parseNullableNumber(editedFieldValue(row, edits, dirtyFields, "landedCost"), "Landed Cost"),
    packagingCost: parseNullableNumber(editedFieldValue(row, edits, dirtyFields, "packagingCost"), "Packaging Cost"),
    shippingCost: parseNullableNumber(editedFieldValue(row, edits, dirtyFields, "shippingCost"), "Shipping Cost"),
    otherCost: parseNullableNumber(editedFieldValue(row, edits, dirtyFields, "otherCost"), "Other Cost"),
    requiredProfit: parseNullableNumber(editedFieldValue(row, edits, dirtyFields, "requiredProfit"), "Required Profit"),
    subcategory: nullableTextValue(editedFieldValue(row, edits, dirtyFields, "subcategory"))
  };
}

function readOptionalCount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function resolvedCostActionCount(response: unknown): number | null {
  const root = recordOf(response);
  const result = recordOf(root.result);
  const candidates = [
    root.resolvedActionCount,
    root.actionsResolvedCount,
    root.costDataRequiredActionsResolved,
    root.resolvedCostActionCount,
    result.resolvedActionCount,
    result.actionsResolvedCount,
    result.costDataRequiredActionsResolved,
    result.resolvedCostActionCount
  ];
  for (const candidate of candidates) {
    const count = readOptionalCount(candidate);
    if (count !== null) return count;
  }

  const arrayCandidates = [
    root.resolvedActions,
    root.resolvedActionIds,
    root.autoResolvedActions,
    result.resolvedActions,
    result.resolvedActionIds,
    result.autoResolvedActions
  ];
  for (const candidate of arrayCandidates) {
    if (Array.isArray(candidate)) return candidate.length;
  }

  return null;
}

function costCompletionSaveMessage(savedCount: number, response: unknown): string {
  const resolvedCount = resolvedCostActionCount(response) ?? 0;
  if (resolvedCount === 0) return `Saved ${savedCount} row(s). No related pending cost actions were found.`;
  return `Saved ${savedCount} row(s). Resolved ${resolvedCount} related COST_DATA_REQUIRED approval action(s).`;
}

function CostCompletionQueueSection({ initialSearchSku }: { initialSearchSku?: string | null } = {}) {
  const summary = useApi<AnyRecord>(() => getJson(`/api/product-passport/cost-completion/summary?sellerId=${SELLER_ID}`));
  const queue = useApi<unknown>(() => getJson(`/api/product-passport/cost-completion?sellerId=${SELLER_ID}&limit=200`));
  const [filter, setFilter] = useState<CostQueueFilter>("INCOMPLETE");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  // Deep-link support: arriving here from Order Profit & Loss's "Needs Cost
  // Data" status jumps straight to that exact product instead of leaving the
  // founder to search the whole queue by hand.
  useEffect(() => {
    if (initialSearchSku) {
      setSearch(initialSearchSku);
      setFilter("ALL");
      setPage(1);
    }
  }, [initialSearchSku]);
  const [edits, setEdits] = useState<Record<string, CostEditState>>({});
  const [dirtyRows, setDirtyRows] = useState<Record<string, DirtyCostFields>>({});
  const [savedOverrides, setSavedOverrides] = useState<Record<string, Partial<NormalizedCostCompletionRow>>>({});
  const [lastSavedRows, setLastSavedRows] = useState<Record<string, CostCompletionPayloadItem>>({});
  const [savedKeys, setSavedKeys] = useState<string[]>([]);
  const [savingKeys, setSavingKeys] = useState<string[]>([]);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [moveMessage, setMoveMessage] = useState("");
  const [error, setError] = useState("");
  const [completeRefetchTried, setCompleteRefetchTried] = useState(false);

  const summaryRoot = recordOf(summary.data?.summary ?? summary.data) as CostCompletionSummary;
  const summaryValue = (value: unknown) => summary.loading ? "..." : readNumber(value);
  const rows = useMemo(
    () => costCompletionRowsOf(queue.data).map((item, index) => {
      const row = normalizeCostCompletionRow(item, index);
      const override = savedOverrides[row.key];
      if (!override) return row;
      return {
        ...row,
        ...override
      };
    }),
    [queue.data, savedOverrides]
  );
  const filteredRows = useMemo(
    () => searchCostCompletionRows(filterCostCompletionRows(rows, filter), search),
    [filter, rows, search]
  );
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / COST_COMPLETION_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredRows.slice((safePage - 1) * COST_COMPLETION_PAGE_SIZE, safePage * COST_COMPLETION_PAGE_SIZE);
  const editedRowKeys = Object.keys(dirtyRows).filter((key) => Object.keys(dirtyRows[key] ?? {}).length > 0);
  const editedRows = rows.filter((row) => editedRowKeys.includes(row.key));
  const showingStart = filteredRows.length === 0 ? 0 : (safePage - 1) * COST_COMPLETION_PAGE_SIZE + 1;
  const showingEnd = Math.min(safePage * COST_COMPLETION_PAGE_SIZE, filteredRows.length);
  const completeCount = readNumber(summaryRoot.completeCount);
  const loadedCompleteRows = filterCostCompletionRows(rows, "COMPLETE");
  const completeRowsMissingFromQueue =
    filter === "COMPLETE" &&
    completeCount > 0 &&
    loadedCompleteRows.length === 0 &&
    completeRefetchTried &&
    !queue.loading;

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  useEffect(() => {
    if (filter !== "COMPLETE") {
      setCompleteRefetchTried(false);
      return;
    }
    if (completeCount > 0 && loadedCompleteRows.length === 0 && !queue.loading && !completeRefetchTried) {
      setCompleteRefetchTried(true);
      queue.reload();
    }
  }, [completeCount, completeRefetchTried, filter, loadedCompleteRows.length, queue.loading]);

  useEffect(() => {
    setSavedOverrides({});
  }, [queue.data]);

  function viewAllRows() {
    setFilter("ALL");
    setPage(1);
  }

  function clearFilters() {
    setFilter("ALL");
    setSearch("");
    setPage(1);
  }

  function showCompleteRows() {
    setSearch("");
    setFilter("COMPLETE");
    setPage(1);
  }

  function currentEditState(row: NormalizedCostCompletionRow): CostEditState {
    return edits[row.key] ?? editStateForRow(row);
  }

  function setField(row: NormalizedCostCompletionRow, field: EditableCostField, value: string) {
    setMessage("");
    setMoveMessage("");
    setError("");
    setEdits((current) => ({
      ...current,
      [row.key]: {
        ...currentEditState(row),
        ...current[row.key],
        [field]: value
      }
    }));
    setDirtyRows((current) => ({
      ...current,
      [row.key]: {
        ...(current[row.key] ?? {}),
        [field]: true
      }
      }));
  }

  function resetRow(row: NormalizedCostCompletionRow) {
    setMessage("");
    setMoveMessage("");
    setError("");
    setEdits((current) => {
      const next = { ...current };
      delete next[row.key];
      return next;
    });
    setDirtyRows((current) => {
      const next = { ...current };
      delete next[row.key];
      return next;
    });
  }

  function clearSavedRows(keys: string[]) {
    setEdits((current) => {
      const next = { ...current };
      keys.forEach((key) => {
        delete next[key];
      });
      return next;
    });
    setDirtyRows((current) => {
      const next = { ...current };
      keys.forEach((key) => {
        delete next[key];
      });
      return next;
    });
  }

  async function saveRows(targetRows: NormalizedCostCompletionRow[]) {
    if (targetRows.length === 0) return;
    const targetKeys = targetRows.map((row) => row.key);
    const isBulk = targetRows.length > 1;
    setMessage("");
    setMoveMessage("");
    setError("");
    if (isBulk) {
      setBulkSaving(true);
    } else {
      setSavingKeys((current) => Array.from(new Set([...current, ...targetKeys])));
    }

    try {
      const items = targetRows.map((row) => buildCostPayload(row, currentEditState(row), dirtyRows[row.key] ?? {}));
      const response = await postJson<AnyRecord>("/api/product-passport/cost-completion/bulk-update", {
        sellerId: SELLER_ID,
        autoResolveActions: true,
        items
      });
      const responseRows = costCompletionRowsOf(response).map(normalizeCostCompletionRow);
      const savedComplete = responseRows.some(isCostRowComplete);
      setSavedOverrides((current) => {
        const next = { ...current };
        targetRows.forEach((row, index) => {
          const responseRow = responseRows.find((candidate) => candidate.key === row.key || (candidate.sku && candidate.sku === row.sku) || (candidate.asin && candidate.asin === row.asin));
          next[row.key] = responseRow ?? {
            productCost: items[index].productCost,
            landedCost: items[index].landedCost,
            packagingCost: items[index].packagingCost,
            shippingCost: items[index].shippingCost,
            otherCost: items[index].otherCost,
            requiredProfit: items[index].requiredProfit,
            subcategory: items[index].subcategory
          };
        });
        return next;
      });
      setSavedKeys(targetKeys);
      window.setTimeout(() => {
        setSavedKeys((current) => current.filter((key) => !targetKeys.includes(key)));
      }, 4500);
      setLastSavedRows((current) => {
        const next = { ...current };
        targetRows.forEach((row, index) => {
          const responseRow = responseRows.find((candidate) => candidate.key === row.key || (candidate.sku && candidate.sku === row.sku) || (candidate.asin && candidate.asin === row.asin));
          next[row.key] = responseRow ? buildCostPayload(responseRow, editStateForRow(responseRow)) : items[index];
        });
        return next;
      });
      clearSavedRows(targetKeys);
      summary.reload();
      queue.reload();
      setMessage(costCompletionSaveMessage(items.length, response));
      if (!["ALL", "COMPLETE"].includes(filter)) {
        setMoveMessage(savedComplete ? "Saved successfully. The row moved to Complete." : "Saved successfully. The row may have moved because its cost status changed.");
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? sanitizeActionError(saveError) : "Could not save cost data. Please try again.");
    } finally {
      if (isBulk) {
        setBulkSaving(false);
      } else {
        setSavingKeys((current) => current.filter((key) => !targetKeys.includes(key)));
      }
    }
  }

  return (
    <section className="cost-completion-section" aria-labelledby="cost-completion-heading">
      <div className="page-title cost-section-title">
        <h1 id="cost-completion-heading">Cost Completion Queue</h1>
        <p>Fill the missing business fields while Amazon-provided SKU, ASIN, product name, and selling price stay read-only.</p>
      </div>

      {summary.loading ? <LoadingBlock text="Loading summary..." /> : null}
      <div className="summary-strip cost-summary-strip">
        <MetricTile label="Total SKUs" value={summaryValue(summaryRoot.totalSkus)} />
        <MetricTile label="Complete" value={summaryValue(summaryRoot.completeCount)} />
        <MetricTile label="Incomplete" value={summaryValue(summaryRoot.incompleteCount)} />
        <MetricTile label="Missing Cost" value={summaryValue(summaryRoot.missingCostCount)} />
        <MetricTile label="Missing Required Profit" value={summaryValue(summaryRoot.missingRequiredProfitCount)} />
        <MetricTile label="Missing Subcategory" value={summaryValue(summaryRoot.missingSubcategoryCount)} />
        <MetricTile label="Pending Cost Actions" value={summaryValue(summaryRoot.pendingCostActionCount)} />
      </div>

      <div className="cost-completion-toolbar">
        <p className="section-note cost-helper-note">
          Completing cost data will automatically resolve related COST_DATA_REQUIRED approval actions. No Amazon or Ads action is executed.
        </p>
        <div className="queue-controls">
          <div className="segmented cost-filter-tabs">
            {costQueueFilterOptions.map((option) => (
              <button
                type="button"
                key={option.id}
                className={filter === option.id ? "active" : ""}
                onClick={() => {
                  setFilter(option.id);
                  setPage(1);
                }}
                disabled={bulkSaving}
              >
                {option.label}
              </button>
            ))}
          </div>
          <label className="field queue-search">
            <span>Search</span>
            <input
              type="search"
              value={search}
              placeholder="SKU, ASIN, product name, subcategory"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <div className="queue-save-control">
            <button type="button" onClick={() => saveRows(editedRows)} disabled={bulkSaving || editedRows.length === 0}>
              {bulkSaving ? "Saving..." : `Save Edited Rows${editedRows.length ? ` (${editedRows.length})` : ""}`}
            </button>
          </div>
        </div>
      </div>

      <Card title="Queue">

        {message ? <div className="soft-state success-state queue-message">{message}</div> : null}
        {moveMessage ? (
          <div className="soft-state success-state queue-message queue-move-message">
            <span>{moveMessage}</span>
            <div className="button-row compact">
              <button type="button" className="secondary" onClick={showCompleteRows}>View Complete rows</button>
              <button type="button" className="secondary" onClick={viewAllRows}>View All rows</button>
              <button type="button" className="secondary" onClick={clearFilters}>Clear filters</button>
            </div>
          </div>
        ) : null}
        {completeRowsMissingFromQueue ? (
          <div className="soft-state error-state queue-message">Complete count exists, but complete rows are not loaded. Please refresh.</div>
        ) : null}
        {error ? <div className="soft-state error-state queue-message">{error}</div> : null}
        {summary.error ? <ErrorBlock text="Could not load cost summary. Backend may still be deploying." /> : null}

        {queue.loading ? <LoadingBlock text="Loading cost queue..." /> : queue.error ? (
          <ErrorBlock text="Could not load cost completion queue. Backend may still be deploying." />
        ) : rows.length === 0 ? (
          <EmptyBlock text="No cost completion rows yet." />
        ) : filteredRows.length === 0 ? (
          <div className="soft-state">
            <p>No rows match this filter or search.</p>
            <div className="button-row compact">
              <button type="button" className="secondary" onClick={clearFilters}>Clear filters</button>
            </div>
          </div>
        ) : (
          <>
            <div className="queue-pagination">
              <span>Showing {showingStart}-{showingEnd} of {filteredRows.length}</span>
              <div className="button-row compact">
                <button type="button" className="secondary" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage <= 1 || bulkSaving}>Previous</button>
                <button type="button" className="secondary" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={safePage >= totalPages || bulkSaving}>Next</button>
              </div>
            </div>
            <datalist id="cost-subcategory-options">
              {referralFeeSubcategories.map((option) => <option key={option} value={option} />)}
            </datalist>
            <div className="cost-card-list">
              {pageRows.map((row) => {
                const rowEdits = currentEditState(row);
                const isEdited = Boolean(dirtyRows[row.key] && Object.keys(dirtyRows[row.key] ?? {}).length > 0);
                const rowSaving = savingKeys.includes(row.key) || bulkSaving;
                const displayName = row.productName || row.title;
                const lastSaved = lastSavedRows[row.key];
                const isSaved = savedKeys.includes(row.key);
                const rowLabel = row.sku || row.asin || displayName;

                return (
                  <article key={row.key} className={`cost-completion-card ${isEdited ? "edited-row" : ""} ${isSaved ? "saved-row" : ""}`}>
                    <div className="cost-card-head">
                      <div className="cost-card-title">
                        <h3>{formatEmpty(displayName)}</h3>
                        <div className="cost-card-meta">
                          <span><strong>SKU</strong> {formatEmpty(row.sku)}</span>
                          <span><strong>ASIN</strong> {formatEmpty(row.asin)}</span>
                        </div>
                      </div>
                      <div className="badge-row cost-card-badges">
                        <StatusBadge value={row.costStatus ?? "NEEDS_INPUT"} />
                        <StatusBadge value={row.currentProfitStatus ?? "NEEDS_INPUT"} />
                      </div>
                    </div>

                    <div className="cost-card-readonly">
                      <MetricRow label="Selling Price" value={formatMoney(row.sellingPrice)} />
                      <MetricRow label="Missing Fields" value={row.missingFields.length ? row.missingFields.map(labelize).join(", ") : "None"} />
                    </div>

                    <div className="cost-edit-grid">
                      <label className="field">
                        <span>Subcategory</span>
                        <input
                          list="cost-subcategory-options"
                          value={rowEdits.subcategory}
                          aria-label={`Subcategory for ${rowLabel}`}
                          onChange={(event) => setField(row, "subcategory", event.target.value)}
                        />
                      </label>
                      <TextInput label="Product Cost" type="number" value={rowEdits.productCost} onChange={(value) => setField(row, "productCost", value)} />
                      <TextInput label="Landed Cost" type="number" value={rowEdits.landedCost} onChange={(value) => setField(row, "landedCost", value)} />
                      <TextInput label="Packaging Cost" type="number" value={rowEdits.packagingCost} onChange={(value) => setField(row, "packagingCost", value)} />
                      <TextInput label="Shipping Cost" type="number" value={rowEdits.shippingCost} onChange={(value) => setField(row, "shippingCost", value)} />
                      <TextInput label="Other Cost" type="number" value={rowEdits.otherCost} onChange={(value) => setField(row, "otherCost", value)} />
                      <TextInput label="Required Profit" type="number" value={rowEdits.requiredProfit} onChange={(value) => setField(row, "requiredProfit", value)} />
                    </div>

                    <div className="cost-card-footer">
                      <div className="cost-card-state">
                        {isEdited ? <span className="unsaved-label">Unsaved changes</span> : null}
                        {!isEdited && (lastSaved || isSaved) ? <span className="last-saved-label">{isSaved ? "Saved" : "Last saved values"}</span> : null}
                      </div>
                      <div className="button-row compact">
                        <button type="button" onClick={() => saveRows([row])} disabled={rowSaving || !isEdited}>
                          {rowSaving ? "Saving..." : "Save Row"}
                        </button>
                        <button type="button" className="secondary" onClick={() => resetRow(row)} disabled={rowSaving || !isEdited}>
                          Reset Row
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="queue-pagination bottom">
              <span>Page {safePage} of {totalPages}</span>
              <div className="button-row compact">
                <button type="button" className="secondary" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage <= 1 || bulkSaving}>Previous</button>
                <button type="button" className="secondary" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={safePage >= totalPages || bulkSaving}>Next</button>
              </div>
            </div>
          </>
        )}
      </Card>
    </section>
  );
}

type ListingReadinessRow = {
  productPassportId: string;
  sku: string | null;
  asin: string | null;
  productName: string;
  category: string | null;
  status: string;
  overallScore: number;
  readinessStatus: string;
  profitStatus: unknown;
  topMissingItems: string[];
  nextBestAction: string;
};

type ListingReadinessSummary = {
  ok: boolean;
  sellerId: string;
  count: number;
  summary: { readyCount: number; needsFixCount: number; poorCount: number };
  rows: ListingReadinessRow[];
};

function ListingReadinessPage({ navigate }: { navigate: FounderNavigate }) {
  const readiness = useApi<ListingReadinessSummary>(() => getJson(`/api/listing-readiness?sellerId=${SELLER_ID}`));
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const [statusFilter, setStatusFilter] = useState("All");

  const products = mergeFounderProducts(passports.data, economics.data);
  const rows = readiness.data?.rows ?? [];
  const summary = readiness.data?.summary;
  const loading = readiness.loading || passports.loading || economics.loading;

  const filteredRows = statusFilter === "All" ? rows : rows.filter((row) => row.readinessStatus === statusFilter);

  function findMatchingProduct(row: ListingReadinessRow): FounderProduct | null {
    if (row.sku) {
      const bySku = products.find((product) => product.sku === row.sku);
      if (bySku) return bySku;
    }
    if (row.asin) {
      const byAsin = products.find((product) => product.asin === row.asin);
      if (byAsin) return byAsin;
    }
    return null;
  }

  return (
    <div className="page founder-page">
      <PageHeader title="Listing Readiness" subtitle="Per-SKU readiness score, what's missing, and the single next action." />
      <div className="summary-strip">
        <MetricTile label="Products scored" value={readiness.loading ? "..." : rows.length} />
        <MetricTile label="Ready" value={readiness.loading ? "..." : summary?.readyCount ?? 0} />
        <MetricTile label="Needs fix" value={readiness.loading ? "..." : summary?.needsFixCount ?? 0} />
        <MetricTile label="Poor" value={readiness.loading ? "..." : summary?.poorCount ?? 0} />
      </div>
      <div className="filter-pills">
        {["All", "READY", "NEEDS_FIX", "POOR"].map((label) => (
          <button type="button" key={label} className={statusFilter === label ? "active" : ""} onClick={() => setStatusFilter(label)}>
            {label === "All" ? "All" : label.replace("_", " ")}
          </button>
        ))}
      </div>
      <Card title="Listing Readiness">
        {loading ? (
          <LoadingBlock text="Loading listing readiness..." />
        ) : readiness.error ? (
          <ErrorBlock text="Could not load listing readiness. Backend may still be deploying." />
        ) : filteredRows.length === 0 ? (
          <EmptyBlock text="No products match this filter." />
        ) : (
          <div className="table-wrap economics-table">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Profit Status</th>
                  <th>Top Missing</th>
                  <th>Next Best Action</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const matchedProduct = findMatchingProduct(row);
                  return (
                    <tr key={row.productPassportId}>
                      <td className="product-name-cell">{formatEmpty(row.productName)}</td>
                      <td className="identity-cell">{formatEmpty(row.sku)}</td>
                      <td>{row.overallScore}</td>
                      <td><StatusBadge value={row.readinessStatus} /></td>
                      <td><StatusBadge value={row.profitStatus ?? "NEEDS_INPUT"} /></td>
                      <td>{row.topMissingItems.length ? row.topMissingItems.join(", ") : "—"}</td>
                      <td>{formatEmpty(row.nextBestAction)}</td>
                      <td>
                        <button
                          type="button"
                          className="secondary"
                          disabled={!matchedProduct}
                          onClick={() => matchedProduct && navigate("Product Detail", matchedProduct)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

type MeasuredReturnRateRow = {
  asin: string;
  sku: string | null;
  unitsSold: number;
  unitsReturned: number;
  returnRatePercent: number;
  enoughData: boolean;
  isReturnRisk: boolean;
  topReasons: Array<{ reason: string; units: number }>;
};

type MeasuredReturnRatesResponse = {
  lookbackDays: number;
  minUnitsForVerdict: number;
  riskThresholdPercent: number;
  products: MeasuredReturnRateRow[];
};

function ReturnRateCard({ brand = "BOTH" }: { brand?: "BOTH" | "LEAFY_DEW" | "ZIRO_KART" }) {
  const returns = useApi<MeasuredReturnRatesResponse>(() => getJson(`/api/product-economics/measured-return-rates?sellerId=${SELLER_ID}`));
  const data = returns.data;
  // Only products that actually had returns, worst first; products with no returns are not interesting here.
  const rows = (data?.products ?? []).filter((row) => row.unitsReturned > 0).filter((row) => brand === "BOTH" || (brand === "ZIRO_KART") === isZiroKartProduct({ sku: (row as { sku?: string | null }).sku, name: (row as { productName?: string | null }).productName }));
  const [undoStep, setUndoStep] = useState<"idle" | "confirm" | "working">("idle");
  const [undoMessage, setUndoMessage] = useState("");

  async function undoSwitch() {
    setUndoStep("working");
    try {
      const result = await postJson<{ reverted: number }>(`/api/product-economics/return-rate-undo?sellerId=${SELLER_ID}`, {});
      setUndoMessage(result.reverted > 0 ? `Restored the earlier return rates on ${result.reverted} product(s). Refresh to see the old profit status.` : "Nothing to undo: no measured rate is currently switched on.");
    } catch {
      setUndoMessage("Could not undo. Nothing was changed.");
    }
    setUndoStep("idle");
  }

  return (
    <Card title="Measured Return Rate">
      <div className="button-row">
        {undoStep === "confirm" ? (
          <>
            <span className="muted">Put back the assumed return rates on products that switched to measured?</span>
            <button type="button" onClick={undoSwitch}>Yes, undo</button>
            <button type="button" onClick={() => setUndoStep("idle")}>Cancel</button>
          </>
        ) : (
          <button type="button" disabled={undoStep === "working"} onClick={() => { setUndoMessage(""); setUndoStep("confirm"); }}>
            Undo measured-rate switch
          </button>
        )}
        {undoMessage ? <span className="muted">{undoMessage}</span> : null}
      </div>
      {returns.loading ? <LoadingBlock /> : returns.error || !data ? (
        <ErrorBlock text="Could not load return rates. Backend may still be deploying." />
      ) : rows.length === 0 ? (
        <EmptyBlock text={`No returns recorded in the last ${data.lookbackDays} days.`} />
      ) : (
        <>
          <p className="muted">
            Real units returned / units sold over the last {data.lookbackDays} days (from Amazon orders and returns).
            Products at {data.riskThresholdPercent}% or more with at least {data.minUnitsForVerdict} units sold are treated as a return risk,
            and the PPC logic will not suggest scaling their ads.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>ASIN</th>
                  <th>Sold</th>
                  <th>Returned</th>
                  <th>Return rate</th>
                  <th>Verdict</th>
                  <th>Top reasons</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.asin}>
                    <td className="identity-cell">{formatEmpty(row.sku)}</td>
                    <td className="identity-cell">{row.asin}</td>
                    <td>{row.unitsSold}</td>
                    <td>{row.unitsReturned}</td>
                    <td>{row.returnRatePercent.toFixed(1)}%</td>
                    <td>{row.isReturnRisk ? "Return risk" : row.enoughData ? "OK" : "Too few sales to judge"}</td>
                    <td>{row.topReasons.map((item) => `${item.reason.replace(/^CR-/, "")} (${item.units})`).join(", ") || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}

const referralFeeSubcategories = [
  "Mattresses",
  "Rugs and Doormats",
  "Clocks",
  "Wall Art",
  "Home - Fragrance & Candles",
  "Bedsheets, Blankets and covers",
  "Home furnishing",
  "Containers, Boxes, Bottles",
  "Home improvement - Accessories",
  "Home Storage",
  "Curtains and Accessories",
  "Cushion Covers",
  "Indoor Lighting",
  "Indoor Lighting - Others",
  "LED Bulbs and Battens",
  "Wall Paints and Tools",
  "Craft materials",
  "Safes and Lockers",
  "Home Decor Products",
  "Home - Other Products",
  "Home improvement - Other Products",
  "Kitchen - Glassware & Ceramicware",
  "Cookware, Tableware & Dinnerware"
];

function readFirst(source: unknown, keys: string[]): unknown {
  const root = recordOf(source);
  for (const key of keys) {
    const value = key.split(".").reduce<unknown>((current, part) => recordOf(current)[part], root);
    if (value !== null && value !== undefined && value !== "") return value;
  }
  return undefined;
}

// Compact profitability summary for one SKU -- shown inline inside that SKU's results card in
// the Competitor Benchmark Tool (moved 2026-10-13: this used to be its own standalone
// "Profitability Readiness" table before the SKU-level results card existed; the founder asked
// for it to instead be part of the same per-SKU details view as the Listing Score / stat tiles /
// keyword sections, so there's one place per SKU with everything, not several separate sections).
function ProfitabilitySummaryRow({ row }: { row: ProductEconomics }) {
  const adDataAvailable = Boolean(row.realAdSpendDataAvailable);
  const realNetProfitAfterAds = readNumber(row.realNetProfitAfterAds);
  return (
    <div className="detail-grid">
      <MetricRow label="Selling Price" value={formatMoney(row.sellingPrice)} />
      <MetricRow label="Landed Cost" value={formatMoney(row.landedCost)} />
      <MetricRow label="Required Profit" value={formatMoney(row.requiredProfit)} />
      <MetricRow label="Profit Status" value={<StatusBadge value={row.profitStatus ?? row.profitDataStatus ?? "NEEDS_INPUT"} />} />
      <MetricRow
        label="Real Ad Profit"
        value={
          adDataAvailable ? (
            <Badge tone={realNetProfitAfterAds < 0 ? "risk" : "good"}>{formatMoney(row.realNetProfitAfterAds)}</Badge>
          ) : (
            <span className="muted-text">Not synced</span>
          )
        }
      />
      <MetricRow label="Target ACOS" value={formatPercent(row.targetAcos)} />
      <MetricRow label="Break-even ACOS" value={formatPercent(row.breakEvenAcos)} />
    </div>
  );
}

// Cost & charge calculation inputs for one SKU (moved 2026-10-12 into the Competitor Benchmark
// Tool, per founder request: fill in cost data right where you're selecting SKUs to benchmark,
// instead of on a separate page). Posts to the same /api/product-economics endpoint the old
// Product Economics page used -- same calculation, same saved rows, just a different place to
// edit them. Prefills from the SKU's existing economics row (if any) so re-opening this after a
// benchmark run shows what's already saved, not a blank form.
const costInputCalculatedRows = [
  ["Net Revenue before GST", ["netRevenueBeforeGst", "net_revenue_before_gst"], "money"],
  ["Referral Fee", ["referralFee", "referral_fee"], "money"],
  ["Closing Fee", ["closingFee", "closing_fee"], "money"],
  ["Shipping Fee", ["shippingFee", "shipping_fee"], "money"],
  ["Pick & Pack Fee", ["pickAndPackFee", "pick_and_pack_fee"], "money"],
  ["Storage Fee", ["storageFee", "storage_fee"], "money"],
  ["Total Amazon Fees", ["totalAmazonFees", "total_amazon_fees"], "money"],
  ["Return Cost Provision", ["returnCostProvision", "return_cost_provision"], "money"],
  ["Gross Profit", ["grossProfit", "gross_profit"], "money"],
  ["Net Profit", ["netProfit", "net_profit"], "money"],
  ["Profit Margin %", ["profitMarginPercent", "profit_margin_percent"], "percent"],
  ["Target ACOS", ["targetAcos", "target_acos"], "percent"],
  ["Break-even ACOS", ["breakEvenAcos", "break_even_acos"], "percent"]
] as const;

type SkuCostFormState = {
  sellingPrice: string;
  landedCost: string;
  packagingCost: string;
  requiredProfit: string;
  fulfillmentType: string;
  productType: string;
  weightKg: string;
  volumeCuFt: string;
  otherFees: string;
  shippingRegion: string;
  categoryException: string;
  subCategory: string;
  productGstRatePercent: string;
  amazonFeeGstRatePercent: string;
  returnRatePercent: string;
  returnCostPerReturn: string;
  returnPenaltyFractionPercent: string;
  returnRecoverable: string;
  repackagingCost: string;
  tcsPercent: string;
  influencerCostAllocationPerUnit: string;
  socialMarketingCostPerUnit: string;
  couponDiscountEstimate: string;
  notes: string;
};

function skuCostFormFromRow(row: ProductEconomics | undefined, passportSubCategory: string | null): SkuCostFormState {
  const value = (v: unknown, fallback = ""): string => (v === null || v === undefined || v === "" ? fallback : String(v));
  return {
    sellingPrice: value(row?.sellingPrice),
    landedCost: value(row?.landedCost),
    packagingCost: value(row?.packagingCost),
    requiredProfit: value(row?.requiredProfit),
    fulfillmentType: value(row?.fulfillmentType, "Easy Ship"),
    productType: value(row?.productType, "Standard"),
    weightKg: value(row?.weightKg),
    volumeCuFt: value(row?.volumeCuFt),
    otherFees: value(row?.otherFees ?? row?.otherCostPerUnit),
    shippingRegion: value(row?.shippingRegion, "National"),
    categoryException: row?.categoryException === true ? "Yes" : row?.categoryException === false ? "No" : value(row?.categoryException, "No"),
    subCategory: value(row?.subCategory, passportSubCategory ?? ""),
    productGstRatePercent: value(row?.productGstRatePercent, "18"),
    amazonFeeGstRatePercent: value(row?.amazonFeeGstRatePercent, "18"),
    returnRatePercent: value(row?.returnRatePercent, "25"),
    returnCostPerReturn: value(row?.returnCostPerReturn, "0"),
    returnPenaltyFractionPercent: value(row?.returnPenaltyFractionPercent, "66.7"),
    returnRecoverable: row?.returnRecoverable === false ? "No" : "Yes",
    repackagingCost: value(row?.repackagingCost, "10"),
    tcsPercent: value(row?.tcsPercent, "0.5"),
    influencerCostAllocationPerUnit: value(row?.influencerCostAllocationPerUnit, "0"),
    socialMarketingCostPerUnit: value(row?.socialMarketingCostPerUnit, "0"),
    couponDiscountEstimate: value(row?.couponDiscountEstimate, "0"),
    notes: value(row?.notes)
  };
}

function SkuCostInputPanel({
  sku,
  asin,
  productName,
  passportSubCategory,
  economicsRow,
  onSaved
}: {
  sku: string;
  asin: string | null;
  productName: string | null;
  passportSubCategory: string | null;
  economicsRow: ProductEconomics | undefined;
  onSaved: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [form, setForm] = useState<SkuCostFormState>(() => skuCostFormFromRow(economicsRow, passportSubCategory));
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [calculatedResult, setCalculatedResult] = useState<AnyRecord | null>(economicsRow ? (economicsRow as unknown as AnyRecord) : null);

  function toggleExpanded() {
    if (!expanded) {
      // Re-sync from the latest saved row every time this panel is opened, so switching between
      // SKUs (or re-opening after a save elsewhere) never shows stale values.
      setForm(skuCostFormFromRow(economicsRow, passportSubCategory));
      setCalculatedResult(economicsRow ? (economicsRow as unknown as AnyRecord) : null);
      setSaveMessage("");
      setSaveError("");
    }
    setExpanded((value) => !value);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.subCategory) {
      setSaveError("Choose a subcategory before saving cost data.");
      return;
    }
    setSaving(true);
    setSaveError("");
    setSaveMessage("");
    try {
      const response = await postJson<AnyRecord>("/api/product-economics", {
        sellerId: SELLER_ID,
        sku,
        asin: asin || null,
        productName: productName || sku,
        subCategory: form.subCategory,
        sellingPrice: asInputNumber(form.sellingPrice) ?? 0,
        landedCost: asInputNumber(form.landedCost) ?? 0,
        packagingCost: asInputNumber(form.packagingCost) ?? 0,
        requiredProfit: asInputNumber(form.requiredProfit) ?? 0,
        fulfillmentType: form.fulfillmentType,
        productType: form.productType,
        weightKg: asInputNumber(form.weightKg),
        volumeCuFt: asInputNumber(form.volumeCuFt),
        otherFees: asInputNumber(form.otherFees) ?? 0,
        otherCostPerUnit: asInputNumber(form.otherFees) ?? 0,
        shippingRegion: form.shippingRegion,
        categoryException: form.categoryException,
        productGstRatePercent: asInputNumber(form.productGstRatePercent) ?? 18,
        amazonFeeGstRatePercent: asInputNumber(form.amazonFeeGstRatePercent) ?? 18,
        returnRatePercent: asInputNumber(form.returnRatePercent) ?? 25,
        returnCostPerReturn: asInputNumber(form.returnCostPerReturn) ?? 0,
        returnPenaltyFractionPercent: asInputNumber(form.returnPenaltyFractionPercent) ?? 66.7,
        returnRecoverable: form.returnRecoverable === "Yes",
        repackagingCost: asInputNumber(form.repackagingCost) ?? 10,
        tcsPercent: asInputNumber(form.tcsPercent) ?? 0.5,
        influencerCostAllocationPerUnit: asInputNumber(form.influencerCostAllocationPerUnit) ?? 0,
        socialMarketingCostPerUnit: asInputNumber(form.socialMarketingCostPerUnit) ?? 0,
        couponDiscountEstimate: asInputNumber(form.couponDiscountEstimate) ?? 0,
        notes: form.notes.trim() || null
      });
      const result = recordOf(response.economics ?? response.row ?? response.result ?? response.calculation ?? response);
      setCalculatedResult(result);
      setSaveMessage("Cost data saved. Amazon fee calculations refreshed -- this SKU's Listing Score / profit-at-price and Profitability Readiness row above will reflect it next time you open or refresh this run.");
      onSaved();
    } catch {
      setSaveError("Could not save cost data. Backend may still be deploying.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card-list-item sku-cost-input-panel" style={{ marginTop: 8 }}>
      <Button className="secondary" onClick={toggleExpanded}>
        {expanded ? "Hide cost & profitability inputs ▴" : `${economicsRow ? "Edit" : "Add"} cost & profitability inputs ▾`}
      </Button>
      {expanded ? (
        <form className="form-grid" onSubmit={submit} style={{ marginTop: 10 }}>
          <ReadOnlyField label="SKU" value={formatEmpty(sku)} />
          <ReadOnlyField label="ASIN" value={formatEmpty(asin)} />
          <TextInput label="Selling Price" type="number" value={form.sellingPrice} onChange={(value) => setForm({ ...form, sellingPrice: value })} />
          <TextInput label="Landed Cost" type="number" value={form.landedCost} onChange={(value) => setForm({ ...form, landedCost: value })} />
          <TextInput label="Packaging Cost" type="number" value={form.packagingCost} onChange={(value) => setForm({ ...form, packagingCost: value })} />
          <TextInput label="Required Profit" type="number" value={form.requiredProfit} onChange={(value) => setForm({ ...form, requiredProfit: value })} />
          <SelectField label="Fulfillment Type" value={form.fulfillmentType} options={["Easy Ship", "Easy Ship Prime", "FC", "Self Ship", "Seller Flex"]} onChange={(value) => setForm({ ...form, fulfillmentType: value })} />
          <SelectField label="Product Type" value={form.productType} options={["Standard", "Oversize"]} onChange={(value) => setForm({ ...form, productType: value })} />
          <TextInput label="Weight kg" type="number" value={form.weightKg} onChange={(value) => setForm({ ...form, weightKg: value })} />
          <TextInput label="Volume cu ft" type="number" value={form.volumeCuFt} onChange={(value) => setForm({ ...form, volumeCuFt: value })} />
          <TextInput label="Other Fees" type="number" value={form.otherFees} onChange={(value) => setForm({ ...form, otherFees: value })} />
          <SelectField label="Shipping Region" value={form.shippingRegion} options={["National"]} onChange={(value) => setForm({ ...form, shippingRegion: value })} />
          <SelectField label="Category Exception" value={form.categoryException} options={["No", "Yes"]} onChange={(value) => setForm({ ...form, categoryException: value })} />
          <SelectField label="Subcategory" value={form.subCategory} options={referralFeeSubcategories} onChange={(value) => setForm({ ...form, subCategory: value })} />
          <details className="advanced-settings field-wide">
            <summary>Returns &amp; other real costs</summary>
            <div className="advanced-settings-grid">
              <TextInput label="Return Rate %" type="number" value={form.returnRatePercent} onChange={(value) => setForm({ ...form, returnRatePercent: value })} />
              <TextInput label="Return Cost Per Return" type="number" value={form.returnCostPerReturn} onChange={(value) => setForm({ ...form, returnCostPerReturn: value })} />
              <TextInput label="Return Penalty Fraction %" type="number" value={form.returnPenaltyFractionPercent} onChange={(value) => setForm({ ...form, returnPenaltyFractionPercent: value })} />
              <SelectField label="Return Recoverable" value={form.returnRecoverable} options={["Yes", "No"]} onChange={(value) => setForm({ ...form, returnRecoverable: value })} />
              <TextInput label="Repackaging Cost" type="number" value={form.repackagingCost} onChange={(value) => setForm({ ...form, repackagingCost: value })} />
              <TextInput label="TCS %" type="number" value={form.tcsPercent} onChange={(value) => setForm({ ...form, tcsPercent: value })} />
              <TextInput label="Influencer Cost / Unit" type="number" value={form.influencerCostAllocationPerUnit} onChange={(value) => setForm({ ...form, influencerCostAllocationPerUnit: value })} />
              <TextInput label="Social Marketing Cost / Unit" type="number" value={form.socialMarketingCostPerUnit} onChange={(value) => setForm({ ...form, socialMarketingCostPerUnit: value })} />
              <TextInput label="Coupon Discount Estimate" type="number" value={form.couponDiscountEstimate} onChange={(value) => setForm({ ...form, couponDiscountEstimate: value })} />
            </div>
          </details>
          <details className="advanced-settings field-wide">
            <summary>Advanced Tax Settings</summary>
            <div className="advanced-settings-grid">
              <TextInput label="Product GST Rate %" type="number" value={form.productGstRatePercent} onChange={(value) => setForm({ ...form, productGstRatePercent: value })} />
              <TextInput label="Amazon Fee GST Rate %" type="number" value={form.amazonFeeGstRatePercent} onChange={(value) => setForm({ ...form, amazonFeeGstRatePercent: value })} />
            </div>
          </details>
          <TextArea label="Notes" value={form.notes} onChange={(value) => setForm({ ...form, notes: value })} />
          <div className="field-wide cost-form-actions">
            <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Cost Data"}</button>
            {saveMessage ? <span className="save-message">{saveMessage}</span> : null}
            {saveError ? <span className="save-error">{saveError}</span> : null}
          </div>
        </form>
      ) : null}
      {expanded && calculatedResult && Object.keys(calculatedResult).length > 0 ? (
        <div className="detail-grid" style={{ marginTop: 10 }}>
          {costInputCalculatedRows.map(([label, keys, format]) => {
            const value = readFirst(calculatedResult, [...keys]);
            const display = format === "money" ? formatMoney(value) : format === "percent" ? formatPercent(value) : formatEmpty(value);
            return <MetricRow key={label} label={label} value={display} />;
          })}
          <MetricRow label="Profit Status" value={<StatusBadge value={readFirst(calculatedResult, ["profitStatus", "profit_status"]) ?? "NEEDS_INPUT"} />} />
        </div>
      ) : null}
    </div>
  );
}

function PpcRecommendationsPage({ setActiveTab }: { setActiveTab: (tab: Tab) => void }) {
  const live = useApi<AnyRecord>(() => getJson(`/api/amazon-ads/ppc-recommendations?sellerId=${SELLER_ID}&days=30&targetAcos=35`));
  const saved = useApi<ApiRows<Recommendation>>(() => getJson(`/api/recommendations?sellerId=${SELLER_ID}`));
  const [saving, setSaving] = useState(false);

  const liveData = live.data ?? {};
  const scale = [
    ...arrayOf(liveData.scaleOpportunities),
    ...arrayOf(liveData.exactMatchOpportunities),
    ...arrayOf(liveData.productTargetingOpportunities)
  ];
  const watchlist = [...arrayOf(liveData.watchlistRisks), ...arrayOf(liveData.watchlistWasteTerms)];
  const listingWarnings = arrayOf(liveData.listingCheckWarnings ?? liveData.productPageCheckWarnings);
  const savedRows = rowsOf<Recommendation>(saved.data).filter((row) => row.status === "NEW").slice(0, 10);

  async function generateAndSave() {
    setSaving(true);
    try {
      await getJson(`/api/amazon-ads/ppc-recommendations?sellerId=${SELLER_ID}&days=30&targetAcos=35&save=true`);
      saved.reload();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="PPC Recommendations" subtitle="Shadow-mode ideas only. No Amazon action is executed here." />
      <div className="button-row">
        <button type="button" disabled={saving} onClick={generateAndSave}>{saving ? "Saving..." : "Generate & Save Recommendations"}</button>
        <button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>View in Approval Center</button>
      </div>
      {live.loading ? <LoadingBlock /> : live.error ? <ErrorBlock /> : (
        <div className="stack">
          <RecommendationSection title="Scale Opportunities" rows={scale} footer={<button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>View in Approval Center</button>} />
          <RecommendationSection title="Watchlist Risks" rows={watchlist} footer={<button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>View in Approval Center</button>} />
          <RecommendationSection title="Listing Check Warnings" rows={listingWarnings} footer={<button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>View in Approval Center</button>} />
        </div>
      )}
      <RecommendationSection title="Pending Saved Recommendations" rows={savedRows as unknown as AnyRecord[]} footer={<button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>View in Approval Center</button>} loading={saved.loading} error={saved.error} />
    </div>
  );
}

function RecommendationSection({ title, rows, footer, loading, error }: { title: string; rows: AnyRecord[]; footer?: ReactNode; loading?: boolean; error?: string | null }) {
  return (
    <Card title={title}>
      {loading ? <LoadingBlock /> : error ? <ErrorBlock /> : rows.length === 0 ? <EmptyBlock /> : (
        <div className="card-list">
          {rows.slice(0, 8).map((row, index) => (
            <RecommendationCard key={String(row.id ?? row.entityValue ?? index)} item={row} footer={footer} />
          ))}
        </div>
      )}
    </Card>
  );
}

type EngineSortMode = "PRIORITY_FIRST" | "RISK_HIGH_FIRST" | "CATEGORY" | "LAST_RUN_NEWEST" | "LAST_RUN_OLDEST";

const engineCategories = [
  "All",
  "DATA_QUALITY",
  "PRODUCT_ECONOMICS",
  "PPC",
  "LISTING_SEO",
  "LISTING_CONVERSION",
  "INVENTORY",
  "PRICING",
  "ACCOUNT_HEALTH",
  "RETURNS_REVIEWS",
  "COMPETITOR_INTELLIGENCE",
  "SEASONALITY",
  "CONTENT_A_PLUS",
  "IMAGE_CREATIVE",
  "BRAND_STORE",
  "SOCIAL_CONTENT"
];
const engineSortOptions = ["Priority First", "Risk High First", "Category", "Last Run Newest", "Last Run Oldest"];
const ENGINE_REGISTRY_PAGE_SIZE = 25;

function firstRecordRows<T extends AnyRecord>(...sources: unknown[]): T[] {
  for (const source of sources) {
    const rows = recordsOf(source);
    if (rows.length > 0) return rows as T[];
  }
  return [];
}

function engineRegistryRowsOf(value: unknown): EngineRegistryItem[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  const registry = recordOf(root.registry);
  return firstRecordRows<EngineRegistryItem>(
    value,
    root.engines,
    root.registry,
    root.items,
    root.data,
    data.engines,
    data.registry,
    data.items,
    result.engines,
    registry.engines
  );
}

function engineRunLogsOf(value: unknown): EngineRunLog[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<EngineRunLog>(
    value,
    root.logs,
    root.runLogs,
    root.items,
    root.data,
    data.logs,
    data.runLogs,
    result.logs,
    result.runLogs
  );
}

function engineNestedRecord(row: AnyRecord): AnyRecord {
  return recordOf(row.engine ?? row.registryEntry ?? row.registry ?? row.engineRegistry ?? row.definition);
}

function engineField(row: AnyRecord, keys: string[]): unknown {
  const direct = readFirst(row, keys);
  if (direct !== undefined) return direct;
  return readFirst(engineNestedRecord(row), keys);
}

function engineKeyOf(row: AnyRecord): string {
  return String(engineField(row, ["engineKey", "key", "id", "engine_key"]) ?? "");
}

function engineNameOf(row: AnyRecord): string {
  return String(engineField(row, ["engineName", "name", "displayName", "title", "engine_name"]) ?? engineKeyOf(row));
}

function engineLastRun(row: AnyRecord): AnyRecord {
  return recordOf(engineField(row, ["lastRun", "lastRunLog", "latestRun", "last_run"]));
}

function engineLastRunField(row: AnyRecord, keys: string[]): unknown {
  const direct = engineField(row, keys);
  if (direct !== undefined) return direct;
  return readFirst(engineLastRun(row), keys);
}

function engineEnabled(row: AnyRecord): boolean {
  const value = engineField(row, ["enabled", "isEnabled", "is_enabled"]);
  if (value === undefined) return normalizeState(engineField(row, ["status"])) !== "DISABLED";
  return readBoolean(value);
}

function engineShadowMode(row: AnyRecord): boolean {
  const value = engineField(row, ["shadowMode", "isShadowMode", "previewOnly", "shadow_mode"]);
  if (value !== undefined) return readBoolean(value);
  const mode = normalizeState(engineField(row, ["mode", "executionMode", "runMode"]));
  return mode === "" || mode.includes("SHADOW") || mode.includes("PREVIEW");
}

function engineRequiresApproval(row: AnyRecord): boolean {
  const value = engineField(row, ["requiresApproval", "approvalRequired", "requires_approval", "approval_required"]);
  return value === undefined ? true : readBoolean(value);
}

function enginePriority(row: AnyRecord): number {
  return readNumber(engineField(row, ["priorityScore", "priority_score", "priority", "score"]));
}

function engineLastRunTimestamp(row: AnyRecord): number | null {
  const value = engineLastRunField(row, ["lastRunAt", "last_run_at", "finishedAt", "finished_at", "startedAt", "started_at", "createdAt", "created_at"]);
  const parsed = Date.parse(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function engineRiskPriority(row: AnyRecord): number {
  const risk = normalizeState(engineField(row, ["riskLevel", "risk_level", "risk"]));
  if (["HIGH", "CRITICAL", "VERY_HIGH"].includes(risk)) return 0;
  if (risk === "MEDIUM") return 1;
  if (risk === "LOW") return 2;
  return 3;
}

function engineCategoryOf(row: AnyRecord): string {
  return String(engineField(row, ["category"]) ?? "");
}

function engineSearchText(row: AnyRecord): string {
  return [
    engineKeyOf(row),
    engineNameOf(row),
    engineCategoryOf(row),
    engineField(row, ["subcategory", "subCategory", "sub_category"]),
    engineField(row, ["outputActionType", "actionType", "output_action_type"]),
    engineField(row, ["ruleTemplate", "rule_template"]),
    engineField(row, ["ownerModule", "owner_module"])
  ].map((value) => String(value ?? "").toLowerCase()).join(" ");
}

function sortEngineRows(rows: EngineRegistryItem[], sortMode: EngineSortMode): EngineRegistryItem[] {
  return [...rows].sort((a, b) => {
    if (sortMode === "RISK_HIGH_FIRST") {
      return engineRiskPriority(a) - engineRiskPriority(b) || enginePriority(b) - enginePriority(a) || engineKeyOf(a).localeCompare(engineKeyOf(b));
    }
    if (sortMode === "CATEGORY") {
      return engineCategoryOf(a).localeCompare(engineCategoryOf(b)) || enginePriority(b) - enginePriority(a) || engineKeyOf(a).localeCompare(engineKeyOf(b));
    }
    if (sortMode === "LAST_RUN_NEWEST") {
      const aTime = engineLastRunTimestamp(a);
      const bTime = engineLastRunTimestamp(b);
      if (aTime === null && bTime === null) return enginePriority(b) - enginePriority(a) || engineKeyOf(a).localeCompare(engineKeyOf(b));
      if (aTime === null) return 1;
      if (bTime === null) return -1;
      return bTime - aTime || enginePriority(b) - enginePriority(a) || engineKeyOf(a).localeCompare(engineKeyOf(b));
    }
    if (sortMode === "LAST_RUN_OLDEST") {
      const aTime = engineLastRunTimestamp(a);
      const bTime = engineLastRunTimestamp(b);
      if (aTime === null && bTime === null) return enginePriority(b) - enginePriority(a) || engineKeyOf(a).localeCompare(engineKeyOf(b));
      if (aTime === null) return -1;
      if (bTime === null) return 1;
      return aTime - bTime || enginePriority(b) - enginePriority(a) || engineKeyOf(a).localeCompare(engineKeyOf(b));
    }
    return enginePriority(b) - enginePriority(a) || engineRiskPriority(a) - engineRiskPriority(b) || engineKeyOf(a).localeCompare(engineKeyOf(b));
  });
}

function engineSortModeFromLabel(label: string): EngineSortMode {
  if (label === "Risk High First") return "RISK_HIGH_FIRST";
  if (label === "Category") return "CATEGORY";
  if (label === "Last Run Newest") return "LAST_RUN_NEWEST";
  if (label === "Last Run Oldest") return "LAST_RUN_OLDEST";
  return "PRIORITY_FIRST";
}

function engineSortLabel(sortMode: EngineSortMode): string {
  if (sortMode === "RISK_HIGH_FIRST") return "Risk High First";
  if (sortMode === "CATEGORY") return "Category";
  if (sortMode === "LAST_RUN_NEWEST") return "Last Run Newest";
  if (sortMode === "LAST_RUN_OLDEST") return "Last Run Oldest";
  return "Priority First";
}

function summaryNumber(source: unknown, keys: string[], fallback = 0): number {
  const value = readFirst(source, keys);
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function responseCount(value: unknown, keys: string[]): number {
  const root = recordOf(value);
  const result = recordOf(root.result);
  const summary = recordOf(root.summary);
  return summaryNumber(root, keys, summaryNumber(result, keys, summaryNumber(summary, keys, 0)));
}

function runLogField(row: EngineRunLog, keys: string[]): unknown {
  return readFirst(row, keys);
}

function EngineCommandCenterPage() {
  const registrySummary = useApi<AnyRecord>(() => getJson("/api/engine-registry/summary"));
  const routerSummary = useApi<AnyRecord>(() => getJson(`/api/engine-router/summary?sellerId=${SELLER_ID}`));
  const registry = useApi<unknown>(() => getJson("/api/engine-registry?limit=300"));
  const dailyPlan = useApi<unknown>(() => getJson(`/api/engine-router/daily-plan?sellerId=${SELLER_ID}&limit=25`));
  const runLogs = useApi<unknown>(() => getJson(`/api/engine-router/run-logs?sellerId=${SELLER_ID}&limit=50`));
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<EngineSortMode>("PRIORITY_FIRST");
  const [enginePage, setEnginePage] = useState(1);
  const [runningEngineKey, setRunningEngineKey] = useState<string | null>(null);
  const [togglingEngineKey, setTogglingEngineKey] = useState<string | null>(null);
  const [runningDaily, setRunningDaily] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const engineRows = useMemo(() => engineRegistryRowsOf(registry.data), [registry.data]);
  const dailyPlanRows = useMemo(() => engineRegistryRowsOf(dailyPlan.data).slice(0, 25), [dailyPlan.data]);
  const logRows = useMemo(() => engineRunLogsOf(runLogs.data), [runLogs.data]);
  const registrySummaryRoot = recordOf(registrySummary.data?.summary ?? registrySummary.data?.data ?? registrySummary.data);
  const routerSummaryRoot = recordOf(routerSummary.data?.summary ?? routerSummary.data?.data ?? routerSummary.data);
  const filteredEngines = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const rows = engineRows.filter((row) => {
      const categoryMatches = categoryFilter === "All" || normalizeState(engineCategoryOf(row)) === categoryFilter;
      const searchMatches = !normalizedSearch || engineSearchText(row).includes(normalizedSearch);
      return categoryMatches && searchMatches;
    });
    return sortEngineRows(rows, sortMode);
  }, [categoryFilter, engineRows, searchQuery, sortMode]);
  const enginePageCount = Math.max(1, Math.ceil(filteredEngines.length / ENGINE_REGISTRY_PAGE_SIZE));
  const currentEnginePage = Math.min(enginePage, enginePageCount);
  const enginePageStartIndex = filteredEngines.length === 0 ? 0 : (currentEnginePage - 1) * ENGINE_REGISTRY_PAGE_SIZE;
  const enginePageEndIndex = Math.min(enginePageStartIndex + ENGINE_REGISTRY_PAGE_SIZE, filteredEngines.length);
  const visibleEngines = filteredEngines.slice(enginePageStartIndex, enginePageEndIndex);
  const filtersActive = categoryFilter !== "All" || searchQuery.trim().length > 0;
  const controlsDisabled = Boolean(runningEngineKey || togglingEngineKey || runningDaily);

  useEffect(() => {
    if (enginePage > enginePageCount) {
      setEnginePage(enginePageCount);
    }
  }, [enginePage, enginePageCount]);

  const summaryCards = [
    {
      label: "Total Engines",
      value: registrySummary.loading && !registrySummary.data ? "..." : summaryNumber(registrySummaryRoot, ["totalEngines", "engineCount", "total", "count"], engineRows.length)
    },
    {
      label: "Enabled Engines",
      value: registrySummary.loading && !registrySummary.data ? "..." : summaryNumber(registrySummaryRoot, ["enabledEngines", "enabledCount"], engineRows.filter(engineEnabled).length)
    },
    {
      label: "Shadow Mode Engines",
      value: registrySummary.loading && !registrySummary.data ? "..." : summaryNumber(registrySummaryRoot, ["shadowModeEngines", "shadowModeCount", "previewOnlyCount"], engineRows.filter(engineShadowMode).length)
    },
    {
      label: "Approval Required",
      value: registrySummary.loading && !registrySummary.data ? "..." : summaryNumber(registrySummaryRoot, ["approvalRequired", "approvalRequiredEngines", "approvalRequiredCount", "requiresApprovalCount"], engineRows.filter(engineRequiresApproval).length)
    },
    {
      label: "Last 24h Runs",
      value: routerSummary.loading && !routerSummary.data ? "..." : summaryNumber(routerSummaryRoot, ["last24hRuns", "runsLast24h", "last24HoursRuns"], 0)
    },
    {
      label: "Actions Created",
      value: routerSummary.loading && !routerSummary.data ? "..." : summaryNumber(routerSummaryRoot, ["last24hActionsCreated", "actionsCreated", "actionsCreatedCount", "totalActionsCreated"], 0)
    },
    {
      label: "Failed Runs",
      value: routerSummary.loading && !routerSummary.data ? "..." : summaryNumber(routerSummaryRoot, ["failedRuns", "failedRunCount"], 0)
    },
    {
      label: "Preview Runs",
      value: routerSummary.loading && !routerSummary.data ? "..." : summaryNumber(routerSummaryRoot, ["previewOnlyRuns", "previewRuns", "previewRunCount"], 0)
    }
  ];

  function refreshEngineData() {
    registrySummary.reload();
    routerSummary.reload();
    registry.reload();
    dailyPlan.reload();
    runLogs.reload();
  }

  async function runEnginePreview(engineKey: string) {
    setRunningEngineKey(engineKey);
    setMessage(null);
    try {
      await postJson(`/api/engine-router/run-engine/${encodeURIComponent(engineKey)}`, {
        sellerId: SELLER_ID,
        actor: "founder"
      });
      refreshEngineData();
      setMessage({ type: "success", text: "Preview run completed. No external action executed." });
    } catch {
      setMessage({ type: "error", text: "Could not run preview." });
    } finally {
      setRunningEngineKey(null);
    }
  }

  async function toggleEngine(row: EngineRegistryItem) {
    const engineKey = engineKeyOf(row);
    const enabled = !engineEnabled(row);
    setTogglingEngineKey(engineKey);
    setMessage(null);
    try {
      await postJson(`/api/engine-registry/${encodeURIComponent(engineKey)}/toggle`, {
        enabled,
        actor: "founder",
        note: "Toggled from Engine Command Center"
      });
      registrySummary.reload();
      routerSummary.reload();
      registry.reload();
      setMessage({ type: "success", text: `${engineNameOf(row)} ${enabled ? "enabled" : "disabled"}.` });
    } catch {
      setMessage({ type: "error", text: "Could not update engine status." });
    } finally {
      setTogglingEngineKey(null);
    }
  }

  async function runDailyPreview() {
    setRunningDaily(true);
    setMessage(null);
    try {
      const response = await postJson<AnyRecord>("/api/engine-router/run-preview", {
        sellerId: SELLER_ID,
        limit: 25,
        actor: "founder"
      });
      refreshEngineData();
      const enginesRun = responseCount(response, ["enginesRun", "enginesRunCount", "runCount"]);
      const actionsCreated = responseCount(response, ["actionsCreated", "actionsCreatedCount"]);
      const skippedCount = responseCount(response, ["skippedCount", "enginesSkipped", "skipped"]);
      setMessage({
        type: "success",
        text: `Daily preview completed. Engines run: ${enginesRun}. Actions created: ${actionsCreated}. Skipped: ${skippedCount}. No external action executed.`
      });
    } catch {
      setMessage({ type: "error", text: "Could not run preview." });
    } finally {
      setRunningDaily(false);
    }
  }

  return (
    <div className="page engine-command-center">
      <PageHeader
        title="Engine Command Center"
        subtitle="300-engine AI-CGO foundation. Shadow mode active. No Amazon or Ads action is executed."
      />
      <div className="warning-card approval-warning engine-safety-banner">
        <p>All engines are running in preview/shadow mode. Recommendations go to Approval Center only. No external Amazon, Ads, Listing, Image, A+, Store, or Social action is executed.</p>
      </div>
      <div className="summary-strip engine-summary" aria-label="Engine summary">
        {summaryCards.map((card) => (
          <MetricTile key={card.label} label={card.label} value={card.value} />
        ))}
      </div>
      {registrySummary.error || routerSummary.error ? (
        <ErrorBlock text="Could not load engine registry" />
      ) : null}
      {message ? <div className={`soft-state ${message.type === "error" ? "error-state" : "success-state"} engine-message`}>{message.text}</div> : null}

      <Card title="Engine Registry">
        <div className="engine-controls">
          <TextInput
            label="Search engines"
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value);
              setEnginePage(1);
            }}
          />
          <SelectField
            label="Sort"
            value={engineSortLabel(sortMode)}
            options={engineSortOptions}
            onChange={(value) => setSortMode(engineSortModeFromLabel(value))}
          />
        </div>
        <div className="segmented engine-category-filter" aria-label="Engine categories">
          {engineCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={categoryFilter === category ? "active" : ""}
              onClick={() => {
                setCategoryFilter(category);
                setEnginePage(1);
              }}
            >
              {category}
            </button>
          ))}
        </div>
        {!registry.loading && !registry.error ? (
          <div className="approval-pagination engine-pagination" aria-label="Engine registry pagination">
            <span>
              {filteredEngines.length === 0 ? (
                <>Showing 0 of {engineRows.length} loaded engines{filtersActive ? " after filters" : ""}</>
              ) : filtersActive ? (
                <>Showing {enginePageStartIndex + 1}-{enginePageEndIndex} of {filteredEngines.length} matching engines ({engineRows.length} loaded)</>
              ) : (
                <>Showing {enginePageStartIndex + 1}-{enginePageEndIndex} of {engineRows.length} loaded engines</>
              )}
            </span>
            <div className="button-row compact engine-pagination-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setEnginePage((page) => Math.max(1, page - 1))}
                disabled={currentEnginePage <= 1}
              >
                Previous
              </button>
              <span>Page {currentEnginePage} of {enginePageCount}</span>
              <button
                type="button"
                className="secondary"
                onClick={() => setEnginePage((page) => Math.min(enginePageCount, page + 1))}
                disabled={currentEnginePage >= enginePageCount}
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
        {registry.loading ? <LoadingBlock text="Loading engines..." /> : registry.error ? (
          <ErrorBlock text="Could not load engine registry" />
        ) : engineRows.length === 0 ? (
          <EmptyBlock text="No engines returned from registry." />
        ) : filteredEngines.length === 0 ? (
          <EmptyBlock text="No engines match this filter." />
        ) : (
          <>
            <div className="engine-card-list">
              {visibleEngines.map((row, index) => {
                const engineKey = engineKeyOf(row) || `engine-${enginePageStartIndex + index}`;
                const enabled = engineEnabled(row);
                const lastRunStatus = engineLastRunField(row, ["lastRunStatus", "runStatus", "status", "last_run_status"]);
                const lastRunSummary = engineLastRunField(row, ["lastRunSummary", "summary", "message", "last_run_summary"]);
                const lastRunAt = engineLastRunField(row, ["lastRunAt", "last_run_at", "finishedAt", "finished_at", "startedAt", "started_at", "createdAt", "created_at"]);

                return (
                  <article className="item-card engine-card" key={engineKey}>
                    <div className="approval-card-head engine-card-head">
                      <div className="approval-title-block">
                        <strong>{formatEmpty(engineNameOf(row))}</strong>
                        <span>{formatEmpty(engineKey)}</span>
                      </div>
                      <div className="badge-row approval-badges engine-badges">
                        <StatusBadge value={engineCategoryOf(row) || "UNCATEGORIZED"} />
                        <StatusBadge value={engineField(row, ["riskLevel", "risk_level", "risk"]) ?? "LOW"} />
                        <StatusBadge value={enabled ? "ENABLED" : "DISABLED"} />
                        {engineShadowMode(row) ? <StatusBadge value="SHADOW" /> : null}
                        {engineRequiresApproval(row) ? <StatusBadge value="APPROVAL_REQUIRED" /> : null}
                      </div>
                    </div>
                    <div className="detail-grid engine-detail-grid">
                      <MetricRow label="Category" value={formatEmpty(engineCategoryOf(row))} />
                      <MetricRow label="Subcategory" value={formatEmpty(engineField(row, ["subcategory", "subCategory", "sub_category"]))} />
                      <MetricRow label="Rule Template" value={formatEmpty(engineField(row, ["ruleTemplate", "rule_template"]))} />
                      <MetricRow label="Output Action Type" value={formatEmpty(engineField(row, ["outputActionType", "actionType", "output_action_type"]))} />
                      <MetricRow label="Cost Level" value={<StatusBadge value={engineField(row, ["costLevel", "cost_level"]) ?? "LOW"} />} />
                      <MetricRow label="Priority Score" value={formatEmpty(engineField(row, ["priorityScore", "priority_score", "priority", "score"]))} />
                      <MetricRow label="Last Run Status" value={<StatusBadge value={lastRunStatus ?? "NOT_RUN"} />} />
                      <MetricRow label="Last Run At" value={formatLocalDateTime(lastRunAt)} />
                    </div>
                    <p className="section-note engine-run-summary">{formatEmpty(lastRunSummary)}</p>
                    <div className="button-row compact">
                      <button type="button" onClick={() => runEnginePreview(engineKey)} disabled={controlsDisabled || !engineKey}>
                        {runningEngineKey === engineKey ? "Running..." : "Run Preview"}
                      </button>
                      <button type="button" className="secondary" onClick={() => toggleEngine(row)} disabled={controlsDisabled || !engineKey}>
                        {togglingEngineKey === engineKey ? "Saving..." : enabled ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </Card>

      <div className="engine-section-grid">
        <Card
          title="Daily Plan"
          action={(
            <div className="button-row compact">
              <button type="button" className="secondary" onClick={dailyPlan.reload} disabled={controlsDisabled}>Refresh Daily Plan</button>
              <button type="button" onClick={runDailyPreview} disabled={controlsDisabled}>
                {runningDaily ? "Running..." : "Run Daily Preview"}
              </button>
            </div>
          )}
        >
          <p className="section-note">Engines do not directly change Amazon. They create approval items in Approval Center.</p>
          {dailyPlan.loading ? <LoadingBlock text="Loading daily plan..." /> : dailyPlan.error ? (
            <ErrorBlock text="Loading daily plan failed." />
          ) : dailyPlanRows.length === 0 ? (
            <EmptyBlock text="No daily plan engines returned." />
          ) : (
            <div className="table-wrap engine-table">
              <table>
                <thead>
                  <tr>
                    <th>Engine</th>
                    <th>Priority</th>
                    <th>Risk</th>
                    <th>Category</th>
                    <th>Last Run</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyPlanRows.map((row, index) => (
                    <tr key={engineKeyOf(row) || index}>
                      <td className="product-name-cell">
                        <strong>{formatEmpty(engineNameOf(row))}</strong>
                        <span className="engine-key-line">{formatEmpty(engineKeyOf(row))}</span>
                      </td>
                      <td>{formatEmpty(engineField(row, ["priorityScore", "priority_score", "priority", "score"]))}</td>
                      <td><StatusBadge value={engineField(row, ["riskLevel", "risk_level", "risk"]) ?? "LOW"} /></td>
                      <td>{formatEmpty(engineCategoryOf(row))}</td>
                      <td><StatusBadge value={engineLastRunField(row, ["lastRunStatus", "runStatus", "status", "last_run_status"]) ?? "NOT_RUN"} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Recent Run Logs">
          {runLogs.loading ? <LoadingBlock text="Loading run logs..." /> : runLogs.error ? (
            <ErrorBlock text="Loading run logs failed." />
          ) : logRows.length === 0 ? (
            <EmptyBlock text="No engine run logs yet." />
          ) : (
            <div className="table-wrap engine-table engine-log-table">
              <table>
                <thead>
                  <tr>
                    <th>Engine Key</th>
                    <th>Status</th>
                    <th>Run Type</th>
                    <th>Actions</th>
                    <th>Error</th>
                    <th>Started</th>
                    <th>Finished</th>
                  </tr>
                </thead>
                <tbody>
                  {logRows.map((row, index) => (
                    <tr key={String(runLogField(row, ["id", "runId", "run_id"]) ?? `${runLogField(row, ["engineKey", "engine_key"]) ?? "run"}-${index}`)}>
                      <td className="identity-cell">{formatEmpty(runLogField(row, ["engineKey", "engine_key"]))}</td>
                      <td><StatusBadge value={runLogField(row, ["runStatus", "run_status", "status"])} /></td>
                      <td>{formatEmpty(runLogField(row, ["runType", "run_type"]))}</td>
                      <td>{formatEmpty(runLogField(row, ["actionsCreatedCount", "actions_created_count", "actionsCreated"]))}</td>
                      <td>{formatEmpty(runLogField(row, ["errorMessage", "error_message"]))}</td>
                      <td>{formatLocalDateTime(runLogField(row, ["startedAt", "started_at"]))}</td>
                      <td>{formatLocalDateTime(runLogField(row, ["finishedAt", "finished_at"]))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

type ApprovalFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED" | "MONITORING" | "COMPLETED";
type LedgerAction = "approve" | "reject" | "monitor" | "complete" | "approveExecute" | "approveExecuteListing" | "approveSavePassport";
type BatchLedgerAction = "reject" | "monitor" | "complete" | "delete" | "savePassport";
type QuickViewFilter = "ALL" | "NEEDS_COST_DATA" | "ACCOUNT_RISK" | "PPC_GUARDRAILS" | "PROFIT_BAND_APPROVALS" | "HIGH_RISK_ONLY" | "FOUNDER_OVERRIDE";
type ApprovalSortMode = "PRIORITY_FIRST" | "NEWEST_FIRST" | "OLDEST_FIRST" | "RISK_HIGH_FIRST";
type WorkflowEvent = AnyRecord;
type WorkflowHistory = {
  actionId: string;
  currentState: string;
  currentApprovalStatus: string;
  events: WorkflowEvent[];
};
type RollbackPreview = {
  canRollback: boolean;
  message: string;
  rollbackSnapshot?: unknown;
};
type RollbackPreviewState = {
  data: RollbackPreview | null;
  loading: boolean;
  error: string | null;
};
type WorkflowPanelState = {
  open: boolean;
  data: WorkflowHistory | null;
  loading: boolean;
  error: string | null;
  rollback: RollbackPreviewState;
};
type BatchActionResult = {
  updatedCount?: number | string | null;
  skippedCount?: number | string | null;
  result?: {
    updatedCount?: number | string | null;
    skippedCount?: number | string | null;
  } | null;
};

const approvalFilters: ApprovalFilter[] = ["ALL", "PENDING", "APPROVED", "REJECTED", "MONITORING", "COMPLETED"];
const defaultSourceFilters = ["ALL SOURCES", "CEO_REPORT", "PRODUCT_ECONOMICS", "PPC_RECOMMENDATIONS"];
const defaultActionTypeFilters = [
  "ALL ACTION TYPES",
  "COST_DATA_REQUIRED",
  "ACCOUNT_HEALTH_REVIEW",
  "PPC_GUARDRAIL_REVIEW",
  "PROFIT_BAND_APPROVAL",
  "ADD_EXACT_KEYWORD_AFTER_APPROVAL",
  "ADD_PRODUCT_TARGET_AFTER_APPROVAL",
  "CHECK_LISTING_BEFORE_NEGATIVE"
];
const quickViewFilters: Array<{ id: QuickViewFilter; label: string }> = [
  { id: "ALL", label: "All Review" },
  { id: "NEEDS_COST_DATA", label: "Needs Cost Data" },
  { id: "ACCOUNT_RISK", label: "Account Risk" },
  { id: "PPC_GUARDRAILS", label: "PPC Guardrails" },
  { id: "PROFIT_BAND_APPROVALS", label: "Profit Band Approvals" },
  { id: "HIGH_RISK_ONLY", label: "High Risk Only" },
  { id: "FOUNDER_OVERRIDE", label: "Founder Override" }
];
const approvalSortOptions = ["Priority First", "Newest First", "Oldest First", "Risk High First"];
const APPROVAL_PAGE_SIZE = 25;
const ACTION_LEDGER_FETCH_LIMIT = 200;
const workflowEventLabels: Record<string, string> = {
  INITIAL_STATE_CAPTURE: "Initial state captured",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  MOVED_TO_MONITORING: "Moved to monitoring",
  COMPLETED: "Completed",
  BATCH_REJECTED: "Batch rejected",
  BATCH_MONITORING: "Batch moved to monitoring",
  BATCH_COMPLETED: "Batch completed",
  COST_DATA_COMPLETED_AUTO_RESOLVE: "Cost data completed automatically",
  REOPEN: "Reopened"
};

const emptyRollbackPreviewState = (): RollbackPreviewState => ({ data: null, loading: false, error: null });

function normalizeState(value: unknown): string {
  return String(value ?? "").toUpperCase();
}

function recordsOf(value: unknown): AnyRecord[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is AnyRecord => Boolean(item) && typeof item === "object" && !Array.isArray(item));
  }
  return rowsOf<AnyRecord>(value);
}

function readBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const normalized = String(value ?? "").trim().toLowerCase();
  return ["true", "yes", "1", "y"].includes(normalized);
}

function formatLocalDateTime(value: unknown): string {
  const raw = String(value ?? "").trim();
  if (!raw) return formatEmpty(value);
  const timestamp = Date.parse(raw);
  if (!Number.isFinite(timestamp)) return raw;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(timestamp));
}

function formatWorkflowEventType(value: unknown): string {
  const eventType = normalizeState(value);
  if (!eventType) return "Unknown event";
  return workflowEventLabels[eventType] ?? labelize(eventType);
}

function workflowHistoryOf(value: unknown, row: ActionLedgerRow): WorkflowHistory {
  const root = recordOf(value);
  const workflow = recordOf(root.workflow ?? root.data ?? root.result ?? root);
  const action = recordOf(workflow.action ?? workflow.actionLedger ?? workflow.row ?? root.action ?? root.actionLedger);
  const eventSource = workflow.events ?? workflow.auditEvents ?? workflow.history ?? root.events ?? root.auditEvents ?? root.history;

  return {
    actionId: String(workflow.actionId ?? workflow.id ?? action.id ?? row.id),
    currentState: String(workflow.currentState ?? workflow.state ?? action.state ?? row.state ?? "UNKNOWN"),
    currentApprovalStatus: String(
      workflow.currentApprovalStatus ?? workflow.approvalStatus ?? action.approvalStatus ?? row.approvalStatus ?? "UNKNOWN"
    ),
    events: recordsOf(eventSource)
  };
}

function rollbackPreviewOf(value: unknown): RollbackPreview {
  const root = recordOf(value);
  const preview = recordOf(root.preview ?? root.rollbackPreview ?? root.data ?? root.result ?? root);
  const rollback = recordOf(preview.rollback);
  const rollbackSnapshot =
    preview.rollbackSnapshot ??
    preview.rollback_snapshot ??
    preview.snapshot ??
    preview.snapshotBefore ??
    preview.restoreSnapshot ??
    rollback.snapshot;
  const canRollback = readBoolean(preview.canRollback ?? preview.allowed ?? preview.rollbackAllowed);

  return {
    canRollback,
    message: String(preview.message ?? root.message ?? (canRollback ? "Rollback preview is available." : "Rollback is not available.")),
    rollbackSnapshot
  };
}

function canReopenAction(row: ActionLedgerRow): boolean {
  const approvalStatus = normalizeState(row.approvalStatus);
  return approvalStatus === "REJECTED" || isCompletedAction(row);
}

function workflowEventField(event: WorkflowEvent, keys: string[]): unknown {
  for (const key of keys) {
    if (event[key] !== undefined && event[key] !== null && event[key] !== "") return event[key];
  }
  return undefined;
}

function workflowEventHasSnapshot(event: WorkflowEvent): boolean {
  return workflowEventField(event, ["snapshotBefore", "snapshot_before"]) !== undefined
    || workflowEventField(event, ["snapshotAfter", "snapshot_after"]) !== undefined;
}

function uniqueSortedValues(rows: ActionLedgerRow[], field: keyof ActionLedgerRow): string[] {
  return Array.from(
    new Set(rows.map((row) => String(row[field] ?? "").trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));
}

function isMonitoringAction(row: ActionLedgerRow): boolean {
  return ["MONITOR", "MONITORING"].includes(normalizeState(row.state));
}

function isNegativePpcAction(row: ActionLedgerRow): boolean {
  return (
    row.source === "PPC_RECOMMENDATIONS" &&
    row.actionType === "PAUSE_OR_REDUCE_SPEND_AFTER_APPROVAL" &&
    normalizeState(row.recommendedAction) === "ADD_NEGATIVE_AFTER_APPROVAL"
  );
}

const LISTING_DRAFT_EXECUTABLE_ACTION_TYPES = [
  "LISTING_TITLE_DRAFT_REVIEW",
  "LISTING_BULLETS_DRAFT_REVIEW",
  "LISTING_DESCRIPTION_DRAFT_REVIEW",
  "LISTING_ITEM_HIGHLIGHTS_DRAFT_REVIEW"
];

function isListingDraftExecutableAction(row: ActionLedgerRow): boolean {
  return (
    row.source === "LISTING_DRAFT_SYSTEM" &&
    typeof row.actionType === "string" &&
    LISTING_DRAFT_EXECUTABLE_ACTION_TYPES.includes(row.actionType)
  );
}

// Passport drafts (brand positioning, customer objections, package contents, compliance notes)
// never go to Amazon — approving one just saves the AI-authored text into the Product Passport
// itself, which is what the Brand Readiness score reads. Separate button from "Approve & Send to
// Amazon" since it does something different (an internal database save, not a live Amazon change).
const PASSPORT_DRAFT_EXECUTABLE_ACTION_TYPES = [
  "PASSPORT_BRAND_POSITIONING_DRAFT_REVIEW",
  "PASSPORT_CUSTOMER_OBJECTIONS_DRAFT_REVIEW",
  "PASSPORT_PACKAGE_CONTENTS_DRAFT_REVIEW",
  "PASSPORT_COMPLIANCE_NOTES_DRAFT_REVIEW",
  "PASSPORT_USE_CASE_DRAFT_REVIEW",
  "PASSPORT_TARGET_CUSTOMER_DRAFT_REVIEW"
];

function isPassportDraftExecutableAction(row: ActionLedgerRow): boolean {
  return (
    row.source === "LISTING_DRAFT_SYSTEM" &&
    typeof row.actionType === "string" &&
    PASSPORT_DRAFT_EXECUTABLE_ACTION_TYPES.includes(row.actionType)
  );
}

function isCompletedAction(row: ActionLedgerRow): boolean {
  return ["COMPLETED", "COMPLETED_MANUALLY"].includes(normalizeState(row.state));
}

function isPendingBatchAction(row: ActionLedgerRow): boolean {
  return normalizeState(row.approvalStatus) === "PENDING" && !isMonitoringAction(row) && !isCompletedAction(row);
}

function isSelectableBatchAction(row: ActionLedgerRow): boolean {
  const approvalStatus = normalizeState(row.approvalStatus);
  if (isCompletedAction(row) || approvalStatus === "APPROVED" || approvalStatus === "REJECTED") return false;
  return isPendingBatchAction(row) || isMonitoringAction(row);
}

function filterActionLedgerRows(rows: ActionLedgerRow[], filter: ApprovalFilter): ActionLedgerRow[] {
  if (filter === "ALL") return rows;
  if (filter === "PENDING") return rows.filter((row) => normalizeState(row.approvalStatus) === "PENDING");
  if (filter === "APPROVED") return rows.filter((row) => normalizeState(row.approvalStatus) === "APPROVED");
  if (filter === "REJECTED") return rows.filter((row) => normalizeState(row.approvalStatus) === "REJECTED");
  if (filter === "MONITORING") return rows.filter(isMonitoringAction);
  return rows.filter(isCompletedAction);
}

function filterByQuickView(rows: ActionLedgerRow[], quickView: QuickViewFilter): ActionLedgerRow[] {
  if (quickView === "ALL") return rows;
  if (quickView === "NEEDS_COST_DATA") return rows.filter((row) => normalizeState(row.actionType) === "COST_DATA_REQUIRED");
  if (quickView === "ACCOUNT_RISK") return rows.filter((row) => normalizeState(row.actionType) === "ACCOUNT_HEALTH_REVIEW");
  if (quickView === "PPC_GUARDRAILS") {
    return rows.filter((row) => normalizeState(row.actionType).includes("PPC") || normalizeState(row.source) === "PPC_RECOMMENDATIONS");
  }
  if (quickView === "PROFIT_BAND_APPROVALS") return rows.filter((row) => normalizeState(row.actionType) === "PROFIT_BAND_APPROVAL");
  if (quickView === "HIGH_RISK_ONLY") return rows.filter((row) => ["HIGH", "CRITICAL"].includes(normalizeState(row.riskLevel)));
  return rows.filter((row) => normalizeState(row.approvalTier) === "FOUNDER_OVERRIDE");
}

function filterBySearch(rows: ActionLedgerRow[], query: string): ActionLedgerRow[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return rows;
  return rows.filter((row) => [
    row.title,
    row.summary,
    row.recommendedAction,
    row.sku,
    row.asin,
    row.actionType,
    row.source,
    row.entityId,
    row.id,
    formatShortId(row.id)
  ].some((value) => String(value ?? "").toLowerCase().includes(normalizedQuery)));
}

function actionRiskPriority(row: ActionLedgerRow): number {
  const riskLevel = normalizeState(row.riskLevel);
  if (riskLevel === "CRITICAL") return 0;
  if (riskLevel === "HIGH") return 1;
  return 2;
}

function actionTierPriority(row: ActionLedgerRow): number {
  return normalizeState(row.approvalTier).includes("FOUNDER_OVERRIDE") ? 0 : 1;
}

function actionSourcePriority(row: ActionLedgerRow): number {
  const source = normalizeState(row.source);
  if (source === "CEO_REPORT") return 0;
  if (source === "PRODUCT_ECONOMICS") return 1;
  if (source === "PPC_RECOMMENDATIONS") return 2;
  return 3;
}

function actionCreatedAtValue(row: ActionLedgerRow): number {
  const parsed = Date.parse(String(row.createdAt ?? ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortActionLedgerRowsByPriority(rows: ActionLedgerRow[]): ActionLedgerRow[] {
  return [...rows].sort((a, b) => (
    actionRiskPriority(a) - actionRiskPriority(b)
    || actionTierPriority(a) - actionTierPriority(b)
    || actionSourcePriority(a) - actionSourcePriority(b)
    || actionCreatedAtValue(b) - actionCreatedAtValue(a)
    || String(a.id).localeCompare(String(b.id))
  ));
}

function sortActionLedgerRows(rows: ActionLedgerRow[], sortMode: ApprovalSortMode): ActionLedgerRow[] {
  if (sortMode === "NEWEST_FIRST") return [...rows].sort((a, b) => actionCreatedAtValue(b) - actionCreatedAtValue(a) || String(a.id).localeCompare(String(b.id)));
  if (sortMode === "OLDEST_FIRST") return [...rows].sort((a, b) => actionCreatedAtValue(a) - actionCreatedAtValue(b) || String(a.id).localeCompare(String(b.id)));
  if (sortMode === "RISK_HIGH_FIRST") return [...rows].sort((a, b) => actionRiskPriority(a) - actionRiskPriority(b) || actionCreatedAtValue(b) - actionCreatedAtValue(a) || String(a.id).localeCompare(String(b.id)));
  return sortActionLedgerRowsByPriority(rows);
}

function sortModeFromLabel(label: string): ApprovalSortMode {
  if (label === "Newest First") return "NEWEST_FIRST";
  if (label === "Oldest First") return "OLDEST_FIRST";
  if (label === "Risk High First") return "RISK_HIGH_FIRST";
  return "PRIORITY_FIRST";
}

function labelFromSortMode(sortMode: ApprovalSortMode): string {
  if (sortMode === "NEWEST_FIRST") return "Newest First";
  if (sortMode === "OLDEST_FIRST") return "Oldest First";
  if (sortMode === "RISK_HIGH_FIRST") return "Risk High First";
  return "Priority First";
}

async function fetchActionLedgerData(): Promise<{ summary: ActionLedgerSummary; rows: ActionLedgerRow[] }> {
  const [summaryResponse, rowsResponse] = await Promise.all([
    getJson<AnyRecord>(`/api/action-ledger/summary?sellerId=${SELLER_ID}`),
    getJson<unknown>(`/api/action-ledger?sellerId=${SELLER_ID}&limit=${ACTION_LEDGER_FETCH_LIMIT}`)
  ]);
  const summaryRoot = recordOf(summaryResponse);
  return {
    summary: recordOf(summaryRoot.summary ?? summaryRoot) as ActionLedgerSummary,
    rows: actionLedgerRowsOf(rowsResponse)
  };
}

// The Approval Center's main list only ever loads the most recent ACTION_LEDGER_FETCH_LIMIT
// (200) actions, so any older action -- like a passport draft approved/completed weeks ago --
// silently disappears from every client-side filter, the Action Type dropdown, and search, even
// though the summary counters (Approved/Completed) still include it. The account can have 1000+
// total actions, so "not in the most recent 200" is common, not rare.
//
// Fix: when the founder types something into search that looks like it could be a real SKU or
// ASIN, also ask the server directly for that exact sku/asin (the same `&sku=`/`&asin=` filters
// the Product Detail page's History tab already uses, so this isn't a new backend capability --
// see ProductDetailPage's `ledgerFilter`). That bypasses the 200-row recency window entirely and
// finds the action no matter how old it is. Harmless, cheap GETs -- exact-match filters, so a
// query that isn't a real SKU/ASIN just comes back empty and costs nothing.
async function fetchActionLedgerSearchMatches(query: string): Promise<ActionLedgerRow[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const [bySku, byAsin] = await Promise.all([
    getJson<unknown>(`/api/action-ledger?sellerId=${SELLER_ID}&limit=200&sku=${encodeURIComponent(trimmed)}`).catch(() => null),
    getJson<unknown>(`/api/action-ledger?sellerId=${SELLER_ID}&limit=200&asin=${encodeURIComponent(trimmed)}`).catch(() => null)
  ]);

  const merged = new Map<string, ActionLedgerRow>();
  for (const row of [...actionLedgerRowsOf(bySku), ...actionLedgerRowsOf(byAsin)]) {
    if (row?.id) merged.set(String(row.id), row);
  }
  return Array.from(merged.values());
}

function mergeActionLedgerRowLists(...lists: ActionLedgerRow[][]): ActionLedgerRow[] {
  const merged = new Map<string, ActionLedgerRow>();
  for (const list of lists) {
    for (const row of list) {
      if (row?.id) merged.set(String(row.id), row);
    }
  }
  return Array.from(merged.values());
}

function formatBatchCounts(value: unknown): string {
  const root = recordOf(value);
  const nested = recordOf(root.result);
  const updatedCount = readNumber(root.updatedCount ?? nested.updatedCount);
  const skippedCount = readNumber(root.skippedCount ?? nested.skippedCount);
  return `Updated ${updatedCount}, skipped ${skippedCount}.`;
}

function batchCountsOf(value: unknown): { updatedCount: number; skippedCount: number } {
  const root = recordOf(value);
  const nested = recordOf(root.result);
  return {
    updatedCount: readNumber(root.updatedCount ?? nested.updatedCount),
    skippedCount: readNumber(root.skippedCount ?? nested.skippedCount)
  };
}

// Splits a large id list into chunks of at most `size`. Both batch endpoints this feeds
// (action-ledger and listing-drafts) cap a single request's id array, so any bulk action fed
// by "Select All Loaded" -- which can easily exceed a page's worth of rows -- has to be sent
// across multiple requests rather than one.
function chunkIds(ids: string[], size: number): string[][] {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += size) {
    chunks.push(ids.slice(i, i + size));
  }
  return chunks;
}

function WorkflowHistoryPanel({
  row,
  panel,
  onRollbackPreview,
  onReopen,
  disabled,
  reopening
}: {
  row: ActionLedgerRow;
  panel: WorkflowPanelState;
  onRollbackPreview: (row: ActionLedgerRow) => void;
  onReopen: (row: ActionLedgerRow) => void;
  disabled: boolean;
  reopening: boolean;
}) {
  const data = panel.data;
  const rollback = panel.rollback;
  const snapshot = rollback.data?.rollbackSnapshot;
  const hasRollbackSnapshot = snapshot !== undefined && snapshot !== null && snapshot !== "";

  return (
    <section className="workflow-panel" aria-label={`Workflow history for action ${formatShortId(row.id)}`}>
      <div className="workflow-panel-head">
        <div>
          <h3>Workflow History</h3>
          <span>Action {formatShortId(data?.actionId ?? row.id)}</span>
        </div>
        <div className="button-row compact workflow-panel-actions">
          <button type="button" className="secondary tiny-button" onClick={() => onRollbackPreview(row)} disabled={disabled || rollback.loading}>
            Rollback Preview
          </button>
          {canReopenAction(row) ? (
            <button type="button" className="secondary tiny-button" onClick={() => onReopen(row)} disabled={disabled}>
              {reopening ? "Reopening..." : "Reopen"}
            </button>
          ) : null}
        </div>
      </div>

      {panel.loading ? (
        <div className="soft-state compact-state">Loading workflow history...</div>
      ) : panel.error ? (
        <div className="soft-state error-state compact-state">Could not load workflow history.</div>
      ) : data ? (
        <>
          <div className="workflow-status-row">
            <MetricRow label="Current State" value={<StatusBadge value={data.currentState} />} />
            <MetricRow label="Approval Status" value={<StatusBadge value={data.currentApprovalStatus} />} />
          </div>
          {data.events.length === 0 ? (
            <div className="soft-state compact-state">No workflow events yet.</div>
          ) : (
            <ol className="workflow-timeline">
              {data.events.map((event, index) => {
                const eventType = workflowEventField(event, ["eventType", "event_type", "type"]);
                const createdAt = workflowEventField(event, ["createdAt", "created_at", "timestamp", "time"]);
                const fromState = workflowEventField(event, ["fromState", "from_state", "previousState", "from"]);
                const toState = workflowEventField(event, ["toState", "to_state", "nextState", "to"]);
                const actor = workflowEventField(event, ["actor", "actorType", "createdBy", "created_by", "user"]);
                const note = workflowEventField(event, ["note", "message", "reason"]);

                return (
                  <li key={String(event.id ?? `${row.id}-${index}`)} className="workflow-event">
                    <div className="workflow-event-main">
                      <span className="workflow-event-date">{formatLocalDateTime(createdAt)}</span>
                      <strong>{formatWorkflowEventType(eventType)}</strong>
                    </div>
                    <div className="workflow-event-meta">
                      <span>{formatEmpty(fromState)} to {formatEmpty(toState)}</span>
                      <span>Actor: {formatEmpty(actor)}</span>
                      {workflowEventHasSnapshot(event) ? <span className="snapshot-pill">Snapshot available</span> : null}
                    </div>
                    {note ? <p>{formatEmpty(note)}</p> : null}
                  </li>
                );
              })}
            </ol>
          )}
        </>
      ) : null}

      {rollback.loading ? <div className="soft-state compact-state">Loading rollback preview...</div> : null}
      {rollback.error ? <div className="soft-state error-state compact-state">{rollback.error}</div> : null}
      {rollback.data ? (
        <div className="rollback-preview">
          <MetricRow label="Can Rollback" value={rollback.data.canRollback ? "Yes" : "No"} />
          <MetricRow label="Message" value={rollback.data.message} />
          {hasRollbackSnapshot ? (
            <pre>{JSON.stringify(snapshot, null, 2)}</pre>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function ActionLedgerCard({
  row,
  selected,
  processing,
  batchProcessing,
  workflowPanel,
  reopening,
  actionsDisabled,
  onAction,
  onCopy,
  onToggleSelected,
  onToggleWorkflow,
  onRollbackPreview,
  onReopen
}: {
  row: ActionLedgerRow;
  selected: boolean;
  processing: { id: string; action: LedgerAction } | null;
  batchProcessing: BatchLedgerAction | "daily-priorities" | "dismiss-low-priority" | null;
  workflowPanel?: WorkflowPanelState;
  reopening: boolean;
  actionsDisabled: boolean;
  onAction: (row: ActionLedgerRow, action: LedgerAction) => void;
  onCopy: (id: string) => void;
  onToggleSelected: (row: ActionLedgerRow) => void;
  onToggleWorkflow: (row: ActionLedgerRow) => void;
  onRollbackPreview: (row: ActionLedgerRow) => void;
  onReopen: (row: ActionLedgerRow) => void;
}) {
  const approvalStatus = normalizeState(row.approvalStatus);
  const completed = isCompletedAction(row);
  const monitoring = isMonitoringAction(row);
  const selectable = isSelectableBatchAction(row);
  const buttonDisabled = Boolean(processing || batchProcessing || actionsDisabled);
  const showProductThumbnail = hasProductContext(row);
  const imageDebugFields = productImageDebugFields(row);
  const draftCurrentValue = typeof row.payload?.currentValue === "string" ? row.payload.currentValue.trim() : "";
  const draftProposedValue = typeof row.payload?.proposedValue === "string" ? row.payload.proposedValue.trim() : "";
  const hasDraftContent = Boolean(draftCurrentValue || draftProposedValue);
  const complianceFindings = Array.isArray(row.payload?.complianceFindings)
    ? (row.payload.complianceFindings as Array<{ severity?: string; message?: string }>).filter((f) => f && typeof f.message === "string")
    : [];
  const draftPreviewLimit = 220;
  const draftPreviewText = draftProposedValue
    ? draftProposedValue.length > draftPreviewLimit
      ? `${draftProposedValue.slice(0, draftPreviewLimit).trim()}…`
      : draftProposedValue
    : "";
  const importantFields: Array<[string, ReactNode]> = [
    ["Recommended Action", formatEmpty(row.recommendedAction)],
    ["SKU", formatEmpty(row.sku)],
    ["ASIN", formatEmpty(row.asin)],
    ["Entity", `${formatEmpty(row.entityType)} / ${formatEmpty(row.entityId)}`],
    ["Created At", formatEmpty(row.createdAt)]
  ];
  const detailFields: Array<[string, ReactNode]> = [
    ["Full Action ID", row.id],
    ["Confidence", <StatusBadge key="confidence-label" value={row.confidenceLabel ?? "LOW"} />],
    ["Approval Tier", formatEmpty(row.approvalTier)],
    ["State", <StatusBadge key="state" value={row.state ?? "UNKNOWN"} />],
    ["Source", formatEmpty(row.source)],
    ["Action Type", formatEmpty(row.actionType)]
  ];

  let footer: ReactNode = null;
  if (completed) {
    footer = <p className="approval-status-note">Completed manually.</p>;
  } else if (approvalStatus === "REJECTED") {
    footer = <p className="approval-status-note">Rejected. No action executed.</p>;
  } else if (monitoring) {
    footer = (
      <div className="button-row compact">
        <button type="button" onClick={() => onAction(row, "complete")} disabled={buttonDisabled}>
          {processing?.id === row.id && processing.action === "complete" ? "Completing..." : "Complete"}
        </button>
      </div>
    );
  } else if (approvalStatus === "APPROVED") {
    // The backend records a specific, honest note for every approval (real live Amazon send,
    // practice-mode simulation, or a real Product Passport save) — show that real outcome
    // instead of a generic "shadow mode" line that used to show even after a genuine live send.
    // Falls back to the old generic copy only for a plain Approve with no recorded note (the one
    // case where nothing external was ever attempted).
    footer = (
      <p className="approval-status-note">
        {typeof row.approvalNote === "string" && row.approvalNote.trim()
          ? row.approvalNote
          : "Approved. No external action was attempted for this action."}
      </p>
    );
  } else if (approvalStatus === "PENDING") {
    const canExecute = isNegativePpcAction(row);
    const canExecuteListing = isListingDraftExecutableAction(row);
    const canSavePassport = isPassportDraftExecutableAction(row);
    footer = (
      <div className="button-row compact">
        <button type="button" onClick={() => onAction(row, "approve")} disabled={buttonDisabled}>
          {processing?.id === row.id && processing.action === "approve" ? "Approving..." : "Approve"}
        </button>
        {canExecute ? (
          <button
            type="button"
            onClick={() => onAction(row, "approveExecute")}
            disabled={buttonDisabled}
            title="Approve and add this negative on Amazon Ads. Sends a real change only if PPC Live Execution is turned ON in Safety Control; otherwise this simulates it safely."
          >
            {processing?.id === row.id && processing.action === "approveExecute" ? "Working..." : "Approve & Send to Amazon"}
          </button>
        ) : null}
        {canExecuteListing ? (
          <button
            type="button"
            onClick={() => onAction(row, "approveExecuteListing")}
            disabled={buttonDisabled}
            title="Approve and update this title, bullets, or description on Amazon. Sends a real change only if Listing Content Live Execution is turned ON in Safety Control; otherwise this simulates it safely."
          >
            {processing?.id === row.id && processing.action === "approveExecuteListing" ? "Working..." : "Approve & Send to Amazon"}
          </button>
        ) : null}
        {canSavePassport ? (
          <button
            type="button"
            onClick={() => onAction(row, "approveSavePassport")}
            disabled={buttonDisabled}
            title="Approve and save this text into the Product Passport. This never goes to Amazon — it only updates your own catalog data, which is what the Brand Readiness score reads."
          >
            {processing?.id === row.id && processing.action === "approveSavePassport" ? "Working..." : "Approve & Save to Passport"}
          </button>
        ) : null}
        <button type="button" onClick={() => onAction(row, "reject")} disabled={buttonDisabled}>
          {processing?.id === row.id && processing.action === "reject" ? "Rejecting..." : "Reject"}
        </button>
        <button type="button" onClick={() => onAction(row, "monitor")} disabled={buttonDisabled}>
          {processing?.id === row.id && processing.action === "monitor" ? "Moving..." : "Monitor"}
        </button>
      </div>
    );
  }

  return (
    <article className={`item-card action-ledger-card ${selected ? "selected" : ""}`}>
      <div className="approval-card-head">
        <div className="approval-card-title-row">
          {selectable ? (
            <label className="batch-checkbox" aria-label={`Select action ${formatShortId(row.id)}`}>
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelected(row)}
                disabled={buttonDisabled}
              />
            </label>
          ) : null}
          {showProductThumbnail ? <ProductThumb product={row} className="action-ledger-thumb" variant="small" /> : null}
          <div className="approval-title-block">
            <strong>{formatEmpty(row.title)}</strong>
            <span>Action ID {formatShortId(row.id)}</span>
            <span>Created {formatLocalDateTime(row.createdAt)}</span>
          </div>
        </div>
        <div className="badge-row approval-badges">
          <StatusBadge value={row.source ?? "UNKNOWN_SOURCE"} />
          <StatusBadge value={row.actionType ?? "UNKNOWN_ACTION"} />
          <StatusBadge value={row.riskLevel ?? "LOW"} />
          <StatusBadge value={row.approvalStatus ?? row.state ?? "PENDING"} />
        </div>
      </div>
      <p className="approval-summary-text">{formatEmpty(row.summary)}</p>
      {complianceFindings.length > 0 ? (
        <div className="approval-draft-preview" style={{ borderLeft: "3px solid #c2410c" }}>
          <span className="approval-draft-preview-label">Compliance check</span>
          {complianceFindings.map((f, i) => (
            <p key={i}>{f.severity === "BLOCKER" ? "Must fix: " : "Check: "}{f.message}</p>
          ))}
        </div>
      ) : null}
      {draftPreviewText ? (
        <div className="approval-draft-preview">
          <span className="approval-draft-preview-label">AI Draft Preview</span>
          <p>{draftPreviewText}</p>
          {draftProposedValue.length > draftPreviewLimit ? (
            <span className="approval-draft-preview-hint">Full text in "More details" below.</span>
          ) : null}
        </div>
      ) : null}
      <div className="approval-id-row">
        <span>{formatEmpty(row.source)} priority review</span>
        <div className="approval-id-actions">
          <button type="button" className="secondary tiny-button" onClick={() => onCopy(row.id)} disabled={buttonDisabled}>Copy ID</button>
          <button
            type="button"
            className="secondary tiny-button"
            onClick={() => onToggleWorkflow(row)}
            disabled={buttonDisabled}
            aria-expanded={Boolean(workflowPanel?.open)}
          >
            Workflow History
          </button>
        </div>
      </div>
      <div className="detail-grid approval-detail-grid">
        {importantFields.map(([label, value]) => (
          <MetricRow key={label} label={label} value={value} />
        ))}
      </div>
      <details className="approval-more-details">
        <summary>More details</summary>
        <div className="detail-grid approval-detail-grid">
          {detailFields.map(([label, value]) => (
            <MetricRow key={label} label={label} value={value} />
          ))}
          {imageDebugFields.map(([label, value]) => (
            <MetricRow key={label} label={label} value={value} />
          ))}
        </div>
        {hasDraftContent ? (
          <div className="approval-draft-full">
            <span className="approval-draft-full-label">Current Value</span>
            <p className="approval-draft-full-text">{draftCurrentValue || "—"}</p>
            <span className="approval-draft-full-label">Proposed Value</span>
            <p className="approval-draft-full-text">{draftProposedValue || "—"}</p>
          </div>
        ) : null}
        <ProductImageDebug product={row} compact />
      </details>
      {footer}
      {workflowPanel?.open ? (
        <WorkflowHistoryPanel
          row={row}
          panel={workflowPanel}
          onRollbackPreview={onRollbackPreview}
          onReopen={onReopen}
          disabled={buttonDisabled}
          reopening={reopening}
        />
      ) : null}
    </article>
  );
}

function ApprovalCenterPage() {
  const [activeFilter, setActiveFilter] = useState<ApprovalFilter>("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL SOURCES");
  const [actionTypeFilter, setActionTypeFilter] = useState("ALL ACTION TYPES");
  const [quickView, setQuickView] = useState<QuickViewFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<ApprovalSortMode>("PRIORITY_FIRST");
  const [page, setPage] = useState(1);
  const [processing, setProcessing] = useState<{ id: string; action: LedgerAction } | null>(null);
  const [batchProcessing, setBatchProcessing] = useState<BatchLedgerAction | "daily-priorities" | "dismiss-low-priority" | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [dailyPriorityRows, setDailyPriorityRows] = useState<ActionLedgerRow[] | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string; at: string } | null>(null);
  function showMessage(type: "success" | "error", text: string): void {
    setMessage({ type, text, at: new Date().toISOString() });
  }
  const [summaryState, setSummaryState] = useState<LoadState<ActionLedgerSummary>>(emptyState<ActionLedgerSummary>());
  const [rowsState, setRowsState] = useState<LoadState<ActionLedgerRow[]>>(emptyState<ActionLedgerRow[]>());
  const [workflowPanels, setWorkflowPanels] = useState<Record<string, WorkflowPanelState>>({});
  const [reopeningId, setReopeningId] = useState<string | null>(null);
  // Exact sku/asin matches fetched directly from the server for whatever is currently typed in
  // search, so an action older than the most recent ACTION_LEDGER_FETCH_LIMIT (200) rows is still
  // findable -- see fetchActionLedgerSearchMatches's comment above for why this exists.
  const [searchMatchRows, setSearchMatchRows] = useState<ActionLedgerRow[]>([]);
  const [searchMatchLoading, setSearchMatchLoading] = useState(false);
  // Loaded so the page-level banner below can honestly reflect whether Live Execution is
  // actually ON for PPC/Listing content, instead of a static "shadow mode" claim that stayed on
  // screen even after a real live Amazon send (see the dedicated bug note in the project's
  // action plan — found during the first real write-back test).
  const safetyStatus = useApi<SafetyControlStatus>(() => safetyControlApi.status(SELLER_ID));
  const safetyData = safetyControlStatusOf(safetyStatus.data);
  const safetySettings = recordOf(readFirst(safetyData, ["settings", "safetySettings", "controlSettings"]));
  const ppcLiveExecutionEnabled = readBoolean(readFirst(safetySettings, ["ppcLiveExecution", "ppcLiveExecutionEnabled"]));
  const listingLiveExecutionEnabled = readBoolean(readFirst(safetySettings, ["listingLiveExecution", "listingLiveExecutionEnabled"]));
  const anyLiveExecutionEnabled = ppcLiveExecutionEnabled || listingLiveExecutionEnabled;

  async function refreshApprovalData(): Promise<{ summary: ActionLedgerSummary; rows: ActionLedgerRow[] }> {
    setSummaryState((current) => ({ ...current, loading: true, error: null }));
    setRowsState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await fetchActionLedgerData();
      setSummaryState({ data: data.summary, loading: false, error: null });
      setRowsState({ data: data.rows, loading: false, error: null });
      return data;
    } catch (error) {
      const safeMessage = sanitizeActionError(error);
      setSummaryState({ data: null, loading: false, error: safeMessage });
      setRowsState({ data: null, loading: false, error: safeMessage });
      throw error;
    }
  }

  useEffect(() => {
    let alive = true;
    setSummaryState((current) => ({ ...current, loading: true, error: null }));
    setRowsState((current) => ({ ...current, loading: true, error: null }));

    fetchActionLedgerData()
      .then((data) => {
        if (!alive) return;
        setSummaryState({ data: data.summary, loading: false, error: null });
        setRowsState({ data: data.rows, loading: false, error: null });
      })
      .catch((error) => {
        if (!alive) return;
        const safeMessage = sanitizeActionError(error);
        setSummaryState({ data: null, loading: false, error: safeMessage });
        setRowsState({ data: null, loading: false, error: safeMessage });
      });

    return () => {
      alive = false;
    };
  }, []);

  // Debounced: waits 350ms after typing stops before asking the server for exact sku/asin
  // matches, so this doesn't fire a request on every keystroke.
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchMatchRows([]);
      setSearchMatchLoading(false);
      return;
    }
    let alive = true;
    setSearchMatchLoading(true);
    const timer = setTimeout(() => {
      fetchActionLedgerSearchMatches(trimmed)
        .then((rows) => {
          if (alive) setSearchMatchRows(rows);
        })
        .finally(() => {
          if (alive) setSearchMatchLoading(false);
        });
    }, 350);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const loadedRows = rowsState.data ?? [];
  // Merge in any older actions the server-side sku/asin search above found, so search isn't
  // limited to only the most recent ACTION_LEDGER_FETCH_LIMIT (200) rows.
  const allRows = useMemo(() => (
    mergeActionLedgerRowLists(dailyPriorityRows ?? loadedRows, searchMatchRows)
  ), [dailyPriorityRows, loadedRows, searchMatchRows]);
  const sourceOptions = useMemo(() => (
    Array.from(new Set([...defaultSourceFilters, ...uniqueSortedValues([...loadedRows, ...searchMatchRows], "source")]))
  ), [loadedRows, searchMatchRows]);
  const actionTypeOptions = useMemo(() => (
    Array.from(new Set([...defaultActionTypeFilters, ...uniqueSortedValues([...loadedRows, ...searchMatchRows], "actionType")]))
  ), [loadedRows, searchMatchRows]);
  const rows = useMemo(() => {
    const statusRows = filterActionLedgerRows(allRows, activeFilter);
    const sourceRows = sourceFilter === "ALL SOURCES"
      ? statusRows
      : statusRows.filter((row) => normalizeState(row.source) === normalizeState(sourceFilter));
    const actionTypeRows = actionTypeFilter === "ALL ACTION TYPES"
      ? sourceRows
      : sourceRows.filter((row) => normalizeState(row.actionType) === normalizeState(actionTypeFilter));
    const quickViewRows = filterByQuickView(actionTypeRows, quickView);
    return sortActionLedgerRows(filterBySearch(quickViewRows, searchQuery), sortMode);
  }, [allRows, activeFilter, sourceFilter, actionTypeFilter, quickView, searchQuery, sortMode]);
  const totalPages = Math.max(1, Math.ceil(rows.length / APPROVAL_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStartIndex = rows.length === 0 ? 0 : (safePage - 1) * APPROVAL_PAGE_SIZE;
  const pageRows = rows.slice(pageStartIndex, pageStartIndex + APPROVAL_PAGE_SIZE);
  const showingStart = rows.length === 0 ? 0 : pageStartIndex + 1;
  const showingEnd = rows.length === 0 ? 0 : pageStartIndex + pageRows.length;
  const selectedRows = useMemo(() => (
    allRows.filter((row) => selectedIds.has(row.id) && isSelectableBatchAction(row))
  ), [allRows, selectedIds]);
  const selectedCount = selectedRows.length;
  const selectedPendingOnly = selectedCount > 0 && selectedRows.every(isPendingBatchAction);
  const selectedMonitoringOnly = selectedCount > 0 && selectedRows.every(isMonitoringAction);
  // Narrow, deliberate exception to "no batch approve": these two draft types only ever save
  // AI-authored text into this app's own Product Passport (never to Amazon), and each one is
  // still independently validated and approved server-side, one row at a time -- see
  // passport-draft-execution.service.ts's batchExecutePassportDraftActions(). Selecting a mix of
  // eligible and ineligible pending rows only acts on the eligible ones, never on the rest.
  const selectedPassportDraftEligible = useMemo(() => (
    selectedRows.filter((row) => isPendingBatchAction(row) && isPassportDraftExecutableAction(row))
  ), [selectedRows]);
  const selectedPassportDraftEligibleCount = selectedPassportDraftEligible.length;
  const hasSelectablePageRows = pageRows.some(isSelectableBatchAction);
  const selectableLoadedCount = useMemo(() => rows.filter(isSelectableBatchAction).length, [rows]);
  const costDataDismissVisible = quickView === "NEEDS_COST_DATA" || normalizeState(actionTypeFilter) === "COST_DATA_REQUIRED";
  const controlsDisabled = Boolean(processing || batchProcessing || reopeningId);
  const summaryData = summaryState.data ?? {};
  const loading = rowsState.loading || summaryState.loading;
  const loadError = rowsState.error ?? summaryState.error;
  const summaryCounts = {
    pending: readNumber(summaryData.pendingCount),
    approved: readNumber(summaryData.approvedCount),
    rejected: readNumber(summaryData.rejectedCount),
    monitoring: readNumber(summaryData.monitoringCount),
    completed: readNumber(summaryData.completedCount),
    highRisk: readNumber(summaryData.highRiskCount),
    founderOverride: readNumber(summaryData.founderOverrideCount)
  };

  useEffect(() => {
    setSelectedIds((current) => {
      const allowedIds = new Set(rows.filter(isSelectableBatchAction).map((row) => row.id));
      const next = new Set(Array.from(current).filter((id) => allowedIds.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [rows]);

  function resetPagedView() {
    setPage(1);
  }

  function resetPagedViewAndSelection() {
    resetPagedView();
    setSelectedIds(new Set());
  }

  function toggleSelectedRow(row: ActionLedgerRow) {
    if (!isSelectableBatchAction(row)) return;
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(row.id)) {
        next.delete(row.id);
      } else {
        next.add(row.id);
      }
      return next;
    });
  }

  function selectCurrentPage() {
    setSelectedIds((current) => {
      const next = new Set(current);
      pageRows.filter(isSelectableBatchAction).forEach((row) => next.add(row.id));
      return next;
    });
  }

  function selectAllLoaded() {
    setSelectedIds(() => {
      const next = new Set<string>();
      rows.filter(isSelectableBatchAction).forEach((row) => next.add(row.id));
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function syncDailyPriorityRows(refreshedRows: ActionLedgerRow[]) {
    setDailyPriorityRows((current) => {
      if (!current) return current;
      const rowsById = new Map(refreshedRows.map((row) => [row.id, row]));
      return current.map((row) => rowsById.get(row.id) ?? row);
    });
  }

  async function refreshDailyPriorityRows(refreshedRows: ActionLedgerRow[]) {
    if (!dailyPriorityRows) return;
    try {
      const response = await getJson<unknown>(`/api/action-ledger/daily-priorities?sellerId=${SELLER_ID}&limit=25`);
      setDailyPriorityRows(actionLedgerRowsOf(response));
    } catch {
      syncDailyPriorityRows(refreshedRows);
    }
  }

  async function fetchWorkflowPanel(row: ActionLedgerRow, preserveRollback = false) {
    const id = row.id;
    setWorkflowPanels((current) => {
      const existing = current[id];
      return {
        ...current,
        [id]: {
          open: true,
          data: existing?.data ?? null,
          loading: true,
          error: null,
          rollback: preserveRollback ? existing?.rollback ?? emptyRollbackPreviewState() : emptyRollbackPreviewState()
        }
      };
    });

    try {
      const response = await getJson<unknown>(`/api/action-ledger/${id}/workflow?sellerId=${SELLER_ID}`);
      const data = workflowHistoryOf(response, row);
      setWorkflowPanels((current) => {
        const existing = current[id];
        return {
          ...current,
          [id]: {
            open: true,
            data,
            loading: false,
            error: null,
            rollback: preserveRollback ? existing?.rollback ?? emptyRollbackPreviewState() : emptyRollbackPreviewState()
          }
        };
      });
    } catch (error) {
      setWorkflowPanels((current) => {
        const existing = current[id];
        return {
          ...current,
          [id]: {
            open: true,
            data: existing?.data ?? null,
            loading: false,
            error: sanitizeActionError(error),
            rollback: preserveRollback ? existing?.rollback ?? emptyRollbackPreviewState() : emptyRollbackPreviewState()
          }
        };
      });
    }
  }

  function toggleWorkflowPanel(row: ActionLedgerRow) {
    const current = workflowPanels[row.id];
    if (current?.open) {
      setWorkflowPanels((panels) => ({
        ...panels,
        [row.id]: { ...current, open: false }
      }));
      return;
    }
    void fetchWorkflowPanel(row);
  }

  async function loadRollbackPreview(row: ActionLedgerRow) {
    const id = row.id;
    setWorkflowPanels((current) => {
      const existing = current[id] ?? {
        open: true,
        data: null,
        loading: false,
        error: null,
        rollback: emptyRollbackPreviewState()
      };
      return {
        ...current,
        [id]: {
          ...existing,
          open: true,
          rollback: { data: null, loading: true, error: null }
        }
      };
    });

    try {
      const response = await getJson<unknown>(`/api/action-ledger/${id}/rollback-preview?sellerId=${SELLER_ID}`);
      const data = rollbackPreviewOf(response);
      setWorkflowPanels((current) => {
        const existing = current[id] ?? {
          open: true,
          data: null,
          loading: false,
          error: null,
          rollback: emptyRollbackPreviewState()
        };
        return {
          ...current,
          [id]: {
            ...existing,
            open: true,
            rollback: { data, loading: false, error: null }
          }
        };
      });
    } catch (error) {
      setWorkflowPanels((current) => {
        const existing = current[id] ?? {
          open: true,
          data: null,
          loading: false,
          error: null,
          rollback: emptyRollbackPreviewState()
        };
        return {
          ...current,
          [id]: {
            ...existing,
            open: true,
            rollback: {
              data: null,
              loading: false,
              error: `Could not load rollback preview: ${sanitizeActionError(error)}`
            }
          }
        };
      });
    }
  }

  async function copyActionId(id: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(id);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = id;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textArea);
        if (!copied) throw new Error("Clipboard copy was not available.");
      }
      showMessage("success", `Copied action ID ${formatShortId(id)} for debugging.`);
    } catch (error) {
      showMessage("error", `Copy failed: ${sanitizeActionError(error)}`);
    }
  }

  async function act(row: ActionLedgerRow, action: LedgerAction) {
    const id = row.id;

    if (action === "approveExecute" || action === "approveExecuteListing" || action === "approveSavePassport") {
      setProcessing({ id, action });
      setMessage(null);
      const executionPath = action === "approveExecute"
        ? `/api/ppc-execution/${id}/execute?sellerId=${SELLER_ID}`
        : action === "approveExecuteListing"
        ? `/api/listing-execution/${id}/execute?sellerId=${SELLER_ID}`
        : `/api/passport-draft-execution/${id}/execute?sellerId=${SELLER_ID}`;
      try {
        const result = await postJson<PpcExecutionApiResult>(executionPath, {
          actor: "founder"
        });
        const refreshed = await refreshApprovalData();
        await refreshDailyPriorityRows(refreshed.rows);
        if (workflowPanels[id]?.open) {
          await fetchWorkflowPanel(refreshed.rows.find((refreshedRow) => refreshedRow.id === id) ?? row);
        }
        showMessage("success", result?.message ?? `Processed action ${formatShortId(id)}.`);
      } catch (error) {
        showMessage("error", `Action failed: ${sanitizeActionError(error)}`);
      } finally {
        setProcessing(null);
      }
      return;
    }

    const actions = {
      approve: {
        path: `/api/action-ledger/${id}/approve`,
        body: { note: "Approved from Approval Center", approvedBy: "founder" }
      },
      reject: {
        path: `/api/action-ledger/${id}/reject`,
        body: { note: "Rejected from Approval Center" }
      },
      monitor: {
        path: `/api/action-ledger/${id}/monitor`,
        body: { note: "Moved to monitoring from Approval Center" }
      },
      complete: {
        path: `/api/action-ledger/${id}/complete`,
        body: { note: "Completed from Approval Center" }
      }
    };
    setProcessing({ id, action });
    setMessage(null);
    try {
      await postJson(actions[action].path, actions[action].body);
      const refreshed = await refreshApprovalData();
      await refreshDailyPriorityRows(refreshed.rows);
      if (workflowPanels[id]?.open) {
        await fetchWorkflowPanel(refreshed.rows.find((refreshedRow) => refreshedRow.id === id) ?? row);
      }
      showMessage("success", `${labelize(action)} saved for action ${formatShortId(id)}.`);
    } catch (error) {
      showMessage("error", `Action failed: ${sanitizeActionError(error)}`);
    } finally {
      setProcessing(null);
    }
  }

  async function reopenAction(row: ActionLedgerRow) {
    if (!canReopenAction(row)) return;
    const confirmed = window.confirm("Reopen this action and move it back to Waiting for Approval?");
    if (!confirmed) return;

    const id = row.id;
    setReopeningId(id);
    setMessage(null);
    try {
      await postJson(`/api/action-ledger/${id}/reopen`, {
        sellerId: SELLER_ID,
        note: "Reopened from Approval Center",
        actor: "founder"
      });
      const refreshed = await refreshApprovalData();
      await refreshDailyPriorityRows(refreshed.rows);
      if (workflowPanels[id]?.open) {
        await fetchWorkflowPanel(refreshed.rows.find((refreshedRow) => refreshedRow.id === id) ?? row);
      }
      showMessage("success", `Action ${formatShortId(id)} reopened and moved back to Waiting for Approval.`);
    } catch (error) {
      showMessage("error", `Reopen failed: ${sanitizeActionError(error)}`);
    } finally {
      setReopeningId(null);
    }
  }

  async function batchAct(action: BatchLedgerAction) {
    // "savePassport" only ever acts on the eligible subset of what's selected (brand
    // positioning / customer objections drafts) -- never on other selected rows, even if some
    // of those are also pending. Every other batch action keeps using the full selection.
    const ids = action === "savePassport"
      ? selectedPassportDraftEligible.map((row) => row.id)
      : selectedRows.map((row) => row.id);
    if (ids.length === 0) return;

    if (action === "delete") {
      const confirmed = window.confirm(
        `Permanently delete ${ids.length} selected item${ids.length === 1 ? "" : "s"} from the Approval Center? ` +
        "This removes them from the database entirely and cannot be undone. Approved, Rejected, Monitoring, and " +
        "Completed history is never touched by this button."
      );
      if (!confirmed) return;
    }

    const actions: Record<BatchLedgerAction, { path: string; body: (chunkIds: string[]) => Record<string, unknown>; label: string }> = {
      reject: {
        path: "/api/action-ledger/batch/reject",
        body: (idsChunk) => ({
          sellerId: SELLER_ID,
          ids: idsChunk,
          note: "Rejected in batch from Approval Center",
          rejectedBy: "founder"
        }),
        label: "Batch reject"
      },
      monitor: {
        path: "/api/action-ledger/batch/monitor",
        body: (idsChunk) => ({
          sellerId: SELLER_ID,
          ids: idsChunk,
          note: "Moved to monitoring in batch from Approval Center"
        }),
        label: "Batch monitor"
      },
      complete: {
        path: "/api/action-ledger/batch/complete",
        body: (idsChunk) => ({
          sellerId: SELLER_ID,
          ids: idsChunk,
          note: "Completed in batch from Approval Center"
        }),
        label: "Batch complete"
      },
      delete: {
        path: "/api/action-ledger/batch/delete",
        body: (idsChunk) => ({
          sellerId: SELLER_ID,
          ids: idsChunk,
          note: "Permanently deleted in batch from Approval Center",
          actor: "founder"
        }),
        label: "Batch delete"
      },
      savePassport: {
        path: "/api/passport-draft-execution/batch/execute",
        body: (idsChunk) => ({
          sellerId: SELLER_ID,
          ids: idsChunk,
          actor: "founder"
        }),
        label: "Batch save to Product Passport"
      }
    };

    setBatchProcessing(action);
    setMessage(null);
    try {
      const chunks = chunkIds(ids, 100);
      let updatedTotal = 0;
      let skippedTotal = 0;
      for (const chunk of chunks) {
        const response = await postJson<BatchActionResult>(actions[action].path, actions[action].body(chunk));
        const counts = batchCountsOf(response);
        updatedTotal += counts.updatedCount;
        skippedTotal += counts.skippedCount;
      }
      setSelectedIds(new Set());
      const refreshed = await refreshApprovalData();
      await refreshDailyPriorityRows(refreshed.rows);
      showMessage("success", `${actions[action].label} finished. Updated ${updatedTotal}, skipped ${skippedTotal}.`);
    } catch (error) {
      showMessage("error", `${actions[action].label} failed: ${sanitizeActionError(error)}`);
    } finally {
      setBatchProcessing(null);
    }
  }

  async function loadDailyPriorities() {
    setBatchProcessing("daily-priorities");
    setMessage(null);
    try {
      const response = await getJson<unknown>(`/api/action-ledger/daily-priorities?sellerId=${SELLER_ID}&limit=25`);
      setDailyPriorityRows(actionLedgerRowsOf(response));
      setSelectedIds(new Set());
      resetPagedView();
      showMessage("success", "Daily Priorities Mode loaded.");
    } catch (error) {
      showMessage("error", `Daily priorities failed: ${sanitizeActionError(error)}`);
    } finally {
      setBatchProcessing(null);
    }
  }

  function clearDailyPriorities() {
    setDailyPriorityRows(null);
    setSelectedIds(new Set());
    resetPagedView();
  }

  async function dismissLowPriorityCostActions() {
    const confirmed = window.confirm(
      "This will reject low-priority pending cost-data actions only. High-risk and Founder Override actions will not be dismissed. Continue?"
    );
    if (!confirmed) return;

    setBatchProcessing("dismiss-low-priority");
    setMessage(null);
    try {
      const response = await postJson<BatchActionResult>("/api/action-ledger/batch/dismiss-low-priority", {
        sellerId: SELLER_ID,
        source: "PRODUCT_ECONOMICS",
        actionType: "COST_DATA_REQUIRED",
        limit: 50,
        note: "Dismissed low-priority duplicate cost-data actions from Approval Center"
      });
      setSelectedIds(new Set());
      const refreshed = await refreshApprovalData();
      await refreshDailyPriorityRows(refreshed.rows);
      showMessage("success", `Low-priority cost actions dismissed. ${formatBatchCounts(response)}`);
    } catch (error) {
      showMessage("error", `Dismiss low-priority failed: ${sanitizeActionError(error)}`);
    } finally {
      setBatchProcessing(null);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Approval Center"
        subtitle={
          anyLiveExecutionEnabled
            ? "Some actions send real changes live. Check each card's note for what actually happened."
            : "Shadow mode active. No Amazon action is executed."
        }
      />
      <div className="warning-card approval-warning">
        {anyLiveExecutionEnabled ? (
          <p>
            Live Execution is ON for {ppcLiveExecutionEnabled && listingLiveExecutionEnabled
              ? "PPC and Listing Content"
              : ppcLiveExecutionEnabled
                ? "PPC"
                : "Listing Content"} — approving an eligible card there sends a real change to Amazon. Everything else still runs in
            shadow mode (no external action). Brand positioning / customer objections saves always write to the Product Passport
            for real, regardless of this setting — that's a Passport save, not an Amazon change. Each card's own note shows exactly
            what happened for that action.
          </p>
        ) : (
          <p>Approval Center works in shadow mode. No external Amazon, Ads, Store, Image, A+, or Social action is executed yet.</p>
        )}
      </div>
      <div className="summary-strip approval-summary" aria-label="Approval summary">
        <MetricTile label="Pending" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.pending} />
        <MetricTile label="Approved" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.approved} />
        <MetricTile label="Rejected" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.rejected} />
        <MetricTile label="Monitoring" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.monitoring} />
        <MetricTile label="Completed" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.completed} />
        <MetricTile label="High Risk" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.highRisk} />
        <MetricTile label="Founder Override" value={summaryState.loading && !summaryState.data ? "..." : summaryCounts.founderOverride} />
      </div>
      {message ? (
        <div className={`soft-state ${message.type === "error" ? "error-state" : "success-state"}`}>
          {message.text} <span className="soft-state-timestamp">({formatLocalDateTime(message.at)})</span>
        </div>
      ) : null}
      <div className="segmented">
        {approvalFilters.map((filter) => (
          <button
            key={filter}
            type="button"
            className={activeFilter === filter ? "active" : ""}
            onClick={() => {
              setActiveFilter(filter);
              resetPagedViewAndSelection();
            }}
            disabled={controlsDisabled}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="approval-controls">
        <SelectField
          label="Source"
          value={sourceFilter}
          options={sourceOptions}
          onChange={(value) => {
            setSourceFilter(value);
            resetPagedViewAndSelection();
          }}
        />
        <SelectField
          label="Action Type"
          value={actionTypeFilter}
          options={actionTypeOptions}
          onChange={(value) => {
            setActionTypeFilter(value);
            resetPagedViewAndSelection();
          }}
        />
        <TextInput
          label="Search"
          value={searchQuery}
          onChange={(value) => {
            setSearchQuery(value);
            resetPagedViewAndSelection();
          }}
        />
        <SelectField
          label="Sort"
          value={labelFromSortMode(sortMode)}
          options={approvalSortOptions}
          onChange={(value) => {
            setSortMode(sortModeFromLabel(value));
            resetPagedViewAndSelection();
          }}
        />
      </div>
      {searchQuery.trim() ? (
        <p className="section-note">
          {searchMatchLoading
            ? "Also checking your full history for an exact SKU or ASIN match…"
            : searchMatchRows.length > 0
            ? `Found ${searchMatchRows.length} additional match${searchMatchRows.length === 1 ? "" : "es"} by exact SKU/ASIN outside your most recent 200 actions.`
            : "Search covers your most recent 200 actions, plus an exact SKU or ASIN match anywhere in your history."}
        </p>
      ) : null}
      <div className="approval-quick-views" aria-label="Quick views">
        {quickViewFilters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`secondary ${quickView === filter.id ? "active" : ""}`}
            onClick={() => {
              setQuickView(filter.id);
              resetPagedViewAndSelection();
            }}
            disabled={controlsDisabled}
          >
            {filter.label}
          </button>
        ))}
        <button type="button" className="secondary" onClick={loadDailyPriorities} disabled={controlsDisabled}>
          {batchProcessing === "daily-priorities" ? "Loading Priorities..." : "Daily Priorities"}
        </button>
        {dailyPriorityRows ? (
          <button type="button" className="secondary" onClick={clearDailyPriorities} disabled={controlsDisabled}>
            Clear Daily Priorities
          </button>
        ) : null}
        {costDataDismissVisible ? (
          <button
            type="button"
            className="secondary danger-button"
            onClick={dismissLowPriorityCostActions}
            disabled={controlsDisabled}
          >
            {batchProcessing === "dismiss-low-priority" ? "Dismissing..." : "Dismiss Low-Priority Cost Actions"}
          </button>
        ) : null}
      </div>
      {dailyPriorityRows ? (
        <div className="daily-priority-label">
          Daily Priorities Mode: Top 25 pending actions
        </div>
      ) : null}
      {selectedCount > 0 ? (
        <div className="batch-action-bar" aria-label="Batch actions">
          <div>
            <strong>Selected: {selectedCount}</strong>
            <span>
              Batch approve is disabled for everything else. Only reject, monitor, complete, or delete are allowed in batch
              {selectedPassportDraftEligibleCount > 0
                ? ` — except brand positioning / customer objections drafts (${selectedPassportDraftEligibleCount} of your selection), which can be batch-saved to the Product Passport below.`
                : "."}
            </span>
          </div>
          <div className="button-row compact">
            <button type="button" onClick={() => batchAct("reject")} disabled={!selectedPendingOnly || controlsDisabled}>
              {batchProcessing === "reject" ? "Rejecting..." : "Batch Reject Selected"}
            </button>
            <button type="button" onClick={() => batchAct("monitor")} disabled={!selectedPendingOnly || controlsDisabled}>
              {batchProcessing === "monitor" ? "Moving..." : "Batch Monitor Selected"}
            </button>
            <button type="button" onClick={() => batchAct("complete")} disabled={!selectedMonitoringOnly || controlsDisabled}>
              {batchProcessing === "complete" ? "Completing..." : "Batch Complete Selected"}
            </button>
            {selectedPassportDraftEligibleCount > 0 ? (
              <button
                type="button"
                title="Saves the AI-drafted brand positioning / customer objections text straight into the Product Passport for each eligible selected row. Never touches Amazon."
                onClick={() => batchAct("savePassport")}
                disabled={controlsDisabled}
              >
                {batchProcessing === "savePassport"
                  ? "Saving to Passport..."
                  : `Approve & Save ${selectedPassportDraftEligibleCount} to Passport`}
              </button>
            ) : null}
            <button type="button" className="danger-button" onClick={() => batchAct("delete")} disabled={controlsDisabled}>
              {batchProcessing === "delete" ? "Deleting..." : "Delete Selected"}
            </button>
            <button type="button" className="secondary" onClick={clearSelection} disabled={controlsDisabled}>
              Clear Selection
            </button>
          </div>
        </div>
      ) : null}
      {loading && !rowsState.data ? <LoadingBlock /> : loadError ? (
        <ErrorBlock text={`Could not load approval actions: ${loadError}`} />
      ) : allRows.length === 0 ? (
        <EmptyBlock text="No approval actions yet. AI recommendations will appear here before execution." />
      ) : rows.length === 0 ? (
        <EmptyBlock text="No actions match this filter." />
      ) : (
        <>
          <p className="approval-count-line">Showing {rows.length} of {allRows.length} loaded actions</p>
          <div className="approval-pagination">
            <span>Showing {showingStart}-{showingEnd} of {rows.length}</span>
            <div className="button-row compact">
              <button type="button" className="secondary" onClick={selectCurrentPage} disabled={!hasSelectablePageRows || controlsDisabled}>Select Current Page</button>
              <button type="button" className="secondary" onClick={selectAllLoaded} disabled={selectableLoadedCount === 0 || controlsDisabled}>
                Select All Loaded ({selectableLoadedCount})
              </button>
              <button type="button" className="secondary" onClick={clearSelection} disabled={selectedCount === 0 || controlsDisabled}>Clear Selection</button>
              <button type="button" className="secondary" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage <= 1 || controlsDisabled}>Previous</button>
              <button type="button" className="secondary" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={safePage >= totalPages || controlsDisabled}>Next</button>
            </div>
          </div>
          <div className="card-list">
            {pageRows.map((row) => (
              <ActionLedgerCard
                key={row.id}
                row={row}
                selected={selectedIds.has(row.id)}
                processing={processing}
                batchProcessing={batchProcessing}
                workflowPanel={workflowPanels[row.id]}
                reopening={reopeningId === row.id}
                actionsDisabled={controlsDisabled}
                onAction={act}
                onCopy={copyActionId}
                onToggleSelected={toggleSelectedRow}
                onToggleWorkflow={toggleWorkflowPanel}
                onRollbackPreview={loadRollbackPreview}
                onReopen={reopenAction}
              />
            ))}
          </div>
          <div className="approval-pagination bottom">
            <span>Showing {showingStart}-{showingEnd} of {rows.length}</span>
            <div className="button-row compact">
              <button type="button" className="secondary" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage <= 1 || controlsDisabled}>Previous</button>
              <button type="button" className="secondary" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={safePage >= totalPages || controlsDisabled}>Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function jsonText(value: unknown): string {
  if (value === null || value === undefined || value === "") return "UNKNOWN";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function JsonSnippet({ value }: { value: unknown }) {
  return <code className="json-snippet">{jsonText(value)}</code>;
}

function safeBooleanLabel(value: unknown, trueLabel = "WARNING", falseLabel = "SAFE") {
  return readBoolean(value) ? trueLabel : falseLabel;
}

function SafetyControlPage() {
  const status = useApi<SafetyControlStatus>(() => safetyControlApi.status(SELLER_ID));
  const audits = useApi<ApiRows<SafetyAuditEvent>>(() => safetyControlApi.auditEvents(SELLER_ID));
  const data = safetyControlStatusOf(status.data);
  const settingsValue = readFirst(data, ["settings", "safetySettings", "controlSettings"]);
  const settings = recordOf(settingsValue);
  const hasSettings = settingsValue !== null && settingsValue !== undefined && Object.keys(settings).length > 0;
  const auditRows = safetyAuditRowsOf(audits.data);
  const [form, setForm] = useState({
    maxDailyEngineRuns: "3",
    maxDailyExecutionAttempts: "10",
    maxDailyAiCost: "0",
    safetyNotes: ""
  });
  const [actionState, setActionState] = useState({ loading: false, message: "", error: "" });
  const [ppcLiveState, setPpcLiveState] = useState({ loading: false, message: "", error: "" });
  const ppcLiveExecutionEnabled = readBoolean(readFirst(settings, ["ppcLiveExecution", "ppcLiveExecutionEnabled"]));
  const [listingLiveState, setListingLiveState] = useState({ loading: false, message: "", error: "" });
  const listingLiveExecutionEnabled = readBoolean(readFirst(settings, ["listingLiveExecution", "listingLiveExecutionEnabled"]));

  useEffect(() => {
    if (!hasSettings) return;
    setForm({
      maxDailyEngineRuns: String(readFirst(settings, ["maxDailyEngineRuns"]) ?? 3),
      maxDailyExecutionAttempts: String(readFirst(settings, ["maxDailyExecutionAttempts"]) ?? 10),
      maxDailyAiCost: String(readFirst(settings, ["maxDailyAiCost"]) ?? 0),
      safetyNotes: String(readFirst(settings, ["safetyNotes", "notes"]) ?? "")
    });
  }, [hasSettings, status.data]);

  async function initialize() {
    setActionState({ loading: true, message: "", error: "" });
    try {
      await safetyControlApi.initialize(SELLER_ID);
      setActionState({ loading: false, message: "Safety Control initialized.", error: "" });
      status.reload();
      audits.reload();
    } catch {
      setActionState({ loading: false, message: "", error: "Could not initialize safety control" });
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setActionState({ loading: true, message: "", error: "" });
    try {
      await safetyControlApi.saveSettings(SELLER_ID, {
        maxDailyEngineRuns: asInputNumber(form.maxDailyEngineRuns),
        maxDailyExecutionAttempts: asInputNumber(form.maxDailyExecutionAttempts),
        maxDailyAiCost: asInputNumber(form.maxDailyAiCost),
        safetyNotes: form.safetyNotes
      });
      setActionState({ loading: false, message: "Safety settings saved.", error: "" });
      status.reload();
      audits.reload();
    } catch {
      setActionState({ loading: false, message: "", error: "Could not save safety settings" });
    }
  }

  async function togglePpcLiveExecution(nextValue: boolean) {
    if (nextValue) {
      const confirmed = window.confirm(
        "Turning PPC Live Execution ON means the next time you click \"Approve & Send to Amazon\" on a negative-keyword or negative-product-target recommendation, it will send a REAL change to your live Amazon Ads account. Turn this on?"
      );
      if (!confirmed) return;
    }
    setPpcLiveState({ loading: true, message: "", error: "" });
    try {
      await safetyControlApi.saveSettings(SELLER_ID, {
        ppcLiveExecutionEnabled: nextValue,
        actor: "founder",
        note: nextValue ? "Founder turned PPC Live Execution ON." : "Founder turned PPC Live Execution OFF."
      });
      setPpcLiveState({
        loading: false,
        message: nextValue ? "PPC Live Execution is now ON. Approvals will send real changes to Amazon." : "PPC Live Execution is now OFF (practice mode).",
        error: ""
      });
      status.reload();
      audits.reload();
    } catch {
      setPpcLiveState({ loading: false, message: "", error: "Could not update PPC Live Execution." });
    }
  }

  async function toggleListingLiveExecution(nextValue: boolean) {
    if (nextValue) {
      const confirmed = window.confirm(
        "Turning Listing Content Live Execution ON means the next time you click \"Approve & Send to Amazon\" on a title, bullets, or description draft, it will send a REAL change to your live Amazon listing. Turn this on?"
      );
      if (!confirmed) return;
    }
    setListingLiveState({ loading: true, message: "", error: "" });
    try {
      await safetyControlApi.saveSettings(SELLER_ID, {
        listingLiveExecutionEnabled: nextValue,
        actor: "founder",
        note: nextValue ? "Founder turned Listing Content Live Execution ON." : "Founder turned Listing Content Live Execution OFF."
      });
      setListingLiveState({
        loading: false,
        message: nextValue ? "Listing Content Live Execution is now ON. Approvals will send real changes to Amazon." : "Listing Content Live Execution is now OFF (practice mode).",
        error: ""
      });
      status.reload();
      audits.reload();
    } catch {
      setListingLiveState({ loading: false, message: "", error: "Could not update Listing Content Live Execution." });
    }
  }

  const statusCards = [
    { label: "Global Mode", value: <StatusBadge value={readFirst(settings, ["globalMode", "mode"]) ?? "SHADOW"} /> },
    { label: "Live Execution Enabled", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["liveExecutionEnabled"]), "WARNING", "SAFE")} /> },
    { label: "PPC Live Execution", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["ppcLiveExecution", "ppcLiveExecutionEnabled"]), "WARNING", "SAFE")} /> },
    { label: "Listing Live Execution", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["listingLiveExecution", "listingLiveExecutionEnabled"]), "WARNING", "SAFE")} /> },
    { label: "Image Live Execution", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["imageLiveExecution", "imageLiveExecutionEnabled"]), "WARNING", "SAFE")} /> },
    { label: "A+ Live Execution", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["aplusLiveExecution", "aPlusLiveExecution", "aplusLiveExecutionEnabled"]), "WARNING", "SAFE")} /> },
    { label: "Social Live Execution", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["socialLiveExecution", "socialLiveExecutionEnabled"]), "WARNING", "SAFE")} /> },
    { label: "AI Calls Enabled", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["aiCallsEnabled"]), "WARNING", "DISABLED")} /> },
    { label: "Approval Required", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["approvalRequired"]), "REQUIRED", "WARNING")} /> },
    { label: "Founder Approval Required", value: <StatusBadge value={safeBooleanLabel(readFirst(settings, ["founderApprovalRequired"]), "REQUIRED", "WARNING")} /> },
    { label: "Max Daily Engine Runs", value: formatEmpty(readFirst(settings, ["maxDailyEngineRuns"])) },
    { label: "Max Daily Execution Attempts", value: formatEmpty(readFirst(settings, ["maxDailyExecutionAttempts"])) },
    { label: "Max Daily AI Cost", value: formatMoney(readFirst(settings, ["maxDailyAiCost"])) }
  ];

  return (
    <div className="page">
      <PageHeader title="Safety Control Center" subtitle="Control automation mode, approval rules, AI usage, and execution safety." />
      <SafetyBanner text="Live execution is blocked in V1. Shadow mode and founder approval remain required." />
      {status.loading || status.error ? (
        <div className="stack">
          <Card title="Locked Execution Controls">
            <div className="readiness-grid">
              {["Marketplace live execution", "Ads live execution", "Listing updates", "Image uploads", "A+ uploads", "External notifications", "AI calls"].map((label) => (
                <div className="readiness-item" key={label}>
                  <span>{label}</span>
                  <Badge tone="good">Locked in V1</Badge>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Edit Safe Settings">
            <form className="form-grid" onSubmit={save}>
              <TextInput label="Max Daily Engine Runs" type="number" value={form.maxDailyEngineRuns} onChange={(value) => setForm({ ...form, maxDailyEngineRuns: value })} />
              <TextInput label="Max Daily Execution Attempts" type="number" value={form.maxDailyExecutionAttempts} onChange={(value) => setForm({ ...form, maxDailyExecutionAttempts: value })} />
              <TextInput label="Max Daily AI Cost" type="number" value={form.maxDailyAiCost} onChange={(value) => setForm({ ...form, maxDailyAiCost: value })} />
              <TextArea label="Safety Notes" value={form.safetyNotes} onChange={(value) => setForm({ ...form, safetyNotes: value })} />
              <div className="button-row"><button type="submit" disabled>Save Safety Settings</button></div>
            </form>
          </Card>
        </div>
      ) : null}
      {status.loading ? <LoadingBlock text="Loading safety control..." /> : status.error ? <ErrorBlock text="Could not load safety control" /> : (
        <div className="stack">
          {!hasSettings ? (
            <Card title="Initialize Safety Control" action={<button type="button" onClick={initialize} disabled={actionState.loading}>Initialize Safety Control</button>}>
              <p className="section-note">Safety Control settings are not initialized yet. V1 remains blocked until founder-safe defaults are created.</p>
            </Card>
          ) : null}
          <div className="summary-strip command-summary">
            {statusCards.map((card) => <MetricTile key={card.label} label={card.label} value={card.value} />)}
          </div>
          <Card title="Locked Execution Controls">
            <div className="readiness-grid">
              {["Marketplace live execution", "Ads live execution", "Listing updates", "Image uploads", "A+ uploads", "External notifications", "AI calls"].map((label) => (
                <div className="readiness-item" key={label}>
                  <span>{label}</span>
                  <Badge tone="good">Locked in V1</Badge>
                </div>
              ))}
            </div>
          </Card>
          <Card
            title="PPC Live Execution (Negative Keywords)"
            action={
              <button
                type="button"
                onClick={() => togglePpcLiveExecution(!ppcLiveExecutionEnabled)}
                disabled={ppcLiveState.loading}
              >
                {ppcLiveExecutionEnabled ? "Turn OFF (back to practice mode)" : "Turn ON (send real changes to Amazon)"}
              </button>
            }
          >
            <p className="section-note">
              {ppcLiveExecutionEnabled
                ? "PPC Live Execution is ON. Approving a negative-keyword or negative-product-target recommendation in Approval Center will send a real change to your live Amazon Ads account."
                : "PPC Live Execution is OFF (practice mode). Approving a negative-keyword or negative-product-target recommendation in Approval Center will show you exactly what would happen on Amazon, without sending anything."}
            </p>
            <div className="button-row">
              <StatusBadge value={safeBooleanLabel(ppcLiveExecutionEnabled, "WARNING", "SAFE")} />
              {ppcLiveState.message ? <span className="save-message">{ppcLiveState.message}</span> : null}
              {ppcLiveState.error ? <span className="save-error">{ppcLiveState.error}</span> : null}
            </div>
          </Card>
          <Card
            title="Listing Content Live Execution (Title / Bullets / Description)"
            action={
              <button
                type="button"
                onClick={() => toggleListingLiveExecution(!listingLiveExecutionEnabled)}
                disabled={listingLiveState.loading}
              >
                {listingLiveExecutionEnabled ? "Turn OFF (back to practice mode)" : "Turn ON (send real changes to Amazon)"}
              </button>
            }
          >
            <p className="section-note">
              {listingLiveExecutionEnabled
                ? "Listing Content Live Execution is ON. Approving a title, bullets, or description draft in Approval Center will send a real update to your live Amazon listing."
                : "Listing Content Live Execution is OFF (practice mode). Approving a title, bullets, or description draft in Approval Center will show you exactly what would happen on Amazon, without sending anything."}
            </p>
            <div className="button-row">
              <StatusBadge value={safeBooleanLabel(listingLiveExecutionEnabled, "WARNING", "SAFE")} />
              {listingLiveState.message ? <span className="save-message">{listingLiveState.message}</span> : null}
              {listingLiveState.error ? <span className="save-error">{listingLiveState.error}</span> : null}
            </div>
          </Card>
          <Card title="Edit Safe Settings">
            <form className="form-grid" onSubmit={save}>
              <TextInput label="Max Daily Engine Runs" type="number" value={form.maxDailyEngineRuns} onChange={(value) => setForm({ ...form, maxDailyEngineRuns: value })} />
              <TextInput label="Max Daily Execution Attempts" type="number" value={form.maxDailyExecutionAttempts} onChange={(value) => setForm({ ...form, maxDailyExecutionAttempts: value })} />
              <TextInput label="Max Daily AI Cost" type="number" value={form.maxDailyAiCost} onChange={(value) => setForm({ ...form, maxDailyAiCost: value })} />
              <TextArea label="Safety Notes" value={form.safetyNotes} onChange={(value) => setForm({ ...form, safetyNotes: value })} />
              <div className="button-row">
                <button type="submit" disabled={actionState.loading || !hasSettings}>Save Safety Settings</button>
                {actionState.message ? <span className="save-message">{actionState.message}</span> : null}
                {actionState.error ? <span className="save-error">{actionState.error}</span> : null}
              </div>
            </form>
          </Card>
          <Card title="Audit Events">
            {audits.loading ? <LoadingBlock text="Loading safety audit events..." /> : audits.error ? <ErrorBlock text="Could not load safety audit events." /> : auditRows.length === 0 ? <EmptyBlock text="No safety audit events yet." /> : (
              <div className="table-wrap command-table">
                <table>
                  <thead>
                    <tr>
                      <th>Created At</th>
                      <th>Event Type</th>
                      <th>Actor</th>
                      <th>Note</th>
                      <th>Before State</th>
                      <th>After State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditRows.map((row, index) => (
                      <tr key={String(row.id ?? index)}>
                        <td>{formatLocalDateTime(row.createdAt)}</td>
                        <td>{formatEmpty(row.eventType)}</td>
                        <td>{formatEmpty(row.actor)}</td>
                        <td className="wrap-cell">{formatEmpty(row.note)}</td>
                        <td><JsonSnippet value={row.beforeState} /></td>
                        <td><JsonSnippet value={row.afterState} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function AlertCenterPage({ setActiveTab }: { setActiveTab: (tab: Tab) => void }) {
  const summary = useApi<AlertSummary>(() => alertCenterApi.summary(SELLER_ID));
  const events = useApi<ApiRows<AlertEvent>>(() => alertCenterApi.events(SELLER_ID));
  const data = alertSummaryOf(summary.data);
  const rows = alertRowsOf(events.data);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [actionState, setActionState] = useState({ id: "", message: "", error: "" });

  const filteredRows = rows.filter((row) => {
    const matchesStatus = statusFilter === "ALL" || normalizeState(row.status) === statusFilter;
    const matchesSeverity = severityFilter === "ALL" || normalizeState(row.severity) === severityFilter;
    const matchesCategory = categoryFilter === "ALL" || normalizeState(row.category) === categoryFilter;
    const haystack = `${row.title ?? ""} ${row.message ?? ""} ${row.sku ?? ""} ${row.asin ?? ""}`.toLowerCase();
    return matchesStatus && matchesSeverity && matchesCategory && haystack.includes(query.trim().toLowerCase());
  });

  async function runAction(id: string, action: "acknowledge" | "resolve") {
    if (action === "resolve" && !window.confirm("Resolve this internal alert?")) return;
    setActionState({ id, message: "", error: "" });
    try {
      if (action === "acknowledge") await alertCenterApi.acknowledge(id);
      else await alertCenterApi.resolve(id);
      setActionState({ id: "", message: `Alert ${action}d.`, error: "" });
      summary.reload();
      events.reload();
    } catch {
      setActionState({ id: "", message: "", error: `Could not ${action} alert.` });
    }
  }

  async function seedRules() {
    setActionState({ id: "seed", message: "", error: "" });
    try {
      await alertCenterApi.seedRules(SELLER_ID);
      setActionState({ id: "", message: "Default alert rules seeded.", error: "" });
      summary.reload();
      events.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not seed default alert rules." });
    }
  }

  async function generateAlerts() {
    setActionState({ id: "generate", message: "", error: "" });
    try {
      await alertCenterApi.generate(SELLER_ID);
      setActionState({ id: "", message: "Alerts generated.", error: "" });
      summary.reload();
      events.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not generate alerts." });
    }
  }

  return (
    <div className="page">
      <PageHeader title="Alert Center" subtitle="Internal founder alerts for risks, stale data, approvals, and blocked execution." />
      <SafetyBanner text="Alerts are internal only. No email, WhatsApp, Slack, or external notification is sent." />
      <div className="stack">
        <div className="button-row">
          <button type="button" onClick={seedRules} disabled={actionState.id !== ""}>Seed Default Rules</button>
          <button type="button" onClick={generateAlerts} disabled={actionState.id !== ""}>Generate Alerts</button>
          <button type="button" className="secondary" onClick={() => { summary.reload(); events.reload(); }}>Refresh Alerts</button>
          {actionState.message ? <span className="save-message">{actionState.message}</span> : null}
          {actionState.error ? <span className="save-error">{actionState.error}</span> : null}
        </div>
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load alert summary." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Open Alerts" value={summaryNumber(data, ["openAlerts", "openCount"])} />
            <MetricTile label="High Alerts" value={summaryNumber(data, ["highAlerts", "highCount"])} />
            <MetricTile label="Critical Alerts" value={summaryNumber(data, ["criticalAlerts", "criticalCount"])} />
            <MetricTile label="Acknowledged Alerts" value={summaryNumber(data, ["acknowledgedAlerts", "acknowledgedCount"])} />
            <MetricTile label="Resolved Alerts" value={summaryNumber(data, ["resolvedAlerts", "resolvedCount"])} />
          </div>
        )}
        <Card title="Alert Filters">
          <div className="form-grid filters-grid">
            <SelectField label="Status" value={statusFilter} options={["ALL", ...uniqueTextValues(rows.map((row) => normalizeState(row.status)))]} onChange={setStatusFilter} />
            <SelectField label="Severity" value={severityFilter} options={["ALL", ...uniqueTextValues(rows.map((row) => normalizeState(row.severity)))]} onChange={setSeverityFilter} />
            <SelectField label="Category" value={categoryFilter} options={["ALL", ...uniqueTextValues(rows.map((row) => normalizeState(row.category)))]} onChange={setCategoryFilter} />
            <TextInput label="Search Title, Message, SKU, ASIN" value={query} onChange={setQuery} />
          </div>
        </Card>
        <Card title="Alerts">
          {events.loading ? <LoadingBlock /> : events.error ? <ErrorBlock text="Could not load alert events." /> : filteredRows.length === 0 ? <EmptyBlock text="No founder alerts match these filters." /> : (
            <div className="card-list command-card-list">
              {filteredRows.map((row, index) => (
                <article className="item-card command-item-card" key={String(row.id ?? index)}>
                  <div className="item-top">
                    <strong>{formatEmpty(row.title ?? "Alert")}</strong>
                    <StatusBadge value={row.severity ?? "LOW"} />
                  </div>
                  <div className="badge-row">
                    <StatusBadge value={row.category ?? "GENERAL"} />
                    <StatusBadge value={row.status ?? "OPEN"} />
                  </div>
                  <p className="long-text">{formatEmpty(row.message)}</p>
                  <div className="detail-grid">
                    <MetricRow label="Created At" value={formatLocalDateTime(row.createdAt)} />
                    <MetricRow label="Entity Type" value={formatEmpty(row.entityType)} />
                    <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                    <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                    <MetricRow label="Action ID" value={formatShortId(row.actionId)} />
                  </div>
                  <div className="button-row compact">
                    {normalizeState(row.status) !== "RESOLVED" ? <button type="button" onClick={() => runAction(row.id, "acknowledge")} disabled={actionState.id === row.id}>Acknowledge</button> : null}
                    {normalizeState(row.status) !== "RESOLVED" ? <button type="button" className="secondary" onClick={() => runAction(row.id, "resolve")} disabled={actionState.id === row.id}>Resolve</button> : null}
                    {row.actionId ? <button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>Open Approval Center</button> : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function CeoReportPage() {
  const report = useApi<AnyRecord>(() => getJson(`/api/ceo-report/daily?sellerId=${SELLER_ID}&days=30`));
  const data = report.data ?? {};

  return (
    <div className="page">
      <PageHeader title="CEO Report" subtitle="A calm daily operating report for the founder." />
      {report.loading ? <LoadingBlock /> : report.error ? <ErrorBlock /> : (
        <div className="stack">
          <ObjectCard title="Executive Summary" data={recordOf(data.executiveSummary)} />
          <ObjectCard title="Profit Guardrail" data={recordOf(data.profitGuardrail)} />
          <ObjectCard title="PPC Snapshot" data={recordOf(data.ppcSnapshot)} moneyKeys={["cost", "sales"]} percentKeys={["acos"]} />
          <ListCard title="Profit Risk Alerts" rows={arrayOf(data.profitRiskAlerts)} />
          <ListCard title="Today Top Actions" rows={arrayOf(data.todayTopActions ?? data.topActions)} />
          <ListCard title="Pending Approvals" rows={arrayOf(data.pendingApprovals)} />
          <ListCard title="Approved Shadow Actions" rows={arrayOf(data.approvedShadowActions)} />
          <ListCard title="Monitoring Items" rows={arrayOf(data.monitoringItems)} />
          <ListCard title="Search Term Highlights" rows={arrayOf(data.searchTermHighlights)} />
        </div>
      )}
    </div>
  );
}

function ExperimentsPage() {
  const summary = useApi<ExperimentSummary>(() => experimentsApi.summary(SELLER_ID));
  const experiments = useApi<ApiRows<Experiment>>(() => experimentsApi.list(SELLER_ID));
  const data = experimentSummaryOf(summary.data);
  const rows = experimentRowsOf(experiments.data);
  const [form, setForm] = useState({
    name: "",
    description: "",
    experimentType: "PPC_KEYWORD_TEST",
    sku: "",
    asin: "",
    hypothesis: "",
    priority: "MEDIUM"
  });
  const [fromActionId, setFromActionId] = useState("");
  const [completeForm, setCompleteForm] = useState({ id: "", resultStatus: "WON", resultSummary: "" });
  const [actionState, setActionState] = useState({ id: "", message: "", error: "" });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setActionState({ id: "create", message: "", error: "" });
    try {
      await experimentsApi.create({
        sellerId: SELLER_ID,
        ...form,
        experimentName: form.name
      });
      setForm({ ...form, name: "", description: "", sku: "", asin: "", hypothesis: "" });
      setActionState({ id: "", message: "Experiment created.", error: "" });
      summary.reload();
      experiments.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not create experiment." });
    }
  }

  async function createFromAction(event: FormEvent) {
    event.preventDefault();
    const actionId = fromActionId.trim();
    if (!actionId) return;
    setActionState({ id: "from-action", message: "", error: "" });
    try {
      await experimentsApi.createFromAction(actionId);
      setFromActionId("");
      setActionState({ id: "", message: "Experiment created from approval action.", error: "" });
      summary.reload();
      experiments.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not create experiment from action." });
    }
  }

  async function action(id: string, name: "start" | "checkpoint" | "cancel") {
    if (name === "cancel" && !window.confirm("Cancel this experiment? This only changes tracking status.")) return;
    setActionState({ id, message: "", error: "" });
    try {
      if (name === "start") await experimentsApi.start(id);
      else if (name === "checkpoint") await experimentsApi.recordCheckpoint(id, { sellerId: SELLER_ID, note: "Checkpoint recorded from frontend.", metrics: {} });
      else await experimentsApi.cancel(id);
      setActionState({ id: "", message: name === "checkpoint" ? "Checkpoint recorded." : `Experiment ${name}ed.`, error: "" });
      summary.reload();
      experiments.reload();
    } catch {
      setActionState({ id: "", message: "", error: `Could not ${name} experiment.` });
    }
  }

  async function complete(event: FormEvent) {
    event.preventDefault();
    if (!completeForm.id) return;
    setActionState({ id: completeForm.id, message: "", error: "" });
    try {
      await experimentsApi.complete(completeForm.id, {
        sellerId: SELLER_ID,
        resultStatus: completeForm.resultStatus,
        resultSummary: completeForm.resultSummary
      });
      setCompleteForm({ id: "", resultStatus: "WON", resultSummary: "" });
      setActionState({ id: "", message: "Experiment completed.", error: "" });
      summary.reload();
      experiments.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not complete experiment." });
    }
  }

  return (
    <div className="page">
      <PageHeader title="Experiments" subtitle="Track before/after outcomes for PPC, listing, pricing, image, and content changes." />
      <SafetyBanner text="Experiments track results only. They do not execute marketplace changes." />
      <p className="section-note">Tracking actions include Start, Record Checkpoint, Complete, and Cancel. They only update experiment status and outcomes.</p>
      {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load experiment summary." /> : (
        <div className="summary-strip command-summary">
          <MetricTile label="Total Experiments" value={summaryNumber(data, ["totalExperiments", "total"], rows.length)} />
          <MetricTile label="Draft Experiments" value={summaryNumber(data, ["draftExperiments", "draftCount"], rows.filter((row) => normalizeState(row.status).includes("DRAFT")).length)} />
          <MetricTile label="Running Experiments" value={summaryNumber(data, ["runningExperiments", "runningCount", "activeExperiments"], rows.filter((row) => ["RUNNING", "ACTIVE"].includes(normalizeState(row.status))).length)} />
          <MetricTile label="Completed Experiments" value={summaryNumber(data, ["completedExperiments", "completedCount"], rows.filter((row) => normalizeState(row.status) === "COMPLETED").length)} />
          <MetricTile label="Cancelled Experiments" value={summaryNumber(data, ["cancelledExperiments", "cancelledCount"], rows.filter((row) => normalizeState(row.status) === "CANCELLED").length)} />
          <MetricTile label="Won" value={summaryNumber(data, ["won", "wonCount"], rows.filter((row) => normalizeState(row.resultStatus) === "WON").length)} />
          <MetricTile label="Lost" value={summaryNumber(data, ["lost", "lostCount"], rows.filter((row) => normalizeState(row.resultStatus) === "LOST").length)} />
          <MetricTile label="Inconclusive" value={summaryNumber(data, ["inconclusive", "inconclusiveCount"], rows.filter((row) => normalizeState(row.resultStatus) === "INCONCLUSIVE").length)} />
        </div>
      )}
      <div className="stack">
        <Card title="Experiment List">
          {experiments.loading ? <LoadingBlock /> : experiments.error ? <ErrorBlock text="Could not load experiments." /> : rows.length === 0 ? <EmptyBlock text="No experiments yet. Create one from a safe tracking hypothesis or an approval action. Record Checkpoint controls appear after an experiment exists." /> : (
            <div className="card-list command-card-list">
              {rows.map((row) => {
                const rowName = row.name ?? row.experimentName;
                return (
                  <article className="item-card command-item-card" key={row.id}>
                    <div className="item-top"><strong>{formatEmpty(rowName)}</strong><StatusBadge value={row.status} /></div>
                    <div className="badge-row">
                      <StatusBadge value={row.experimentType ?? "OTHER"} />
                      {row.resultStatus ? <StatusBadge value={row.resultStatus} /> : null}
                      {row.priority ? <StatusBadge value={row.priority} /> : null}
                    </div>
                    <p className="long-text">{formatEmpty(row.hypothesis)}</p>
                    <div className="detail-grid">
                      <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                      <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                      <MetricRow label="Result Summary" value={formatEmpty(row.resultSummary)} />
                      <MetricRow label="Started At" value={formatLocalDateTime(row.startedAt ?? row.startDate)} />
                      <MetricRow label="Ended At" value={formatLocalDateTime(row.endedAt ?? row.endDate)} />
                    </div>
                    {completeForm.id === row.id ? (
                      <form className="form-grid compact-form" onSubmit={complete}>
                        <SelectField label="Result Status" value={completeForm.resultStatus} options={["WON", "LOST", "INCONCLUSIVE"]} onChange={(value) => setCompleteForm({ ...completeForm, resultStatus: value })} />
                        <TextArea label="Result Summary" value={completeForm.resultSummary} onChange={(value) => setCompleteForm({ ...completeForm, resultSummary: value })} />
                        <div className="button-row">
                          <button type="submit" disabled={actionState.id === row.id}>Complete</button>
                          <button type="button" className="secondary" onClick={() => setCompleteForm({ id: "", resultStatus: "WON", resultSummary: "" })}>Cancel Form</button>
                        </div>
                      </form>
                    ) : null}
                    <div className="button-row compact">
                      <button type="button" onClick={() => action(row.id, "start")} disabled={actionState.id === row.id}>Start</button>
                      <button type="button" className="secondary" onClick={() => action(row.id, "checkpoint")} disabled={actionState.id === row.id}>Record Checkpoint</button>
                      <button type="button" className="secondary" onClick={() => setCompleteForm({ id: row.id, resultStatus: "WON", resultSummary: "" })}>Complete</button>
                      <button type="button" className="danger-button secondary" onClick={() => action(row.id, "cancel")} disabled={actionState.id === row.id}>Cancel</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Card>
        {actionState.message ? <div className="soft-state success-state">{actionState.message}</div> : null}
        {actionState.error ? <div className="soft-state error-state">{actionState.error}</div> : null}
      </div>
      <Card title="Create Experiment">
        <form className="form-grid" onSubmit={submit}>
          <TextInput label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
          <SelectField label="Experiment Type" value={form.experimentType} options={["PPC_BID_TEST", "PPC_KEYWORD_TEST", "LISTING_TITLE_TEST", "LISTING_IMAGE_TEST", "PRICING_TEST", "COUPON_TEST", "CONTENT_A_PLUS_TEST", "INVENTORY_REPLENISHMENT_TEST", "OTHER"]} onChange={(value) => setForm({ ...form, experimentType: value })} />
          <TextInput label="SKU Optional" value={form.sku} onChange={(value) => setForm({ ...form, sku: value })} />
          <TextInput label="ASIN Optional" value={form.asin} onChange={(value) => setForm({ ...form, asin: value })} />
          <SelectField label="Priority Optional" value={form.priority} options={["LOW", "MEDIUM", "HIGH"]} onChange={(value) => setForm({ ...form, priority: value })} />
          <TextArea label="Description" value={form.description} onChange={(value) => setForm({ ...form, description: value })} />
          <TextArea label="Hypothesis" value={form.hypothesis} onChange={(value) => setForm({ ...form, hypothesis: value })} />
          <div className="button-row"><button type="submit" disabled={actionState.id === "create"}>Create Experiment</button></div>
        </form>
      </Card>
      <Card title="Create From Action">
        <form className="form-grid" onSubmit={createFromAction}>
          <TextInput label="Action ID" value={fromActionId} onChange={setFromActionId} />
          <div className="button-row"><button type="submit" disabled={actionState.id === "from-action"}>Create Experiment From Action</button></div>
        </form>
      </Card>
    </div>
  );
}

function DataFreshnessPage() {
  const summary = useApi<DataFreshnessSummary>(() => dataFreshnessApi.summary(SELLER_ID));
  const data = dataFreshnessSummaryOf(summary.data);
  const rows = dataFreshnessRowsOf(summary.data);
  const warnings = dailyList(readFirst(data, ["warnings"]));
  const [actionState, setActionState] = useState({ loading: false, message: "", error: "" });

  async function runCheck() {
    setActionState({ loading: true, message: "", error: "" });
    try {
      await dataFreshnessApi.check(SELLER_ID);
      setActionState({ loading: false, message: "Freshness check completed.", error: "" });
      summary.reload();
    } catch {
      setActionState({ loading: false, message: "", error: "Could not run freshness check." });
    }
  }

  return (
    <div className="page">
      <PageHeader title="Data Freshness Guardrails" subtitle="Check whether Amazon, Ads, Product Passport, Economics, Engines, and AI-CGO data are fresh." />
      <SafetyBanner text="No external sync is triggered here. This only checks freshness status." />
      <div className="stack">
        <div className="button-row">
          <button type="button" onClick={runCheck} disabled={actionState.loading}>Run Freshness Check</button>
          <button type="button" className="secondary" onClick={summary.reload}>Refresh Summary</button>
          {actionState.message ? <span className="save-message">{actionState.message}</span> : null}
          {actionState.error ? <span className="save-error">{actionState.error}</span> : null}
        </div>
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load data freshness summary." /> : (
          <>
            <div className="summary-strip command-summary">
              <MetricTile label="Total Sources" value={summaryNumber(data, ["totalSources", "total"], rows.length)} />
              <MetricTile label="Fresh Sources" value={summaryNumber(data, ["freshSources", "fresh"], rows.filter((row) => normalizeState(row.status) === "FRESH").length)} />
              <MetricTile label="Stale Sources" value={summaryNumber(data, ["staleSources", "stale"], rows.filter((row) => normalizeState(row.status) === "STALE").length)} />
              <MetricTile label="Unknown Sources" value={summaryNumber(data, ["unknownSources", "unknown"], rows.filter((row) => normalizeState(row.status) === "UNKNOWN").length)} />
              <MetricTile label="Error Sources" value={summaryNumber(data, ["errorSources", "errors"], rows.filter((row) => normalizeState(row.status) === "ERROR").length)} />
            </div>
            <Card title="Freshness Rows">
              {rows.length === 0 ? <EmptyBlock text="No data freshness rows returned yet." /> : (
                <div className="table-wrap command-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Data Source</th>
                        <th>Status</th>
                        <th>Last Success At</th>
                        <th>Last Attempt At</th>
                        <th>Freshness Minutes</th>
                        <th>Stale After Minutes</th>
                        <th>Last Error</th>
                        <th>Updated At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, index) => (
                        <tr key={String(row.id ?? row.dataSource ?? index)}>
                          <td>{formatEmpty(row.dataSource)}</td>
                          <td><StatusBadge value={row.status ?? "UNKNOWN"} /></td>
                          <td>{formatLocalDateTime(row.lastSuccessAt)}</td>
                          <td>{formatLocalDateTime(row.lastAttemptAt)}</td>
                          <td>{formatEmpty(row.freshnessMinutes)}</td>
                          <td>{formatEmpty(row.staleAfterMinutes)}</td>
                          <td className="wrap-cell">{formatEmpty(row.lastError)}</td>
                          <td>{formatLocalDateTime(row.updatedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            <Card title="Warnings">
              {warnings.length === 0 ? <EmptyBlock text="No freshness warnings returned." /> : (
                <ul className="clean-list">
                  {warnings.map((warning, index) => <li key={index}>{formatDailyListItem(warning)}</li>)}
                </ul>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function AiGatewayPage() {
  const status = useApi<AiGatewayStatus>(() => aiGatewayApi.status(SELLER_ID));
  const costSummary = useApi<AiCostSummary>(() => aiGatewayApi.costSummary(SELLER_ID));
  const ledger = useApi<ApiRows<AiLedgerRow>>(() => aiGatewayApi.ledger(SELLER_ID));
  const statusData = aiGatewayStatusOf(status.data);
  const costData = aiCostSummaryOf(costSummary.data);
  const ledgerRows = aiLedgerRowsOf(ledger.data);
  const [estimateForm, setEstimateForm] = useState({
    moduleName: "",
    purpose: "",
    estimatedInputTokens: "0",
    estimatedOutputTokens: "0",
    provider: "",
    modelName: ""
  });
  const [blockedForm, setBlockedForm] = useState({ moduleName: "", purpose: "", blockedReason: "AI calls disabled in V1." });
  const [generateForm, setGenerateForm] = useState({
    moduleName: "",
    purpose: "",
    estimatedInputTokens: "",
    estimatedOutputTokens: ""
  });
  const [estimateResult, setEstimateResult] = useState<AiCostEstimate | null>(null);
  const [generateResult, setGenerateResult] = useState<AnyRecord | null>(null);
  const [actionState, setActionState] = useState({ id: "", message: "", error: "" });

  async function estimate(event: FormEvent) {
    event.preventDefault();
    setActionState({ id: "estimate", message: "", error: "" });
    setEstimateResult(null);
    try {
      const result = await aiGatewayApi.estimate({
        sellerId: SELLER_ID,
        moduleName: estimateForm.moduleName,
        purpose: estimateForm.purpose,
        estimatedInputTokens: asInputNumber(estimateForm.estimatedInputTokens) ?? 0,
        estimatedOutputTokens: asInputNumber(estimateForm.estimatedOutputTokens) ?? 0,
        provider: estimateForm.provider || undefined,
        modelName: estimateForm.modelName || undefined
      });
      setEstimateResult(aiCostEstimateOf(result));
      setActionState({ id: "", message: "AI cost estimate calculated.", error: "" });
    } catch {
      setActionState({ id: "", message: "", error: "Could not estimate AI cost." });
    }
  }

  async function recordBlocked(event: FormEvent) {
    event.preventDefault();
    setActionState({ id: "blocked", message: "", error: "" });
    try {
      await aiGatewayApi.recordBlocked({ sellerId: SELLER_ID, ...blockedForm });
      setBlockedForm({ moduleName: "", purpose: "", blockedReason: "AI calls disabled in V1." });
      setActionState({ id: "", message: "Blocked AI attempt recorded.", error: "" });
      status.reload();
      costSummary.reload();
      ledger.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not record blocked AI attempt." });
    }
  }

  async function testGenerateGuardrail(event: FormEvent) {
    event.preventDefault();
    setActionState({ id: "generate", message: "", error: "" });
    setGenerateResult(null);
    try {
      const response = await aiGatewayApi.generate({
        sellerId: SELLER_ID,
        moduleName: generateForm.moduleName,
        purpose: generateForm.purpose,
        prompt: generateForm.purpose,
        estimatedInputTokens: asInputNumber(generateForm.estimatedInputTokens),
        estimatedOutputTokens: asInputNumber(generateForm.estimatedOutputTokens)
      });
      setGenerateResult(hardeningResultOf(response));
      setActionState({
        id: "",
        message: responseWasBlocked(response) ? "AI generation blocked safely because AI calls are disabled." : "AI generate guardrail response received.",
        error: ""
      });
      status.reload();
      costSummary.reload();
      ledger.reload();
    } catch (requestError) {
      const sanitized = sanitizeActionError(requestError);
      const isDisabledBlock = normalizeState(sanitized).includes("AI_CALLS_DISABLED") || normalizeState(sanitized).includes("AI CALLS DISABLED");
      setActionState({
        id: "",
        message: isDisabledBlock ? "AI generation blocked safely because AI calls are disabled." : "",
        error: isDisabledBlock ? "" : sanitized
      });
    }
  }

  return (
    <div className="page">
      <PageHeader title="AI Gateway + Cost Ledger" subtitle="Cost-controlled AI usage foundation. AI calls are disabled in V1." />
      <SafetyBanner text="AI calls are disabled in V1. This page only estimates and records cost-control events." />
      <div className="stack">
        {status.loading || costSummary.loading ? <LoadingBlock /> : status.error || costSummary.error ? <ErrorBlock text="Could not load AI gateway status." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="AI Calls Enabled" value={<StatusBadge value={safeBooleanLabel(readFirst(statusData, ["aiCallsEnabled"]), "WARNING", "DISABLED")} />} />
            <MetricTile label="Daily Budget" value={formatMoney(readFirst(statusData, ["dailyBudget", "dailyAiBudget"]))} />
            <MetricTile label="Monthly Budget" value={formatMoney(readFirst(statusData, ["monthlyBudget", "monthlyAiBudget"]))} />
            <MetricTile label="Daily Cost" value={formatMoney(readFirst(costData, ["dailyCost", "costToday"]))} />
            <MetricTile label="Monthly Cost" value={formatMoney(readFirst(costData, ["monthlyCost", "costThisMonth"]))} />
            <MetricTile label="Requests Today" value={summaryNumber({ ...statusData, ...costData }, ["requestsToday"])} />
            <MetricTile label="Requests This Month" value={summaryNumber({ ...statusData, ...costData }, ["requestsThisMonth"])} />
          </div>
        )}
        <div className="dashboard-grid today">
          <Card title="Estimate Cost">
            <form className="form-grid" onSubmit={estimate}>
              <TextInput label="Module Name" value={estimateForm.moduleName} onChange={(value) => setEstimateForm({ ...estimateForm, moduleName: value })} />
              <TextInput label="Purpose" value={estimateForm.purpose} onChange={(value) => setEstimateForm({ ...estimateForm, purpose: value })} />
              <TextInput label="Estimated Input Tokens" type="number" value={estimateForm.estimatedInputTokens} onChange={(value) => setEstimateForm({ ...estimateForm, estimatedInputTokens: value })} />
              <TextInput label="Estimated Output Tokens" type="number" value={estimateForm.estimatedOutputTokens} onChange={(value) => setEstimateForm({ ...estimateForm, estimatedOutputTokens: value })} />
              <TextInput label="Provider Optional" value={estimateForm.provider} onChange={(value) => setEstimateForm({ ...estimateForm, provider: value })} />
              <TextInput label="Model Name Optional" value={estimateForm.modelName} onChange={(value) => setEstimateForm({ ...estimateForm, modelName: value })} />
              <div className="button-row"><button type="submit" disabled={actionState.id === "estimate"}>Estimate Cost</button></div>
            </form>
            {estimateResult ? (
              <div className="gateway-result">
                <MetricRow label="Estimated Cost" value={formatMoney(estimateResult.estimatedCost)} />
                <MetricRow label="Status" value={<StatusBadge value={estimateResult.status ?? "ESTIMATED"} />} />
                <MetricRow label="Blocked Reason" value={formatEmpty(estimateResult.blockedReason)} />
              </div>
            ) : null}
          </Card>
          <Card title="Record Blocked Attempt">
            <form className="form-grid" onSubmit={recordBlocked}>
              <TextInput label="Module Name" value={blockedForm.moduleName} onChange={(value) => setBlockedForm({ ...blockedForm, moduleName: value })} />
              <TextInput label="Purpose" value={blockedForm.purpose} onChange={(value) => setBlockedForm({ ...blockedForm, purpose: value })} />
              <TextArea label="Blocked Reason" value={blockedForm.blockedReason} onChange={(value) => setBlockedForm({ ...blockedForm, blockedReason: value })} />
              <div className="button-row"><button type="submit" disabled={actionState.id === "blocked"}>Record Blocked AI Attempt</button></div>
            </form>
          </Card>
          <Card title="Generate Guardrail Test">
            <form className="form-grid" onSubmit={testGenerateGuardrail}>
              <TextInput label="Module Name" value={generateForm.moduleName} onChange={(value) => setGenerateForm({ ...generateForm, moduleName: value })} />
              <TextArea label="Purpose / Prompt" value={generateForm.purpose} onChange={(value) => setGenerateForm({ ...generateForm, purpose: value })} />
              <TextInput label="Estimated Input Tokens Optional" type="number" value={generateForm.estimatedInputTokens} onChange={(value) => setGenerateForm({ ...generateForm, estimatedInputTokens: value })} />
              <TextInput label="Estimated Output Tokens Optional" type="number" value={generateForm.estimatedOutputTokens} onChange={(value) => setGenerateForm({ ...generateForm, estimatedOutputTokens: value })} />
              <div className="button-row"><button type="submit" disabled={actionState.id === "generate"}>Test AI Generate Guardrail</button></div>
            </form>
            <p className="section-note">Expected safe default: blocked AI_CALLS_DISABLED. This control is a guardrail test, not a real generation shortcut.</p>
            {generateResult ? <div className="gateway-result"><JsonSnippet value={generateResult} /></div> : null}
          </Card>
        </div>
        {actionState.message ? <div className="soft-state success-state">{actionState.message}</div> : null}
        {actionState.error ? <div className="soft-state error-state">{actionState.error}</div> : null}
        <Card title="Cost Ledger">
          {ledger.loading ? <LoadingBlock /> : ledger.error ? <ErrorBlock text="Could not load AI ledger." /> : ledgerRows.length === 0 ? <EmptyBlock text="No AI cost ledger rows yet." /> : (
            <div className="table-wrap command-table">
              <table>
                <thead>
                  <tr>
                    <th>Created At</th>
                    <th>Module Name</th>
                    <th>Purpose</th>
                    <th>Provider</th>
                    <th>Model Name</th>
                    <th>Input Tokens</th>
                    <th>Output Tokens</th>
                    <th>Estimated Cost</th>
                    <th>Status</th>
                    <th>Blocked Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerRows.map((row, index) => (
                    <tr key={String(row.id ?? index)}>
                      <td>{formatLocalDateTime(row.createdAt)}</td>
                      <td>{formatEmpty(row.moduleName)}</td>
                      <td className="wrap-cell">{formatEmpty(row.purpose)}</td>
                      <td>{formatEmpty(row.provider)}</td>
                      <td>{formatEmpty(row.modelName)}</td>
                      <td>{formatEmpty(row.inputTokens)}</td>
                      <td>{formatEmpty(row.outputTokens)}</td>
                      <td>{formatMoney(row.estimatedCost)}</td>
                      <td><StatusBadge value={row.status ?? "UNKNOWN"} /></td>
                      <td className="wrap-cell">{formatEmpty(row.blockedReason)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ProductionHealthPage() {
  const summary = useApi<ProductionHealthSummary>(() => productionHealthApi.summary(SELLER_ID));
  const data = productionHealthSummaryOf(summary.data);
  const modules = productionHealthModulesOf(summary.data);
  const blockers = dailyList(readFirst(data, ["blockers"]));
  const warnings = dailyList(readFirst(data, ["warnings"]));
  const nextChecks = dailyList(readFirst(data, ["nextChecks"]));
  const overallStatus = readFirst(data, ["overallStatus", "status"]) ?? "UNKNOWN";
  const passModules = summaryNumber(data, ["modulesPassing", "passingModules", "passModules"], modules.filter((row) => normalizeState(row.status) === "PASS").length);
  const warnModules = summaryNumber(data, ["modulesWarning", "warningModules", "warnModules"], modules.filter((row) => ["WARN", "WARNING"].includes(normalizeState(row.status))).length);
  const failModules = summaryNumber(data, ["modulesFailing", "failingModules", "failModules"], modules.filter((row) => normalizeState(row.status) === "FAIL").length);
  const criticalBlockers = summaryNumber(data, ["criticalBlockers", "blockersCount"], blockers.length);
  const warningCount = summaryNumber(data, ["warningsCount"], warnings.length);
  const safetyFlags = recordOf(readFirst(data, ["safetyFlags", "safety", "flags"]));
  const moduleStatus = (keys: string[], fallback = "UNKNOWN") => {
    const match = modules.find((module) => {
      const normalizedKey = normalizeState(module.key ?? module.name).replace(/\s+/g, "_");
      return keys.some((key) => normalizedKey.includes(normalizeState(key).replace(/\s+/g, "_")));
    });
    return match?.status ?? readFirst(data, keys) ?? fallback;
  };
  const finalHealthModules = [
    { label: "Live Execution", value: moduleStatus(["liveExecution", "live_execution"], readBoolean(readFirst(data, ["liveExecutionEnabled"])) ? "WARN" : "SAFE") },
    { label: "Launch Gate", value: moduleStatus(["launchGate", "launch_gate"]) },
    { label: "Scheduler Control", value: moduleStatus(["schedulerControl", "scheduler_control", "scheduler"]) },
    { label: "Notification Outbox", value: moduleStatus(["notificationOutbox", "notification_outbox"]) },
    { label: "Security Guardrails", value: moduleStatus(["securityGuardrails", "security_guardrails"]) },
    { label: "Launch Checklist", value: moduleStatus(["launchChecklist", "launch_checklist"]) },
    { label: "AI Gateway Generate", value: readBoolean(readFirst(data, ["aiCallsEnabled", "aiGateway.aiCallsEnabled"])) ? moduleStatus(["aiGatewayGenerate", "ai_generate"], "WARN") : "DISABLED" },
    { label: "PPC Live Adapter", value: moduleStatus(["ppcLiveAdapter", "ppc_live_adapter"], readBoolean(readFirst(data, ["ppcLiveExecutionEnabled", "ppcLiveAdapterEnabled"])) ? "WARN" : "SAFE") },
    { label: "Listing Live Adapter", value: moduleStatus(["listingLiveAdapter", "listing_live_adapter"], readBoolean(readFirst(data, ["listingLiveExecutionEnabled", "listingLiveAdapterEnabled"])) ? "WARN" : "SAFE") }
  ];

  return (
    <div className="page">
      <PageHeader title="Production Health" subtitle="One health check across backend, data, engines, approvals, safety, and shadow execution." />
      <SafetyBanner text="Production Health does not execute changes. It only checks readiness." />
      <div className="stack">
        <div className="button-row"><button type="button" onClick={summary.reload}>Refresh Health</button></div>
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load production health." /> : (
          <>
            <div className="summary-strip command-summary">
              <MetricTile label="Overall Status" value={<StatusBadge value={overallStatus} />} />
              <MetricTile label="PASS Modules" value={passModules} />
              <MetricTile label="WARN Modules" value={warnModules} />
              <MetricTile label="FAIL Modules" value={failModules} />
              <MetricTile label="Critical Blockers" value={criticalBlockers} />
              <MetricTile label="Warnings" value={warningCount} />
              <MetricTile label="Live Execution Enabled" value={<StatusBadge value={safeBooleanLabel(readFirst(data, ["liveExecutionEnabled"]), "WARNING", "BLOCKED")} />} />
              <MetricTile label="AI Calls Enabled" value={<StatusBadge value={safeBooleanLabel(readFirst(data, ["aiCallsEnabled"]), "WARNING", "DISABLED")} />} />
            </div>
            {normalizeState(overallStatus) === "WARN" ? (
              <div className="soft-state compact-state">Warnings need attention, but system is reachable.</div>
            ) : null}
            <Card title="Safety State">
              <div className="readiness-grid">
                <div className="readiness-item"><span>Mode</span><StatusBadge value={readFirst(data, ["mode"]) ?? "SHADOW"} /></div>
                <div className="readiness-item"><span>Shadow Mode</span><StatusBadge value={safeBooleanLabel(readFirst(data, ["shadowMode"]), "SHADOW", "UNKNOWN")} /></div>
                <div className="readiness-item"><span>External Execution</span><StatusBadge value={readFirst(data, ["externalExecution"]) ?? "BLOCKED"} /></div>
                <div className="readiness-item"><span>Live Execution Enabled</span><StatusBadge value={safeBooleanLabel(readFirst(data, ["liveExecutionEnabled"]), "WARNING", "BLOCKED")} /></div>
                <div className="readiness-item"><span>AI Calls Enabled</span><StatusBadge value={safeBooleanLabel(readFirst(data, ["aiCallsEnabled"]), "WARNING", "DISABLED")} /></div>
                {Object.entries(safetyFlags).map(([key, value]) => (
                  <div className="readiness-item" key={key}>
                    <span>{labelize(key)}</span>
                    <StatusBadge value={typeof value === "boolean" ? safeBooleanLabel(value, "WARNING", "SAFE") : value} />
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Module Health">
              {modules.length === 0 ? <EmptyBlock text="No production health modules returned." /> : (
                <div className="card-list command-card-list">
                  {modules.map((module, index) => (
                    <article className="item-card command-item-card" key={String(module.key ?? module.name ?? index)}>
                      <div className="item-top">
                        <strong>{formatEmpty(module.name ?? module.key)}</strong>
                        <StatusBadge value={module.status ?? "UNKNOWN"} />
                      </div>
                      <p className="long-text">{formatEmpty(module.message)}</p>
                      <div className="detail-grid">
                        <MetricRow label="Key" value={formatEmpty(module.key)} />
                        <MetricRow label="Critical" value={readBoolean(module.critical) ? "Yes" : "No"} />
                        <MetricRow label="Counts" value={<JsonSnippet value={module.counts} />} />
                        <MetricRow label="Last Checked At" value={formatLocalDateTime(module.lastCheckedAt)} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </Card>
            <div className="dashboard-grid today">
              <ListTextCard title="Blockers" rows={blockers} emptyText="No production blockers found." />
              <ListTextCard title="Warnings" rows={warnings} emptyText="No production warnings returned." />
            </div>
            <ListTextCard title="Next Checks" rows={nextChecks} emptyText="No next checks returned." />
          </>
        )}
        <Card title="Launch Control Health">
          <div className="readiness-grid">
            {finalHealthModules.map((item) => (
              <div className="readiness-item" key={item.label}>
                <span>{item.label}</span>
                <StatusBadge value={item.value} />
              </div>
            ))}
          </div>
          <p className="section-note">Disabled live execution is SAFE unless the launch objective explicitly requires live eligibility.</p>
        </Card>
      </div>
    </div>
  );
}

function LearningPage() {
  const summary = useApi<LearningSummary>(() => getJson(`/api/learning-loop/summary?sellerId=${SELLER_ID}`));
  const events = useApi<ApiRows<LearningEvent>>(() => getJson(`/api/learning-loop/events?sellerId=${SELLER_ID}&limit=100`));
  const [eventType, setEventType] = useState("ALL");
  const [engineQuery, setEngineQuery] = useState("");
  const [skuQuery, setSkuQuery] = useState("");
  const [noteForm, setNoteForm] = useState({ actionId: "", engineKey: "", note: "" });
  const [actionState, setActionState] = useState<{ loading: boolean; message: string; error: string }>({ loading: false, message: "", error: "" });
  const data = learningSummaryOf(summary.data);
  const eventRows = learningEventsOf(events.data);
  const filteredEvents = eventRows.filter((row) => {
    const matchesType = eventType === "ALL" || String(row.eventType ?? "") === eventType;
    const matchesEngine = String(row.engineKey ?? "").toLowerCase().includes(engineQuery.trim().toLowerCase());
    const skuText = `${row.sku ?? ""} ${row.asin ?? ""}`.toLowerCase();
    const matchesSku = skuText.includes(skuQuery.trim().toLowerCase());
    return matchesType && matchesEngine && matchesSku;
  });
  const eventTypes = ["ALL", ...uniqueTextValues(eventRows.map((row) => row.eventType))];

  async function rebuild() {
    setActionState({ loading: true, message: "", error: "" });
    try {
      await postJson(`/api/learning-loop/rebuild?sellerId=${SELLER_ID}`, {});
      setActionState({ loading: false, message: "Learning summary rebuilt.", error: "" });
      summary.reload();
      events.reload();
    } catch {
      setActionState({ loading: false, message: "", error: "Could not rebuild learning summary." });
    }
  }

  async function addNote(event: FormEvent) {
    event.preventDefault();
    if (!noteForm.note.trim()) {
      setActionState({ loading: false, message: "", error: "Learning note is required." });
      return;
    }
    setActionState({ loading: true, message: "", error: "" });
    try {
      await postJson("/api/learning-loop/manual-note", {
        sellerId: SELLER_ID,
        actionId: noteForm.actionId.trim() || undefined,
        engineKey: noteForm.engineKey.trim() || undefined,
        note: noteForm.note.trim()
      });
      setNoteForm({ actionId: "", engineKey: "", note: "" });
      setActionState({ loading: false, message: "Learning note added.", error: "" });
      summary.reload();
      events.reload();
    } catch {
      setActionState({ loading: false, message: "", error: "Could not add learning note." });
    }
  }

  return (
    <div className="page">
      <PageHeader title="Learning Loop" subtitle="Track how engines learn from approvals, rejections, completions, and outcomes." />
      <SafetyBanner text="Learning only records outcomes. It does not execute external actions." />
      {summary.error ? <ErrorBlock text="Could not load learning summary." /> : null}
      {events.error ? <ErrorBlock text="Could not load learning events." /> : null}
      <div className="stack">
        {summary.loading ? <LoadingBlock /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Total Learning Events" value={readNumber(readFirst(data, ["totalLearningEvents", "eventCount"]))} />
            <MetricTile label="Engines Tracked" value={readNumber(readFirst(data, ["enginesTracked", "trackedEngines"]))} />
            <MetricTile label="Approved Count" value={readNumber(readFirst(data, ["approvedCount", "approved"]))} />
            <MetricTile label="Rejected Count" value={readNumber(readFirst(data, ["rejectedCount", "rejected"]))} />
            <MetricTile label="Monitoring Count" value={readNumber(readFirst(data, ["monitoringCount", "monitoring"]))} />
            <MetricTile label="Completed Count" value={readNumber(readFirst(data, ["completedCount", "completed"]))} />
            <MetricTile label="No Action Count" value={readNumber(readFirst(data, ["noActionCount", "noAction"]))} />
            <MetricTile label="Failed Count" value={readNumber(readFirst(data, ["failedCount", "failed"]))} />
          </div>
        )}
        <div className="button-row">
          <button type="button" onClick={rebuild} disabled={actionState.loading}>Rebuild Learning Summary</button>
          {actionState.message ? <span className="save-message">{actionState.message}</span> : null}
          {actionState.error ? <span className="save-error">{actionState.error}</span> : null}
        </div>
        <LearningEngineSection title="Top Useful Engines" rows={learningEngineRows(data.topUsefulEngines)} mode="useful" />
        <LearningEngineSection title="Weakest Engines" rows={learningEngineRows(data.weakestEngines)} mode="weak" />
        <Card title="Recent Learning Events">
          <div className="form-grid filters-grid">
            <SelectField label="Event Type" value={eventType} options={eventTypes} onChange={setEventType} />
            <TextInput label="Engine Key Search" value={engineQuery} onChange={setEngineQuery} />
            <TextInput label="SKU Search" value={skuQuery} onChange={setSkuQuery} />
          </div>
          {events.loading ? <LoadingBlock /> : filteredEvents.length === 0 ? <EmptyBlock text="No learning events match these filters." /> : (
            <div className="table-wrap command-table">
              <table>
                <thead>
                  <tr>
                    <th>Created At</th>
                    <th>Event Type</th>
                    <th>Engine Key</th>
                    <th>Action Type</th>
                    <th>SKU</th>
                    <th>ASIN</th>
                    <th>Actor</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((row, index) => (
                    <tr key={String(row.id ?? `${row.createdAt}-${index}`)}>
                      <td>{formatEmpty(row.createdAt)}</td>
                      <td><StatusBadge value={row.eventType} /></td>
                      <td>{formatEmpty(row.engineKey)}</td>
                      <td>{formatEmpty(row.actionType)}</td>
                      <td>{formatEmpty(row.sku)}</td>
                      <td>{formatEmpty(row.asin)}</td>
                      <td>{formatEmpty(row.actor)}</td>
                      <td className="wrap-cell">{formatEmpty(row.note)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Manual Note">
          <form className="form-grid" onSubmit={addNote}>
            <TextInput label="Action ID Optional" value={noteForm.actionId} onChange={(value) => setNoteForm({ ...noteForm, actionId: value })} />
            <TextInput label="Engine Key Optional" value={noteForm.engineKey} onChange={(value) => setNoteForm({ ...noteForm, engineKey: value })} />
            <TextArea label="Note Required" value={noteForm.note} onChange={(value) => setNoteForm({ ...noteForm, note: value })} />
            <button type="submit" disabled={actionState.loading}>Add Learning Note</button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function ExecutionGatewayPage() {
  const status = useApi<ExecutionGatewayStatus>(() => getJson(`/api/execution-gateway/status?sellerId=${SELLER_ID}`));
  const attempts = useApi<ApiRows<ExecutionAttempt>>(() => getJson(`/api/execution-gateway/attempts?sellerId=${SELLER_ID}&limit=50`));
  const [actionId, setActionId] = useState("");
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const data = gatewayStatusOf(status.data);
  const rows = executionAttemptsOf(attempts.data);

  async function runGatewayAction(kind: "preview" | "shadow" | "live") {
    const trimmedId = actionId.trim();
    if (!trimmedId) {
      setError("Action ID is required.");
      setMessage("");
      return;
    }
    if (kind === "shadow" && !window.confirm("Run shadow execution? No external action will be executed.")) return;
    if (kind === "live" && !window.confirm("Live execution is blocked in V1. This will only test the block.")) return;
    setProcessing(true);
    setError("");
    setMessage("");
    try {
      const endpoint = kind === "preview" ? "preview" : kind === "shadow" ? "execute-shadow" : "execute-live";
      const response = await postJson<AnyRecord>(`/api/execution-gateway/${endpoint}/${encodeURIComponent(trimmedId)}`, {});
      const nextResult = gatewayActionResultOf(response);
      setResult(nextResult);
      const ok = response.ok !== false;
      setMessage(kind === "live" && !ok ? "Live execution safety block confirmed." : "Execution gateway response received.");
      attempts.reload();
      status.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Execution Gateway" subtitle="Preview and shadow-execute approved actions safely. Live execution is blocked in V1." />
      <SafetyBanner text="Live execution is disabled. Shadow execution only. No external Amazon or Ads changes are made." />
      {status.error ? <ErrorBlock text="Could not load execution gateway status." /> : null}
      {attempts.error ? <ErrorBlock text="Could not load execution attempts." /> : null}
      <div className="stack">
        {status.loading ? <LoadingBlock /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Mode" value={formatEmpty(data.mode ?? "SHADOW")} />
            <MetricTile label="Live Execution Enabled" value={<StatusBadge value={readBoolean(data.liveExecutionEnabled) ? "ENABLED" : "BLOCKED"} />} />
            <MetricTile label="Message" value={formatEmpty(data.message ?? "Live execution blocked in V1")} />
            <MetricTile label="Total Attempts" value={readNumber(readFirst(data, ["totalAttempts", "attemptCount"]))} />
            <MetricTile label="Shadow Completed" value={readNumber(readFirst(data, ["shadowCompleted", "shadowExecutions"]))} />
            <MetricTile label="Live Blocked" value={readNumber(readFirst(data, ["liveBlocked", "liveBlockedCount"]))} />
            <MetricTile label="Failed Attempts" value={readNumber(readFirst(data, ["failedAttempts", "failedCount"]))} />
          </div>
        )}
        <Card title="Action Execution Test">
          <div className="form-grid">
            <TextInput label="Action ID" value={actionId} onChange={setActionId} />
            <div className="button-row gateway-buttons">
              <button type="button" onClick={() => runGatewayAction("preview")} disabled={processing}>Preview Action</button>
              <button type="button" onClick={() => runGatewayAction("shadow")} disabled={processing}>Execute Shadow</button>
              <button type="button" className="danger-button live-block-button" onClick={() => runGatewayAction("live")} disabled={processing}>Try Live Execution</button>
            </div>
          </div>
          <p className="section-note">Live execution remains blocked. The live test only confirms the safety block.</p>
          {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
          {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
          {result ? (
            <div className="detail-grid gateway-result">
              <MetricRow label="Execution Mode" value={formatObjectValue(result.executionMode)} />
              <MetricRow label="External Execution" value={formatObjectValue(result.externalExecution)} />
              <MetricRow label="Message" value={formatObjectValue(result.message)} />
              <MetricRow label="Planned Change" value={formatObjectValue(result.plannedChange)} />
              <MetricRow label="Safety Checks" value={formatObjectValue(result.safetyChecks)} />
              <MetricRow label="Blocked Reason" value={formatObjectValue(result.blockedReason)} />
              <MetricRow label="Result Message" value={formatObjectValue(result.resultMessage)} />
            </div>
          ) : null}
        </Card>
        <Card title="Recent Execution Attempts">
          {attempts.loading ? <LoadingBlock /> : rows.length === 0 ? <EmptyBlock text="No execution attempts yet." /> : (
            <div className="table-wrap command-table">
              <table>
                <thead>
                  <tr>
                    <th>Created At</th>
                    <th>Action ID</th>
                    <th>Action Type</th>
                    <th>Execution Mode</th>
                    <th>Execution Status</th>
                    <th>Actor</th>
                    <th>Blocked Reason</th>
                    <th>Result Message</th>
                    <th>Error Message</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={String(row.id ?? `${row.actionId}-${index}`)}>
                      <td>{formatEmpty(row.createdAt)}</td>
                      <td>{formatShortId(row.actionId)}</td>
                      <td>{formatEmpty(row.actionType)}</td>
                      <td><StatusBadge value={row.executionMode} /></td>
                      <td><StatusBadge value={row.executionStatus} /></td>
                      <td>{formatEmpty(row.actor)}</td>
                      <td className="wrap-cell">{formatEmpty(row.blockedReason)}</td>
                      <td className="wrap-cell">{formatEmpty(row.resultMessage)}</td>
                      <td className="wrap-cell">{formatEmpty(row.errorMessage)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ListingDraftsPage({
  setActiveTab,
  initialSkuFilter,
  onConsumeInitialSkuFilter
}: {
  setActiveTab: (tab: Tab) => void;
  initialSkuFilter?: string | null;
  onConsumeInitialSkuFilter?: () => void;
}) {
  const summary = useApi<ListingDraftSummary>(() => getJson(`/api/listing-drafts/summary?sellerId=${SELLER_ID}`));
  const drafts = useApi<ApiRows<ListingDraft>>(() => getJson(`/api/listing-drafts?sellerId=${SELLER_ID}&limit=100`));
  const [draftType, setDraftType] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  // Arriving here via "Open in Listing Drafts" on the Competitor Benchmark Tool (added 2026-10-15):
  // pre-fill the search box with that SKU, then tell the parent to clear it so a later, ordinary
  // sidebar visit to this page doesn't re-apply a stale filter.
  useEffect(() => {
    if (initialSkuFilter) {
      setQuery(initialSkuFilter);
      onConsumeInitialSkuFilter?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSkuFilter]);
  const [processingId, setProcessingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [messageAt, setMessageAt] = useState("");
  function showMessage(text: string): void {
    setMessage(text);
    setMessageAt(text ? new Date().toISOString() : "");
  }
  function showError(text: string): void {
    setError(text);
    setMessageAt(text ? new Date().toISOString() : "");
  }
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [deleting, setDeleting] = useState(false);
  const data = listingDraftSummaryOf(summary.data);
  const rows = listingDraftRowsOf(drafts.data);
  const filteredRows = rows.filter((row) => {
    const matchesType = draftType === "ALL" || String(row.draftType ?? "") === draftType;
    const matchesStatus = statusFilter === "ALL" || String(row.status ?? "") === statusFilter;
    const searchText = `${row.sku ?? ""} ${row.asin ?? ""} ${row.productName ?? ""}`.toLowerCase();
    return matchesType && matchesStatus && searchText.includes(query.trim().toLowerCase());
  });
  const draftTypeOptions = ["ALL", ...uniqueTextValues(rows.map((row) => row.draftType))];
  const statusOptions = ["ALL", ...uniqueTextValues(rows.map((row) => row.status))];
  const controlsDisabled = processingId !== "" || deleting;
  const selectedCount = selectedIds.size;

  useEffect(() => {
    setSelectedIds((current) => {
      const loadedIds = new Set(filteredRows.map((row) => row.id));
      const next = new Set(Array.from(current).filter((id) => loadedIds.has(id)));
      return next.size === current.size ? current : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredRows]);

  function toggleSelectedRow(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectAllLoaded() {
    setSelectedIds(new Set(filteredRows.map((row) => row.id)));
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  async function generate() {
    setProcessingId("generate");
    showMessage("");
    showError("");
    try {
      await postJson(`/api/listing-drafts/generate?sellerId=${SELLER_ID}`, {});
      showMessage("Listing drafts generated.");
      summary.reload();
      drafts.reload();
    } catch {
      showError("Could not generate listing drafts.");
    } finally {
      setProcessingId("");
    }
  }

  async function createAction(id: string) {
    setProcessingId(id);
    showMessage("");
    showError("");
    try {
      await postJson(`/api/listing-drafts/${encodeURIComponent(id)}/create-action`, {});
      showMessage("Approval action created for listing draft.");
      summary.reload();
      drafts.reload();
    } catch {
      showError("Could not create approval action.");
    } finally {
      setProcessingId("");
    }
  }

  async function deleteSelected() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    const confirmed = window.confirm(
      `Permanently delete ${ids.length} selected draft${ids.length === 1 ? "" : "s"}? ` +
      "This removes the draft record(s) entirely and cannot be undone. Any already-approved or " +
      "already-sent action stays intact in the Approval Center either way -- this only removes " +
      "the draft content record itself."
    );
    if (!confirmed) return;

    setDeleting(true);
    showMessage("");
    showError("");
    try {
      const chunks = chunkIds(ids, 200);
      let deletedTotal = 0;
      let skippedTotal = 0;
      for (const chunk of chunks) {
        const response = await postJson<BatchActionResult>("/api/listing-drafts/batch/delete", {
          sellerId: SELLER_ID,
          ids: chunk
        });
        const counts = batchCountsOf(response);
        deletedTotal += counts.updatedCount;
        skippedTotal += counts.skippedCount;
      }
      setSelectedIds(new Set());
      showMessage(`Batch delete finished. Deleted ${deletedTotal}, skipped ${skippedTotal}.`);
      summary.reload();
      drafts.reload();
    } catch {
      showError("Could not batch delete listing drafts.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Listing Optimization Drafts" subtitle="Review deterministic title, bullet, backend keyword, and description drafts before approval." />
      <SafetyBanner text="Drafts only. No Amazon listing update is executed." />
      {summary.error ? <ErrorBlock text="Could not load listing draft summary." /> : null}
      {drafts.error ? <ErrorBlock text="Could not load listing drafts." /> : null}
      <div className="stack">
        {summary.loading ? <LoadingBlock /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Total Drafts" value={readNumber(readFirst(data, ["totalDrafts", "total"]))} />
            <MetricTile label="Drafted" value={readNumber(readFirst(data, ["drafted", "draftedCount"]))} />
            <MetricTile label="Action Created" value={readNumber(readFirst(data, ["actionCreated", "actionCreatedCount"]))} />
            <MetricTile label="Approved" value={readNumber(readFirst(data, ["approved", "approvedCount"]))} />
            <MetricTile label="Rejected" value={readNumber(readFirst(data, ["rejected", "rejectedCount"]))} />
            <MetricTile label="Title Drafts" value={readNumber(readFirst(data, ["titleDrafts", "titleCount"]))} />
            <MetricTile label="Bullet Drafts" value={readNumber(readFirst(data, ["bulletDrafts", "bulletCount"]))} />
            <MetricTile label="Backend Keyword Drafts" value={readNumber(readFirst(data, ["backendKeywordDrafts", "backendKeywordCount"]))} />
            <MetricTile label="Description Drafts" value={readNumber(readFirst(data, ["descriptionDrafts", "descriptionCount"]))} />
          </div>
        )}
        <div className="button-row">
          <button type="button" onClick={generate} disabled={processingId !== ""}>Generate Listing Drafts</button>
          <button type="button" className="secondary" onClick={() => { summary.reload(); drafts.reload(); }}>Refresh Drafts</button>
          {message ? (
            <span className="save-message">
              {message} {messageAt ? <span className="save-message-timestamp">({formatLocalDateTime(messageAt)})</span> : null}
            </span>
          ) : null}
          {error ? (
            <span className="save-error">
              {error} {messageAt ? <span className="save-message-timestamp">({formatLocalDateTime(messageAt)})</span> : null}
            </span>
          ) : null}
        </div>
        <Card title="Drafts">
          <div className="form-grid filters-grid">
            <SelectField label="Draft Type" value={draftType} options={draftTypeOptions} onChange={setDraftType} />
            <SelectField label="Status" value={statusFilter} options={statusOptions} onChange={setStatusFilter} />
            <TextInput label="SKU or ASIN Search" value={query} onChange={setQuery} />
          </div>
          {filteredRows.length > 0 ? (
            <div className="button-row compact">
              <button type="button" className="secondary" onClick={selectAllLoaded} disabled={controlsDisabled || filteredRows.length === 0}>
                Select All Loaded ({filteredRows.length})
              </button>
              <button type="button" className="secondary" onClick={clearSelection} disabled={controlsDisabled || selectedCount === 0}>
                Clear Selection
              </button>
              {selectedCount > 0 ? (
                <button type="button" className="danger-button" onClick={deleteSelected} disabled={controlsDisabled}>
                  {deleting ? "Deleting..." : `Delete Selected (${selectedCount})`}
                </button>
              ) : null}
            </div>
          ) : null}
          {drafts.loading ? <LoadingBlock /> : filteredRows.length === 0 ? <EmptyBlock text="No listing drafts match these filters." /> : (
            <div className="card-list command-card-list">
              {filteredRows.map((row) => (
                <article className={`item-card command-item-card ${selectedIds.has(row.id) ? "selected" : ""}`} key={row.id}>
                  <div className="item-top">
                    <label className="batch-checkbox" aria-label={`Select draft ${formatShortId(row.id)}`}>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(row.id)}
                        onChange={() => toggleSelectedRow(row.id)}
                        disabled={controlsDisabled}
                      />
                    </label>
                    <ProductThumb product={row} className="action-ledger-thumb" variant="small" />
                    <strong>{formatEmpty(row.productName ?? row.sku ?? row.asin)}</strong>
                    <StatusBadge value={row.status ?? "DRAFTED"} />
                  </div>
                  <div className="badge-row">
                    <StatusBadge value={row.draftType} />
                    <StatusBadge value={row.confidenceLabel} />
                    <StatusBadge value={row.riskLevel} />
                  </div>
                  <div className="detail-grid">
                    <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                    <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                    <MetricRow label="Action ID" value={formatShortId(row.actionId)} />
                    <MetricRow label="Created" value={formatLocalDateTime(row.createdAt)} />
                  </div>
                  <TextDiffBlock current={row.currentValue} proposed={row.proposedValue} reason={row.reason} />
                  <div className="button-row compact">
                    {row.actionId ? (
                      <button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>Open Approval Center</button>
                    ) : (
                      <button type="button" onClick={() => createAction(row.id)} disabled={processingId === row.id}>Create Approval Action</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function CreativeRecommendationsPage({ setActiveTab }: { setActiveTab: (tab: Tab) => void }) {
  const summary = useApi<CreativeRecommendationSummary>(() => getJson(`/api/creative-recommendations/summary?sellerId=${SELLER_ID}`));
  const recommendations = useApi<ApiRows<CreativeRecommendation>>(() => getJson(`/api/creative-recommendations?sellerId=${SELLER_ID}&limit=100`));
  const [recommendationType, setRecommendationType] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const data = creativeSummaryOf(summary.data);
  const rows = creativeRecommendationRowsOf(recommendations.data);
  const filteredRows = rows.filter((row) => {
    const matchesType = recommendationType === "ALL" || String(row.recommendationType ?? "") === recommendationType;
    const matchesStatus = statusFilter === "ALL" || String(row.status ?? "") === statusFilter;
    const searchText = `${row.sku ?? ""} ${row.asin ?? ""} ${row.productName ?? ""}`.toLowerCase();
    return matchesType && matchesStatus && searchText.includes(query.trim().toLowerCase());
  });
  const typeOptions = ["ALL", ...uniqueTextValues(rows.map((row) => row.recommendationType))];
  const statusOptions = ["ALL", ...uniqueTextValues(rows.map((row) => row.status))];

  async function generate() {
    setProcessingId("generate");
    setMessage("");
    setError("");
    try {
      await postJson(`/api/creative-recommendations/generate?sellerId=${SELLER_ID}`, {});
      setMessage("Image + A+ recommendations generated.");
      summary.reload();
      recommendations.reload();
    } catch {
      setError("Could not generate creative recommendations.");
    } finally {
      setProcessingId("");
    }
  }

  async function createAction(id: string) {
    setProcessingId(id);
    setMessage("");
    setError("");
    try {
      await postJson(`/api/creative-recommendations/${encodeURIComponent(id)}/create-action`, {});
      setMessage("Approval action created for recommendation.");
      summary.reload();
      recommendations.reload();
    } catch {
      setError("Could not create approval action.");
    } finally {
      setProcessingId("");
    }
  }

  return (
    <div className="page">
      <PageHeader title="Image + A+ Recommendations" subtitle="Review image, infographic, lifestyle, size chart, A+, and brand story recommendations." />
      <SafetyBanner text="Recommendations only. No image upload or A+ content update is executed." />
      {summary.error ? <ErrorBlock text="Could not load creative recommendation summary." /> : null}
      {recommendations.error ? <ErrorBlock text="Could not load creative recommendations." /> : null}
      <div className="stack">
        {summary.loading ? <LoadingBlock /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Total Recommendations" value={readNumber(readFirst(data, ["totalRecommendations", "total"]))} />
            <MetricTile label="Drafted" value={readNumber(readFirst(data, ["drafted", "draftedCount"]))} />
            <MetricTile label="Action Created" value={readNumber(readFirst(data, ["actionCreated", "actionCreatedCount"]))} />
            <MetricTile label="Main Image Reviews" value={readNumber(readFirst(data, ["mainImageReviews", "mainImageCount"]))} />
            <MetricTile label="Infographic Reviews" value={readNumber(readFirst(data, ["infographicReviews", "infographicCount"]))} />
            <MetricTile label="Lifestyle Reviews" value={readNumber(readFirst(data, ["lifestyleReviews", "lifestyleCount"]))} />
            <MetricTile label="Size Chart Reviews" value={readNumber(readFirst(data, ["sizeChartReviews", "sizeChartCount"]))} />
            <MetricTile label="A+ Content Reviews" value={readNumber(readFirst(data, ["aplusContentReviews", "aPlusContentReviews", "aplusCount"]))} />
            <MetricTile label="Brand Story Reviews" value={readNumber(readFirst(data, ["brandStoryReviews", "brandStoryCount"]))} />
          </div>
        )}
        <div className="button-row">
          <button type="button" onClick={generate} disabled={processingId !== ""}>Generate Image + A+ Recommendations</button>
          <button type="button" className="secondary" onClick={() => { summary.reload(); recommendations.reload(); }}>Refresh Recommendations</button>
          {message ? <span className="save-message">{message}</span> : null}
          {error ? <span className="save-error">{error}</span> : null}
        </div>
        <Card title="Recommendations">
          <div className="form-grid filters-grid">
            <SelectField label="Recommendation Type" value={recommendationType} options={typeOptions} onChange={setRecommendationType} />
            <SelectField label="Status" value={statusFilter} options={statusOptions} onChange={setStatusFilter} />
            <TextInput label="SKU or ASIN Search" value={query} onChange={setQuery} />
          </div>
          {recommendations.loading ? <LoadingBlock /> : filteredRows.length === 0 ? <EmptyBlock text="No creative recommendations match these filters." /> : (
            <div className="card-list command-card-list">
              {filteredRows.map((row) => (
                <article className="item-card command-item-card" key={row.id}>
                  <div className="item-top">
                    <strong>{formatEmpty(row.title ?? row.productName ?? row.sku ?? row.asin)}</strong>
                    <StatusBadge value={row.status ?? "DRAFTED"} />
                  </div>
                  <div className="badge-row">
                    <StatusBadge value={row.recommendationType} />
                    <StatusBadge value={row.confidenceLabel} />
                    <StatusBadge value={row.riskLevel} />
                  </div>
                  <div className="detail-grid">
                    <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                    <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                    <MetricRow label="Product" value={formatEmpty(row.productName)} />
                    <MetricRow label="Action ID" value={formatShortId(row.actionId)} />
                  </div>
                  <p className="long-text">{formatEmpty(row.summary)}</p>
                  <MetricRow label="Recommended Action" value={formatEmpty(row.recommendedAction)} />
                  <div className="button-row compact">
                    {row.actionId ? (
                      <button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>Open Approval Center</button>
                    ) : (
                      <button type="button" onClick={() => createAction(row.id)} disabled={processingId === row.id}>Create Approval Action</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function learningSummaryOf(value: unknown): LearningSummary {
  const root = recordOf(value);
  return recordOf(root.summary ?? root.data ?? root.result ?? root) as LearningSummary;
}

function learningEventsOf(value: unknown): LearningEvent[] {
  return firstRecordRows<LearningEvent>(value, recordOf(value).events, recordOf(value).learningEvents);
}

function learningEngineRows(value: unknown): LearningEngineSummary[] {
  return firstRecordRows<LearningEngineSummary>(value);
}

function LearningEngineSection({ title, rows, mode }: { title: string; rows: LearningEngineSummary[]; mode: "useful" | "weak" }) {
  return (
    <Card title={title}>
      {rows.length === 0 ? <EmptyBlock text={`No ${title.toLowerCase()} yet.`} /> : (
        <div className="card-list command-card-list">
          {rows.map((row, index) => (
            <article className="item-card compact-card" key={String(row.engineKey ?? index)}>
              <div className="item-top">
                <strong>{formatEmpty(row.engineKey)}</strong>
                <StatusBadge value={mode === "useful" ? "USEFUL" : "WATCH"} />
              </div>
              <div className="detail-grid">
                <MetricRow label="Usefulness Score" value={formatEmpty(row.usefulnessScore)} />
                <MetricRow label="Confidence Score" value={formatEmpty(row.confidenceScore)} />
                {mode === "useful" ? (
                  <>
                    <MetricRow label="Approved" value={formatEmpty(row.approvedCount)} />
                    <MetricRow label="Completed" value={formatEmpty(row.completedCount)} />
                    <MetricRow label="Rejected" value={formatEmpty(row.rejectedCount)} />
                  </>
                ) : (
                  <>
                    <MetricRow label="Failed Count" value={formatEmpty(row.failedCount)} />
                    <MetricRow label="Rejected Count" value={formatEmpty(row.rejectedCount)} />
                    <MetricRow label="No Action Count" value={formatEmpty(row.noActionCount)} />
                  </>
                )}
                <MetricRow label="Last Event At" value={formatEmpty(row.lastEventAt)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

function gatewayStatusOf(value: unknown): ExecutionGatewayStatus {
  const root = recordOf(value);
  return recordOf(root.status ?? root.summary ?? root.data ?? root.result ?? root) as ExecutionGatewayStatus;
}

function executionAttemptsOf(value: unknown): ExecutionAttempt[] {
  return firstRecordRows<ExecutionAttempt>(value, recordOf(value).attempts, recordOf(value).executionAttempts);
}

function gatewayActionResultOf(value: unknown): AnyRecord {
  const root = recordOf(value);
  return recordOf(root.result ?? root.execution ?? root.preview ?? root.data ?? root);
}

function listingDraftSummaryOf(value: unknown): ListingDraftSummary {
  const root = recordOf(value);
  return recordOf(root.summary ?? root.data ?? root.result ?? root) as ListingDraftSummary;
}

function listingDraftRowsOf(value: unknown): ListingDraft[] {
  return firstRecordRows<ListingDraft>(value, recordOf(value).drafts, recordOf(value).listingDrafts);
}

function creativeSummaryOf(value: unknown): CreativeRecommendationSummary {
  const root = recordOf(value);
  return recordOf(root.summary ?? root.data ?? root.result ?? root) as CreativeRecommendationSummary;
}

function creativeRecommendationRowsOf(value: unknown): CreativeRecommendation[] {
  return firstRecordRows<CreativeRecommendation>(value, recordOf(value).recommendations, recordOf(value).creativeRecommendations);
}

function safetyControlStatusOf(value: unknown): SafetyControlStatus {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.safetyControl ?? root.safety ?? data.safetyControl ?? result.safetyControl ?? data.status ?? result.status ?? root) as SafetyControlStatus;
}

function safetyAuditRowsOf(value: unknown): SafetyAuditEvent[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  return firstRecordRows<SafetyAuditEvent>(value, root.auditEvents, root.events, data.auditEvents, data.events);
}

function alertSummaryOf(value: unknown): AlertSummary {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.summary ?? root.alertSummary ?? data.summary ?? result.summary ?? root) as AlertSummary;
}

function alertRowsOf(value: unknown): AlertEvent[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<AlertEvent>(value, root.events, root.alerts, data.events, data.alerts, result.events, result.alerts);
}

function experimentSummaryOf(value: unknown): ExperimentSummary {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.summary ?? root.experimentSummary ?? data.summary ?? result.summary ?? root) as ExperimentSummary;
}

function experimentRowsOf(value: unknown): Experiment[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<Experiment>(value, root.experiments, root.items, data.experiments, data.items, result.experiments, result.items);
}

function dataFreshnessSummaryOf(value: unknown): DataFreshnessSummary {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.summary ?? root.dataFreshness ?? data.summary ?? result.summary ?? root) as DataFreshnessSummary;
}

function dataFreshnessRowsOf(value: unknown): DataFreshnessRow[] {
  const root = recordOf(value);
  const summary = recordOf(root.summary);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<DataFreshnessRow>(
    value,
    root.rows,
    root.sources,
    root.dataSources,
    summary.rows,
    summary.sources,
    data.rows,
    data.sources,
    data.dataSources,
    result.rows,
    result.sources
  );
}

function aiGatewayStatusOf(value: unknown): AiGatewayStatus {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.status ?? root.aiGatewayStatus ?? data.status ?? result.status ?? root) as AiGatewayStatus;
}

function aiCostSummaryOf(value: unknown): AiCostSummary {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.summary ?? root.costSummary ?? data.summary ?? result.summary ?? root) as AiCostSummary;
}

function aiCostEstimateOf(value: unknown): AiCostEstimate {
  const root = recordOf(value);
  return recordOf(root.estimate ?? root.result ?? root.data ?? root) as AiCostEstimate;
}

function aiLedgerRowsOf(value: unknown): AiLedgerRow[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<AiLedgerRow>(value, root.ledger, root.rows, data.ledger, data.rows, result.ledger, result.rows);
}

function productionHealthSummaryOf(value: unknown): ProductionHealthSummary {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.summary ?? root.health ?? data.summary ?? result.summary ?? root) as ProductionHealthSummary;
}

function productionHealthModulesOf(value: unknown): ProductionHealthModule[] {
  const root = recordOf(value);
  const summary = recordOf(root.summary);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<ProductionHealthModule>(root.modules, summary.modules, data.modules, result.modules);
}

function ListTextCard({ title, rows, emptyText }: { title: string; rows: unknown[]; emptyText: string }) {
  return (
    <Card title={title}>
      {rows.length === 0 ? <EmptyBlock text={emptyText} /> : (
        <ul className="clean-list">
          {rows.map((row, index) => <li key={index}>{formatDailyListItem(row)}</li>)}
        </ul>
      )}
    </Card>
  );
}

function uniqueTextValues(values: unknown[]): string[] {
  return Array.from(new Set(values.map((value) => String(value ?? "").trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

function TextDiffBlock({ current, proposed, reason }: { current: unknown; proposed: unknown; reason: unknown }) {
  return (
    <div className="text-diff">
      <div>
        <span>Current Value</span>
        <p>{formatEmpty(current)}</p>
      </div>
      <div>
        <span>Proposed Value</span>
        <p>{formatEmpty(proposed)}</p>
      </div>
      <div>
        <span>Reason</span>
        <p>{formatEmpty(reason)}</p>
      </div>
    </div>
  );
}

function SettingsPage() {
  const settings = useApi<AnyRecord>(() => getJson(`/api/automation-settings?sellerId=${SELLER_ID}`));
  const current = recordOf(settings.data?.settings);
  const [form, setForm] = useState({
    mode: "SHADOW",
    maxDailyRecommendations: "10",
    targetAcosDefault: "35",
    minProfitLowPrice: "60",
    minProfitMidPrice: "110",
    shadowModeDays: "60",
    notes: ""
  });

  useEffect(() => {
    if (!settings.data) return;
    const next = recordOf(settings.data.settings);
    setForm({
      mode: String(next.mode ?? "SHADOW"),
      maxDailyRecommendations: String(next.maxDailyRecommendations ?? 10),
      targetAcosDefault: String(next.targetAcosDefault ?? 35),
      minProfitLowPrice: String(next.minProfitLowPrice ?? 60),
      minProfitMidPrice: String(next.minProfitMidPrice ?? 110),
      shadowModeDays: String(next.shadowModeDays ?? 60),
      notes: String(next.notes ?? "")
    });
  }, [settings.data]);

  async function save(event: FormEvent) {
    event.preventDefault();
    await putJson("/api/automation-settings", {
      sellerId: SELLER_ID,
      mode: form.mode,
      maxDailyRecommendations: asInputNumber(form.maxDailyRecommendations),
      targetAcosDefault: asInputNumber(form.targetAcosDefault),
      minProfitLowPrice: asInputNumber(form.minProfitLowPrice),
      minProfitMidPrice: asInputNumber(form.minProfitMidPrice),
      shadowModeDays: asInputNumber(form.shadowModeDays),
      notes: form.notes
    });
    settings.reload();
  }

  async function reset() {
    await postJson(`/api/automation-settings/reset?sellerId=${SELLER_ID}`, {});
    settings.reload();
  }

  return (
    <div className="page">
      <PageHeader title="Settings" subtitle="V1 keeps risky Amazon execution disabled." />
      {settings.loading ? <LoadingBlock /> : settings.error ? <ErrorBlock /> : (
        <>
          <RulesCard />
          <SafetyCard />
          <Card title="Current Safety Settings">
            <div className="detail-grid">
              <MetricRow label="Mode" value={<StatusBadge value={current.mode} />} />
              <MetricRow label="Max Daily Recommendations" value={formatEmpty(current.maxDailyRecommendations)} />
              <MetricRow label="Target ACOS Default" value={formatPercent(current.targetAcosDefault)} />
              <MetricRow label="Min Profit Low Price" value={formatMoney(current.minProfitLowPrice)} />
              <MetricRow label="Min Profit Mid Price" value={formatMoney(current.minProfitMidPrice)} />
              <MetricRow label="Approval Required For Tier 2" value={current.approvalRequiredForTier2 ? "Required" : "—"} />
              <MetricRow label="Approval Required For Tier 3" value={current.approvalRequiredForTier3 ? "Required" : "—"} />
              <MetricRow label="Shadow Mode Days" value={formatEmpty(current.shadowModeDays)} />
              {["allowAutoNegative", "allowAutoBidChange", "allowAutoBudgetChange", "allowAutoKeywordAdd", "allowAutoProductTargetAdd", "allowAutoListingChange", "allowAutoPriceChange"].map((key) => (
                <MetricRow key={key} label={labelize(key)} value={<StatusBadge value="OFF" />} />
              ))}
            </div>
          </Card>
          <Card title="Edit Safe Settings">
            <form className="form-grid" onSubmit={save}>
              <SelectField label="Mode" value={form.mode} options={["SHADOW", "APPROVAL", "AUTO_LATER"]} onChange={(value) => setForm({ ...form, mode: value })} />
              <TextInput label="Max Daily Recommendations" type="number" value={form.maxDailyRecommendations} onChange={(value) => setForm({ ...form, maxDailyRecommendations: value })} />
              <TextInput label="Target ACOS Default" type="number" value={form.targetAcosDefault} onChange={(value) => setForm({ ...form, targetAcosDefault: value })} />
              <TextInput label="Min Profit Low Price" type="number" value={form.minProfitLowPrice} onChange={(value) => setForm({ ...form, minProfitLowPrice: value })} />
              <TextInput label="Min Profit Mid Price" type="number" value={form.minProfitMidPrice} onChange={(value) => setForm({ ...form, minProfitMidPrice: value })} />
              <TextInput label="Shadow Mode Days" type="number" value={form.shadowModeDays} onChange={(value) => setForm({ ...form, shadowModeDays: value })} />
              <TextArea label="Notes" value={form.notes} onChange={(value) => setForm({ ...form, notes: value })} />
              <div className="button-row">
                <button type="submit">Save Settings</button>
                <button type="button" className="secondary" onClick={reset}>Reset</button>
              </div>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}

function hardeningSummaryOf<T extends AnyRecord>(value: unknown): T {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.summary ?? data.summary ?? result.summary ?? root.health ?? root.latest ?? root.data ?? root.result ?? root) as T;
}

function qaSmokeLatestOf(value: unknown): QaSmokeLatest {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(root.latestRun ?? data.latestRun ?? result.latestRun ?? root.latest ?? data.latest ?? result.latest ?? root) as QaSmokeLatest;
}

function hardeningResultOf(value: unknown): AnyRecord {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return recordOf(
    root.preview ??
      root.execution ??
      root.rollback ??
      root.run ??
      root.latestRun ??
      data.preview ??
      result.preview ??
      data.execution ??
      result.execution ??
      data.rollback ??
      result.rollback ??
      data.run ??
      result.run ??
      data.latestRun ??
      result.latestRun ??
      root.result ??
      root.data ??
      root
  );
}

function hardeningRowsOf<T extends AnyRecord>(value: unknown, ...sources: unknown[]): T[] {
  const root = recordOf(value);
  const data = recordOf(root.data);
  const result = recordOf(root.result);
  return firstRecordRows<T>(
    ...sources,
    root.events,
    root.latestEvents,
    root.snapshots,
    root.latestSnapshots,
    root.actions,
    root.readyActions,
    root.latestReadyActions,
    root.runs,
    root.latestRuns,
    root.checks,
    root.rows,
    root.items,
    data.events,
    data.latestEvents,
    data.snapshots,
    data.latestSnapshots,
    data.actions,
    data.readyActions,
    data.latestReadyActions,
    data.runs,
    data.latestRuns,
    data.checks,
    data.rows,
    result.events,
    result.latestEvents,
    result.snapshots,
    result.latestSnapshots,
    result.actions,
    result.readyActions,
    result.latestReadyActions,
    result.runs,
    result.latestRuns,
    result.checks,
    result.rows,
    value
  );
}

function responseWasBlocked(value: unknown): boolean {
  const root = recordOf(value);
  const result = hardeningResultOf(value);
  return root.ok === false || result.ok === false || normalizeState(result.status).includes("BLOCK");
}

function actionIdOf(row: AnyRecord): string {
  return String(row.actionId ?? row.id ?? "").trim();
}

function snapshotIdOf(row: RollbackSnapshot): string {
  return String(row.snapshotId ?? row.id ?? "").trim();
}

function SeverityBadge({ value }: { value: unknown }) {
  const label = normalizeState(value || "INFO");
  const tone = label === "INFO" ? "good" : label === "WARNING" || label === "WARN" ? "watch" : label === "ERROR" || label === "CRITICAL" ? "risk" : "neutral";
  return <Badge tone={tone}>{label}</Badge>;
}

function ResultPanel({ title, result }: { title: string; result: AnyRecord | null }) {
  if (!result) return null;
  return (
    <Card title={title}>
      <div className="detail-grid">
        {Object.entries(result).slice(0, 12).map(([key, value]) => (
          <MetricRow key={key} label={labelize(key)} value={typeof value === "object" ? <JsonSnippet value={value} /> : formatObjectValue(value)} />
        ))}
      </div>
    </Card>
  );
}

function ActivityLogsPage() {
  const summary = useApi<ActivityLogSummary>(() => activityLogsApi.summary(SELLER_ID));
  const events = useApi<ApiRows<ActivityLogEvent>>(() => activityLogsApi.events(SELLER_ID, 100));
  const data = hardeningSummaryOf<ActivityLogSummary>(summary.data);
  const rows = hardeningRowsOf<ActivityLogEvent>(events.data);
  const [severity, setSeverity] = useState("All");
  const [category, setCategory] = useState("All");
  const [module, setModule] = useState("All");
  const [eventType, setEventType] = useState("All");
  const [search, setSearch] = useState("");
  const filteredRows = rows.filter((row) => {
    const haystack = [row.title, row.message, row.sku, row.asin, row.actionId].map((value) => String(value ?? "").toLowerCase()).join(" ");
    return (severity === "All" || normalizeState(row.severity) === severity) &&
      (category === "All" || String(row.eventCategory ?? "") === category) &&
      (module === "All" || String(row.sourceModule ?? "") === module) &&
      (eventType === "All" || String(row.eventType ?? "") === eventType) &&
      (!search.trim() || haystack.includes(search.trim().toLowerCase()));
  });
  const refresh = () => {
    summary.reload();
    events.reload();
  };

  return (
    <div className="page">
      <PageHeader title="Activity Logs" subtitle="Founder-visible system timeline for approvals, engines, execution, alerts, maintenance, and QA." />
      <SafetyBanner text="Activity logs are internal only. No external action is executed." />
      <div className="stack">
        <div className="button-row"><button type="button" onClick={refresh}>Refresh</button></div>
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load activity log summary." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Total Events" value={summaryNumber(data, ["totalEvents", "total"], rows.length)} />
            <MetricTile label="Info Count" value={summaryNumber(data, ["infoCount"], rows.filter((row) => normalizeState(row.severity) === "INFO").length)} />
            <MetricTile label="Warning Count" value={summaryNumber(data, ["warningCount", "warnCount"], rows.filter((row) => ["WARNING", "WARN"].includes(normalizeState(row.severity))).length)} />
            <MetricTile label="Error Count" value={summaryNumber(data, ["errorCount"], rows.filter((row) => normalizeState(row.severity) === "ERROR").length)} />
            <MetricTile label="Critical Count" value={summaryNumber(data, ["criticalCount"], rows.filter((row) => normalizeState(row.severity) === "CRITICAL").length)} />
            <MetricTile label="Today Events" value={summaryNumber(data, ["todayEvents", "eventsToday"], 0)} />
          </div>
        )}
        <Card title="Latest Events">
          <div className="form-grid filters-grid">
            <SelectField label="Severity" value={severity} options={["All", ...uniqueTextValues(rows.map((row) => normalizeState(row.severity || "INFO")))]} onChange={setSeverity} />
            <SelectField label="Event Category" value={category} options={["All", ...uniqueTextValues(rows.map((row) => row.eventCategory))]} onChange={setCategory} />
            <SelectField label="Source Module" value={module} options={["All", ...uniqueTextValues(rows.map((row) => row.sourceModule))]} onChange={setModule} />
            <SelectField label="Event Type" value={eventType} options={["All", ...uniqueTextValues(rows.map((row) => row.eventType))]} onChange={setEventType} />
            <TextInput label="Search" value={search} onChange={setSearch} />
          </div>
          {events.loading ? <LoadingBlock /> : events.error ? <ErrorBlock text="Could not load activity log events." /> : filteredRows.length === 0 ? <EmptyBlock text="No activity events match these filters." /> : (
            <div className="card-list command-card-list">
              {filteredRows.map((row, index) => (
                <article className="item-card command-item-card" key={String(row.id ?? `${row.eventType}-${index}`)}>
                  <div className="item-top">
                    <strong>{formatEmpty(row.title ?? row.eventType)}</strong>
                    <SeverityBadge value={row.severity} />
                  </div>
                  <p className="long-text">{formatEmpty(row.message)}</p>
                  <div className="detail-grid">
                    <MetricRow label="Created At" value={formatLocalDateTime(row.createdAt)} />
                    <MetricRow label="Category" value={formatEmpty(row.eventCategory)} />
                    <MetricRow label="Event Type" value={formatEmpty(row.eventType)} />
                    <MetricRow label="Actor" value={formatEmpty(row.actor)} />
                    <MetricRow label="Source Module" value={formatEmpty(row.sourceModule)} />
                    <MetricRow label="Entity Type" value={formatEmpty(row.entityType)} />
                    <MetricRow label="Entity ID" value={formatEmpty(row.entityId)} />
                    <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                    <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                    <MetricRow label="Action ID" value={formatShortId(row.actionId)} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

const LIVE_EXECUTE_CONFIRM_TEXT = "EXECUTE LIVE APPROVED ACTION";
const guardrailActions = [
  "LIVE_PPC_EXECUTION",
  "LIVE_LISTING_EXECUTION",
  "LIVE_ROLLBACK_EXECUTION",
  "AI_GENERATE",
  "NOTIFICATION_SEND",
  "SAFETY_SETTING_UPDATE"
];

function liveExecutionStatusOf(value: unknown): LiveExecutionStatus {
  return hardeningSummaryOf<LiveExecutionStatus>(value);
}

function liveExecutionRunsOf(value: unknown): LiveExecutionRun[] {
  return hardeningRowsOf<LiveExecutionRun>(value);
}

function launchGateSummaryOf(value: unknown): LaunchGateSummary {
  return hardeningSummaryOf<LaunchGateSummary>(value);
}

function launchGateChecksOf(value: unknown): LaunchGateCheck[] {
  const data = launchGateSummaryOf(value);
  return hardeningRowsOf<LaunchGateCheck>(value, data.checks);
}

function launchChecklistSummaryOf(value: unknown): LaunchChecklistSummary {
  return hardeningSummaryOf<LaunchChecklistSummary>(value);
}

function launchChecklistItemsOf(value: unknown): LaunchChecklistItem[] {
  const data = launchChecklistSummaryOf(value);
  return hardeningRowsOf<LaunchChecklistItem>(value, data.items, data.checklist);
}

function schedulerSummaryOf(value: unknown): SchedulerSummary {
  return hardeningSummaryOf<SchedulerSummary>(value);
}

function schedulerJobsOf(value: unknown): SchedulerJob[] {
  return hardeningRowsOf<SchedulerJob>(value);
}

function notificationSummaryOf(value: unknown): NotificationSummary {
  return hardeningSummaryOf<NotificationSummary>(value);
}

function notificationSettingsOf(value: unknown): NotificationSettings {
  return hardeningSummaryOf<NotificationSettings>(value);
}

function notificationMessagesOf(value: unknown): NotificationMessage[] {
  return hardeningRowsOf<NotificationMessage>(value);
}

function securityGuardrailSummaryOf(value: unknown): SecurityGuardrailSummary {
  return hardeningSummaryOf<SecurityGuardrailSummary>(value);
}

function securityAuditEventsOf(value: unknown): SecurityAuditEvent[] {
  return hardeningRowsOf<SecurityAuditEvent>(value);
}

function blockedOutcomeMessage(value: unknown, fallback: string): string {
  return responseWasBlocked(value) ? fallback : "Backend response received.";
}

function LiveExecutionPage() {
  const status = useApi<LiveExecutionStatus>(() => liveExecutionApi.status(SELLER_ID));
  const runs = useApi<ApiRows<LiveExecutionRun>>(() => liveExecutionApi.runs(SELLER_ID, 100));
  const data = liveExecutionStatusOf(status.data);
  const rows = liveExecutionRunsOf(runs.data);
  const [actionId, setActionId] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [actionTypeFilter, setActionTypeFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [processing, setProcessing] = useState("");
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const liveEligible = readBoolean(readFirst(data, ["liveExecutionEnabled", "settings.liveExecutionEnabled"]));
  const filteredRows = rows.filter((row) => {
    const rowStatus = String(row.liveStatus ?? row.dryRunStatus ?? "UNKNOWN");
    const haystack = `${row.sku ?? ""} ${row.asin ?? ""}`.toLowerCase();
    return (domainFilter === "All" || String(row.executionDomain ?? "UNKNOWN") === domainFilter) &&
      (statusFilter === "All" || rowStatus === statusFilter) &&
      (actionTypeFilter === "All" || String(row.actionType ?? "UNKNOWN") === actionTypeFilter) &&
      (!search.trim() || haystack.includes(search.trim().toLowerCase()));
  });

  async function runAction(kind: "preflight" | "dry-run" | "live") {
    const id = actionId.trim();
    if (!id) {
      setError("Action ID is required.");
      setMessage("");
      return;
    }
    if (kind === "live") {
      if (confirmText.trim() !== LIVE_EXECUTE_CONFIRM_TEXT) {
        setError(`Exact confirm text required: ${LIVE_EXECUTE_CONFIRM_TEXT}`);
        setMessage("");
        return;
      }
      if (!window.confirm("This can change the Amazon account if all gates pass. Continue only for an approved controlled test.")) return;
    }
    setProcessing(kind);
    setError("");
    setMessage("");
    try {
      const response = kind === "preflight"
        ? await liveExecutionApi.preflight(id)
        : kind === "dry-run"
          ? await liveExecutionApi.dryRun(id)
          : await liveExecutionApi.executeLive(id, { sellerId: SELLER_ID, actor: "founder", confirmText: LIVE_EXECUTE_CONFIRM_TEXT });
      setResult(hardeningResultOf(response));
      setMessage(kind === "live" ? blockedOutcomeMessage(response, "Live execution blocked safely.") : "Live execution check response received.");
      status.reload();
      runs.reload();
    } catch (requestError) {
      const sanitized = sanitizeActionError(requestError);
      const safeBlock = kind === "live" && ["BLOCK", "LOCK", "DISABLED", "NOT ELIGIBLE", "GATE"].some((term) => normalizeState(sanitized).includes(term));
      if (safeBlock) {
        setMessage("Live execution blocked safely.");
        setError("");
      } else {
        setError(sanitized);
      }
    } finally {
      setProcessing("");
    }
  }

  return (
    <div className="page">
      <PageHeader title="Controlled Live Execution Center" subtitle="Run preflight, dry-run, and tightly gated live execution for approved Amazon PPC/listing actions." />
      <SafetyBanner text="Live execution is locked unless Safety Control, QA Smoke, Production Health, Rollback, Dry Run, and explicit founder confirmation all pass." />
      <div className="stack">
        {status.loading ? <LoadingBlock /> : status.error ? <ErrorBlock text="Could not load live execution status." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Mode" value={<StatusBadge value={readFirst(data, ["mode"]) ?? "LOCKED"} />} />
            <MetricTile label="Live Execution Enabled" value={<StatusBadge value={liveEligible ? "ELIGIBLE" : "LOCKED"} />} />
            <MetricTile label="PPC Live Execution Enabled" value={<StatusBadge value={readBoolean(readFirst(data, ["ppcLiveExecutionEnabled", "ppcLiveExecution"])) ? "ELIGIBLE" : "LOCKED"} />} />
            <MetricTile label="Listing Live Execution Enabled" value={<StatusBadge value={readBoolean(readFirst(data, ["listingLiveExecutionEnabled", "listingLiveExecution"])) ? "ELIGIBLE" : "LOCKED"} />} />
            <MetricTile label="AI Calls Enabled" value={<StatusBadge value={readBoolean(readFirst(data, ["aiCallsEnabled"])) ? "ENABLED" : "DISABLED"} />} />
            <MetricTile label="Message" value={formatEmpty(readFirst(data, ["message"]) ?? "Live execution is locked.")} />
            <MetricTile label="Total Live Runs" value={summaryNumber(data, ["totalLiveRuns"], rows.length)} />
            <MetricTile label="Dry Runs" value={summaryNumber(data, ["dryRuns", "dryRunCount"], rows.filter((row) => row.dryRunStatus).length)} />
            <MetricTile label="Blocked Runs" value={summaryNumber(data, ["blockedRuns", "blockedCount"], rows.filter((row) => normalizeState(row.liveStatus).includes("BLOCK")).length)} />
            <MetricTile label="Successful Live Runs" value={summaryNumber(data, ["successfulLiveRuns", "successLiveRuns"], rows.filter((row) => normalizeState(row.liveStatus) === "SUCCESS").length)} />
            <MetricTile label="Failed Runs" value={summaryNumber(data, ["failedRuns", "failedCount"], rows.filter((row) => normalizeState(row.liveStatus) === "FAILED").length)} />
          </div>
        )}
        <Card title="Action Controls">
          <div className="form-grid">
            <TextInput label="Action ID" value={actionId} onChange={setActionId} />
            <TextInput label="Confirm Text" value={confirmText} onChange={setConfirmText} />
            <div className="button-row gateway-buttons">
              <button type="button" onClick={() => runAction("preflight")} disabled={processing !== ""}>Run Preflight</button>
              <button type="button" onClick={() => runAction("dry-run")} disabled={processing !== ""}>Run Dry-Run</button>
              <button type="button" className="danger-button live-block-button" onClick={() => runAction("live")} disabled={processing !== "" || confirmText.trim() !== LIVE_EXECUTE_CONFIRM_TEXT}>
                Execute Live Locked
              </button>
            </div>
          </div>
          <p className="section-note">Execute Live requires exact founder confirmation and remains locked unless the backend returns eligibility.</p>
          {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
          {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        </Card>
        <ResultPanel title="Result" result={result} />
        <Card title="Runs">
          <div className="form-grid filters-grid">
            <SelectField label="Domain" value={domainFilter} options={["All", ...uniqueTextValues(rows.map((row) => row.executionDomain ?? "UNKNOWN"))]} onChange={setDomainFilter} />
            <SelectField label="Status" value={statusFilter} options={["All", ...uniqueTextValues(rows.map((row) => row.liveStatus ?? row.dryRunStatus ?? "UNKNOWN"))]} onChange={setStatusFilter} />
            <SelectField label="Action Type" value={actionTypeFilter} options={["All", ...uniqueTextValues(rows.map((row) => row.actionType ?? "UNKNOWN"))]} onChange={setActionTypeFilter} />
            <TextInput label="SKU/ASIN Search" value={search} onChange={setSearch} />
          </div>
          {runs.loading ? <LoadingBlock /> : runs.error ? <ErrorBlock text="Could not load live execution runs." /> : filteredRows.length === 0 ? <EmptyBlock text="No live execution runs match these filters." /> : (
            <div className="card-list command-card-list">
              {filteredRows.map((row, index) => (
                <article className="item-card command-item-card" key={String(row.id ?? `${row.actionId}-${index}`)}>
                  <div className="item-top">
                    <strong>{formatShortId(row.actionId)}</strong>
                    <StatusBadge value={row.liveStatus ?? row.dryRunStatus ?? "UNKNOWN"} />
                  </div>
                  <div className="detail-grid">
                    <MetricRow label="Created At" value={formatLocalDateTime(row.createdAt)} />
                    <MetricRow label="Execution Domain" value={formatEmpty(row.executionDomain)} />
                    <MetricRow label="Action Type" value={formatEmpty(row.actionType)} />
                    <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                    <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                    <MetricRow label="Live Status" value={<StatusBadge value={row.liveStatus ?? "UNKNOWN"} />} />
                    <MetricRow label="Dry Run Status" value={<StatusBadge value={row.dryRunStatus ?? "UNKNOWN"} />} />
                    <MetricRow label="Blocked Reason" value={<span className="long-text">{formatEmpty(row.blockedReason)}</span>} />
                    <MetricRow label="Error Message" value={<span className="long-text">{formatEmpty(row.errorMessage)}</span>} />
                    <MetricRow label="Actor" value={formatEmpty(row.actor)} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function LaunchGatePage() {
  const summary = useApi<LaunchGateSummary>(() => launchGateApi.summary(SELLER_ID));
  const data = launchGateSummaryOf(summary.data);
  const checks = launchGateChecksOf(summary.data);
  const blockers = dailyList(readFirst(data, ["blockers"]));
  const warnings = dailyList(readFirst(data, ["warnings"]));
  const nextSteps = dailyList(readFirst(data, ["nextSteps"]));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [error, setError] = useState("");

  async function runGate() {
    setRunning(true);
    setError("");
    try {
      const response = await launchGateApi.run(SELLER_ID);
      setResult(hardeningResultOf(response));
      summary.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Launch Gate" subtitle="Final gatekeeper before any limited live test." />
      <SafetyBanner text="Launch Gate does not enable live execution. It only checks eligibility." />
      <div className="stack">
        <div className="button-row"><button type="button" onClick={runGate} disabled={running}>{running ? "Running Launch Gate..." : "Run Launch Gate"}</button></div>
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load launch gate summary." /> : (
          <>
            <div className="summary-strip command-summary">
              <MetricTile label="Overall Status" value={<StatusBadge value={readFirst(data, ["overallStatus", "status"]) ?? "UNKNOWN"} />} />
              <MetricTile label="Live Eligible" value={<StatusBadge value={readBoolean(readFirst(data, ["liveEligible"])) ? "PASS" : "LOCKED"} />} />
              <MetricTile label="PPC Live Eligible" value={<StatusBadge value={readBoolean(readFirst(data, ["ppcLiveEligible"])) ? "PASS" : "LOCKED"} />} />
              <MetricTile label="Listing Live Eligible" value={<StatusBadge value={readBoolean(readFirst(data, ["listingLiveEligible"])) ? "PASS" : "LOCKED"} />} />
              <MetricTile label="Blockers Count" value={summaryNumber(data, ["blockersCount"], blockers.length)} />
              <MetricTile label="Warnings Count" value={summaryNumber(data, ["warningsCount"], warnings.length)} />
            </div>
            <ResultPanel title="Launch Gate Result" result={result} />
            <Card title="Checks">
              {checks.length === 0 ? <EmptyBlock text="No Launch Gate checks returned yet." /> : (
                <div className="card-list command-card-list">
                  {checks.map((check, index) => (
                    <article className="item-card command-item-card" key={String(check.checkKey ?? index)}>
                      <div className="item-top">
                        <strong>{formatEmpty(check.checkName ?? check.checkKey)}</strong>
                        <StatusBadge value={check.status ?? "UNKNOWN"} />
                      </div>
                      <p className="long-text">{formatEmpty(check.message)}</p>
                      <div className="detail-grid">
                        <MetricRow label="Check Key" value={formatEmpty(check.checkKey)} />
                        <MetricRow label="Severity" value={<StatusBadge value={check.severity ?? "UNKNOWN"} />} />
                        <MetricRow label="Last Checked At" value={formatLocalDateTime(check.lastCheckedAt)} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </Card>
            <div className="dashboard-grid today">
              <ListTextCard title="Blockers" rows={blockers} emptyText="No launch blockers returned." />
              <ListTextCard title="Warnings" rows={warnings} emptyText="No launch warnings returned." />
            </div>
            <ListTextCard title="Next Steps" rows={nextSteps} emptyText="No launch next steps returned." />
          </>
        )}
      </div>
    </div>
  );
}

function LaunchChecklistPage() {
  const summary = useApi<LaunchChecklistSummary>(() => launchChecklistApi.summary(SELLER_ID));
  const data = launchChecklistSummaryOf(summary.data);
  const items = launchChecklistItemsOf(summary.data);
  const nextSteps = dailyList(readFirst(data, ["nextSteps"]));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [error, setError] = useState("");

  async function runChecklist() {
    setRunning(true);
    setError("");
    try {
      const response = await launchChecklistApi.run(SELLER_ID);
      setResult(hardeningResultOf(response));
      summary.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Production Launch Checklist" subtitle="Complete readiness checklist for shadow launch and limited live test." />
      <SafetyBanner text="Checklist statuses: NOT_READY, READY_FOR_SHADOW_LAUNCH, READY_FOR_LIMITED_LIVE_TEST." />
      <div className="stack">
        <div className="button-row"><button type="button" onClick={runChecklist} disabled={running}>{running ? "Running Launch Checklist..." : "Run Launch Checklist"}</button></div>
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load launch checklist summary." /> : (
          <>
            <div className="summary-strip command-summary">
              <MetricTile label="Overall Launch Status" value={<StatusBadge value={readFirst(data, ["overallLaunchStatus", "status"]) ?? "UNKNOWN"} />} />
              <MetricTile label="Ready Items" value={summaryNumber(data, ["readyItems"], items.filter((item) => normalizeState(item.status).includes("READY")).length)} />
              <MetricTile label="Warning Items" value={summaryNumber(data, ["warningItems"], items.filter((item) => ["WARN", "WARNING"].includes(normalizeState(item.status))).length)} />
              <MetricTile label="Failed Items" value={summaryNumber(data, ["failedItems"], items.filter((item) => ["FAIL", "FAILED", "NOT_READY"].includes(normalizeState(item.status))).length)} />
              <MetricTile label="Ready For Shadow Launch" value={<StatusBadge value={readBoolean(readFirst(data, ["readyForShadowLaunch"])) ? "READY" : "NOT_READY"} />} />
              <MetricTile label="Ready For Limited Live Test" value={<StatusBadge value={readBoolean(readFirst(data, ["readyForLimitedLiveTest"])) ? "READY" : "NOT_READY"} />} />
            </div>
            <ResultPanel title="Launch Checklist Result" result={result} />
            <Card title="Checklist">
              {items.length === 0 ? <EmptyBlock text="No launch checklist items returned yet." /> : (
                <div className="card-list command-card-list">
                  {items.map((item, index) => (
                    <article className="item-card command-item-card" key={String(item.key ?? index)}>
                      <div className="item-top">
                        <strong>{formatEmpty(item.label ?? item.key)}</strong>
                        <StatusBadge value={item.status ?? "UNKNOWN"} />
                      </div>
                      <p className="long-text">{formatEmpty(item.message)}</p>
                      <div className="detail-grid">
                        <MetricRow label="Key" value={formatEmpty(item.key)} />
                        <MetricRow label="Critical" value={readBoolean(item.critical) ? "Yes" : "No"} />
                        <MetricRow label="Updated At" value={formatLocalDateTime(item.updatedAt)} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </Card>
            <ListTextCard title="Next Steps" rows={nextSteps} emptyText="No checklist next steps returned." />
          </>
        )}
      </div>
    </div>
  );
}

function SchedulerControlPage() {
  const summary = useApi<SchedulerSummary>(() => schedulerControlApi.summary(SELLER_ID));
  const jobs = useApi<ApiRows<SchedulerJob>>(() => schedulerControlApi.jobs(SELLER_ID));
  const data = schedulerSummaryOf(summary.data);
  const rows = schedulerJobsOf(jobs.data);
  const [processing, setProcessing] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function refresh() {
    summary.reload();
    jobs.reload();
  }

  async function seedJobs() {
    setProcessing("seed");
    setMessage("");
    setError("");
    try {
      await schedulerControlApi.seedJobs(SELLER_ID);
      setMessage("Default scheduler jobs seeded.");
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  async function runJob(jobKey: string) {
    setProcessing(`run:${jobKey}`);
    setMessage("");
    setError("");
    try {
      await schedulerControlApi.runJob(jobKey, SELLER_ID);
      setMessage(`Scheduler job ${formatShortId(jobKey)} run requested.`);
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  async function toggleJob(row: SchedulerJob) {
    const jobKey = String(row.jobKey ?? row.id ?? "").trim();
    if (!jobKey) return;
    setProcessing(`toggle:${jobKey}`);
    setMessage("");
    setError("");
    try {
      await schedulerControlApi.updateJob(jobKey, SELLER_ID, { enabled: !readBoolean(row.enabled) });
      setMessage(`Scheduler job ${formatShortId(jobKey)} updated.`);
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  return (
    <div className="page">
      <PageHeader title="Scheduler Control" subtitle="Manage safe recurring internal jobs for sync, AI-CGO, maintenance, QA, alerts, and freshness." />
      <SafetyBanner text="Scheduler jobs run internal checks/orchestrations. They do not execute live marketplace mutations." />
      <div className="stack">
        <div className="button-row">
          <button type="button" onClick={seedJobs} disabled={processing !== ""}>Seed Default Jobs</button>
          <button type="button" className="secondary" onClick={refresh}>Refresh Jobs</button>
        </div>
        {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load scheduler summary." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Total Jobs" value={summaryNumber(data, ["totalJobs"], rows.length)} />
            <MetricTile label="Enabled Jobs" value={summaryNumber(data, ["enabledJobs"], rows.filter((row) => readBoolean(row.enabled)).length)} />
            <MetricTile label="Disabled Jobs" value={summaryNumber(data, ["disabledJobs"], rows.filter((row) => !readBoolean(row.enabled)).length)} />
            <MetricTile label="Last Run Status" value={<StatusBadge value={readFirst(data, ["lastRunStatus"]) ?? "UNKNOWN"} />} />
            <MetricTile label="Failed Runs" value={summaryNumber(data, ["failedRuns"], 0)} />
            <MetricTile label="Successful Runs" value={summaryNumber(data, ["successfulRuns"], 0)} />
          </div>
        )}
        <Card title="Jobs">
          {jobs.loading ? <LoadingBlock /> : jobs.error ? <ErrorBlock text="Could not load scheduler jobs." /> : rows.length === 0 ? <EmptyBlock text="No scheduler jobs returned. Seed default jobs when the backend is ready." /> : (
            <div className="card-list command-card-list">
              {rows.map((row, index) => {
                const jobKey = String(row.jobKey ?? row.id ?? "").trim();
                return (
                  <article className="item-card command-item-card" key={String(jobKey || index)}>
                    <div className="item-top">
                      <strong>{formatEmpty(row.jobName ?? row.jobKey)}</strong>
                      <StatusBadge value={readBoolean(row.enabled) ? "ENABLED" : "DISABLED"} />
                    </div>
                    <div className="detail-grid">
                      <MetricRow label="Job Key" value={formatEmpty(jobKey)} />
                      <MetricRow label="Job Type" value={formatEmpty(row.jobType)} />
                      <MetricRow label="Schedule Hint" value={formatEmpty(row.scheduleHint)} />
                      <MetricRow label="Last Run At" value={formatLocalDateTime(row.lastRunAt)} />
                      <MetricRow label="Last Run Status" value={<StatusBadge value={row.lastRunStatus ?? "UNKNOWN"} />} />
                    </div>
                    <div className="button-row compact">
                      <button type="button" onClick={() => runJob(jobKey)} disabled={!jobKey || processing !== ""}>Run Now</button>
                      <button type="button" className="secondary" onClick={() => toggleJob(row)} disabled={!jobKey || processing !== ""}>{readBoolean(row.enabled) ? "Disable" : "Enable"}</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

const DAYPARTING_HOUR_OPTIONS = Array.from({ length: 24 }, (_, hour) => hour);

function formatDaypartingHourLabel(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const period = normalized < 12 ? "AM" : "PM";
  const displayHour = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${displayHour}:00 ${period}`;
}

function AdDaypartingPage() {
  const settings = useApi<DaypartingSettingsResponse>(() => daypartingApi.settings(SELLER_ID));
  const status = useApi<DaypartingStatusResponse>(() => daypartingApi.status(SELLER_ID));
  const history = useApi<DaypartingHistoryResponse>(() => daypartingApi.history(SELLER_ID, 50));

  const [startHour, setStartHour] = useState<number | null>(null);
  const [endHour, setEndHour] = useState<number | null>(null);
  const [savedForHours, setSavedForHours] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isRunningNow, setIsRunningNow] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadedSettings = settings.data?.settings ?? null;

  useEffect(() => {
    if (loadedSettings && savedForHours !== loadedSettings.sellerId) {
      setStartHour(loadedSettings.activeStartHour);
      setEndHour(loadedSettings.activeEndHour);
      setSavedForHours(loadedSettings.sellerId);
    }
  }, [loadedSettings, savedForHours]);

  function refresh() {
    settings.reload();
    status.reload();
    history.reload();
  }

  async function saveHours() {
    if (startHour === null || endHour === null) return;
    setIsSaving(true);
    setMessage("");
    setError("");
    try {
      await daypartingApi.saveSettings(SELLER_ID, { activeStartHour: startHour, activeEndHour: endHour });
      setMessage("Active hours saved.");
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleEnabled() {
    if (!loadedSettings) return;
    setIsToggling(true);
    setMessage("");
    setError("");
    try {
      await daypartingApi.saveSettings(SELLER_ID, { enabled: !loadedSettings.enabled });
      setMessage(!loadedSettings.enabled ? "Dayparting turned on." : "Dayparting turned off.");
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setIsToggling(false);
    }
  }

  async function runCheckNow() {
    setIsRunningNow(true);
    setMessage("");
    setError("");
    try {
      const result = await daypartingApi.runNow(SELLER_ID);
      setMessage(result.summary);
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setIsRunningNow(false);
    }
  }

  const campaignStates = status.data?.campaignStates ?? [];
  const systemPausedNow = campaignStates.filter((row) => row.pausedBySystem);
  const historyRows = history.data?.history ?? [];

  return (
    <div className="page">
      <PageHeader
        title="Ad Dayparting"
        subtitle="Automatically pause Sponsored Products campaigns outside your active hours, and resume them when the window opens."
      />
      <SafetyBanner text="This is the one automation in this app that writes directly to real Amazon Ads campaigns (pause/resume). It only ever pauses a campaign that's genuinely running, and only ever resumes a campaign it itself paused -- it never touches a campaign you paused yourself." />
      {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
      {error ? <div className="soft-state error-state compact-state">{error}</div> : null}

      <Card title="Schedule">
        {settings.loading ? <LoadingBlock /> : settings.error ? <ErrorBlock text="Could not load dayparting settings. The backend may still be deploying, or dayparting.sql hasn't been run in Supabase yet." /> : loadedSettings ? (
          <>
            <div className="summary-strip command-summary">
              <MetricTile label="Status" value={<StatusBadge value={loadedSettings.enabled ? "ENABLED" : "DISABLED"} />} />
              <MetricTile label="Active Hours" value={`${formatDaypartingHourLabel(loadedSettings.activeStartHour)} – ${formatDaypartingHourLabel(loadedSettings.activeEndHour)}`} />
              <MetricTile label="Timezone" value={loadedSettings.timezone} />
              <MetricTile label="Currently Paused By This Feature" value={status.loading ? "…" : systemPausedNow.length} />
            </div>
            <div className="button-row">
              <button type="button" onClick={toggleEnabled} disabled={isToggling}>
                {isToggling ? "Working…" : loadedSettings.enabled ? "Turn dayparting off" : "Turn dayparting on"}
              </button>
              <button type="button" className="secondary" onClick={runCheckNow} disabled={isRunningNow}>
                {isRunningNow ? "Running…" : "Run check now"}
              </button>
            </div>
            <div className="detail-grid" style={{ marginTop: "12px" }}>
              <label className="detail-grid-label">
                Ads should run from
                <select
                  value={startHour ?? loadedSettings.activeStartHour}
                  onChange={(event) => setStartHour(Number(event.target.value))}
                >
                  {DAYPARTING_HOUR_OPTIONS.map((hour) => (
                    <option key={hour} value={hour}>{formatDaypartingHourLabel(hour)}</option>
                  ))}
                </select>
              </label>
              <label className="detail-grid-label">
                until
                <select
                  value={endHour ?? loadedSettings.activeEndHour}
                  onChange={(event) => setEndHour(Number(event.target.value))}
                >
                  {DAYPARTING_HOUR_OPTIONS.map((hour) => (
                    <option key={hour} value={hour}>{formatDaypartingHourLabel(hour)}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="button-row compact">
              <button type="button" onClick={saveHours} disabled={isSaving}>{isSaving ? "Saving…" : "Save hours"}</button>
            </div>
            <p className="brand-card-note">
              Outside this window, every Sponsored Products campaign that's currently running (ENABLED) gets paused automatically. When the window opens again, only the campaigns this feature paused get resumed -- a campaign you paused yourself, for your own reason, is never touched or force-enabled. Checked automatically every 15 minutes; nothing changes until you turn this on.
            </p>
          </>
        ) : <EmptyBlock text="No dayparting settings yet." />}
      </Card>

      <Card title="Campaigns currently paused by this feature">
        {status.loading ? <LoadingBlock /> : status.error ? <ErrorBlock text="Could not load dayparting status." /> : systemPausedNow.length === 0 ? (
          <EmptyBlock text="No campaigns are currently paused by dayparting." />
        ) : (
          <div className="card-list command-card-list">
            {systemPausedNow.map((row) => (
              <article className="item-card command-item-card" key={row.campaignId}>
                <div className="item-top">
                  <strong>{formatEmpty(row.campaignName ?? row.campaignId)}</strong>
                  <StatusBadge value="PAUSED" />
                </div>
                <div className="detail-grid">
                  <MetricRow label="Campaign ID" value={formatEmpty(row.campaignId)} />
                  <MetricRow label="Last Action" value={formatEmpty(row.lastAction)} />
                  <MetricRow label="Last Action At" value={formatLocalDateTime(row.lastActionAt)} />
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      <Card title="History">
        {history.loading ? <LoadingBlock /> : history.error ? <ErrorBlock text="Could not load dayparting history." /> : historyRows.length === 0 ? (
          <EmptyBlock text="No dayparting actions yet." />
        ) : (
          <div className="card-list command-card-list">
            {historyRows.map((row) => (
              <article className="item-card command-item-card" key={row.id}>
                <div className="item-top">
                  <strong>{formatEmpty(row.campaignName ?? row.campaignId)}</strong>
                  <StatusBadge value={row.success ? row.action : `${row.action}_FAILED`} />
                </div>
                <div className="detail-grid">
                  <MetricRow label="Action" value={formatEmpty(row.action)} />
                  <MetricRow label="Reason" value={formatEmpty(row.reason)} />
                  <MetricRow label="When" value={formatLocalDateTime(row.createdAt)} />
                  {!row.success ? <MetricRow label="Error" value={<span className="long-text">{formatEmpty(row.errorMessage)}</span>} /> : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function CostReductionOpportunityCard({ item, prefix, badge }: { item: CostReductionOpportunity; prefix: string; badge: ReactNode }) {
  return (
    <article className="item-card command-item-card" key={`${prefix}-${item.sku ?? item.asin ?? item.productName}`}>
      <div className="item-top">
        <strong>{formatEmpty(item.productName)}</strong>
        {badge}
      </div>
      <div className="detail-grid">
        <MetricRow label="Selling Price" value={formatMoney(item.sellingPrice)} />
        <MetricRow label={item.metricLabel} value={item.confidence === "ASSUMPTION_INPUT" ? formatPercent(item.metricValue) : formatMoney(item.metricValue)} />
        {item.sku ? <MetricRow label="SKU" value={formatEmpty(item.sku)} /> : null}
      </div>
      <p className="brand-card-note">{item.message}</p>
    </article>
  );
}

function CostReductionOpportunitiesPage() {
  const report = useApi<CostReductionOpportunitiesReport>(() =>
    getJson(`/api/product-economics/cost-reduction-opportunities?sellerId=${SELLER_ID}`)
  );

  const data = report.data;
  const adSpend = data?.adSpendOpportunities ?? [];
  const returnRate = data?.returnRateOpportunities ?? [];
  const shippingFee = data?.shippingFeeOpportunities ?? [];
  const totalFindings = adSpend.length + returnRate.length + shippingFee.length;

  return (
    <div className="page">
      <PageHeader
        title="Cost Reduction Opportunities"
        subtitle="Where your real numbers show room to cut cost and protect profit -- ranked by rupees at stake, not just a percentage."
      />
      {report.loading ? <LoadingBlock /> : report.error ? <ErrorBlock text="Could not load cost reduction opportunities." /> : data ? (
        <>
          <div className="summary-strip command-summary">
            <MetricTile label="Products Checked" value={data.productsWithCostData} />
            <MetricTile label="With Real Ad-Spend Data" value={data.productsWithRealAdSpendData} />
            <MetricTile label="Findings" value={totalFindings} />
          </div>
          <p className="brand-card-note">{data.summary}</p>

          <Card title="Ad spend eating into profit (real data)">
            {adSpend.length === 0 ? (
              <EmptyBlock text="No product currently shows ad spend eating too much of its price, based on real attributed ad-spend data synced so far. This grows as more Sponsored Products orders get attributed." />
            ) : (
              <div className="card-list command-card-list">
                {adSpend.map((item) => (
                  <CostReductionOpportunityCard
                    key={`ad-${item.sku ?? item.asin ?? item.productName}`}
                    item={item}
                    prefix="ad"
                    badge={item.estimatedRupeeImpact !== null
                      ? <span className="value-negative">-{formatMoney(item.estimatedRupeeImpact)}/unit</span>
                      : <Badge tone="watch">Watch</Badge>}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card title="Above-baseline return-rate assumptions">
            {returnRate.length === 0 ? (
              <EmptyBlock text="No product's return-rate assumption is set above your 25% baseline." />
            ) : (
              <div className="card-list command-card-list">
                {returnRate.map((item) => (
                  <CostReductionOpportunityCard
                    key={`return-${item.sku ?? item.asin ?? item.productName}`}
                    item={item}
                    prefix="return"
                    badge={<Badge tone="watch">{formatPercent(item.metricValue)}</Badge>}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card title="Shipping fee outliers">
            {shippingFee.length === 0 ? (
              <EmptyBlock text="No product's shipping fee estimate is above the typical Easy Ship range confirmed this year." />
            ) : (
              <div className="card-list command-card-list">
                {shippingFee.map((item) => (
                  <CostReductionOpportunityCard
                    key={`ship-${item.sku ?? item.asin ?? item.productName}`}
                    item={item}
                    prefix="ship"
                    badge={<span className="value-negative">+{formatMoney(item.estimatedRupeeImpact)}</span>}
                  />
                ))}
              </div>
            )}
          </Card>
        </>
      ) : <EmptyBlock text="No data yet." />}
    </div>
  );
}

// Keyword phrase extraction (added 2026-10-09). Literal n-gram repetition scoring across a
// listing's own real title+bullets+description -- never AI-guessed, never Amazon search-volume
// or rank data (SP-API exposes neither of those to any seller for any ASIN). Counts how often a
// 2-3 word phrase repeats across the combined corpus and ranks longer, more-repeated phrases
// highest; single words are included only as a fallback for anything not already covered by a
// longer phrase. This is a client-side port of the same method already shown to and approved by
// the founder as a standalone mockup -- same stopword list, same scoring, same dedup rule.
const PHRASE_STOPWORDS = new Set(
  `a an the and or for with in on of to from is are was were be been being this that these those
your you it its it's as at by not no yes can will would should could may might must have has had do does did
up down out over under again further then once here there when where why how all any both each few more most
other some such only own same so than too very just don dont won cant without within between into during before
after above below between through during including per which who whom while if their our ours mine his her hers
them they we i me my us pack set made use used using suitable ideal perfect great designed provide provides keeps
keep easy helps help making make makes ensures ensure various every also while every`
    .split(/\s+/)
    .filter(Boolean)
);

function competitorPhraseContentRuns(text: string): string[][] {
  const chunks = (text ?? "").split(/[.,;:!?()[\]/|&<>]+/);
  const runs: string[][] = [];
  for (const chunk of chunks) {
    const words = chunk.match(/[A-Za-z][A-Za-z-]*/g) ?? [];
    let current: string[] = [];
    for (const word of words) {
      const lower = word.toLowerCase();
      if (PHRASE_STOPWORDS.has(lower) || lower.length < 3) {
        if (current.length) {
          runs.push(current);
          current = [];
        }
      } else {
        current.push(word);
      }
    }
    if (current.length) runs.push(current);
  }
  return runs;
}

function competitorPhraseNgrams(runs: string[][], n: number): string[][] {
  const grams: string[][] = [];
  for (const run of runs) {
    for (let i = 0; i <= run.length - n; i++) grams.push(run.slice(i, i + n));
  }
  return grams;
}

function extractKeywordPhrases(fieldText: string, corpusText: string, topN = 10): string[] {
  const fieldRuns = competitorPhraseContentRuns(fieldText);
  const corpusRuns = competitorPhraseContentRuns(corpusText);

  const corpusCounts = new Map<string, number>();
  for (const n of [3, 2]) {
    for (const gram of competitorPhraseNgrams(corpusRuns, n)) {
      const key = gram.map((w) => w.toLowerCase()).join(" ");
      corpusCounts.set(key, (corpusCounts.get(key) ?? 0) + 1);
    }
  }

  const fieldUnigramCounts = new Map<string, number>();
  for (const run of fieldRuns) {
    for (const word of run) {
      const lower = word.toLowerCase();
      fieldUnigramCounts.set(lower, (fieldUnigramCounts.get(lower) ?? 0) + 1);
    }
  }

  type Candidate = { key: string; display: string; score: number; length: number };
  const candidates = new Map<string, Candidate>();

  for (const n of [3, 2]) {
    for (const gram of competitorPhraseNgrams(fieldRuns, n)) {
      const key = gram.map((w) => w.toLowerCase()).join(" ");
      const count = corpusCounts.get(key) ?? 0;
      if (count < 2) continue;
      const score = count * n;
      const existing = candidates.get(key);
      if (!existing || score > existing.score) {
        candidates.set(key, { key, display: gram.join(" "), score, length: n });
      }
    }
  }

  for (const [word, count] of fieldUnigramCounts) {
    if (!candidates.has(word)) candidates.set(word, { key: word, display: word, score: count, length: 1 });
  }

  const ranked = Array.from(candidates.values()).sort((a, b) => b.score - a.score || b.length - a.length);

  const out: string[] = [];
  const outKeys: string[][] = [];
  for (const candidate of ranked) {
    const keyWords = candidate.key.split(" ");
    let isDuplicate = false;
    for (const kept of outKeys) {
      if (keyWords.length >= kept.length) continue;
      for (let i = 0; i <= kept.length - keyWords.length; i++) {
        if (kept.slice(i, i + keyWords.length).join(" ") === keyWords.join(" ")) {
          isDuplicate = true;
          break;
        }
      }
      if (isDuplicate) break;
    }
    if (isDuplicate) continue;
    out.push(candidate.display);
    outKeys.push(keyWords);
    if (out.length >= topN) break;
  }
  return out;
}

function formatDimensionsCm(dimensions: CompetitorBenchmarkDimensionsCm | null): string | null {
  if (!dimensions) return null;
  const { length, width, height } = dimensions;
  if (length === null && width === null && height === null) return null;
  const parts = [length, width, height].map((v) => (v === null ? "?" : v));
  return `${parts.join(" x ")} cm (L x W x H)`;
}

function formatWeightGrams(grams: number | null): string | null {
  if (grams === null) return null;
  if (grams >= 1000) return `${(grams / 1000).toFixed(2)} kg`;
  return `${Math.round(grams)} g`;
}

// Card-grid listing display (redesigned 2026-10-12 to match "mockup v3": a full card per
// candidate -- own listing and every competitor render through this SAME component, with
// isOwn only changing the badge/background, so the own card and competitor cards stay visually
// comparable side by side. Keyword phrases are now split into three independently-extracted
// categories (title / bullet points / description) instead of one merged list, and each card
// also shows the real, non-AI Listing Score and the real profit-at-this-price (both computed on
// the backend from already-fetched/already-saved data -- see competitor-benchmark.service.ts).
function CompetitorBenchmarkCard({
  asin,
  title,
  source,
  confirmed,
  isOwn,
  data,
  corpusText,
  onConfirm
}: {
  asin: string;
  title: string | null;
  source: CompetitorBenchmarkCandidateSource;
  confirmed: boolean | null;
  isOwn: boolean;
  data: CompetitorBenchmarkData | null;
  corpusText: string;
  onConfirm?: (confirmed: boolean) => void;
}) {
  const cardStyle: CSSProperties = {
    border: isOwn ? "1px solid #c7d2fe" : "1px solid #e5e7eb",
    borderRadius: 10,
    padding: 14,
    background: isOwn ? "#f5f6ff" : "#fff",
    display: "flex",
    flexDirection: "column",
    gap: 10
  };

  const header = (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
      <div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <strong>{asin}</strong>
          {isOwn ? <Badge tone="good">YOU</Badge> : <Badge tone="neutral">{labelize(source)}</Badge>}
          {!isOwn && confirmed === true ? <Badge tone="good">Confirmed</Badge> : null}
          {!isOwn && confirmed === false ? <Badge tone="risk">Rejected</Badge> : null}
          {!isOwn && confirmed === null ? <Badge tone="watch">Needs review</Badge> : null}
        </div>
        <div className="brand-card-note" style={{ marginTop: 2 }}>{title ?? "(title not yet pulled)"}</div>
      </div>
      {onConfirm ? (
        <span style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <Button className="secondary" onClick={() => onConfirm(true)}>Confirm</Button>
          <Button className="secondary" onClick={() => onConfirm(false)}>Reject</Button>
        </span>
      ) : null}
    </div>
  );

  if (!data) {
    return <div style={cardStyle}>{header}</div>;
  }

  if (data.fetchStatus === "FAILED") {
    return (
      <div style={cardStyle}>
        {header}
        <span className="value-negative">
          {isOwn
            ? `Couldn't pull your own listing's data from Amazon this run -- every finding and recommendation below depends on this, so none could be built. Amazon's response: ${data.fetchError ?? "unknown error"}.`
            : `Could not pull Amazon data for this ASIN: ${data.fetchError}`}
        </span>
      </div>
    );
  }

  if (data.fetchStatus !== "FETCHED") {
    return <div style={cardStyle}>{header}</div>;
  }

  const dims = formatDimensionsCm(data.dimensionsCm);
  const weight = formatWeightGrams(data.weightGrams);
  const bulletFieldText = data.bulletText.join(" ").trim();
  const titleKeywords = title ? extractKeywordPhrases(title, corpusText || title, 6) : [];
  const bulletKeywords = bulletFieldText ? extractKeywordPhrases(bulletFieldText, corpusText || bulletFieldText, 6) : [];
  const descriptionKeywords = data.description ? extractKeywordPhrases(data.description, corpusText || data.description, 6) : [];
  const profitPositive = data.profitAtThisPrice !== null && data.profitAtThisPrice >= 0;

  const statTile = (label: string, value: ReactNode) => (
    <div style={{ flex: 1, minWidth: 90, border: "1px solid #eef0f2", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
      <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 0.4 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 600, marginTop: 2 }}>{value}</div>
    </div>
  );

  const keywordSection = (label: string, phrases: string[]) =>
    phrases.length > 0 ? (
      <div>
        <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 0.4, marginBottom: 4 }}>{label}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {phrases.map((keyword) => (
            <span
              key={keyword}
              style={{ background: "#f1f1f3", color: "#374151", borderRadius: 4, padding: "2px 6px", fontSize: 12 }}
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <div style={cardStyle}>
      {header}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {statTile("PRICE", formatMoney(data.price))}
        {statTile("IMAGES", data.imageCount ?? "—")}
        {statTile("BULLET POINTS", data.bulletCount ?? "—")}
        {statTile("TITLE LENGTH", data.titleLength ?? "—")}
        {statTile("LISTING SCORE", data.listingScore !== null ? `${data.listingScore}/100` : "—")}
      </div>
      {data.categorySalesRank !== null ? (
        <div className="brand-card-note">
          Category rank: #{data.categorySalesRank}{data.categorySalesRankTitle ? ` in ${data.categorySalesRankTitle}` : ""}
        </div>
      ) : null}
      {data.images.length > 0 ? (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {data.images.map((image: CompetitorBenchmarkImage) => (
            <img
              key={image.variant}
              src={image.link}
              alt={image.variant}
              title={image.variant}
              style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 4, border: "1px solid #e5e7eb" }}
            />
          ))}
        </div>
      ) : null}
      {data.brand || weight || dims ? (
        <div className="brand-card-note">
          {data.brand ? <>Brand: {data.brand}{weight || dims ? " · " : ""}</> : null}
          {weight ? <>Weight: {weight}{dims ? " · " : ""}</> : null}
          {dims ? <>Dimensions: {dims}</> : null}
        </div>
      ) : null}
      {keywordSection("TITLE KEYWORDS", titleKeywords)}
      {keywordSection("BULLET POINT KEYWORDS", bulletKeywords)}
      {keywordSection("DESCRIPTION KEYWORDS", descriptionKeywords)}
      {data.profitAtThisPrice !== null ? (
        <div
          style={{
            background: profitPositive ? "#ecfdf5" : "#fef2f2",
            color: profitPositive ? "#065f46" : "#991b1b",
            border: `1px solid ${profitPositive ? "#a7f3d0" : "#fecaca"}`,
            borderRadius: 8,
            padding: "8px 10px",
            fontWeight: 600,
            fontSize: 13
          }}
        >
          YOUR PROFIT AT {formatMoney(data.price)}: {formatMoney(data.profitAtThisPrice)}
        </div>
      ) : null}
    </div>
  );
}

// Competitor Benchmark Tool (built 2026-10-04, claude/competitor-benchmark-tool-spec.md).
// Report-only, start to finish: every call this page makes either reads data or writes to
// this tool's own competitor_benchmark_* tables. None of it ever reaches Amazon's write APIs
// or this app's live listing data (product_passports, amazon_sp_listings).
// "Check with Amazon" for an Item Highlights draft. Amazon only validates the text (its preview mode);
// nothing is saved on the listing and the draft's approval state does not change.
type ItemHighlightsCheckResult = {
  ok?: boolean;
  liveItemName?: string | null;
  blockedBeforeAmazon?: string | null;
  amazonResponse?: { status?: string; issues?: Array<{ severity?: string; code?: string; message?: string }> } | null;
};

function ItemHighlightsCheck({ actionId }: { actionId: string }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ItemHighlightsCheckResult | null>(null);
  const [error, setError] = useState("");
  async function check() {
    setBusy(true); setError(""); setResult(null);
    try {
      setResult(await postJson<ItemHighlightsCheckResult>(`/api/listing-execution/${encodeURIComponent(actionId)}/preview-item-highlights?sellerId=${SELLER_ID}`, {}));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Amazon's check could not run right now.");
    }
    setBusy(false);
  }
  const issues = result?.amazonResponse?.issues ?? [];
  const status = result?.amazonResponse?.status;
  return (
    <div>
      <p className="img-small">Asks Amazon whether it accepts this text. Nothing is saved on your listing.</p>
      <p><Button className="secondary" onClick={check} disabled={busy}>{busy ? "Checking with Amazon…" : "Check with Amazon"}</Button></p>
      {error ? <div className="soft-state">{error}</div> : null}
      {result ? (
        <div className="soft-state">
          <p><strong>Amazon says: {status ?? "no status returned"}</strong></p>
          {result.liveItemName ? <p>Live title on Amazon is {result.liveItemName.length} characters (needs 75 or fewer).</p> : <p>The live title could not be read.</p>}
          {result.blockedBeforeAmazon ? <p>Stop: {result.blockedBeforeAmazon}</p> : null}
          {issues.length ? (
            <ul>{issues.slice(0, 6).map((issue, i) => <li key={i}>{[issue.severity, issue.code, issue.message].filter(Boolean).join(" · ")}</li>)}</ul>
          ) : <p>No issues listed.</p>}
        </div>
      ) : null}
    </div>
  );
}

// Results of the automatic checks on a draft. The last check is always the person reading it.
function DraftChecks({ checks }: { checks?: ListingDraft["checks"] }) {
  if (!checks) return null;
  if (!checks.length) return <p className="img-okline">Automatic checks passed. Still read it: is every fact true for this product?</p>;
  return (
    <div className="soft-state">
      <strong>{checks.some((c) => c.severity === "BLOCKER") ? "Do not approve this text:" : "Check before you approve:"}</strong>
      <ul>{checks.map((c) => <li key={c.code}>{c.message}</li>)}</ul>
    </div>
  );
}

// Listing draft for one article, all in one place: generate, read, send to approval. Used by the Listings page.
function ListingDraftPanel({ sku, rewrite = false }: { sku: string; rewrite?: boolean }) {
  const [rows, setRows] = useState<ListingDraft[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState("");
  const [msg, setMsg] = useState("");
  async function load() {
    try {
      const r = await getJson<{ ok: boolean; rows?: ListingDraft[] }>(`/api/listing-drafts/by-sku?sellerId=${SELLER_ID}&sku=${encodeURIComponent(sku)}`);
      setRows((r.rows ?? []).filter((d) => ["TITLE", "ITEM_HIGHLIGHTS", "BULLETS", "DESCRIPTION", "BACKEND_KEYWORDS"].includes(String(d.draftType ?? ""))));
    } catch { setMsg("Could not load the drafts right now."); setRows([]); }
  }
  useEffect(() => { setRows(null); setMsg(""); void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sku]);
  async function generate() {
    setBusy(true); setMsg("");
    try {
      const r = await postJson<{ draftsCreated?: number }>(`/api/listing-drafts/generate?sellerId=${SELLER_ID}`, { sku, rewrite });
      await load();
      if (rewrite && !r.draftsCreated) setMsg("No new draft was written. Drafts already waiting are shown below, or today's AI limit is used up.");
    }
    catch (e) { setMsg(e instanceof Error ? `Could not write a draft: ${e.message}` : "Could not write a draft right now."); }
    setBusy(false);
  }
  async function send(id: string) {
    setSending(id); setMsg("");
    try { await postJson(`/api/listing-drafts/${encodeURIComponent(id)}/create-action`, {}); await load(); setMsg("Sent for your approval. Decide it in Articles → Approval Center."); }
    catch (e) { setMsg(e instanceof Error ? `Could not send for approval: ${e.message}` : "Could not send for approval."); }
    setSending("");
  }
  const label: Record<string, string> = { TITLE: "Title", ITEM_HIGHLIGHTS: "Item highlights", BULLETS: "Bullet points", DESCRIPTION: "Description", BACKEND_KEYWORDS: "Search keywords" };
  return (
    <div>
      <p className="img-small">The AI writes a title, item highlights, bullets, description and keywords for this article. Each draft is checked and then waits for your approval. Nothing goes to Amazon from here.</p>
      <p><Button onClick={generate} disabled={busy}>{busy ? "Writing… (about 30 seconds)" : rows && rows.length ? "Write a new draft" : "Write listing draft"}</Button></p>
      {msg ? <div className="soft-state">{msg}</div> : null}
      {rows === null ? <p>Loading…</p> : rows.length === 0 ? <p>No draft for this article yet.</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {rows.map((d) => (
            <div key={d.id} className="draft-card">
              <div className="draft-head"><strong>{label[String(d.draftType)] ?? String(d.draftType)}</strong><StatusBadge value={d.status ?? "DRAFTED"} /></div>
              <TextDiffBlock current={d.currentValue} proposed={d.proposedValue} reason={d.reason} />
              <DraftChecks checks={d.checks} />
              <p>{d.actionId ? <span className="img-badge good">Sent for approval</span> : <Button onClick={() => send(d.id)} disabled={sending === d.id}>{sending === d.id ? "Sending…" : "Send for approval"}</Button>}</p>
              {String(d.draftType) === "ITEM_HIGHLIGHTS" && d.actionId ? <ItemHighlightsCheck actionId={d.actionId} /> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CompetitorBenchmarkToolPage({
  onOpenListingDraftsForSku,
  embedSku,
  onRunChanged
}: {
  onOpenListingDraftsForSku: (sku: string) => void;
  // Used by the Listings page: the chosen article is picked, a run is started and compared by itself.
  embedSku?: string;
  onRunChanged?: () => void;
}) {
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const runsState = useApi<{ ok: boolean; rows: CompetitorBenchmarkRun[] }>(() => competitorBenchmarkApi.listRuns(SELLER_ID));
  // Cost & charge calculation inputs and Profitability Readiness (moved 2026-10-12 from the
  // removed standalone "Product Economics" page, per founder request, then 2026-10-13 moved
  // again -- out of the SKU-picker step and the standalone "Profitability Readiness" table --
  // into each SKU's own results card below, alongside the Listing Score / stat tiles / keyword
  // sections already shown there, so one SKU's full picture lives in one place): fetched once
  // here and shared by every per-SKU card, so selecting several SKUs doesn't fire several
  // redundant copies of this same request.
  const economics = useApi<ApiRows<ProductEconomics>>(() => getJson(`/api/product-economics?sellerId=${SELLER_ID}`));
  const economicsBySku = useMemo(
    () => new Map(rowsOf<ProductEconomics>(economics.data).filter((row) => row.sku).map((row) => [row.sku as string, row])),
    [economics.data]
  );

  const [selectedSkus, setSelectedSkus] = useState<string[]>([]);
  const [pendingSku, setPendingSku] = useState("");
  const [activeRun, setActiveRun] = useState<CompetitorBenchmarkRun | null>(null);
  const [skippedSkus, setSkippedSkus] = useState<{ sku: string; reason: string }[]>([]);
  const [creating, setCreating] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [asinDrafts, setAsinDrafts] = useState<Record<string, string>>({});

  // Keyword selection (added 2026-10-09): the founder marks which extracted phrases to keep, then
  // saves them onto the own SKU's Product Passport seoKeywords field via the existing passport
  // update endpoint -- no new backend endpoint needed. The already-built Listing Drafts page
  // ("Generate Listing Drafts") already weaves seoKeywords into its AI title/bullets/description
  // prompts, so saving here is the whole handoff.
  const [keywordSelections, setKeywordSelections] = useState<Record<string, Set<string>>>({});
  const [savingKeywordsForSku, setSavingKeywordsForSku] = useState<string | null>(null);
  const [keywordSaveMessage, setKeywordSaveMessage] = useState<Record<string, string>>({});

  // Stage 2 AI image mockup request state (built 2026-10-15): tracks which SKU currently has a
  // mockup generation in flight so the button can show "Generating..." -- real OpenAI image
  // generation calls take noticeably longer than the Stage 1 text-only checklist above.
  const [requestingMockupForSku, setRequestingMockupForSku] = useState<string | null>(null);

  // Inline listing-draft panel (built 2026-10-15, per founder feedback: keep listing modification
  // on this page instead of sending them to Listing Drafts). This intentionally stops at "Create
  // approval action" -- the real Amazon write still happens afterward in Approval Center ->
  // Execution Gateway, same safety gate as every other listing-copy change in this app (confirmed
  // with the founder before building this; see the standing "no Push to Amazon button" rule
  // documented for Listing Optimizer's own image studio).
  const [listingDraftsBySku, setListingDraftsBySku] = useState<Record<string, ListingDraft[]>>({});
  const [loadingDraftsForSku, setLoadingDraftsForSku] = useState<string | null>(null);
  const [generatingDraftForSku, setGeneratingDraftForSku] = useState<string | null>(null);
  const [creatingActionForDraftId, setCreatingActionForDraftId] = useState<string | null>(null);
  const [draftActionMessage, setDraftActionMessage] = useState<Record<string, string>>({});

  async function loadListingDraftsForSku(sku: string) {
    setLoadingDraftsForSku(sku);
    try {
      const result = await getJson<{ ok: boolean; rows?: ListingDraft[] }>(
        `/api/listing-drafts/by-sku?sellerId=${SELLER_ID}&sku=${encodeURIComponent(sku)}`
      );
      setListingDraftsBySku((current) => ({ ...current, [sku]: result.rows ?? [] }));
    } catch (error) {
      setDraftActionMessage((current) => ({
        ...current,
        [sku]: error instanceof Error ? `Could not load listing drafts: ${error.message}` : "Could not load listing drafts for this SKU."
      }));
    } finally {
      setLoadingDraftsForSku(null);
    }
  }

  async function generateListingDraftForSku(sku: string) {
    setGeneratingDraftForSku(sku);
    setDraftActionMessage((current) => ({ ...current, [sku]: "" }));
    try {
      await postJson(`/api/listing-drafts/generate?sellerId=${SELLER_ID}`, { sku });
      await loadListingDraftsForSku(sku);
    } catch (error) {
      setDraftActionMessage((current) => ({
        ...current,
        [sku]: error instanceof Error ? `Could not generate a listing draft: ${error.message}` : "Could not generate a listing draft for this SKU."
      }));
    } finally {
      setGeneratingDraftForSku(null);
    }
  }

  async function createActionForSkuDraft(sku: string, draftId: string) {
    setCreatingActionForDraftId(draftId);
    try {
      await postJson(`/api/listing-drafts/${encodeURIComponent(draftId)}/create-action`, {});
      await loadListingDraftsForSku(sku);
    } catch (error) {
      setDraftActionMessage((current) => ({
        ...current,
        [sku]: error instanceof Error ? `Could not create an approval action: ${error.message}` : "Could not create an approval action for this draft."
      }));
    } finally {
      setCreatingActionForDraftId(null);
    }
  }

  function toggleKeywordSelection(ownSku: string, phrase: string) {
    setKeywordSelections((current) => {
      const existing = new Set(current[ownSku] ?? []);
      if (existing.has(phrase)) existing.delete(phrase);
      else existing.add(phrase);
      return { ...current, [ownSku]: existing };
    });
  }

  async function handleSaveSelectedKeywords(ownSku: string) {
    const selected = Array.from(keywordSelections[ownSku] ?? []);
    const passport = ownSkuOptions.find((p) => p.sku === ownSku);
    if (!passport || selected.length === 0) return;
    setSavingKeywordsForSku(ownSku);
    setKeywordSaveMessage((current) => ({ ...current, [ownSku]: "" }));
    try {
      await putJson(`/api/product-passports/${passport.id}`, { seoKeywords: selected });
      setKeywordSaveMessage((current) => ({
        ...current,
        [ownSku]: `Saved ${selected.length} keyword${selected.length === 1 ? "" : "s"} to this SKU's SEO keywords. Go to Listing Drafts -> Generate Listing Drafts to get an AI title/bullets/description that weaves these in.`
      }));
    } catch (error) {
      setKeywordSaveMessage((current) => ({
        ...current,
        [ownSku]: error instanceof Error ? `Could not save: ${error.message}` : "Could not save these keywords."
      }));
    } finally {
      setSavingKeywordsForSku(null);
    }
  }

  const ownSkuOptions = (passports.data?.rows ?? []).filter((p) => p.sku);

  async function refreshActiveRun(runId: string) {
    try {
      const result = await competitorBenchmarkApi.getRun(SELLER_ID, runId);
      setActiveRun(result.run);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not refresh this run.");
    }
  }

  function toggleSku(sku: string) {
    setSelectedSkus((current) => {
      if (current.includes(sku)) return current.filter((s) => s !== sku);
      if (current.length >= 20) return current;
      return [...current, sku];
    });
  }

  async function handleCreateRun() {
    if (selectedSkus.length === 0) return;
    setCreating(true);
    setActionError(null);
    try {
      const result = await competitorBenchmarkApi.createRun(SELLER_ID, selectedSkus);
      setActiveRun(result.run);
      setSkippedSkus(result.skippedSkus);
      runsState.reload();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not start this benchmark run.");
    } finally {
      setCreating(false);
    }
  }

  async function handleConfirm(ownSku: string, asin: string, confirmed: boolean) {
    if (!activeRun) return;
    setActionError(null);
    try {
      const result = await competitorBenchmarkApi.confirmCandidates(SELLER_ID, activeRun.id, {
        ownSku,
        confirmedAsins: confirmed ? [asin] : [],
        removedAsins: confirmed ? [] : [asin],
        addedAsins: []
      });
      setActiveRun(result.run);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not update this candidate.");
    }
  }

  async function handleAddAsin(ownSku: string) {
    if (!activeRun) return;
    const draft = (asinDrafts[ownSku] ?? "").trim().toUpperCase();
    if (!draft) return;
    setActionError(null);
    try {
      const result = await competitorBenchmarkApi.confirmCandidates(SELLER_ID, activeRun.id, {
        ownSku,
        confirmedAsins: [],
        removedAsins: [],
        addedAsins: [draft]
      });
      setActiveRun(result.run);
      setAsinDrafts((current) => ({ ...current, [ownSku]: "" }));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not add this ASIN.");
    }
  }

  useEffect(() => {
    if (!embedSku) return;
    let live = true;
    setActiveRun(null);
    setSkippedSkus([]);
    setSelectedSkus([embedSku]);
    setActionError(null);
    setCreating(true);
    (async () => {
      try {
        // Reuse the newest run for this article if there is one, so choosing it again does not start a new run each time.
        const list = await competitorBenchmarkApi.listRuns(SELLER_ID, 50);
        const existing = list.rows.filter((r) => r.ownSkus.includes(embedSku) && r.status !== "FAILED" && r.status !== "DISCOVERING")
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        let run: CompetitorBenchmarkRun;
        if (existing) {
          run = (await competitorBenchmarkApi.getRun(SELLER_ID, existing.id)).run;
        } else {
          const created = await competitorBenchmarkApi.createRun(SELLER_ID, [embedSku]);
          run = created.run;
          if (live) setSkippedSkus(created.skippedSkus);
        }
        if (!live) return;
        setActiveRun(run);
        if (run.status === "AWAITING_CONFIRMATION") {
          setComparing(true);
          const done = await competitorBenchmarkApi.compare(SELLER_ID, run.id);
          if (!live) return;
          setActiveRun(done.run);
        }
        onRunChanged?.();
      } catch (error) {
        if (live) setActionError(error instanceof Error ? error.message : "Could not load competitors for this article.");
      } finally {
        if (live) { setCreating(false); setComparing(false); }
      }
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embedSku]);

  async function handleCompare() {
    if (!activeRun) return;
    setComparing(true);
    setActionError(null);
    try {
      const result = await competitorBenchmarkApi.compare(SELLER_ID, activeRun.id);
      setActiveRun(result.run);
      runsState.reload();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not run the comparison.");
    } finally {
      setComparing(false);
    }
  }

  async function handleRequestMockup(ownSku: string) {
    if (!activeRun) return;
    setActionError(null);
    setRequestingMockupForSku(ownSku);
    try {
      await competitorBenchmarkApi.requestImageMockup(SELLER_ID, activeRun.id, { ownSku, imageSlot: 1 });
      await refreshActiveRun(activeRun.id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not request this image mockup.");
    } finally {
      setRequestingMockupForSku(null);
    }
  }

  return (
    <div className={embedSku ? "" : "page"}>
      {embedSku ? null : <PageHeader
        title="Competitor Benchmark Tool"
        subtitle="Enter up to 20 of your own SKUs, confirm comparable competitor ASINs, and see where your real listing data differs -- price, images, bullets, title length, category sales rank."
      />}
      {embedSku ? (creating || comparing ? <p>Finding and comparing competitors for this article… this can take a minute.</p> : null) : null}
      {embedSku ? null : <div className="brand-card-note" style={{ marginBottom: 16 }}>
        Nothing on this page has been applied to your Amazon listing or to this app's saved listing data. Every result here is a report you can act on manually -- it only ever reads Amazon's official Catalog Items, Listings Items, and Pricing APIs (no scraping) and writes to this tool's own tables.
      </div>}
      {embedSku ? null : <div className="brand-card-note" style={{ marginBottom: 16 }}>
        <strong>Two different limits, don't confuse them:</strong> the "20" below caps how many of <em>your own</em> products can be benchmarked in one run (keeps each run fast within Amazon's rate limits) -- it is not a cap on competitors. Amazon's catalog search auto-suggests up to 15 competitor ASINs per own SKU, and you can add as many more manually as you want on the next screen for any SKU.
      </div>}
      {embedSku ? null : <div className="brand-card-note" style={{ marginBottom: 16 }}>
        <strong>Not shown anywhere on this page: customer ratings or review counts</strong>, for your own SKUs or competitors'. Amazon's Seller Partner API does not expose that data to any seller for any ASIN (there is no endpoint for it) -- so it can't be pulled here without scraping Amazon's pages, which this tool deliberately never does. Everything else here (price, image count, bullet count, title length, category sales rank, and real listing-copy text) is real, directly-pulled Amazon data.
      </div>}

      {embedSku ? null : <Card title={`1. Pick up to 20 of your own SKUs (${selectedSkus.length}/20 selected)`}>
        {passports.loading ? <LoadingBlock /> : passports.error ? <ErrorBlock text="Could not load your product catalog." /> : ownSkuOptions.length === 0 ? (
          <EmptyBlock text="No product passports with a SKU yet. Add products under Product Passport first." />
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <select
                value={pendingSku}
                onChange={(event) => setPendingSku(event.target.value)}
                disabled={selectedSkus.length >= 20}
              >
                <option value="">
                  {selectedSkus.length >= 20 ? "Limit of 20 SKUs reached" : "Select a SKU to add..."}
                </option>
                {ownSkuOptions
                  .filter((product) => !selectedSkus.includes(product.sku as string))
                  .map((product) => {
                    const sku = product.sku as string;
                    return (
                      <option key={sku} value={sku}>
                        {sku} -- {product.productName ?? "Unnamed product"}{product.asin ? ` (${product.asin})` : " (no ASIN)"}
                      </option>
                    );
                  })}
              </select>
              <Button
                className="secondary"
                disabled={!pendingSku || selectedSkus.length >= 20}
                onClick={() => {
                  if (!pendingSku) return;
                  toggleSku(pendingSku);
                  setPendingSku("");
                }}
              >
                Add SKU
              </Button>
            </div>
            {selectedSkus.length > 0 ? (
              <div className="card-list command-card-list" style={{ marginTop: 12 }}>
                {selectedSkus.map((sku) => {
                  const product = ownSkuOptions.find((p) => p.sku === sku);
                  return (
                    <div key={sku} className="command-card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span>
                          <strong>{sku}</strong> -- {product?.productName ?? "Unnamed product"} {product?.asin ? <span className="brand-card-note">({product.asin})</span> : <Badge tone="watch">No ASIN</Badge>}
                        </span>
                        <Button className="secondary" onClick={() => toggleSku(sku)}>Remove</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="soft-state" style={{ marginTop: 12 }}>No SKUs selected yet -- pick one from the dropdown above.</div>
            )}
          </>
        )}
        <div style={{ marginTop: 12 }}>
          <Button onClick={handleCreateRun} disabled={selectedSkus.length === 0 || creating}>
            {creating ? "Starting..." : `Run benchmark on ${selectedSkus.length} SKU${selectedSkus.length === 1 ? "" : "s"}`}
          </Button>
        </div>
        {skippedSkus.length > 0 ? (
          <div className="soft-state error-state" style={{ marginTop: 12 }}>
            Skipped: {skippedSkus.map((s) => `${s.sku} (${s.reason})`).join("; ")}
          </div>
        ) : null}
      </Card>}

      {actionError ? <div className="soft-state error-state">{actionError}</div> : null}

      {!embedSku && runsState.data && runsState.data.rows.length > 0 ? (
        <Card title="Recent runs">
          <div className="card-list command-card-list">
            {runsState.data.rows.map((run) => (
              <div key={run.id} className="command-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>
                  {run.ownSkus.join(", ")} <span className="brand-card-note">({new Date(run.createdAt).toLocaleString()})</span>
                </span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <StatusBadge value={run.status} />
                  <Button className="secondary" onClick={() => refreshActiveRun(run.id)}>Open</Button>
                </span>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {activeRun ? (
        <>
          <Card
            title={`2. Review candidates and compare -- run status: ${activeRun.status}`}
            action={
              <Button onClick={handleCompare} disabled={comparing}>
                {comparing ? "Comparing..." : "Run comparison"}
              </Button>
            }
          >
            {activeRun.errorMessage ? <div className="soft-state error-state">{activeRun.errorMessage}</div> : null}
            <p className="brand-card-note">
              Auto-discovered competitors below are included by default -- click Reject on any that aren't genuinely comparable before running the comparison, or add your own ASIN. Only confirmed (not rejected) ASINs are pulled and compared, so if you reject everything for a SKU, re-confirm or add at least one before comparing.
            </p>
          </Card>

          {activeRun.skus.map((group) => {
            const ownCandidate = group.candidates.find((c) => c.source === "OWN_BASELINE");
            const fetchedListings = group.candidates.filter(
              (c): c is CompetitorBenchmarkCandidate & { data: CompetitorBenchmarkData } => c.data?.fetchStatus === "FETCHED"
            );
            const groupCorpusText = fetchedListings
              .map((c) => [c.title ?? "", ...c.data.bulletText, c.data.description ?? ""].join(" "))
              .join(" ");
            return (
            <Card key={group.ownSku} title={`${group.ownSku}${group.ownAsin ? ` (${group.ownAsin})` : ""}`}>
              {ownCandidate ? (
                <div style={{ marginBottom: 16 }}>
                  <CompetitorBenchmarkCard
                    asin={ownCandidate.asin}
                    title={ownCandidate.title}
                    source={ownCandidate.source}
                    confirmed={ownCandidate.confirmed}
                    isOwn={true}
                    data={ownCandidate.data}
                    corpusText={groupCorpusText}
                  />
                </div>
              ) : null}

              {(() => {
                const ownProduct = ownSkuOptions.find((p) => p.sku === group.ownSku);
                const economicsRow = economicsBySku.get(group.ownSku);
                return (
                  <div className="card-list-item" style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 14, marginBottom: 16 }}>
                    <strong>Profitability Readiness</strong>
                    {economics.loading ? (
                      <LoadingBlock />
                    ) : economicsRow ? (
                      <div style={{ marginTop: 8 }}>
                        <ProfitabilitySummaryRow row={economicsRow} />
                      </div>
                    ) : (
                      <div className="soft-state" style={{ marginTop: 8 }}>
                        No cost data saved yet for this SKU -- add it below to see profit status, target ACOS and break-even ACOS.
                      </div>
                    )}
                    <SkuCostInputPanel
                      sku={group.ownSku}
                      asin={group.ownAsin ?? ownProduct?.asin ?? null}
                      productName={ownCandidate?.title ?? ownProduct?.productName ?? null}
                      passportSubCategory={ownProduct?.subCategory ?? null}
                      economicsRow={economicsRow}
                      onSaved={economics.reload}
                    />
                  </div>
                );
              })()}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12 }}>
                {group.candidates.filter((c) => c.source !== "OWN_BASELINE").map((candidate: CompetitorBenchmarkCandidate) => (
                  <CompetitorBenchmarkCard
                    key={candidate.id}
                    asin={candidate.asin}
                    title={candidate.title}
                    source={candidate.source}
                    confirmed={candidate.confirmed}
                    isOwn={false}
                    data={candidate.data}
                    corpusText={groupCorpusText}
                    onConfirm={(confirmed) => handleConfirm(group.ownSku, candidate.asin, confirmed)}
                  />
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <input
                  placeholder="Add a competitor ASIN"
                  value={asinDrafts[group.ownSku] ?? ""}
                  onChange={(event) => setAsinDrafts((current) => ({ ...current, [group.ownSku]: event.target.value }))}
                />
                <Button className="secondary" onClick={() => handleAddAsin(group.ownSku)}>Add ASIN</Button>
              </div>

              {group.findings.length > 0 ? (
                <div style={{ marginTop: 16 }}>
                  <strong>Findings</strong>
                  <ul>
                    {group.findings.map((finding) => (
                      <li key={finding.dimension}>{finding.gapSummary}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {group.imageBrief ? (
                <div style={{ marginTop: 16 }}>
                  <strong>Image checklist (written, Stage 1)</strong>
                  <ul>
                    {group.imageBrief.recommendedChanges.map((change, index) => (
                      <li key={index}>{change}</li>
                    ))}
                  </ul>
                  <Button
                    className="secondary"
                    onClick={() => handleRequestMockup(group.ownSku)}
                    disabled={requestingMockupForSku === group.ownSku}
                  >
                    {requestingMockupForSku === group.ownSku ? "Generating (this can take up to a minute)..." : "Request AI image mockup (Stage 2)"}
                  </Button>
                  {group.imageMockups.length > 0 ? (() => {
                    const latestMockup = group.imageMockups[group.imageMockups.length - 1];
                    return (
                      <div className="soft-state" style={{ marginTop: 8 }}>
                        {latestMockup.note}
                        {latestMockup.status === "GENERATED" && latestMockup.mockupUrl ? (
                          <div style={{ marginTop: 8 }}>
                            <img
                              src={latestMockup.mockupUrl}
                              alt={`AI-generated image mockup for ${group.ownSku}`}
                              style={{ maxWidth: 320, width: "100%", borderRadius: 6, border: "1px solid #e5e7eb", display: "block" }}
                            />
                          </div>
                        ) : null}
                      </div>
                    );
                  })() : null}
                </div>
              ) : null}

              {group.imageBrief && group.imageBrief.contentGapNotes.length > 0 ? (
                <div style={{ marginTop: 16 }}>
                  <strong>Listing copy ideas (real competitor text, not keyword/search data)</strong>
                  <ul>
                    {group.imageBrief.contentGapNotes.map((note, index) => (
                      <li key={index}>{note}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {(() => {
                if (fetchedListings.length === 0) return null;
                // Raised from 20 -> 60 (2026-10-15, founder feedback: "there should be all
                // keywords") -- extractKeywordPhrases already de-duplicates and ranks by real
                // corpus frequency, so this just stops truncating the list early. The chip CSS
                // below was also tightened (smaller padding/font, scrollable container) to match
                // the denser per-card tag style, since showing more phrases at the old chip size
                // was the "selection tabs very large" complaint.
                const phrases = extractKeywordPhrases(groupCorpusText, groupCorpusText, 60);
                if (phrases.length === 0) return null;
                const selected = keywordSelections[group.ownSku] ?? new Set<string>();
                return (
                  <div style={{ marginTop: 16 }}>
                    <strong>Keyword phrases (pulled from the real title/bullet/description text above -- not search-volume data)</strong>
                    <p className="brand-card-note">
                      Mark the phrases worth going after, then save -- they're written to this SKU's SEO keywords. From there, go to Listing Drafts -&gt; Generate Listing Drafts to get an AI title/bullets/description that weaves these in.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, maxHeight: 220, overflowY: "auto", padding: 4 }}>
                      {phrases.map((phrase) => (
                        <label
                          key={phrase}
                          style={{ display: "inline-flex", alignItems: "center", gap: 4, border: "1px solid #e5e7eb", borderRadius: 4, padding: "2px 6px", fontSize: 12, lineHeight: "18px" }}
                        >
                          <input
                            type="checkbox"
                            checked={selected.has(phrase)}
                            onChange={() => toggleKeywordSelection(group.ownSku, phrase)}
                            style={{ margin: 0 }}
                          />
                          {phrase}
                        </label>
                      ))}
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <Button
                        onClick={() => handleSaveSelectedKeywords(group.ownSku)}
                        disabled={selected.size === 0 || savingKeywordsForSku === group.ownSku}
                      >
                        {savingKeywordsForSku === group.ownSku ? "Saving..." : `Save ${selected.size} selected keyword${selected.size === 1 ? "" : "s"}`}
                      </Button>
                    </div>
                    {keywordSaveMessage[group.ownSku] ? (
                      <div className="soft-state" style={{ marginTop: 8 }}>{keywordSaveMessage[group.ownSku]}</div>
                    ) : null}
                  </div>
                );
              })()}

              {(() => {
                const draftsForSku = listingDraftsBySku[group.ownSku];
                const relevantDrafts = (draftsForSku ?? []).filter((draft) =>
                  ["TITLE", "ITEM_HIGHLIGHTS", "BULLETS", "DESCRIPTION", "BACKEND_KEYWORDS"].includes(String(draft.draftType ?? ""))
                );
                if (embedSku) return null;
                return (
                  <div style={{ marginTop: 16 }}>
                    <strong>New listing draft</strong>
                    <p className="brand-card-note">
                      AI-written title, bullets, and description for this SKU -- automatically weaves in any keywords you've saved above. Review it here, then create an approval action; the actual Amazon update still goes through Approval Center -&gt; Execution Gateway afterward, same as every other listing change in this app.
                    </p>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Button
                        className="secondary"
                        onClick={() => loadListingDraftsForSku(group.ownSku)}
                        disabled={loadingDraftsForSku === group.ownSku}
                      >
                        {loadingDraftsForSku === group.ownSku ? "Loading..." : draftsForSku ? "Refresh drafts" : "Load existing drafts"}
                      </Button>
                      <Button
                        onClick={() => generateListingDraftForSku(group.ownSku)}
                        disabled={generatingDraftForSku === group.ownSku}
                      >
                        {generatingDraftForSku === group.ownSku ? "Generating (AI call in progress)..." : "Generate listing draft for this SKU"}
                      </Button>
                      <Button className="secondary" onClick={() => onOpenListingDraftsForSku(group.ownSku)}>Open full Listing Drafts page</Button>
                    </div>
                    {draftActionMessage[group.ownSku] ? (
                      <div className="soft-state" style={{ marginTop: 8 }}>{draftActionMessage[group.ownSku]}</div>
                    ) : null}
                    {draftsForSku && relevantDrafts.length === 0 ? (
                      <div className="soft-state" style={{ marginTop: 8 }}>
                        No listing drafts for this SKU yet -- click "Generate listing draft for this SKU" above.
                      </div>
                    ) : null}
                    {relevantDrafts.length > 0 ? (
                      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
                        {relevantDrafts.map((draft) => (
                          <div key={draft.id} style={{ border: "1px solid #e5e7eb", borderRadius: 6, padding: 10 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                              <StatusBadge value={draft.draftType} />
                              <StatusBadge value={draft.status ?? "DRAFTED"} />
                            </div>
                            <TextDiffBlock current={draft.currentValue} proposed={draft.proposedValue} reason={draft.reason} />
                            <div className="button-row compact">
                              {draft.actionId ? (
                                <Button
                                  className="secondary"
                                  onClick={() => document.getElementById("approval-center-section")?.scrollIntoView({ behavior: "smooth" })}
                                >
                                  Approval action already created -- review it in Approvals below
                                </Button>
                              ) : (
                                <Button
                                  onClick={() => createActionForSkuDraft(group.ownSku, draft.id)}
                                  disabled={creatingActionForDraftId === draft.id}
                                >
                                  {creatingActionForDraftId === draft.id ? "Creating..." : "Create approval action"}
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })()}
            </Card>
            );
          })}
        </>
      ) : null}

      {/* Approval Center merged in here 2026-10-16, per founder request, instead of living behind
          its own nav tab -- everything below is the same ApprovalCenterPage component, covering
          every action type in the app (PPC, cost data, creative recommendations, passport drafts,
          listing drafts including the ones created above, etc.), not just this tool's own actions. */}
      {embedSku ? null : <div id="approval-center-section" style={{ marginTop: 32, borderTop: "2px solid #e5e7eb", paddingTop: 24 }}>
        <ApprovalCenterPage />
      </div>}
    </div>
  );
}

// Listing Optimizer: Scoring + Gap Analysis (built 2026-10-05, claude/listing-optimizer-image-studio-spec.md
// Part A Steps 2-3). Scoring-only, start to finish: this page never writes to Amazon or to this app's live
// listing data. It REUSES the Competitor Benchmark Tool's already-confirmed, already-fetched competitor
// data (nothing here calls Amazon itself) and writes only to this feature's own listing_optimizer_analyses
// table. Text generation and image generation are later phases, not built yet -- this page only scores.

const LISTING_OPTIMIZER_SUBSCORE_LABELS: Record<string, string> = {
  IS: "Image Score",
  RS: "Review Score",
  PS: "Price Score",
  TS: "Title Score",
  BS: "Bullet Score",
  KS: "Keyword Score",
  CSF: "Creative Strength"
};

const LISTING_OPTIMIZER_SUBSCORE_ORDER = ["IS", "RS", "PS", "TS", "BS", "KS", "CSF"];

function listingOptimizerStatusBadge(status: string): ReactNode {
  const style: Record<string, { bg: string; fg: string; label: string }> = {
    computed: { bg: "#e6f4ea", fg: "#1e7a34", label: "Computed" },
    partial: { bg: "#fff4e0", fg: "#9a6700", label: "Partial -- floor only" },
    unknown: { bg: "#f1f1f3", fg: "#6b7280", label: "Unknown -- excluded" }
  };
  const s = style[status] ?? style.unknown;
  return (
    <span style={{ background: s.bg, color: s.fg, borderRadius: 4, padding: "2px 8px", fontSize: 12, fontWeight: 600 }}>
      {s.label}
    </span>
  );
}

function listingOptimizerInputSourceLabel(source: string): string {
  if (source === "real_data") return "real data";
  if (source === "ai_judged") return "AI-judged";
  if (source === "manual_entry") return "manual entry";
  return "missing";
}

function ListingOptimizerSubScoreCard({ subKey, result }: { subKey: string; result: ListingOptimizerSubScoreResult | undefined }) {
  if (!result) {
    return (
      <div className="brand-card-note" style={{ padding: 12 }}>
        <strong>{LISTING_OPTIMIZER_SUBSCORE_LABELS[subKey] ?? subKey}</strong>: not computed this run.
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <strong>{LISTING_OPTIMIZER_SUBSCORE_LABELS[subKey] ?? subKey}</strong>
        {listingOptimizerStatusBadge(result.status)}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
        {result.value === null ? "--" : result.value}
        <span style={{ fontSize: 14, fontWeight: 400, color: "#6b7280" }}> / 100</span>
      </div>
      <div style={{ fontSize: 13, color: "#374151" }}>
        {Object.entries(result.inputs).map(([inputKey, input]) => (
          <div key={inputKey} style={{ marginBottom: 2 }}>
            <span style={{ fontFamily: "monospace" }}>{inputKey}</span>: {input.value === null ? "--" : input.value}{" "}
            <em style={{ color: "#6b7280" }}>({listingOptimizerInputSourceLabel(input.source)})</em>
            {input.reason ? <span style={{ color: "#6b7280" }}> -- {input.reason}</span> : null}
          </div>
        ))}
      </div>
      {result.notes.length > 0 ? (
        <div style={{ marginTop: 6, fontSize: 12, color: "#9a6700" }}>
          {result.notes.map((note, index) => (
            <div key={index}>{note}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ListingOptimizerPage() {
  const passports = useApi<ApiRows<ProductPassport>>(() => getJson(`/api/product-passports?sellerId=${SELLER_ID}`));
  const ownSkuOptions = (passports.data?.rows ?? []).filter((p) => p.sku);

  const [selectedSku, setSelectedSku] = useState("");
  const historyState = useApi<{ ok: boolean; rows: ListingOptimizerAnalysis[] }>(
    () => (selectedSku ? listingOptimizerApi.listAnalyses(SELLER_ID, selectedSku) : Promise.resolve({ ok: true, rows: [] })),
    [selectedSku]
  );

  const [keywordsText, setKeywordsText] = useState("");
  const [ownReviewCount, setOwnReviewCount] = useState("");
  const [ownRating, setOwnRating] = useState("");
  const [ownHasVideo, setOwnHasVideo] = useState<"" | "yes" | "no">("");
  const [ownImageQualityScore, setOwnImageQualityScore] = useState("");
  const [useAiJudging, setUseAiJudging] = useState(true);
  const [running, setRunning] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeAnalysis, setActiveAnalysis] = useState<ListingOptimizerAnalysis | null>(null);
  const [expandedCompetitorAsin, setExpandedCompetitorAsin] = useState<string | null>(null);

  function triState(value: "" | "yes" | "no"): boolean | null {
    if (value === "yes") return true;
    if (value === "no") return false;
    return null;
  }

  async function handleRunAnalysis() {
    if (!selectedSku) return;
    setRunning(true);
    setActionError(null);
    try {
      const keywords = keywordsText
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      const result = await listingOptimizerApi.analyze(SELLER_ID, {
        sku: selectedSku,
        highVolumeKeywords: keywords,
        ownReviewCount: ownReviewCount.trim() ? Number(ownReviewCount) : null,
        ownRating: ownRating.trim() ? Number(ownRating) : null,
        ownHasVideo: triState(ownHasVideo),
        ownHasLifestyleImage: null,
        ownImageQualityScore: ownImageQualityScore.trim() ? Number(ownImageQualityScore) : null,
        useAiJudging
      });
      setActiveAnalysis(result.analysis);
      historyState.reload();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not run this analysis.");
    } finally {
      setRunning(false);
    }
  }

  const displayedAnalysis = activeAnalysis ?? historyState.data?.rows?.[0] ?? null;

  return (
    <div className="page">
      <PageHeader
        title="Listing Optimizer"
        subtitle="Conversion Score, ranked gaps, and priorities for one listing at a time -- scores your real data against real competitors, nothing invented."
      />
      <Card title="Run a new analysis">
        {passports.loading ? (
          <LoadingBlock />
        ) : passports.error ? (
          <ErrorBlock text="Could not load your product catalog." />
        ) : ownSkuOptions.length === 0 ? (
          <EmptyBlock text="No product passports with a SKU yet. Add products under Product Passport first." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 560 }}>
            <label>
              SKU to score
              <select value={selectedSku} onChange={(event) => setSelectedSku(event.target.value)} style={{ display: "block", width: "100%", marginTop: 4 }}>
                <option value="">Select a SKU...</option>
                {ownSkuOptions.map((product) => {
                  const sku = product.sku as string;
                  return (
                    <option key={sku} value={sku}>
                      {sku} -- {product.productName ?? "Unnamed product"}{product.asin ? ` (${product.asin})` : " (no ASIN)"}
                    </option>
                  );
                })}
              </select>
            </label>

            <label>
              High-volume keywords (comma-separated, optional -- a literal text match against your real title/bullets, never Amazon search-volume or rank data. Leave blank to auto-use real converting search terms from this ASIN's own Amazon Ads data instead, when available)
              <input
                type="text"
                value={keywordsText}
                onChange={(event) => setKeywordsText(event.target.value)}
                placeholder="e.g. test tube planter, wooden stand vase"
                style={{ display: "block", width: "100%", marginTop: 4 }}
              />
            </label>

            <div style={{ display: "flex", gap: 10 }}>
              <label style={{ flex: 1 }}>
                Your review count (optional -- from Seller Central, not available via API)
                <input type="number" min={0} value={ownReviewCount} onChange={(event) => setOwnReviewCount(event.target.value)} style={{ display: "block", width: "100%", marginTop: 4 }} />
              </label>
              <label style={{ flex: 1 }}>
                Your rating 1-5 (optional)
                <input type="number" min={1} max={5} step={0.1} value={ownRating} onChange={(event) => setOwnRating(event.target.value)} style={{ display: "block", width: "100%", marginTop: 4 }} />
              </label>
            </div>

            <label style={{ maxWidth: 280 }}>
              Does this listing have a video?
              <select value={ownHasVideo} onChange={(event) => setOwnHasVideo(event.target.value as "" | "yes" | "no")} style={{ display: "block", width: "100%", marginTop: 4 }}>
                <option value="">Don't know / skip</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>

            <label>
              Main-image quality, 0-1 (optional -- 1 = pure white background, sharp, product fills 80-90% of frame. Leave blank to let AI vision judge your real main image automatically)
              <input
                type="number"
                min={0}
                max={1}
                step={0.1}
                value={ownImageQualityScore}
                onChange={(event) => setOwnImageQualityScore(event.target.value)}
                style={{ display: "block", width: 160, marginTop: 4 }}
              />
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={useAiJudging} onChange={(event) => setUseAiJudging(event.target.checked)} />
              Use AI to judge title readability, bullet clarity, and feature/benefit (real AI Gateway calls, subject to your daily/monthly budget)
            </label>

            {actionError ? <ErrorBlock text={actionError} /> : null}

            <Button onClick={handleRunAnalysis} disabled={!selectedSku || running}>
              {running ? "Scoring..." : "Run analysis"}
            </Button>
          </div>
        )}
      </Card>

      {displayedAnalysis ? (
        <ListingOptimizerResultView analysis={displayedAnalysis} expandedCompetitorAsin={expandedCompetitorAsin} onToggleCompetitor={setExpandedCompetitorAsin} />
      ) : historyState.loading ? (
        <LoadingBlock />
      ) : null}
    </div>
  );
}

function ListingOptimizerResultView({
  analysis,
  expandedCompetitorAsin,
  onToggleCompetitor
}: {
  analysis: ListingOptimizerAnalysis;
  expandedCompetitorAsin: string | null;
  onToggleCompetitor: (asin: string | null) => void;
}) {
  return (
    <>
      <Card title={`Conversion Score -- ${analysis.ownSku} (${analysis.brand})`}>
        {analysis.status !== "DONE" ? (
          <EmptyBlock text="This analysis could not be completed." />
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
              <div style={{ fontSize: 44, fontWeight: 700 }}>{analysis.overallScore ?? "--"}</div>
              <div style={{ fontSize: 18, color: "#374151" }}>{analysis.grade ?? "Not enough data yet"}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
              {LISTING_OPTIMIZER_SUBSCORE_ORDER.map((key) => (
                <ListingOptimizerSubScoreCard key={key} subKey={key} result={analysis.subScores[key as keyof ListingOptimizerSubScores]} />
              ))}
            </div>
          </>
        )}
      </Card>

      {analysis.gaps.length > 0 ? (
        <Card title="Top 5 highest-impact gaps">
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            {analysis.gaps.map((gap) => (
              <li key={gap.subScore} style={{ marginBottom: 10 }}>
                <strong>{gap.label}</strong> -- up to {gap.impact} point(s).
                <div style={{ color: "#374151", fontSize: 14 }}>{gap.actionText}</div>
                <div style={{ color: "#6b7280", fontSize: 13 }}>
                  You: {gap.ownValue ?? "--"} · Competitor average: {gap.competitorAverage ?? "n/a"} · Top 3 average: {gap.top3Average ?? "n/a"}
                </div>
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      <Card title={`Confirmed competitors scored (${analysis.competitorSummary.length})`}>
        {analysis.competitorSummary.length === 0 ? (
          <EmptyBlock text="No comparable competitors were found for this SKU (Amazon's catalog search returned nothing usable, or every suggested match was rejected in the Competitor Benchmark Tool). You can add a competitor ASIN manually there, then re-run this analysis." />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                <th style={{ padding: 6 }}>ASIN</th>
                <th style={{ padding: 6 }}>Title</th>
                <th style={{ padding: 6 }}>Overall score</th>
                <th style={{ padding: 6 }} />
              </tr>
            </thead>
            <tbody>
              {analysis.competitorSummary.map((competitor) => (
                <Fragment key={competitor.asin}>
                  <tr style={{ borderBottom: "1px solid #f1f1f3" }}>
                    <td style={{ padding: 6, fontFamily: "monospace" }}>{competitor.asin}</td>
                    <td style={{ padding: 6 }}>{competitor.title ?? "(title not fetched)"}</td>
                    <td style={{ padding: 6 }}>{competitor.overallScore ?? "--"}</td>
                    <td style={{ padding: 6 }}>
                      <Button className="secondary" onClick={() => onToggleCompetitor(expandedCompetitorAsin === competitor.asin ? null : competitor.asin)}>
                        {expandedCompetitorAsin === competitor.asin ? "Hide detail" : "View detail"}
                      </Button>
                    </td>
                  </tr>
                  {expandedCompetitorAsin === competitor.asin ? (
                    <tr>
                      <td colSpan={4} style={{ padding: 12, background: "#fafafa" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                          {LISTING_OPTIMIZER_SUBSCORE_ORDER.map((key) => (
                            <ListingOptimizerSubScoreCard key={key} subKey={key} result={competitor.subScores[key as keyof ListingOptimizerSubScores]} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}

type PpcGuardrailBatchAction = "reject" | "monitor" | "complete";

const PPC_GUARDRAIL_BATCH_ACTIONS: Record<PpcGuardrailBatchAction, { path: string; note: string; label: string; workingLabel: string }> = {
  reject: {
    path: "/api/action-ledger/batch/reject",
    note: "Rejected in batch from PPC Guardrail Triage",
    label: "Reject",
    workingLabel: "Rejecting..."
  },
  monitor: {
    path: "/api/action-ledger/batch/monitor",
    note: "Moved to monitoring in batch from PPC Guardrail Triage",
    label: "Watch",
    workingLabel: "Moving..."
  },
  complete: {
    path: "/api/action-ledger/batch/complete",
    note: "Marked reviewed in batch from PPC Guardrail Triage",
    label: "Mark Reviewed",
    workingLabel: "Saving..."
  }
};

// Runs one of the three real batch endpoints the Approval Center already uses (there is no
// batch-approve endpoint for PPC_GUARDRAIL_REVIEW rows -- see the backend's getPpcGuardrailTriage
// comment) against an arbitrary list of ids, chunked to the API's 100-id batch cap.
async function runPpcGuardrailBatchAction(action: PpcGuardrailBatchAction, ids: string[]): Promise<{ updatedCount: number; skippedCount: number }> {
  const config = PPC_GUARDRAIL_BATCH_ACTIONS[action];
  const chunks = chunkIds(ids, 100);
  let updatedCount = 0;
  let skippedCount = 0;
  for (const chunk of chunks) {
    const response = await postJson<BatchActionResult>(config.path, {
      sellerId: SELLER_ID,
      ids: chunk,
      note: config.note,
      actor: "founder"
    });
    const counts = batchCountsOf(response);
    updatedCount += counts.updatedCount;
    skippedCount += counts.skippedCount;
  }
  return { updatedCount, skippedCount };
}

// recommendedAction values here are SCREAMING_SNAKE_CASE (e.g. "DO_NOT_SCALE_FIX_PRICE_COST_OR_BUNDLE").
// labelize() assumes camelCase and inserts a space before every uppercase letter, which mangles an
// all-caps string into single spaced-out letters -- this just turns underscores into spaces instead.
function formatGuardrailAction(value: string): string {
  return value.replace(/_/g, " ").trim();
}

function PpcGuardrailCampaignGroupCard({
  group,
  onAction,
  processingAction
}: {
  group: PpcGuardrailCampaignGroup;
  onAction: (group: PpcGuardrailCampaignGroup, action: PpcGuardrailBatchAction) => void;
  processingAction: PpcGuardrailBatchAction | null;
}) {
  const disabled = processingAction !== null;
  const extraKeywords = group.sampleKeywords.length < group.keywordCount
    ? group.keywordCount - group.sampleKeywords.length
    : 0;

  return (
    <article className="item-card command-item-card">
      <div className="item-top">
        <strong>{formatEmpty(group.campaignName)}</strong>
        <span className="value-negative">{formatMoney(group.realCostAtRisk)} at risk</span>
      </div>
      <div className="detail-grid">
        <MetricRow label="Ad Group" value={formatEmpty(group.adGroupName)} />
        <MetricRow label="Keywords Flagged" value={group.keywordCount} />
        <MetricRow label="Guardrail Recommends" value={group.recommendedAction ? formatGuardrailAction(group.recommendedAction) : "—"} />
      </div>
      <p className="brand-card-note">
        Sample keywords: {group.sampleKeywords.join(", ")}
        {extraKeywords > 0 ? ` (+${extraKeywords} more)` : ""}
      </p>
      <div className="button-row compact">
        <button type="button" onClick={() => onAction(group, "reject")} disabled={disabled}>
          {processingAction === "reject" ? PPC_GUARDRAIL_BATCH_ACTIONS.reject.workingLabel : `Reject all ${group.keywordCount}`}
        </button>
        <button type="button" onClick={() => onAction(group, "monitor")} disabled={disabled}>
          {processingAction === "monitor" ? PPC_GUARDRAIL_BATCH_ACTIONS.monitor.workingLabel : `Watch all ${group.keywordCount}`}
        </button>
        <button type="button" onClick={() => onAction(group, "complete")} disabled={disabled}>
          {processingAction === "complete" ? PPC_GUARDRAIL_BATCH_ACTIONS.complete.workingLabel : `Mark reviewed (${group.keywordCount})`}
        </button>
      </div>
    </article>
  );
}

function PpcGuardrailProductGroupRow({
  item,
  selected,
  onToggle
}: {
  item: PpcGuardrailProductGroup;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <article className={`item-card command-item-card ${selected ? "selected" : ""}`}>
      <div className="item-top">
        <label className="batch-checkbox" aria-label={`Select ${item.asin ?? item.sku ?? item.actionLedgerId}`}>
          <input type="checkbox" checked={selected} onChange={() => onToggle(item.actionLedgerId)} />
        </label>
        <strong>{formatEmpty(item.productTitle)}</strong>
        <span className="value-negative">{formatMoney(item.realCostAtRisk)} at risk</span>
      </div>
      <div className="detail-grid">
        {item.asin ? <MetricRow label="ASIN" value={item.asin} /> : null}
        {item.sku ? <MetricRow label="SKU" value={item.sku} /> : null}
        <MetricRow label="Guardrail Recommends" value={item.recommendedAction ? formatGuardrailAction(item.recommendedAction) : "—"} />
      </div>
    </article>
  );
}

function PpcGuardrailTriagePage() {
  const report = useApi<PpcGuardrailTriageReport>(() =>
    getJson(`/api/action-ledger/ppc-guardrail-triage?sellerId=${SELLER_ID}`)
  );
  const [campaignProcessing, setCampaignProcessing] = useState<{ key: string; action: PpcGuardrailBatchAction } | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(() => new Set());
  const [productBatchAction, setProductBatchAction] = useState<PpcGuardrailBatchAction | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const data = report.data;
  const campaignGroups = data?.campaignGroups ?? [];
  const productGroups = data?.productGroups ?? [];

  function toggleProduct(id: string) {
    setSelectedProductIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectAllProducts() {
    setSelectedProductIds(new Set(productGroups.map((item) => item.actionLedgerId)));
  }

  function clearProductSelection() {
    setSelectedProductIds(new Set());
  }

  async function actOnCampaignGroup(group: PpcGuardrailCampaignGroup, action: PpcGuardrailBatchAction) {
    const key = `${group.campaignId ?? group.campaignName}::${group.adGroupId ?? group.adGroupName ?? ""}`;
    const confirmed = window.confirm(
      `${PPC_GUARDRAIL_BATCH_ACTIONS[action].label} all ${group.keywordCount} flagged keywords in "${group.campaignName}"${group.adGroupName ? ` / ${group.adGroupName}` : ""}?`
    );
    if (!confirmed) return;

    setCampaignProcessing({ key, action });
    setMessage(null);
    try {
      const result = await runPpcGuardrailBatchAction(action, group.actionLedgerIds);
      report.reload();
      setMessage({ type: "success", text: `${PPC_GUARDRAIL_BATCH_ACTIONS[action].label} finished for "${group.campaignName}". Updated ${result.updatedCount}, skipped ${result.skippedCount}.` });
    } catch (error) {
      setMessage({ type: "error", text: `${PPC_GUARDRAIL_BATCH_ACTIONS[action].label} failed: ${sanitizeActionError(error)}` });
    } finally {
      setCampaignProcessing(null);
    }
  }

  async function actOnSelectedProducts(action: PpcGuardrailBatchAction) {
    const ids = Array.from(selectedProductIds);
    if (ids.length === 0) return;
    const confirmed = window.confirm(`${PPC_GUARDRAIL_BATCH_ACTIONS[action].label} ${ids.length} selected product flag${ids.length === 1 ? "" : "s"}?`);
    if (!confirmed) return;

    setProductBatchAction(action);
    setMessage(null);
    try {
      const result = await runPpcGuardrailBatchAction(action, ids);
      setSelectedProductIds(new Set());
      report.reload();
      setMessage({ type: "success", text: `${PPC_GUARDRAIL_BATCH_ACTIONS[action].label} finished. Updated ${result.updatedCount}, skipped ${result.skippedCount}.` });
    } catch (error) {
      setMessage({ type: "error", text: `${PPC_GUARDRAIL_BATCH_ACTIONS[action].label} failed: ${sanitizeActionError(error)}` });
    } finally {
      setProductBatchAction(null);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="PPC Guardrail Triage"
        subtitle="The PPC profit-guardrail backlog grouped by real pattern and ranked by real rupees at risk, so you can act on a whole campaign or product at once instead of reviewing every row one by one."
      />
      {report.loading ? <LoadingBlock /> : report.error ? <ErrorBlock text="Could not load PPC guardrail triage." /> : data ? (
        <>
          <div className="summary-strip command-summary">
            <MetricTile label="Pending Guardrail Rows" value={data.totalPendingRows} />
            <MetricTile label="Real ₹ At Risk" value={formatMoney(data.totalRealCostAtRisk)} />
            <MetricTile label="Rows With Real Cost Data" value={data.rowsWithRealCostData} />
            <MetricTile label="Campaigns Flagged" value={campaignGroups.length} />
            <MetricTile label="Products Flagged" value={productGroups.length} />
          </div>
          {message ? (
            <div className={`soft-state ${message.type === "error" ? "error-state" : ""}`}>{message.text}</div>
          ) : null}

          <Card title="Campaign-level flags (keyword rows with no product ID)">
            <p className="brand-card-note">
              These rows have no ASIN or SKU -- Amazon only gives a keyword and a campaign/ad group for them. Fixing one
              campaign&apos;s targeting or bids resolves every keyword flagged under it, so they are grouped by campaign here
              instead of listed one row per keyword.
            </p>
            {campaignGroups.length === 0 ? (
              <EmptyBlock text="No campaign-level (keyword) guardrail flags are pending right now." />
            ) : (
              <div className="card-list command-card-list">
                {campaignGroups.map((group) => {
                  const key = `${group.campaignId ?? group.campaignName}::${group.adGroupId ?? group.adGroupName ?? ""}`;
                  return (
                    <PpcGuardrailCampaignGroupCard
                      key={key}
                      group={group}
                      onAction={actOnCampaignGroup}
                      processingAction={campaignProcessing?.key === key ? campaignProcessing.action : null}
                    />
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            title="Product-level flags (ranked by real rupees at risk)"
            action={productGroups.length > 0 ? (
              <div className="button-row compact">
                <button type="button" className="secondary tiny-button" onClick={selectAllProducts} disabled={productBatchAction !== null}>
                  Select All ({productGroups.length})
                </button>
                <button type="button" className="secondary tiny-button" onClick={clearProductSelection} disabled={productBatchAction !== null}>
                  Clear
                </button>
              </div>
            ) : null}
          >
            {productGroups.length === 0 ? (
              <EmptyBlock text="No product-level (ASIN/SKU) guardrail flags are pending right now." />
            ) : (
              <>
                {selectedProductIds.size > 0 ? (
                  <div className="batch-action-bar" aria-label="Batch actions">
                    <div>
                      <strong>Selected: {selectedProductIds.size}</strong>
                    </div>
                    <div className="button-row compact">
                      <button type="button" onClick={() => actOnSelectedProducts("reject")} disabled={productBatchAction !== null}>
                        {productBatchAction === "reject" ? "Rejecting..." : "Reject Selected"}
                      </button>
                      <button type="button" onClick={() => actOnSelectedProducts("monitor")} disabled={productBatchAction !== null}>
                        {productBatchAction === "monitor" ? "Moving..." : "Watch Selected"}
                      </button>
                      <button type="button" onClick={() => actOnSelectedProducts("complete")} disabled={productBatchAction !== null}>
                        {productBatchAction === "complete" ? "Saving..." : "Mark Reviewed Selected"}
                      </button>
                    </div>
                  </div>
                ) : null}
                <div className="card-list command-card-list">
                  {productGroups.map((item) => (
                    <PpcGuardrailProductGroupRow
                      key={item.actionLedgerId}
                      item={item}
                      selected={selectedProductIds.has(item.actionLedgerId)}
                      onToggle={toggleProduct}
                    />
                  ))}
                </div>
              </>
            )}
          </Card>
        </>
      ) : <EmptyBlock text="No data yet." />}
    </div>
  );
}

const SOCIAL_CONTENT_PLATFORM_OPTIONS: SocialContentPlatform[] = ["INSTAGRAM", "FACEBOOK", "YOUTUBE", "PINTEREST", "OTHER"];
const SOCIAL_CONTENT_STATUS_OPTIONS: SocialContentStatus[] = ["PLANNED", "POSTED", "SKIPPED"];

const emptySocialContentForm = {
  platform: "INSTAGRAM" as SocialContentPlatform,
  contentType: "",
  title: "",
  sku: "",
  status: "PLANNED" as SocialContentStatus,
  plannedDate: "",
  postedDate: "",
  notes: ""
};

function SocialContentCalendarPage() {
  const entries = useApi<ApiRows<SocialContentLogRow>>(() => socialContentLogApi.list(SELLER_ID));
  const rows = rowsOf<SocialContentLogRow>(entries.data);
  const [form, setForm] = useState(emptySocialContentForm);
  const [actionState, setActionState] = useState({ id: "", message: "", error: "" });

  const sortedRows = [...rows].sort((a, b) => {
    const aDate = a.postedDate ?? a.plannedDate ?? a.createdAt;
    const bDate = b.postedDate ?? b.plannedDate ?? b.createdAt;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });

  const postedCount = rows.filter((row) => row.status === "POSTED").length;
  const plannedCount = rows.filter((row) => row.status === "PLANNED").length;
  const mostRecentPosted = rows
    .filter((row) => row.status === "POSTED" && row.postedDate)
    .sort((a, b) => new Date(b.postedDate as string).getTime() - new Date(a.postedDate as string).getTime())[0];

  async function submit(event: FormEvent) {
    event.preventDefault();
    setActionState({ id: "create", message: "", error: "" });
    try {
      await socialContentLogApi.create({
        sellerId: SELLER_ID,
        platform: form.platform,
        contentType: form.contentType || null,
        title: form.title || null,
        sku: form.sku || null,
        status: form.status,
        plannedDate: form.plannedDate || null,
        postedDate: form.postedDate || null,
        notes: form.notes || null
      });
      setForm(emptySocialContentForm);
      setActionState({ id: "", message: "Entry logged.", error: "" });
      entries.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not save this entry. Check the dates are in YYYY-MM-DD format." });
    }
  }

  async function markPosted(row: SocialContentLogRow) {
    setActionState({ id: row.id, message: "", error: "" });
    try {
      await socialContentLogApi.update(row.id, {
        status: "POSTED",
        postedDate: row.postedDate ?? new Date().toISOString().slice(0, 10)
      });
      setActionState({ id: "", message: "Marked as posted.", error: "" });
      entries.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not update this entry." });
    }
  }

  async function remove(row: SocialContentLogRow) {
    if (!window.confirm("Delete this log entry? This only removes this one row you logged.")) return;
    setActionState({ id: row.id, message: "", error: "" });
    try {
      await socialContentLogApi.remove(row.id);
      setActionState({ id: "", message: "Entry deleted.", error: "" });
      entries.reload();
    } catch {
      setActionState({ id: "", message: "", error: "Could not delete this entry." });
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Social Content Calendar"
        subtitle="Log what you've posted (or plan to post) so the Social Content engines can flag real gaps instead of guessing."
      />
      <SafetyBanner text="This only stores your own log entries. It never posts anything to Instagram, Facebook, or anywhere else." />
      <div className="summary-strip command-summary">
        <MetricTile label="Logged Posts" value={postedCount} />
        <MetricTile label="Planned" value={plannedCount} />
        <MetricTile label="Last Posted" value={mostRecentPosted?.postedDate ? formatEmpty(mostRecentPosted.postedDate) : "Never logged"} />
      </div>
      <Card title="Log a Post or Plan">
        <form className="form-grid" onSubmit={submit}>
          <SelectField label="Platform" value={form.platform} options={SOCIAL_CONTENT_PLATFORM_OPTIONS} onChange={(value) => setForm({ ...form, platform: value as SocialContentPlatform })} />
          <SelectField label="Status" value={form.status} options={SOCIAL_CONTENT_STATUS_OPTIONS} onChange={(value) => setForm({ ...form, status: value as SocialContentStatus })} />
          <TextInput label="Content Type (post, reel, story, video)" value={form.contentType} onChange={(value) => setForm({ ...form, contentType: value })} />
          <TextInput label="Title / What it's about" value={form.title} onChange={(value) => setForm({ ...form, title: value })} />
          <TextInput label="Related SKU (optional)" value={form.sku} onChange={(value) => setForm({ ...form, sku: value })} />
          <TextInput label="Planned Date" type="date" value={form.plannedDate} onChange={(value) => setForm({ ...form, plannedDate: value })} />
          <TextInput label="Posted Date (fill in once it's live)" type="date" value={form.postedDate} onChange={(value) => setForm({ ...form, postedDate: value })} />
          <TextArea label="Notes" value={form.notes} onChange={(value) => setForm({ ...form, notes: value })} />
          <div className="button-row"><button type="submit" disabled={actionState.id === "create"}>Log Entry</button></div>
        </form>
      </Card>
      {actionState.message ? <div className="soft-state success-state">{actionState.message}</div> : null}
      {actionState.error ? <div className="soft-state error-state">{actionState.error}</div> : null}
      <Card title="Log History">
        {entries.loading ? <LoadingBlock /> : entries.error ? <ErrorBlock text="Could not load the social content log." /> : sortedRows.length === 0 ? (
          <EmptyBlock text="Nothing logged yet. Once you log your first post or plan, the Social Content engines will start checking real gaps against it." />
        ) : (
          <div className="card-list command-card-list">
            {sortedRows.map((row) => (
              <article className="item-card command-item-card" key={row.id}>
                <div className="item-top"><strong>{formatEmpty(row.title) === "-" ? row.platform : row.title}</strong><StatusBadge value={row.status} /></div>
                <div className="badge-row">
                  <StatusBadge value={row.platform} />
                  {row.contentType ? <StatusBadge value={row.contentType} /> : null}
                </div>
                <div className="detail-grid">
                  <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                  <MetricRow label="Planned Date" value={formatEmpty(row.plannedDate)} />
                  <MetricRow label="Posted Date" value={formatEmpty(row.postedDate)} />
                  <MetricRow label="Notes" value={formatEmpty(row.notes)} />
                </div>
                <div className="button-row compact">
                  {row.status !== "POSTED" ? (
                    <button type="button" onClick={() => markPosted(row)} disabled={actionState.id === row.id}>Mark Posted</button>
                  ) : null}
                  <button type="button" className="danger-button secondary" onClick={() => remove(row)} disabled={actionState.id === row.id}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function NotificationOutboxPage() {
  const summary = useApi<NotificationSummary>(() => notificationOutboxApi.summary(SELLER_ID));
  const messages = useApi<ApiRows<NotificationMessage>>(() => notificationOutboxApi.messages(SELLER_ID, 100));
  const settings = useApi<NotificationSettings>(() => notificationOutboxApi.settings(SELLER_ID));
  const data = notificationSummaryOf(summary.data);
  const settingsData = notificationSettingsOf(settings.data);
  const rows = notificationMessagesOf(messages.data);
  const settingsMissing = !settings.loading && (settings.error || Object.keys(settingsData).length === 0);
  const [processing, setProcessing] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function refresh() {
    summary.reload();
    messages.reload();
    settings.reload();
  }

  async function initialize() {
    setProcessing("initialize");
    setMessage("");
    setError("");
    try {
      await notificationOutboxApi.initialize(SELLER_ID);
      setMessage("Notification settings initialized.");
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  async function sendMessage(id: string) {
    setProcessing(`send:${id}`);
    setMessage("");
    setError("");
    try {
      const response = await notificationOutboxApi.send(id);
      setMessage(blockedOutcomeMessage(response, "Notification sending blocked safely."));
      refresh();
    } catch (requestError) {
      const sanitized = sanitizeActionError(requestError);
      const safeBlock = ["BLOCK", "DISABLED", "PROVIDER", "MISSING", "NOT CONFIGURED"].some((term) => normalizeState(sanitized).includes(term));
      if (safeBlock) {
        setMessage("Notification sending blocked safely.");
        setError("");
      } else {
        setError(sanitized);
      }
    } finally {
      setProcessing("");
    }
  }

  return (
    <div className="page">
      <PageHeader title="Notification Outbox" subtitle="Queued founder notifications. External sending is disabled unless explicitly configured." />
      <SafetyBanner text="No email, WhatsApp, or Slack is sent unless settings and provider are configured." />
      <div className="stack">
        {settingsMissing ? <div className="button-row"><button type="button" onClick={initialize} disabled={processing !== ""}>Initialize Notification Settings</button></div> : null}
        {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load notification summary." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Queued" value={summaryNumber(data, ["queued", "queuedCount"], rows.filter((row) => normalizeState(row.status) === "QUEUED").length)} />
            <MetricTile label="Sent" value={summaryNumber(data, ["sent", "sentCount"], rows.filter((row) => normalizeState(row.status) === "SENT").length)} />
            <MetricTile label="Blocked" value={summaryNumber(data, ["blocked", "blockedCount"], rows.filter((row) => normalizeState(row.status).includes("BLOCK")).length)} />
            <MetricTile label="Failed" value={summaryNumber(data, ["failed", "failedCount"], rows.filter((row) => normalizeState(row.status) === "FAILED").length)} />
            <MetricTile label="External Notifications Enabled" value={<StatusBadge value={readBoolean(readFirst(settingsData, ["externalNotificationsEnabled"]) ?? readFirst(data, ["externalNotificationsEnabled"])) ? "ENABLED" : "DISABLED"} />} />
            <MetricTile label="Email Enabled" value={<StatusBadge value={readBoolean(readFirst(settingsData, ["emailEnabled"]) ?? readFirst(data, ["emailEnabled"])) ? "ENABLED" : "DISABLED"} />} />
            <MetricTile label="WhatsApp Enabled" value={<StatusBadge value={readBoolean(readFirst(settingsData, ["whatsappEnabled"]) ?? readFirst(data, ["whatsAppEnabled"])) ? "ENABLED" : "DISABLED"} />} />
            <MetricTile label="Slack Enabled" value={<StatusBadge value={readBoolean(readFirst(settingsData, ["slackEnabled"]) ?? readFirst(data, ["slackEnabled"])) ? "ENABLED" : "DISABLED"} />} />
          </div>
        )}
        <Card title="Messages">
          {messages.loading ? <LoadingBlock /> : messages.error ? <ErrorBlock text="Could not load notification messages." /> : rows.length === 0 ? <EmptyBlock text="No queued founder notifications yet." /> : (
            <div className="card-list command-card-list">
              {rows.map((row, index) => {
                const id = String(row.id ?? "").trim();
                return (
                  <article className="item-card command-item-card" key={String(id || index)}>
                    <div className="item-top">
                      <strong>{formatEmpty(row.subject ?? row.sourceModule ?? row.channel)}</strong>
                      <StatusBadge value={row.status ?? "UNKNOWN"} />
                    </div>
                    <p className="long-text">{formatEmpty(row.message)}</p>
                    <div className="detail-grid">
                      <MetricRow label="Created At" value={formatLocalDateTime(row.createdAt)} />
                      <MetricRow label="Channel" value={formatEmpty(row.channel)} />
                      <MetricRow label="Recipient" value={formatEmpty(row.recipient)} />
                      <MetricRow label="Severity" value={<SeverityBadge value={row.severity} />} />
                      <MetricRow label="Source Module" value={formatEmpty(row.sourceModule)} />
                      <MetricRow label="Send Attempts" value={formatEmpty(row.sendAttempts)} />
                      <MetricRow label="Last Error" value={<span className="long-text">{formatEmpty(row.lastError)}</span>} />
                    </div>
                    <div className="button-row compact">
                      <button type="button" onClick={() => sendMessage(id)} disabled={!id || processing !== ""}>Send/Test Block</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function SecurityGuardrailsPage() {
  const summary = useApi<SecurityGuardrailSummary>(() => securityGuardrailsApi.summary(SELLER_ID));
  const audit = useApi<ApiRows<SecurityAuditEvent>>(() => securityGuardrailsApi.audit(SELLER_ID, 100));
  const data = securityGuardrailSummaryOf(summary.data);
  const rows = securityAuditEventsOf(audit.data);
  const [form, setForm] = useState({ action: "LIVE_PPC_EXECUTION", actor: "founder", confirmText: "" });
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function runCheck(event: FormEvent) {
    event.preventDefault();
    setProcessing(true);
    setMessage("");
    setError("");
    try {
      const response = await securityGuardrailsApi.check({ sellerId: SELLER_ID, ...form });
      setResult(hardeningResultOf(response));
      setMessage(responseWasBlocked(response) ? "Security guardrail blocked this action safely." : "Security guardrail check completed.");
      summary.reload();
      audit.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Security Guardrails" subtitle="Audit and block dangerous actions unless founder, confirmation, and safety checks pass." />
      <SafetyBanner text="Security guardrails do not replace authentication, but they provide backend safety auditing." />
      <div className="stack">
        {summary.loading ? <LoadingBlock /> : summary.error ? <ErrorBlock text="Could not load security guardrail summary." /> : (
          <div className="summary-strip command-summary">
            <MetricTile label="Total Checks" value={summaryNumber(data, ["totalChecks"], rows.length)} />
            <MetricTile label="Allowed" value={summaryNumber(data, ["allowed", "allowedCount"], rows.filter((row) => readBoolean(row.allowed)).length)} />
            <MetricTile label="Blocked" value={summaryNumber(data, ["blocked", "blockedCount"], rows.filter((row) => !readBoolean(row.allowed)).length)} />
            <MetricTile label="Dangerous Blocks" value={summaryNumber(data, ["dangerousBlocks"], 0)} />
            <MetricTile label="Latest Blocked Action" value={formatEmpty(readFirst(data, ["latestBlockedAction"]) ?? rows.find((row) => !readBoolean(row.allowed))?.action)} />
          </div>
        )}
        <Card title="Manual Check">
          <form className="form-grid" onSubmit={runCheck}>
            <SelectField label="Action" value={form.action} options={guardrailActions} onChange={(value) => setForm({ ...form, action: value })} />
            <TextInput label="Actor" value={form.actor} onChange={(value) => setForm({ ...form, actor: value })} />
            <TextInput label="Confirm Text" value={form.confirmText} onChange={(value) => setForm({ ...form, confirmText: value })} />
            <div className="button-row"><button type="submit" disabled={processing}>Run Guardrail Check</button></div>
          </form>
          {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
          {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        </Card>
        <ResultPanel title="Guardrail Result" result={result} />
        <Card title="Audit">
          {audit.loading ? <LoadingBlock /> : audit.error ? <ErrorBlock text="Could not load security audit events." /> : rows.length === 0 ? <EmptyBlock text="No security guardrail events yet." /> : (
            <div className="table-wrap command-table">
              <table>
                <thead>
                  <tr>
                    <th>Created At</th>
                    <th>Actor</th>
                    <th>Event Type</th>
                    <th>Route</th>
                    <th>Action</th>
                    <th>Allowed</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={String(row.id ?? `${row.action}-${index}`)}>
                      <td>{formatLocalDateTime(row.createdAt)}</td>
                      <td>{formatEmpty(row.actor)}</td>
                      <td>{formatEmpty(row.eventType)}</td>
                      <td className="wrap-cell">{formatEmpty(row.route)}</td>
                      <td>{formatEmpty(row.action)}</td>
                      <td><StatusBadge value={readBoolean(row.allowed) ? "ALLOWED" : "BLOCKED"} /></td>
                      <td className="wrap-cell">{formatEmpty(row.reason)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function RollbackCenterPage() {
  const summary = useApi<RollbackSummary>(() => rollbackApi.summary(SELLER_ID));
  const snapshots = useApi<ApiRows<RollbackSnapshot>>(() => rollbackApi.snapshots(SELLER_ID, 100));
  const data = hardeningSummaryOf<RollbackSummary>(summary.data);
  const rows = hardeningRowsOf<RollbackSnapshot>(snapshots.data);
  const [actionId, setActionId] = useState("");
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState("");

  const refresh = () => {
    summary.reload();
    snapshots.reload();
  };

  async function captureSnapshot() {
    const trimmed = actionId.trim();
    if (!trimmed) {
      setError("Action ID is required.");
      return;
    }
    setProcessing("capture");
    setError("");
    setMessage("");
    try {
      setResult(hardeningResultOf(await rollbackApi.capture(trimmed)));
      setMessage("Rollback snapshot captured.");
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  async function runSnapshot(snapshotId: string, mode: "preview" | "execute") {
    if (!snapshotId) return;
    if (mode === "execute" && !window.confirm("Rollback execution is blocked in V1. This will only test the safety block.")) return;
    setProcessing(`${mode}:${snapshotId}`);
    setError("");
    setMessage("");
    try {
      const response = mode === "preview" ? await rollbackApi.preview(snapshotId) : await rollbackApi.execute(snapshotId);
      setResult(hardeningResultOf(response));
      setMessage(mode === "execute" && responseWasBlocked(response) ? "Safety block working. Rollback execution is disabled." : "Rollback preview response received.");
      refresh();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  return (
    <div className="page">
      <PageHeader title="Rollback Center" subtitle="Capture and preview rollback snapshots before any future live execution. Rollback execution is blocked in V1." />
      <SafetyBanner text="Rollback execution is blocked in V1. Preview only. No marketplace changes are made." />
      <div className="stack">
        <div className="summary-strip command-summary">
          <MetricTile label="Total Snapshots" value={summaryNumber(data, ["totalSnapshots", "total"], rows.length)} />
          <MetricTile label="Captured Snapshots" value={summaryNumber(data, ["capturedSnapshots", "capturedCount"], rows.filter((row) => normalizeState(row.snapshotStatus).includes("CAPTURE")).length)} />
          <MetricTile label="Previewed Snapshots" value={summaryNumber(data, ["previewedSnapshots", "previewedCount"], rows.filter((row) => normalizeState(row.snapshotStatus).includes("PREVIEW")).length)} />
          <MetricTile label="Executed Rollbacks" value={summaryNumber(data, ["executedRollbacks", "executedCount"], 0)} />
          <MetricTile label="Blocked Rollbacks" value={summaryNumber(data, ["blockedRollbacks", "blockedCount", "notExecutedCount"], rows.filter((row) => normalizeState(row.rollbackStatus).includes("BLOCK")).length)} />
          <MetricTile label="Latest Snapshot At" value={formatLocalDateTime(readFirst(data, ["latestSnapshotAt"]))} />
        </div>
        <Card title="Capture Snapshot">
          <div className="form-grid">
            <TextInput label="Action ID" value={actionId} onChange={setActionId} />
            <div className="button-row gateway-buttons">
              <button type="button" onClick={captureSnapshot} disabled={processing === "capture"}>Capture Snapshot</button>
              <button type="button" className="secondary" onClick={refresh}>Refresh</button>
            </div>
          </div>
          {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
          {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        </Card>
        <ResultPanel title="Rollback Result" result={result} />
        <Card title="Snapshots">
          {snapshots.loading || summary.loading ? <LoadingBlock /> : snapshots.error || summary.error ? <ErrorBlock text="Could not load rollback snapshots." /> : rows.length === 0 ? (
            <div className="soft-state">
              <p>No rollback snapshots yet. Capture a snapshot by action ID before previewing a rollback plan.</p>
              <div className="button-row compact">
                <button type="button" disabled>Preview Rollback</button>
                <button type="button" className="danger-button live-block-button" disabled>Execute Rollback Block Test</button>
              </div>
              <p className="section-note">Rollback execution is blocked in V1. Disabled controls are shown here as a safety cue until a snapshot exists.</p>
            </div>
          ) : (
            <div className="card-list command-card-list">
              {rows.map((row, index) => {
                const snapshotId = snapshotIdOf(row);
                return (
                  <article className="item-card command-item-card" key={String(snapshotId || index)}>
                    <div className="item-top">
                      <strong>{formatShortId(snapshotId)}</strong>
                      <StatusBadge value={row.rollbackStatus ?? row.snapshotStatus ?? "CAPTURED"} />
                    </div>
                    <div className="detail-grid">
                      <MetricRow label="Created At" value={formatLocalDateTime(row.createdAt)} />
                      <MetricRow label="Action ID" value={formatShortId(row.actionId)} />
                      <MetricRow label="Source Module" value={formatEmpty(row.sourceModule)} />
                      <MetricRow label="Entity Type" value={formatEmpty(row.entityType)} />
                      <MetricRow label="Entity ID" value={formatEmpty(row.entityId)} />
                      <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                      <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                      <MetricRow label="Snapshot Type" value={formatEmpty(row.snapshotType)} />
                      <MetricRow label="Snapshot Status" value={<StatusBadge value={row.snapshotStatus ?? "UNKNOWN"} />} />
                      <MetricRow label="Rollback Status" value={<StatusBadge value={row.rollbackStatus ?? "BLOCKED"} />} />
                      <MetricRow label="Captured By" value={formatEmpty(row.capturedBy)} />
                      <MetricRow label="Notes" value={<span className="long-text">{formatEmpty(row.notes)}</span>} />
                    </div>
                    <div className="button-row compact">
                      <button type="button" onClick={() => runSnapshot(snapshotId, "preview")} disabled={!snapshotId || processing === `preview:${snapshotId}`}>Preview Rollback</button>
                      <button type="button" className="danger-button live-block-button" onClick={() => runSnapshot(snapshotId, "execute")} disabled={!snapshotId || processing === `execute:${snapshotId}`}>Execute Rollback Block Test</button>
                    </div>
                    <p className="section-note">Rollback execution is blocked in V1. This button only tests the safety block.</p>
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ApprovalExecutionPage({ setActiveTab }: { setActiveTab: (tab: Tab) => void }) {
  const summary = useApi<ApprovalExecutionSummary>(() => approvalExecutionApi.summary(SELLER_ID));
  const actions = useApi<ApiRows<ApprovalReadyAction>>(() => approvalExecutionApi.readyActions(SELLER_ID, 100));
  const data = hardeningSummaryOf<ApprovalExecutionSummary>(summary.data);
  const rows = hardeningRowsOf<ApprovalReadyAction>(actions.data);
  const [actionType, setActionType] = useState("All");
  const [riskLevel, setRiskLevel] = useState("All");
  const [source, setSource] = useState("All");
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState("");
  const filteredRows = rows.filter((row) => {
    const haystack = [row.sku, row.asin].map((value) => String(value ?? "").toLowerCase()).join(" ");
    return (actionType === "All" || String(row.actionType ?? "") === actionType) &&
      (riskLevel === "All" || normalizeState(row.riskLevel) === riskLevel) &&
      (source === "All" || String(row.source ?? "") === source) &&
      (!search.trim() || haystack.includes(search.trim().toLowerCase()));
  });

  async function runAction(row: ApprovalReadyAction, mode: "preview" | "shadow" | "live") {
    const id = actionIdOf(row);
    if (!id) return;
    if (mode === "shadow" && !window.confirm("Run shadow execution? No external action will be executed.")) return;
    if (mode === "live" && !window.confirm("Live execution is blocked in V1. This only tests the block.")) return;
    setProcessing(`${mode}:${id}`);
    setError("");
    setMessage("");
    try {
      const response = mode === "preview" ? await approvalExecutionApi.preview(id) : mode === "shadow" ? await approvalExecutionApi.executeShadow(id) : await approvalExecutionApi.executeLive(id);
      setResult(hardeningResultOf(response));
      setMessage(mode === "live" && responseWasBlocked(response) ? "Safety block working. Live execution remains disabled." : "Approval execution response received.");
      summary.reload();
      actions.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setProcessing("");
    }
  }

  return (
    <div className="page">
      <PageHeader title="Approval Execution Bridge" subtitle="Approved actions ready for preview or shadow execution. Live execution is blocked." />
      <SafetyBanner text="Only approved actions can be previewed or shadow-executed. Live execution is blocked." />
      <div className="stack">
        <div className="button-row">
          <button type="button" onClick={() => setActiveTab("Competitor Benchmark Tool")}>Open Approval Center</button>
          <button type="button" className="secondary" onClick={() => { summary.reload(); actions.reload(); }}>Refresh</button>
        </div>
        <div className="summary-strip command-summary">
          <MetricTile label="Ready Actions" value={summaryNumber(data, ["readyActions", "readyActionCount", "readyCount"], rows.length)} />
          <MetricTile label="Previewed Actions" value={summaryNumber(data, ["previewedActions", "previewedCount"], 0)} />
          <MetricTile label="Shadow Executions" value={summaryNumber(data, ["shadowExecutions", "shadowExecutionCount"], 0)} />
          <MetricTile label="Live Blocked Attempts" value={summaryNumber(data, ["liveBlockedAttempts", "liveBlockedCount"], 0)} />
          <MetricTile label="Unsupported Actions" value={summaryNumber(data, ["unsupportedActions", "unsupportedCount"], 0)} />
          <MetricTile label="High Risk Ready Actions" value={summaryNumber(data, ["highRiskReadyActions", "highRiskCount", "highRiskReadyCount"], rows.filter((row) => normalizeState(row.riskLevel).includes("HIGH")).length)} />
        </div>
        {message ? <div className="soft-state success-state compact-state">{message}</div> : null}
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        <ResultPanel title="Execution Result" result={result} />
        <Card title="Ready Actions">
          <div className="form-grid filters-grid">
            <SelectField label="Action Type" value={actionType} options={["All", ...uniqueTextValues(rows.map((row) => row.actionType))]} onChange={setActionType} />
            <SelectField label="Risk Level" value={riskLevel} options={["All", ...uniqueTextValues(rows.map((row) => normalizeState(row.riskLevel || "UNKNOWN")))]} onChange={setRiskLevel} />
            <SelectField label="Source" value={source} options={["All", ...uniqueTextValues(rows.map((row) => row.source))]} onChange={setSource} />
            <TextInput label="SKU/ASIN Search" value={search} onChange={setSearch} />
          </div>
          {actions.loading || summary.loading ? <LoadingBlock /> : actions.error || summary.error ? <ErrorBlock text="Could not load approval execution data." /> : filteredRows.length === 0 ? <EmptyBlock text="No approved actions are ready for execution bridge review." /> : (
            <div className="card-list command-card-list">
              {filteredRows.map((row, index) => {
                const id = actionIdOf(row);
                return (
                  <article className="item-card command-item-card" key={String(id || index)}>
                    <div className="item-top">
                      <strong>{formatEmpty(row.title ?? row.actionType)}</strong>
                      <StatusBadge value={row.riskLevel ?? "UNKNOWN"} />
                    </div>
                    <p className="long-text">{formatEmpty(row.summary)}</p>
                    <div className="detail-grid">
                      <MetricRow label="Action ID" value={formatShortId(id)} />
                      <MetricRow label="Action Type" value={formatEmpty(row.actionType)} />
                      <MetricRow label="Entity Type" value={formatEmpty(row.entityType)} />
                      <MetricRow label="Entity ID" value={formatEmpty(row.entityId)} />
                      <MetricRow label="SKU" value={formatEmpty(row.sku)} />
                      <MetricRow label="ASIN" value={formatEmpty(row.asin)} />
                      <MetricRow label="Approval Status" value={<StatusBadge value={row.approvalStatus ?? "APPROVED"} />} />
                      <MetricRow label="State" value={<StatusBadge value={row.state ?? "READY"} />} />
                      <MetricRow label="Source" value={formatEmpty(row.source)} />
                      <MetricRow label="Created At" value={formatLocalDateTime(row.createdAt)} />
                    </div>
                    <div className="button-row compact">
                      <button type="button" onClick={() => runAction(row, "preview")} disabled={!id || processing === `preview:${id}`}>Preview</button>
                      <button type="button" onClick={() => runAction(row, "shadow")} disabled={!id || processing === `shadow:${id}`}>Execute Shadow</button>
                      <button type="button" className="danger-button live-block-button" onClick={() => runAction(row, "live")} disabled={!id || processing === `live:${id}`}>Try Live Block</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function MaintenancePage() {
  const summary = useApi<MaintenanceSummary>(() => maintenanceApi.summary(SELLER_ID));
  const runs = useApi<ApiRows<MaintenanceRun>>(() => maintenanceApi.runs(SELLER_ID, 50));
  const data = hardeningSummaryOf<MaintenanceSummary>(summary.data);
  const latestRun = recordOf(readFirst(data, ["latestRun"]));
  const rows = hardeningRowsOf<MaintenanceRun>(runs.data);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AnyRecord | null>(null);
  const [error, setError] = useState("");

  async function runMaintenance() {
    if (!window.confirm("Run safe maintenance now? No external action will be executed.")) return;
    setRunning(true);
    setError("");
    try {
      setResult(hardeningResultOf(await maintenanceApi.run(SELLER_ID)));
      summary.reload();
      runs.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Maintenance Runner" subtitle="Run safe internal housekeeping: safety setup, alert generation, data freshness, learning rebuild, and health check." />
      <SafetyBanner text="Maintenance runs internal checks only. No Amazon, Ads, listing, image, A+, social, notification, or AI action is executed." />
      <div className="stack">
        <div className="button-row"><button type="button" onClick={runMaintenance} disabled={running}>{running ? "Running maintenance..." : "Run Maintenance"}</button></div>
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        <div className="summary-strip command-summary">
          <MetricTile label="Latest Run Status" value={<StatusBadge value={readFirst(latestRun, ["runStatus"]) ?? readFirst(data, ["latestRunStatus", "runStatus"]) ?? "UNKNOWN"} />} />
          <MetricTile label="Runs Today" value={summaryNumber(data, ["runsToday", "todayRuns", "totalRuns"], 0)} />
          <MetricTile label="Alerts Generated" value={summaryNumber(latestRun, ["alertsGenerated"], summaryNumber(data, ["alertsGenerated"], 0))} />
          <MetricTile label="Data Sources Checked" value={summaryNumber(latestRun, ["dataSourcesChecked"], summaryNumber(data, ["dataSourcesChecked"], 0))} />
          <MetricTile label="Learning Rebuilt" value={<StatusBadge value={safeBooleanLabel(readFirst(latestRun, ["learningRebuilt"]) ?? readFirst(data, ["learningRebuilt"]), "YES", "NO")} />} />
          <MetricTile label="Health Status" value={<StatusBadge value={readFirst(latestRun, ["healthStatus"]) ?? readFirst(data, ["healthStatus"]) ?? "UNKNOWN"} />} />
        </div>
        <ResultPanel title="Maintenance Result" result={result} />
        <Card title="Runs">
          {runs.loading || summary.loading ? <LoadingBlock text={running ? "Running maintenance..." : "Loading maintenance runs..."} /> : runs.error || summary.error ? <ErrorBlock text="Could not load maintenance runs." /> : rows.length === 0 ? <EmptyBlock text="No maintenance runs yet." /> : (
            <div className="card-list command-card-list">
              {rows.map((row, index) => (
                <article className="item-card command-item-card" key={String(row.runId ?? row.id ?? index)}>
                  <div className="item-top">
                    <strong>{formatShortId(row.runId ?? row.id)}</strong>
                    <StatusBadge value={row.runStatus ?? "UNKNOWN"} />
                  </div>
                  <div className="detail-grid">
                    <MetricRow label="Started At" value={formatLocalDateTime(row.startedAt)} />
                    <MetricRow label="Finished At" value={formatLocalDateTime(row.finishedAt)} />
                    <MetricRow label="Run Type" value={formatEmpty(row.runType)} />
                    <MetricRow label="Safety Initialized" value={readBoolean(row.safetyInitialized) ? "Yes" : "No"} />
                    <MetricRow label="Alert Rules Seeded" value={readBoolean(row.alertRulesSeeded) ? "Yes" : "No"} />
                    <MetricRow label="Alerts Generated" value={formatEmpty(row.alertsGenerated)} />
                    <MetricRow label="Data Sources Checked" value={formatEmpty(row.dataSourcesChecked)} />
                    <MetricRow label="Learning Rebuilt" value={readBoolean(row.learningRebuilt) ? "Yes" : "No"} />
                    <MetricRow label="Health Status" value={<StatusBadge value={row.healthStatus ?? "UNKNOWN"} />} />
                    <MetricRow label="Warnings" value={<JsonSnippet value={row.warnings ?? []} />} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function QaSmokePage() {
  const latest = useApi<QaSmokeLatest>(() => qaSmokeApi.latest(SELLER_ID));
  const runs = useApi<ApiRows<QaSmokeRun>>(() => qaSmokeApi.runs(SELLER_ID, 20));
  const latestData = qaSmokeLatestOf(latest.data);
  const runRows = hardeningRowsOf<QaSmokeRun>(runs.data);
  const checks = hardeningRowsOf<QaSmokeCheck>(latest.data, latestData.checks);
  const blockers = dailyList(readFirst(latestData, ["blockers"]));
  const warnings = dailyList(readFirst(latestData, ["warnings"]));
  const totalChecks = summaryNumber(latestData, ["totalChecks"], checks.length);
  const failCount = summaryNumber(latestData, ["failCount"], checks.filter((row) => normalizeState(row.status) === "FAIL").length);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  async function runSmoke() {
    if (!window.confirm("Run QA smoke test now? This checks internal APIs only.")) return;
    setRunning(true);
    setError("");
    try {
      await qaSmokeApi.run(SELLER_ID);
      latest.reload();
      runs.reload();
    } catch (requestError) {
      setError(sanitizeActionError(requestError));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="QA Smoke Test Center" subtitle="Run backend smoke tests across all critical modules before enabling future execution." />
      <SafetyBanner text="QA Smoke only checks system readiness. It does not execute marketplace changes." />
      <div className="stack">
        <div className="button-row"><button type="button" onClick={runSmoke} disabled={running}>{running ? "Running QA smoke..." : "Run QA Smoke Test"}</button></div>
        {error ? <div className="soft-state error-state compact-state">{error}</div> : null}
        {totalChecks === 23 && failCount === 0 ? <div className="soft-state success-state compact-state">QA Smoke PASS</div> : null}
        {latest.loading ? <LoadingBlock /> : latest.error ? <ErrorBlock text="Could not load latest QA smoke result." /> : (
          <>
            <div className="summary-strip command-summary">
              <MetricTile label="Run Status" value={<StatusBadge value={readFirst(latestData, ["runStatus"]) ?? "UNKNOWN"} />} />
              <MetricTile label="Total Checks" value={totalChecks} />
              <MetricTile label="Pass Count" value={summaryNumber(latestData, ["passCount"], checks.filter((row) => normalizeState(row.status) === "PASS").length)} />
              <MetricTile label="Warn Count" value={summaryNumber(latestData, ["warnCount"], checks.filter((row) => ["WARN", "WARNING"].includes(normalizeState(row.status))).length)} />
              <MetricTile label="Fail Count" value={failCount} />
              <MetricTile label="Blockers Count" value={summaryNumber(latestData, ["blockersCount"], blockers.length)} />
              <MetricTile label="Warnings Count" value={summaryNumber(latestData, ["warningsCount"], warnings.length)} />
            </div>
            <Card title="Checks">
              {checks.length === 0 ? <EmptyBlock text="No QA smoke checks returned yet." /> : (
                <div className="card-list command-card-list">
                  {checks.map((row, index) => (
                    <article className="item-card command-item-card" key={String(row.key ?? index)}>
                      <div className="item-top">
                        <strong>{formatEmpty(row.name ?? row.key)}</strong>
                        <StatusBadge value={row.status ?? "UNKNOWN"} />
                      </div>
                      <p className="long-text">{formatEmpty(row.message)}</p>
                      <div className="detail-grid">
                        <MetricRow label="Key" value={formatEmpty(row.key)} />
                        <MetricRow label="Critical" value={readBoolean(row.critical) ? "Yes" : "No"} />
                        <MetricRow label="Duration Ms" value={formatEmpty(row.durationMs)} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </Card>
            <div className="dashboard-grid today">
              <ListTextCard title="Blockers" rows={blockers} emptyText="No QA blockers returned." />
              <ListTextCard title="Warnings" rows={warnings} emptyText="No QA warnings returned." />
            </div>
          </>
        )}
        <Card title="Previous Runs">
          {runs.loading ? <LoadingBlock /> : runs.error ? <ErrorBlock text="Could not load previous QA smoke runs." /> : runRows.length === 0 ? <EmptyBlock text="No previous QA smoke runs yet." /> : (
            <div className="card-list command-card-list">
              {runRows.map((row, index) => (
                <article className="item-card command-item-card" key={String(row.runId ?? row.id ?? index)}>
                  <div className="item-top">
                    <strong>{formatShortId(row.runId ?? row.id)}</strong>
                    <StatusBadge value={row.runStatus ?? "UNKNOWN"} />
                  </div>
                  <div className="detail-grid">
                    <MetricRow label="Started At" value={formatLocalDateTime(row.startedAt)} />
                    <MetricRow label="Finished At" value={formatLocalDateTime(row.finishedAt)} />
                    <MetricRow label="Total Checks" value={formatEmpty(row.totalChecks)} />
                    <MetricRow label="Pass Count" value={formatEmpty(row.passCount)} />
                    <MetricRow label="Warn Count" value={formatEmpty(row.warnCount)} />
                    <MetricRow label="Fail Count" value={formatEmpty(row.failCount)} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="page-title g8-pagehead">
      <div>
        <span className="eyebrow">Leafy Dew AI-CGO · Amazon IN</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="metric-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ObjectCard({
  title,
  data,
  moneyKeys = [],
  percentKeys = []
}: {
  title: string;
  data: AnyRecord;
  moneyKeys?: string[];
  percentKeys?: string[];
}) {
  const entries = Object.entries(data);
  return (
    <Card title={title}>
      {entries.length === 0 ? <EmptyBlock /> : (
        <div className="detail-grid">
          {entries.map(([key, value]) => (
            <MetricRow
              key={key}
              label={labelize(key)}
              value={moneyKeys.includes(key) ? formatMoney(value) : percentKeys.includes(key) ? formatPercent(value) : formatObjectValue(value)}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

function ListCard({ title, rows }: { title: string; rows: AnyRecord[] }) {
  return (
    <Card title={title}>
      {rows.length === 0 ? <EmptyBlock /> : (
        <div className="card-list">
          {rows.slice(0, 10).map((row, index) => (
            <article className="item-card compact-card" key={String(row.id ?? row.title ?? index)}>
              {Object.entries(row).slice(0, 8).map(([key, value]) => (
                <MetricRow key={key} label={labelize(key)} value={formatObjectValue(value)} />
              ))}
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

function formatObjectValue(value: unknown): ReactNode {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "number") return Number.isInteger(value) ? value : value.toFixed(2);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function labelize(value: string): string {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default App;

