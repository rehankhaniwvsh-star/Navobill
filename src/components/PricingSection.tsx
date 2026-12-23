import React, { useState } from 'react';
import { ArrowRight, Layers, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { BillingCycle, PlanCurrency, SubscriptionPlanId } from '../types';
import { formatPlanCurrency } from '../data/subscriptionPlans';
import { useAuth } from '../context/AuthContext';
import { useBilling } from '../context/BillingContext';
import { PlanCard } from './PlanCard';

interface PricingSectionProps {
  onSelectPlan: (
    planId: SubscriptionPlanId,
    cycle: BillingCycle,
    currency: PlanCurrency
  ) => void;
  onOpenGenerator: () => void;
  onOpenPlansPage?: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPlan,
  onOpenGenerator,
  onOpenPlansPage,
}) => {
  const { isAuthenticated, openAuthModal } = useAuth();
  const { plans, activeLaunchOffer, entitlements, startFreeTrial } = useBilling();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [currency, setCurrency] = useState<PlanCurrency>('INR');
  const [startingTrial, setStartingTrial] = useState(false);
  const [trialFeedback, setTrialFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const freePlan = plans.find((p) => p.id === 'free');
  const proPlan = plans.find((p) => p.id === 'pro');

  const handleStartTrial = async () => {
    setTrialFeedback(null);
    if (!isAuthenticated) {
      openAuthModal('signup');
      return;
    }
    setStartingTrial(true);
    const res = await startFreeTrial();
    setStartingTrial(false);
    setTrialFeedback({
      type: res.success ? 'success' : 'error',
      message: res.message,
    });
  };

  const launchRemaining = activeLaunchOffer
    ? Math.max(0, activeLaunchOffer.totalQuantity - activeLaunchOffer.redeemedCount)
    : 0;

  return (
    <section
      id="pricing"
      className="py-14 sm:py-24 border-t border-[var(--border)] bg-[var(--background)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8 sm:space-y-10">
        {/* Section Header + Currency / Cycle Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
              Transparent Pricing
            </span>
            <h2 className="text-[1.75rem] sm:text-4xl font-extrabold text-[var(--foreground)] tracking-tight leading-[1.15] [text-wrap:balance]">
              Start free. Upgrade only when your invoicing outgrows limits.
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              Start on {freePlan?.name || 'Free'} (up to{' '}
              {freePlan?.limits.maxInvoicesPerMonth ?? 15} invoices/month), try{' '}
              {proPlan?.name || 'Pro'} free for {proPlan?.trialDays ?? 7} days with no card
              required ({formatPlanCurrency(proPlan?.monthlyPriceInr ?? 149, 'INR')}/mo or{' '}
              {formatPlanCurrency(proPlan?.yearlyPriceInr ?? 1499, 'INR')}/yr), or choose Business
              for unlimited monthly invoices.
            </p>
          </div>

          {/* Right Controls: Currency Switch + Billing Cycle Switch */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
            <div
              className="inline-flex items-center p-1 rounded-xl bg-[var(--muted)] border border-[var(--border)]"
              role="group"
              aria-label="Currency selector"
            >
              {(['INR', 'USD'] as const).map((cur) => {
                const active = currency === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {cur === 'INR' ? '₹ INR' : '$ USD'}
                  </button>
                );
              })}
            </div>

            <div
              className="inline-flex items-center p-1 rounded-xl bg-[var(--muted)] border border-[var(--border)]"
              role="group"
              aria-label="Billing cycle selector"
            >
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  billingCycle === 'annual'
                    ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                <span>Annual</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-extrabold">
                  Save 16%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Launch Offer Banner (Live Counter) */}
        {activeLaunchOffer && launchRemaining > 0 && (
          <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--accent)]/50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[var(--foreground)]">
                    {activeLaunchOffer.title}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--primary)]">
                    {activeLaunchOffer.badgeText}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                  {activeLaunchOffer.subtitle}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-xs font-extrabold text-[var(--foreground)] tabular-nums">
                {launchRemaining} / {activeLaunchOffer.totalQuantity} spots left
              </div>
              <div className="w-36 h-1.5 rounded-full bg-[var(--border)] overflow-hidden mt-1">
                <div
                  className="h-full bg-[var(--primary)] transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((activeLaunchOffer.redeemedCount / activeLaunchOffer.totalQuantity) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Trial Feedback Banner */}
        {trialFeedback && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 border ${
              trialFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {trialFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{trialFeedback.message}</span>
          </div>
        )}

        {/* 3 Live Plan Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              billingCycle={billingCycle}
              currency={currency}
              isCurrent={entitlements.effectivePlanId === plan.id}
              currentBillingCycle={entitlements.billingCycle}
              trialEligible={!entitlements.trialUsed && entitlements.effectivePlanId === 'free'}
              startingTrial={startingTrial}
              onStartTrial={handleStartTrial}
              onPrimaryAction={
                plan.id === 'free'
                  ? onOpenGenerator
                  : () => onSelectPlan(plan.id, billingCycle, currency)
              }
            />
          ))}
        </div>

        {/* Link to Dedicated Plans Section */}
        {onOpenPlansPage && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onOpenPlansPage}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-bold text-[var(--foreground)] transition-colors cursor-pointer shadow-xs"
            >
              <Layers className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Open Plans Page &amp; Detailed Feature Comparison</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
