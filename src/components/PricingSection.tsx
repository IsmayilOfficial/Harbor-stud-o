import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Link2,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { CurrencyCode } from './CommandPalette';
import { downloadCsvFile } from '../utils/kitExports';
import {
  clearCapturedLeads,
  loadCapturedLeads,
  type CapturedLead,
} from '../utils/leadsStorage';

export interface PlanTier {
  id: 'starter' | 'pro' | 'agency';
  name: string;
  audience: string;
  priceUsd: number;
  billing: string;
  summary: string;
  recommended?: boolean;
  features: string[];
  ctaPrefix: string;
}

interface SavedOrder {
  orderId: string;
  planId: 'pro' | 'agency';
  planName: string;
  licenseKey: string;
  seats: number;
  status: 'active' | 'revoked';
  buyerName: string;
  buyerEmail: string;
  currency: CurrencyCode;
  amountPaid: number;
  promoUsed: boolean;
  issuedAt: string;
}

interface PaymentLinksConfig {
  proUrl: string;
  agencyUrl: string;
}

const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP' },
  AZN: { symbol: '₼', rate: 1.7, label: 'AZN' },
};

const ORDERS_STORAGE_KEY = 'harbor-studio-demo-orders-v1';
const PAYMENT_LINKS_STORAGE_KEY = 'harbor-studio-payment-links-v1';

export const PRICING_PLANS: readonly PlanTier[] = [
  {
    id: 'starter',
    name: 'Starter Kit',
    audience: 'For solo learners',
    priceUsd: 0,
    billing: 'Free forever',
    summary: 'Explore all 16 interactive React conversions and compare them side-by-side against vanilla JavaScript.',
    features: [
      '16 React + TypeScript components',
      'Side-by-side Vanilla JS code diffs',
      'Light & dark mode support',
      'Local progress & bookmark tracker',
      'Personal study license',
    ],
    ctaPrefix: 'Start free',
  },
  {
    id: 'pro',
    name: 'Pro License',
    audience: 'For freelance builders',
    priceUsd: 49,
    billing: 'One-time payment',
    summary: 'Ship the complete Harbor Studio website and reusable components in commercial client projects.',
    recommended: true,
    features: [
      'Everything in Starter Kit',
      'Full combined Harbor Studio website',
      'Unlimited personal & client sites',
      'Theme Customizer & export tools',
      'Lifetime component updates',
    ],
    ctaPrefix: 'Buy Pro',
  },
  {
    id: 'agency',
    name: 'Agency License',
    audience: 'For teams & studios',
    priceUsd: 149,
    billing: 'One-time payment',
    summary: 'Equip your entire engineering team to build, customize, and redistribute SaaS or client products.',
    features: [
      'Everything in Pro License',
      'Up to 10 team developer seats',
      'SaaS & end-product redistribution rights',
      'Complete Seller Kit docs bundle',
      'Lifetime updates for all seats',
    ],
    ctaPrefix: 'Buy Agency',
  },
];

const COMPARISON_ROWS = [
  { feature: 'Interactive components', starter: '16', pro: '16 + Combined site', agency: '16 + Combined site' },
  { feature: 'TypeScript & Tailwind v4', starter: 'Included', pro: 'Included', agency: 'Included' },
  { feature: 'Vanilla JS vs. React diffs', starter: 'Included', pro: 'Included', agency: 'Included' },
  { feature: 'Commercial client projects', starter: 'Personal only', pro: 'Unlimited', agency: 'Unlimited + SaaS' },
  { feature: 'Developer seats', starter: '1', pro: '1', agency: 'Up to 10' },
  { feature: 'Updates', starter: 'Current version', pro: 'Lifetime', agency: 'Lifetime' },
] as const;

function convertPrice(
  usd: number,
  currency: CurrencyCode,
  liveRates?: Record<CurrencyCode, number> | null
): number {
  const rate = liveRates?.[currency] ?? CURRENCY_CONFIG[currency].rate;
  return Math.round(usd * rate);
}

