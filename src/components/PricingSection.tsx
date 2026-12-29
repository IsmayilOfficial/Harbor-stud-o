import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Link2,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { CurrencyCode } from './CommandPalette';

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
  planName: string;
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
    summary: 'Explore all 15 interactive React conversions and compare them side-by-side against vanilla JavaScript.',
    features: [
      '15 React + TypeScript components',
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
  { feature: 'Interactive components', starter: '15', pro: '15 + Combined site', agency: '15 + Combined site' },
  { feature: 'TypeScript & Tailwind v4', starter: 'Included', pro: 'Included', agency: 'Included' },
  { feature: 'Vanilla JS vs. React diffs', starter: 'Included', pro: 'Included', agency: 'Included' },
  { feature: 'Commercial client projects', starter: 'Personal only', pro: 'Unlimited', agency: 'Unlimited + SaaS' },
  { feature: 'Developer seats', starter: '1', pro: '1', agency: 'Up to 10' },
  { feature: 'Updates', starter: 'Current version', pro: 'Lifetime', agency: 'Lifetime' },
] as const;

function convertPrice(usd: number, currency: CurrencyCode): number {
  const { rate } = CURRENCY_CONFIG[currency];
  return Math.round(usd * rate);
}

function formatMoney(amount: number, currency: CurrencyCode, decimals = false): string {
  const { symbol } = CURRENCY_CONFIG[currency];
  return `${symbol}${decimals ? amount.toFixed(2) : Math.round(amount).toString()}`;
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

function loadSavedOrders(): SavedOrder[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
}

export function PricingSection({
  accentColor,
  currency,
  onChangeCurrency,
  onSelectFree,
}: PricingSectionProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanTier | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState<SavedOrder | null>(null);
  const [savedOrders, setSavedOrders] = useState<SavedOrder[]>(loadSavedOrders);

  const [paymentLinks, setPaymentLinks] = useState<PaymentLinksConfig>(loadPaymentLinks);
  const [linksPanelOpen, setLinksPanelOpen] = useState(false);
  const [proLinkDraft, setProLinkDraft] = useState(() => loadPaymentLinks().proUrl);
  const [agencyLinkDraft, setAgencyLinkDraft] = useState(() => loadPaymentLinks().agencyUrl);
  const [linksFeedback, setLinksFeedback] = useState<string | null>(null);
  const [linksError, setLinksError] = useState<string | null>(null);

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

  const subtotal = selectedPlan ? convertPrice(selectedPlan.priceUsd, currency) : 0;
  const discount = promoApplied ? Math.round(subtotal * 0.2 * 100) / 100 : 0;
  const total = Math.max(0, subtotal - discount);

  const handleCheckoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPlan) return;
    const order: SavedOrder = {
      orderId: `HS-${Math.floor(100000 + Math.random() * 900000)}`,
      planName: selectedPlan.name,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      currency,
      amountPaid: total,
      promoUsed: promoApplied,
      issuedAt: new Date().toISOString(),
    };
    setSavedOrders((prev) => [order, ...prev]);
    setOrderComplete(order);
  };

  const downloadReceipt = (order: SavedOrder) => {
    const payload = {
      ...order,
      product: 'Harbor Studio — 15 React & TypeScript Projects',
      creator: 'Ismayil Tahmazov',
      github: 'https://github.com/IsmayilOfficial',
      note: 'Demo receipt stored locally; connect Stripe or Lemon Squeezy for live billing.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${order.orderId.toLowerCase()}-license.json`;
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
              Use code <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">HARBOR20</span> at checkout for 20% off any paid license.
            </p>
          </div>

          {/* Multi-currency switcher */}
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
        </div>

        {/* 3 License Cards */}
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const converted = convertPrice(plan.priceUsd, currency);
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

        {/* Local Demo Order History */}
        {savedOrders.length > 0 ? (
          <div className="mt-12 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Saved demo orders ({savedOrders.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Stored locally in your browser
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportAllOrders}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSavedOrders([])}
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
                  {savedOrders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {order.orderId}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        {order.planName}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {order.buyerEmail}
                      </td>
                      <td className="px-4 py-3 font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                        {formatMoney(order.amountPaid, order.currency, true)} {order.currency}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => downloadReceipt(order)}
                          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                        >
                          Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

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

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Plan</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {orderComplete.planName}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Total (demo)</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatMoney(orderComplete.amountPaid, orderComplete.currency, true)}{' '}
                      {orderComplete.currency}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => downloadReceipt(orderComplete)}
                    className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Download className="h-4 w-4" />
                    <span>Download license JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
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
    </section>
  );
}
