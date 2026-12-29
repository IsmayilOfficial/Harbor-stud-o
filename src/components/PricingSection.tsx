import { useState, type FormEvent } from 'react';
import { Check, Download, ShieldCheck, Tag, X } from 'lucide-react';

export interface PlanTier {
  id: 'starter' | 'pro' | 'agency';
  name: string;
  audience: string;
  price: number;
  billing: string;
  summary: string;
  recommended?: boolean;
  features: string[];
  cta: string;
}

export const PRICING_PLANS: readonly PlanTier[] = [
  {
    id: 'starter',
    name: 'Starter Kit',
    audience: 'For solo learners',
    price: 0,
    billing: 'Free forever',
    summary: 'Explore all 15 interactive React conversions and compare them side-by-side against vanilla JavaScript.',
    features: [
      '15 React + TypeScript components',
      'Side-by-side Vanilla JS code diffs',
      'Light & dark mode support',
      'Local progress & bookmark tracker',
      'Personal study license',
    ],
    cta: 'Start free',
  },
  {
    id: 'pro',
    name: 'Pro License',
    audience: 'For freelance builders',
    price: 49,
    billing: 'One-time payment',
    summary: 'Ship the complete Harbor Studio website and reusable components in commercial client projects.',
    recommended: true,
    features: [
      'Everything in Starter Kit',
      'Full combined Harbor Studio website',
      'Unlimited personal & client sites',
      'Exportable palettes & grocery JSON tools',
      'Lifetime component updates',
    ],
    cta: 'Buy Pro — $49',
  },
  {
    id: 'agency',
    name: 'Agency License',
    audience: 'For teams & studios',
    price: 149,
    billing: 'One-time payment',
    summary: 'Equip your entire engineering team to build, customize, and redistribute SaaS or client products.',
    features: [
      'Everything in Pro License',
      'Up to 10 team developer seats',
      'SaaS & end-product redistribution rights',
      'Priority setup & customization guide',
      'Lifetime updates for all seats',
    ],
    cta: 'Buy Agency — $149',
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

interface PricingSectionProps {
  accentColor: string;
  onSelectFree: () => void;
}

export function PricingSection({ accentColor, onSelectFree }: PricingSectionProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanTier | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState<{
    orderId: string;
    plan: PlanTier;
    finalPrice: number;
    email: string;
  } | null>(null);

  const openCheckout = (plan: PlanTier) => {
    if (plan.price === 0) {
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

  const subtotal = selectedPlan?.price ?? 0;
  const discount = promoApplied ? Math.round(subtotal * 0.2 * 100) / 100 : 0;
  const total = Math.max(0, subtotal - discount);

  const handleCheckoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPlan) return;
    const orderId = `HS-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderComplete({
      orderId,
      plan: selectedPlan,
      finalPrice: total,
      email: buyerEmail.trim(),
    });
  };

  const downloadReceipt = () => {
    if (!orderComplete) return;
    const payload = {
      orderId: orderComplete.orderId,
      product: 'Harbor Studio — 15 React & TypeScript Projects',
      creator: 'Ismayil Tahmazov',
      github: 'https://github.com/IsmayilOfficial',
      license: orderComplete.plan.name,
      buyerName: buyerName.trim(),
      buyerEmail: orderComplete.email,
      amountPaidUSD: orderComplete.finalPrice,
      promoApplied: promoApplied ? 'HARBOR20 (-20%)' : 'None',
      issuedAt: new Date().toISOString(),
      note: 'Demo receipt generated client-side; connect Stripe or Lemon Squeezy for live billing.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${orderComplete.orderId.toLowerCase()}-license.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="site-pricing"
      className="border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-3">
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

        {/* 3 License Cards */}
        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => (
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
                    <span
                      className="text-xs font-semibold"
                      style={{ color: accentColor }}
                    >
                      Most popular
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {plan.name}
                </h3>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                    ${plan.price}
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
                {plan.cta}
              </button>
            </article>
          ))}
        </div>

        {/* Comparison matrix */}
        <div className="mt-14 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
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

        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Demo storefront flow — connect Stripe or Lemon Squeezy to accept real payments.</span>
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
                    Order <span className="font-mono font-semibold">{orderComplete.orderId}</span> confirmed for{' '}
                    {orderComplete.email}.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Plan</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {orderComplete.plan.name}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 dark:text-slate-400">Total (demo)</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      ${orderComplete.finalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={downloadReceipt}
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
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Demo checkout
                  </p>
                  <h3
                    id="checkout-modal-title"
                    className="mt-1 pr-8 text-2xl font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {selectedPlan.name}
                  </h3>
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

                {/* Order total */}
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                  </div>
                  {promoApplied ? (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount (HARBOR20)</span>
                      <span className="font-mono tabular-nums">-${discount.toFixed(2)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900 dark:border-slate-700 dark:text-slate-100">
                    <span>Total due</span>
                    <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  style={{ backgroundColor: accentColor }}
                >
                  Complete demo order — ${total.toFixed(2)}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