function formatMoney(amount: number, currency: CurrencyCode, decimals = false): string {
  const { symbol } = CURRENCY_CONFIG[currency];
  return `${symbol}${decimals ? amount.toFixed(2) : Math.round(amount).toString()}`;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPrintableInvoiceHtml(order: SavedOrder): string {
  const amountText = `${formatMoney(order.amountPaid, order.currency, true)} ${order.currency}`;
  const issuedDate = order.issuedAt.slice(0, 10);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${escapeHtml(order.orderId)} — Harbor Studio</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; margin: 40px; line-height: 1.5; }
    .sheet { max-width: 720px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 36px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 24px; }
    .brand { font-size: 20px; font-weight: 700; }
    .muted { color: #64748b; font-size: 13px; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 24px 0; }
    table { width: 100%; border-collapse: collapse; margin: 24px 0; font-size: 14px; }
    th { text-align: left; font-size: 12px; color: #64748b; border-bottom: 1px solid #e2e8f0; padding: 10px 0; }
    td { padding: 14px 0; border-bottom: 1px solid #f1f5f9; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 700; }
    .keybox { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-top: 20px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">Harbor Studio</div>
        <div class="muted">Created by Ismayil Tahmazov · github.com/IsmayilOfficial</div>
      </div>
      <div class="right">
        <div class="mono" style="font-weight:700;">INVOICE ${escapeHtml(order.orderId)}</div>
        <div class="muted">Issued ${escapeHtml(issuedDate)} · Status: ${escapeHtml(order.status.toUpperCase())}</div>
      </div>
    </div>
    <div class="grid">
      <div>
        <div class="muted">Bill to</div>
        <div style="font-weight:600;">${escapeHtml(order.buyerName || 'Customer')}</div>
        <div class="muted">${escapeHtml(order.buyerEmail || '—')}</div>
      </div>
      <div class="right">
        <div class="muted">Product</div>
        <div style="font-weight:600;">Harbor Studio 16-Component UI Kit</div>
        <div class="muted">React 19 · TypeScript · Tailwind CSS v4</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Seats</th>
          <th>Promo</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(order.planName)}</td>
          <td class="mono">${order.seats}</td>
          <td class="mono">${order.promoUsed ? 'HARBOR20 (-20%)' : '—'}</td>
          <td class="right mono total">${escapeHtml(amountText)}</td>
        </tr>
      </tbody>
    </table>
    <div class="keybox">
      <div class="muted">Verifiable License Key</div>
      <div class="mono" style="font-weight:700; margin-top:4px;">${escapeHtml(order.licenseKey)}</div>
    </div>
  </div>
</body>
</html>`;
}

function sanitizeHttpsUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

const KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomBlock(length = 4): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += KEY_ALPHABET[Math.floor(Math.random() * KEY_ALPHABET.length)];
  }
  return out;
}

function generateLicenseKey(planId: 'pro' | 'agency'): string {
  const prefix = planId === 'agency' ? 'AGY' : 'PRO';
  return `HS-${prefix}-${randomBlock()}-${randomBlock()}-${randomBlock()}`;
}

function loadSavedOrders(): SavedOrder[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .map((item) => {
        const planName = typeof item.planName === 'string' ? item.planName : 'Pro License';
        const inferredPlan: 'pro' | 'agency' =
          item.planId === 'agency' || planName.toLowerCase().includes('agency') ? 'agency' : 'pro';
        const orderId = typeof item.orderId === 'string' ? item.orderId : `HS-${randomBlock(6)}`;
        return {
          orderId,
          planId: inferredPlan,
          planName,
          licenseKey:
            typeof item.licenseKey === 'string' && item.licenseKey
              ? item.licenseKey
              : `HS-${inferredPlan === 'agency' ? 'AGY' : 'PRO'}-${orderId.replace(/[^A-Z0-9]/gi, '').slice(-4).padEnd(4, '0')}-9K4M-2026`,
          seats: typeof item.seats === 'number' ? item.seats : inferredPlan === 'agency' ? 10 : 1,
          status: item.status === 'revoked' ? 'revoked' : 'active',
          buyerName: typeof item.buyerName === 'string' ? item.buyerName : 'Customer',
          buyerEmail: typeof item.buyerEmail === 'string' ? item.buyerEmail : '',
          currency:
            item.currency === 'EUR' || item.currency === 'GBP' || item.currency === 'AZN'
              ? item.currency
              : 'USD',
          amountPaid: typeof item.amountPaid === 'number' ? item.amountPaid : 0,
          promoUsed: Boolean(item.promoUsed),
          issuedAt: typeof item.issuedAt === 'string' ? item.issuedAt : new Date().toISOString(),
        };
      });
  } catch {
    return [];
  }
}

function loadPaymentLinks(): PaymentLinksConfig {
  try {
    const raw = window.localStorage.getItem(PAYMENT_LINKS_STORAGE_KEY);
    if (!raw) return { proUrl: '', agencyUrl: '' };
    const parsed = JSON.parse(raw);
    return {
      proUrl: typeof parsed?.proUrl === 'string' ? parsed.proUrl : '',
      agencyUrl: typeof parsed?.agencyUrl === 'string' ? parsed.agencyUrl : '',
    };
  } catch {
    return { proUrl: '', agencyUrl: '' };
  }
}

interface PricingSectionProps {
  accentColor: string;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onSelectFree: () => void;
  liveRates?: Record<CurrencyCode, number> | null;
  liveRatesUpdatedAt?: string | null;
  onResetLiveRates?: () => void;
  autoSyncFx?: boolean;
  onToggleAutoSyncFx?: () => void;
  onRequestSyncLiveFx?: () => Promise<void> | void;
  fxSyncing?: boolean;
  fxSyncError?: string | null;
}

export function PricingSection({
  accentColor,
  currency,
  onChangeCurrency,
  onSelectFree,
  liveRates = null,
  liveRatesUpdatedAt = null,
  onResetLiveRates,
  autoSyncFx = false,
  onToggleAutoSyncFx,
  onRequestSyncLiveFx,
  fxSyncing = false,
  fxSyncError = null,
}: PricingSectionProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanTier | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState<SavedOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<SavedOrder | null>(null);
  const [savedOrders, setSavedOrders] = useState<SavedOrder[]>(loadSavedOrders);
  const [capturedLeads, setCapturedLeads] = useState<CapturedLead[]>(loadCapturedLeads);

  const [paymentLinks, setPaymentLinks] = useState<PaymentLinksConfig>(loadPaymentLinks);
  const [linksPanelOpen, setLinksPanelOpen] = useState(false);
  const [proLinkDraft, setProLinkDraft] = useState(() => loadPaymentLinks().proUrl);
  const [agencyLinkDraft, setAgencyLinkDraft] = useState(() => loadPaymentLinks().agencyUrl);
  const [linksFeedback, setLinksFeedback] = useState<string | null>(null);
  const [linksError, setLinksError] = useState<string | null>(null);

  // License Verifier & copy state
  const [verifyInput, setVerifyInput] = useState('');
  const [verifiedQuery, setVerifiedQuery] = useState<string | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(savedOrders));
    } catch {
      // Ignore storage limits.
    }
  }, [savedOrders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PAYMENT_LINKS_STORAGE_KEY, JSON.stringify(paymentLinks));
    } catch {
      // Ignore storage limits.
    }
  }, [paymentLinks]);

  const validProUrl = sanitizeHttpsUrl(paymentLinks.proUrl);
  const validAgencyUrl = sanitizeHttpsUrl(paymentLinks.agencyUrl);

  const getLiveUrlForPlan = (planId: PlanTier['id']): string | null => {
    if (planId === 'pro') return validProUrl;
    if (planId === 'agency') return validAgencyUrl;
    return null;
  };

  const handleSavePaymentLinks = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const proTrimmed = proLinkDraft.trim();
    const agencyTrimmed = agencyLinkDraft.trim();

    if (proTrimmed && !sanitizeHttpsUrl(proTrimmed)) {
      setLinksError('Pro payment URL must start with https://');
      setLinksFeedback(null);
      return;
    }
    if (agencyTrimmed && !sanitizeHttpsUrl(agencyTrimmed)) {
      setLinksError('Agency payment URL must start with https://');
      setLinksFeedback(null);
      return;
    }

    setPaymentLinks({ proUrl: proTrimmed, agencyUrl: agencyTrimmed });
    setLinksError(null);
    setLinksFeedback('Payment links saved to browser storage.');
  };

  const handleResetPaymentLinks = () => {
    setProLinkDraft('');
    setAgencyLinkDraft('');
    setPaymentLinks({ proUrl: '', agencyUrl: '' });
    setLinksError(null);
    setLinksFeedback('Payment links cleared.');
  };

  const openCheckout = (plan: PlanTier) => {
    if (plan.priceUsd === 0) {
      onSelectFree();
      return;
    }
    setSelectedPlan(plan);
    setOrderComplete(null);
    setPromoError(null);
  };

  const closeCheckout = () => {
    setSelectedPlan(null);
    setOrderComplete(null);
    setPromoError(null);
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'HARBOR20') {
      setPromoApplied(true);
      setPromoError(null);
    } else if (!code) {
      setPromoApplied(false);
      setPromoError(null);
    } else {
      setPromoApplied(false);
      setPromoError('Invalid code. Try HARBOR20 for 20% off.');
    }
  };

  const subtotal = selectedPlan ? convertPrice(selectedPlan.priceUsd, currency, liveRates) : 0;
  const discount = promoApplied ? Math.round(subtotal * 0.2 * 100) / 100 : 0;
  const total = Math.max(0, subtotal - discount);

  const handleCheckoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPlan || selectedPlan.id === 'starter') return;
    const planId = selectedPlan.id;
    const order: SavedOrder = {
      orderId: `HS-${Math.floor(100000 + Math.random() * 900000)}`,
      planId,
      planName: selectedPlan.name,
      licenseKey: generateLicenseKey(planId),
      seats: planId === 'agency' ? 10 : 1,
      status: 'active',
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      currency,
      amountPaid: total,
      promoUsed: promoApplied,
      issuedAt: new Date().toISOString(),
    };
    setSavedOrders((prev) => [order, ...prev]);
    setOrderComplete(order);
    setVerifyInput(order.licenseKey);
    setVerifiedQuery(order.licenseKey);
  };

  const toggleOrderStatus = (orderId: string) => {
    setSavedOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? { ...order, status: order.status === 'active' ? 'revoked' : 'active' }
          : order
      )
    );
  };

  const copyLicenseKey = async (key: string, id: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKeyId(id);
      window.setTimeout(() => setCopiedKeyId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedKeyId(null);
    }
  };

  const downloadReceipt = (order: SavedOrder) => {
    const payload = {
      ...order,
      product: 'Harbor Studio — 16 React & TypeScript Projects',
      creator: 'Ismayil Tahmazov',
      github: 'https://github.com/IsmayilOfficial',
      note: 'Demo license stored locally in browser storage; connect Stripe or Lemon Squeezy for live billing.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${order.orderId.toLowerCase()}-license.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadInvoiceHtml = (order: SavedOrder) => {
    const html = buildPrintableInvoiceHtml(order);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${order.orderId.toLowerCase()}-invoice.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportAllOrders = () => {
    if (savedOrders.length === 0) return;
    const blob = new Blob([JSON.stringify(savedOrders, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'harbor-demo-orders.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportOrdersCsv = () => {
    if (savedOrders.length === 0) return;
    downloadCsvFile(
      'harbor-orders-analytics.csv',
      [
        'Order ID',
        'License Key',
        'Status',
        'Plan',
        'Seats',
        'Buyer Name',
        'Buyer Email',
        'Currency',
        'Amount Paid',
        'Promo Used',
        'Issued At',
      ],
      savedOrders.map((order) => [
        order.orderId,
        order.licenseKey,
        order.status,
        order.planName,
        order.seats,
        order.buyerName,
        order.buyerEmail,
        order.currency,
        order.amountPaid.toFixed(2),
        order.promoUsed ? 'HARBOR20' : 'None',
        order.issuedAt,
      ])
    );
  };

  const exportLeadsCsv = () => {
    if (capturedLeads.length === 0) return;
    downloadCsvFile(
      'harbor-leads-analytics.csv',
      ['Lead ID', 'Name', 'Email', 'Source', 'Sample ZIP Downloaded', 'Captured At'],
      capturedLeads.map((lead) => [
        lead.id,
        lead.name,
        lead.email,
        lead.source,
        lead.sampleDownloaded ? 'Yes' : 'No',
        lead.capturedAt,
      ])
    );
  };

  const handleVerifySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = verifyInput.trim().toUpperCase();
    setVerifiedQuery(cleaned || null);
  };

  const verifiedOrder = useMemo(() => {
    if (!verifiedQuery) return null;
    return (
      savedOrders.find((order) => order.licenseKey.toUpperCase() === verifiedQuery.toUpperCase()) ??
      null
    );
  }, [savedOrders, verifiedQuery]);

  const analyticsSummary = useMemo(() => {
    const activeCount = savedOrders.filter((o) => o.status === 'active').length;
    const totalUsdEquivalent = savedOrders.reduce((sum, order) => {
      const rate = liveRates?.[order.currency] ?? CURRENCY_CONFIG[order.currency]?.rate ?? 1;
      return sum + order.amountPaid / rate;
    }, 0);
    return {
      totalOrders: savedOrders.length,
      activeCount,
      totalUsdEquivalent,
      leadCount: capturedLeads.length,
    };
  }, [capturedLeads.length, liveRates, savedOrders]);

  return (
    <section
      id="site-pricing"
      className="py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Simple one-time licensing <span aria-hidden="true">·</span> No subscriptions
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
              Own the complete kit and launch faster
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              Use code <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">HARBOR20</span> at checkout for 20% off — save 40+ engineering hours vs. building 16 modules from scratch.
            </p>
          </div>

          {/* Multi-currency switcher & Live FX Sync */}
          <div className="flex flex-col items-center gap-2.5 md:items-end">
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-end">
              <div
                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
                role="tablist"
                aria-label="Select currency"
              >
                {(['USD', 'EUR', 'GBP', 'AZN'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="tab"
                    aria-selected={currency === code}
                    onClick={() => onChangeCurrency(code)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                      currency === code
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {CURRENCY_CONFIG[code].symbol} {code}
                  </button>
                ))}
              </div>

              {onRequestSyncLiveFx ? (
                <button
                  type="button"
                  disabled={fxSyncing}
                  onClick={() => onRequestSyncLiveFx()}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${fxSyncing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{fxSyncing ? 'Syncing...' : 'Sync live FX'}</span>
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs md:justify-end">
              {onToggleAutoSyncFx ? (
                <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={autoSyncFx}
                    onChange={onToggleAutoSyncFx}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Auto-sync live FX</span>
                </label>
              ) : null}

              {liveRates ? (
                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  <span>Live FX active{liveRatesUpdatedAt ? ` · ${liveRatesUpdatedAt}` : ''}</span>
                  {onResetLiveRates ? (
                    <button
                      type="button"
                      onClick={onResetLiveRates}
                      className="underline hover:opacity-80"
                    >
                      Reset
                    </button>
                  ) : null}
                </span>
              ) : null}
            </div>

            {fxSyncError ? (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {fxSyncError}
              </p>
            ) : null}
          </div>
        </div>

        {/* 3 License Cards */}
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const converted = convertPrice(plan.priceUsd, currency, liveRates);
            const livePaymentUrl = getLiveUrlForPlan(plan.id);
            return (
              <article
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-7 dark:bg-slate-900 ${
                  plan.recommended
                    ? 'border-slate-900 shadow-lg dark:border-slate-100'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {plan.audience}
                    </p>
                    {plan.recommended ? (
                      <span className="text-xs font-semibold" style={{ color: accentColor }}>
                        Most popular
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {plan.name}
                  </h3>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                      {formatMoney(converted, currency)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{plan.billing}</span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {plan.summary}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {livePaymentUrl ? (
                  <div className="mt-8 space-y-2">
                    <a
                      href={livePaymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-3 text-sm font-semibold transition-transform active:scale-[0.98] ${
                        plan.recommended
                          ? 'text-white hover:opacity-95'
                          : 'border border-slate-900 bg-slate-900 text-white hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200'
                      }`}
                      style={plan.recommended ? { backgroundColor: accentColor } : undefined}
                    >
                      <span>Pay via Stripe / Lemon Squeezy</span>
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openCheckout(plan)}
                      className="w-full whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Try demo checkout — {formatMoney(converted, currency)}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openCheckout(plan)}
                    className={`mt-8 w-full whitespace-nowrap rounded-lg px-5 py-3 text-sm font-semibold transition-transform active:scale-[0.98] ${
                      plan.recommended
                        ? 'text-white hover:opacity-95'
                        : 'border border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                    }`}
                    style={plan.recommended ? { backgroundColor: accentColor } : undefined}
                  >
                    {plan.priceUsd === 0
                      ? plan.ctaPrefix
                      : `${plan.ctaPrefix} — ${formatMoney(converted, currency)}`}
                  </button>
                )}
              </article>
            );
          })}
        </div>

        {/* Comparison matrix */}
        <div className="mt-12 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <th className="px-6 py-3.5">Deliverable</th>
                <th className="px-6 py-3.5">Starter</th>
                <th className="px-6 py-3.5">Pro</th>
                <th className="px-6 py-3.5">Agency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">
                    {row.feature}
                  </td>
                  <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{row.starter}</td>
                  <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">
                    {row.pro}
                  </td>
                  <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{row.agency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Collapsible Seller Payment Links Config */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setLinksPanelOpen((prev) => !prev)}
            aria-expanded={linksPanelOpen}
            className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <Link2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Seller payment links
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {validProUrl || validAgencyUrl
                    ? 'Live Stripe or Lemon Squeezy URLs active on paid license cards.'
                    : 'Optional: paste your Stripe Payment Links or Lemon Squeezy checkout URLs.'}
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                linksPanelOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {linksPanelOpen ? (
            <form
              onSubmit={handleSavePaymentLinks}
              className="space-y-4 border-t border-slate-200 px-6 py-5 dark:border-slate-800"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Pro License checkout URL (https://)
                  </span>
                  <input
                    type="url"
                    value={proLinkDraft}
                    onChange={(e) => setProLinkDraft(e.target.value)}
                    placeholder="https://buy.stripe.com/..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Agency License checkout URL (https://)
                  </span>
                  <input
                    type="url"
                    value={agencyLinkDraft}
                    onChange={(e) => setAgencyLinkDraft(e.target.value)}
                    placeholder="https://store.lemonsqueezy.com/checkout/buy/..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
              </div>

              {linksError ? (
                <p className="text-xs text-rose-600 dark:text-rose-400">{linksError}</p>
              ) : null}
              {linksFeedback ? (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {linksFeedback}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saved locally in your browser; external links open safely in a new tab.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetPaymentLinks}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Clear links
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                    style={{ backgroundColor: accentColor }}
                  >
                    Save payment links
                  </button>
                </div>
              </div>
            </form>
          ) : null}
        </div>

        {/* Saved Licenses, License Verifier & Seller Analytics */}
        <div className="mt-12 space-y-8">
          {/* Analytics Summary Strip */}
          <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <div className="px-6 py-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Saved demo orders</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {analyticsSummary.totalOrders}
              </p>
            </div>
            <div className="px-6 py-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Active licenses</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                {analyticsSummary.activeCount}
              </p>
            </div>
            <div className="px-6 py-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Est. demo revenue (USD)</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                ${analyticsSummary.totalUsdEquivalent.toFixed(0)}
              </p>
            </div>
            <div className="px-6 py-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Captured sample leads</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {analyticsSummary.leadCount}
              </p>
            </div>
          </div>

          {/* In-App License Key Verifier */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    In-app license key verifier
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Paste any issued key below to validate license tier, seat count, and active status.
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifySubmit} className="flex w-full gap-2 md:w-auto md:min-w-[380px]">
                <input
                  type="text"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  placeholder="HS-PRO-XXXX-XXXX-XXXX"
                  aria-label="License key to verify"
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs uppercase text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                  style={{ backgroundColor: accentColor }}
                >
                  Verify key
                </button>
              </form>
            </div>

            {verifiedQuery ? (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                {verifiedOrder ? (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {verifiedOrder.status === 'active' ? (
                        <ShieldCheck
                          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <ShieldAlert
                          className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                          aria-hidden="true"
                        />
                      )}
                      <div className="space-y-0.5 text-xs">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {verifiedOrder.status === 'active'
                            ? `Verified active ${verifiedOrder.planName}`
                            : `Revoked ${verifiedOrder.planName}`}
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">
                          Holder: {verifiedOrder.buyerName} ({verifiedOrder.buyerEmail}) ·{' '}
                          <span className="font-mono tabular-nums">{verifiedOrder.seats}</span>{' '}
                          {verifiedOrder.seats === 1 ? 'seat' : 'seats'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleOrderStatus(verifiedOrder.orderId)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {verifiedOrder.status === 'active' ? 'Simulate revoke' : 'Reactivate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(verifiedOrder)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Printable invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReceipt(verifiedOrder)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        JSON
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    No saved local license matches{' '}
                    <span className="font-mono font-semibold">{verifiedQuery}</span>. Complete a demo order above to issue a verifiable key.
                  </p>
                )}
              </div>
            ) : null}
          </div>

          {/* Local Demo Order & License History */}
          {savedOrders.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Saved orders & licenses ({savedOrders.length})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Stored locally in your browser without login
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={exportOrdersCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Orders CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={exportAllOrders}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSavedOrders([]);
                      setVerifiedQuery(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                      <th className="px-6 py-2.5">Order</th>
                      <th className="px-4 py-2.5">License Key</th>
                      <th className="px-4 py-2.5">Plan</th>
                      <th className="px-4 py-2.5">Buyer</th>
                      <th className="px-4 py-2.5">Paid</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-6 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {savedOrders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-6 py-3 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {order.orderId}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <code className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                              {order.licenseKey}
                            </code>
                            <button
                              type="button"
                              onClick={() => copyLicenseKey(order.licenseKey, order.orderId)}
                              aria-label={`Copy license key for ${order.orderId}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                              {copiedKeyId === order.orderId ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                          {order.planName} ({order.seats} {order.seats === 1 ? 'seat' : 'seats'})
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                          {order.buyerEmail}
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                          {formatMoney(order.amountPaid, order.currency, true)} {order.currency}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleOrderStatus(order.orderId)}
                            className={`font-medium ${
                              order.status === 'active'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {order.status === 'active' ? 'Active' : 'Revoked'}
                          </button>
                        </td>
                        <td className="px-6 py-3 text-right space-x-3">
                          <button
                            type="button"
                            onClick={() => {
                              setVerifyInput(order.licenseKey);
                              setVerifiedQuery(order.licenseKey);
                            }}
                            className="font-medium text-slate-600 hover:underline dark:text-slate-300"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(order)}
                            className="font-medium text-slate-600 hover:underline dark:text-slate-300"
                          >
                            Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadReceipt(order)}
                            className="font-medium hover:underline"
                            style={{ color: accentColor }}
                          >
                            JSON
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* Captured Newsletter & Sample Pack Leads */}
          {capturedLeads.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Captured sample-pack leads ({capturedLeads.length})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Collected from the Home free sample ZIP form
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportLeadsCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Leads CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearCapturedLeads();
                      setCapturedLeads([]);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {capturedLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-6 py-3 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {lead.id}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{lead.name}</td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{lead.email}</td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{lead.source}</td>
                        <td className="px-6 py-3 text-right font-mono text-slate-400 tabular-nums">
                          {lead.capturedAt.slice(0, 10)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Demo storefront flow stored locally — connect Stripe or Lemon Squeezy for live billing.</span>
        </p>
      </div>

      {/* Checkout Modal */}
      {selectedPlan ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={closeCheckout}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={closeCheckout}
              aria-label="Close checkout"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            {orderComplete ? (
              <div className="space-y-5 py-4 text-center">
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <h3
                    id="checkout-modal-title"
                    className="text-2xl font-semibold text-slate-900 dark:text-slate-100"
                  >
                    License ready
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Order <span className="font-mono font-semibold">{orderComplete.orderId}</span> saved locally for{' '}
                    {orderComplete.buyerEmail}.
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Plan</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {orderComplete.planName} ({orderComplete.seats}{' '}
                      {orderComplete.seats === 1 ? 'seat' : 'seats'})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-1">
                    <span className="text-slate-500 dark:text-slate-400">License key</span>
                    <button
                      type="button"
                      onClick={() => copyLicenseKey(orderComplete.licenseKey, 'modal-key')}
                      className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <span>{orderComplete.licenseKey}</span>
                      {copiedKeyId === 'modal-key' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </button>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400">Total (demo)</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatMoney(orderComplete.amountPaid, orderComplete.currency, true)}{' '}
                      {orderComplete.currency}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const target = orderComplete;
                      closeCheckout();
                      setInvoiceOrder(target);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Printable invoice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadReceipt(orderComplete)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>License JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2 pr-8">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Demo checkout · {currency}
                    </p>
                    <h3
                      id="checkout-modal-title"
                      className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100"
                    >
                      {selectedPlan.name}
                    </h3>
                  </div>
                  {getLiveUrlForPlan(selectedPlan.id) ? (
                    <a
                      href={getLiveUrlForPlan(selectedPlan.id) ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <span>Pay live</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Full name
                    </span>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Jordan Taylor"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Delivery email
                    </span>
                    <input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="jordan@studio.com"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </label>

                  <div>
                    <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Promo code</span>
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="HARBOR20"
                        className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs uppercase text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        className="whitespace-nowrap rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError ? (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{promoError}</p>
                    ) : null}
                    {promoApplied ? (
                      <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        20% discount applied (HARBOR20).
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatMoney(subtotal, currency, true)}
                    </span>
                  </div>
                  {promoApplied ? (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount (HARBOR20)</span>
                      <span className="font-mono tabular-nums">
                        -{formatMoney(discount, currency, true)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900 dark:border-slate-700 dark:text-slate-100">
                    <span>Total due</span>
                    <span className="font-mono tabular-nums">
                      {formatMoney(total, currency, true)} {currency}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  style={{ backgroundColor: accentColor }}
                >
                  Complete demo order — {formatMoney(total, currency, true)} {currency}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}

      {/* Printable HTML / PDF Invoice Modal */}
      {invoiceOrder ? (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs print:static print:bg-white print:p-0"
          onClick={() => setInvoiceOrder(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invoice-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-slate-700 dark:bg-slate-900 print:border-none print:shadow-none"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Harbor Studio · Official License Invoice
                </p>
                <h3
                  id="invoice-modal-title"
                  className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-slate-100"
                >
                  {invoiceOrder.orderId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                aria-label="Close invoice"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 print:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Billed to</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {invoiceOrder.buyerName || 'Customer'}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {invoiceOrder.buyerEmail || '—'}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Issued by</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Ismayil Tahmazov
                </p>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {invoiceOrder.issuedAt.slice(0, 10)} · {invoiceOrder.status.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">License Tier</th>
                    <th className="px-4 py-2.5">Seats</th>
                    <th className="px-4 py-2.5">Promo</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-slate-900 dark:text-slate-100">
                    <td className="px-4 py-3 font-medium">
                      {invoiceOrder.planName} (16 Components)
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{invoiceOrder.seats}</td>
                    <td className="px-4 py-3 font-mono">
                      {invoiceOrder.promoUsed ? 'HARBOR20' : 'None'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {formatMoney(invoiceOrder.amountPaid, invoiceOrder.currency, true)}{' '}
                      {invoiceOrder.currency}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Verifiable license key
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {invoiceOrder.licenseKey}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 print:hidden">
              <button
                type="button"
                onClick={() => downloadInvoiceHtml(invoiceOrder)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download HTML</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: accentColor }}
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
