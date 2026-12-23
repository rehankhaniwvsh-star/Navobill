import { BillingCycle, InvoiceTemplateStyle, PlanCurrency, SubscriptionPlanId } from '../types';
import type { PlanRecord } from '../types/billing';

export interface PlanEntitlements {
  maxInvoicesPerMonth: number | null; // null = unlimited
  maxClients: number | null;
  maxBusinessProfiles: number;
  maxTeamSeats: number;
  allowedTemplates: InvoiceTemplateStyle[];
  customColorsAllowed: boolean;
  logoUploadAllowed: boolean;
  signatureAllowed: boolean;
  removeWatermarkAllowed: boolean;
  cloudSyncAllowed: boolean;
  emailDispatchAllowed: boolean;
  multiCurrencyAllowed: boolean;
  razorpayCheckoutAllowed: boolean;
  recurringAllowed: boolean;
  csvExportAllowed: boolean;
  upiQrAllowed: boolean;
  fullGstHsnAllowed: boolean;
  aiQueriesPerMonth: number | null;
}

export interface SubscriptionPlanDefinition {
  id: SubscriptionPlanId;
  name: string;
  audience: string;
  badge?: string;
  pricing: {
    INR: { monthly: number; annual: number };
    USD: { monthly: number; annual: number };
  };
  ctaLabel: string;
  highlights: string[];
  entitlements: PlanEntitlements;
}

/**
 * Default seeded PlanRecords matching Navobill's EXISTING (OLD) pricing
 * (Free ₹0, Pro ₹149/mo or ₹1,499/yr, Business ₹499/mo or ₹4,999/yr)
 * paired with Module 4 limits & feature flags (all live-editable from Admin UI).
 */
export const DEFAULT_PLAN_RECORDS: PlanRecord[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For solo freelancers & occasional bills',
    ctaLabel: 'Start Free',
    monthlyPriceInr: 0,
    yearlyPriceInr: 0,
    monthlyPriceUsd: 0,
    yearlyPriceUsd: 0,
    trialDays: 0,
    active: true,
    sortOrder: 1,
    limits: {
      maxInvoicesPerMonth: 15,
      maxSavedClientsAndItems: 10,
      cloudHistoryDays: 30,
      maxBusinesses: 1,
      maxTeamUsers: 1,
      templateAccess: 'basic_3',
    },
    features: {
      watermark: true,
      watermarkText: 'Made with Navobill',
      logo: true,
      signature: false,
      customColors: false,
      customBranding: false,
      gstInvoice: 'basic',
      upiQr: false,
      paymentLinks: false,
      recurringInvoices: 'none',
      reminders: 'none',
      whatsappEmailSharing: 'manual',
      reportsAndExport: 'none',
      support: 'faq_community',
    },
    highlights: [
      'Up to 15 invoices / month',
      '3 basic templates',
      'Small "Made with Navobill" PDF footer',
      'Logo upload only (no signature or custom colours)',
      'Basic GST invoices (no HSN/SAC codes)',
      'Save up to 10 clients & items · 30-day cloud history',
      'Manual WhatsApp/email sharing · FAQ & community support',
    ],
    updatedAt: '2026-11-29T00:00:00.000Z',
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For active freelancers & independent creators',
    badge: 'Most Popular',
    ctaLabel: 'Upgrade to Pro',
    monthlyPriceInr: 149,
    yearlyPriceInr: 1499,
    monthlyPriceUsd: 2.99,
    yearlyPriceUsd: 29,
    trialDays: 7,
    active: true,
    sortOrder: 2,
    limits: {
      maxInvoicesPerMonth: 50,
      maxSavedClientsAndItems: -1,
      cloudHistoryDays: -1,
      maxBusinesses: 1,
      maxTeamUsers: 1,
      templateAccess: 'all',
    },
    features: {
      watermark: false,
      watermarkText: '',
      logo: true,
      signature: true,
      customColors: true,
      customBranding: false,
      gstInvoice: 'full',
      upiQr: true,
      paymentLinks: true,
      recurringInvoices: 'basic',
      reminders: 'basic',
      whatsappEmailSharing: 'one_click',
      reportsAndExport: 'basic_csv',
      support: 'email',
    },
    highlights: [
      'Up to 50 invoices / month',
      'All invoice templates & no PDF watermark',
      'Full branding (logo, signature, custom colours)',
      'Full GST invoices (CGST/SGST/IGST + HSN/SAC codes)',
      'Scannable UPI QR codes & payment links',
      'Unlimited saved clients, items & cloud history',
      'Basic recurring/reminders · One-click sharing · Basic CSV · Email support',
    ],
    updatedAt: '2026-11-29T00:00:00.000Z',
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'For studios, shops & growing teams',
    badge: 'Unlimited',
    ctaLabel: 'Upgrade to Business',
    monthlyPriceInr: 499,
    yearlyPriceInr: 4999,
    monthlyPriceUsd: 8.99,
    yearlyPriceUsd: 89,
    trialDays: 0,
    active: true,
    sortOrder: 3,
    limits: {
      maxInvoicesPerMonth: -1,
      maxSavedClientsAndItems: -1,
      cloudHistoryDays: -1,
      maxBusinesses: 3,
      maxTeamUsers: 3,
      templateAccess: 'all_custom_branding',
    },
    features: {
      watermark: false,
      watermarkText: '',
      logo: true,
      signature: true,
      customColors: true,
      customBranding: true,
      gstInvoice: 'full',
      upiQr: true,
      paymentLinks: true,
      recurringInvoices: 'advanced',
      reminders: 'advanced',
      whatsappEmailSharing: 'one_click',
      reportsAndExport: 'full_csv_excel',
      support: 'priority',
    },
    highlights: [
      'Unlimited invoices / month',
      'All templates + custom branding & no PDF watermark',
      'Full GST invoices (CGST/SGST/IGST + HSN/SAC codes)',
      'Scannable UPI QR codes & payment links',
      'Up to 3 businesses & up to 3 team users',
      'Advanced recurring invoices & reminders',
      'Full reports & CSV/Excel export · Priority support',
    ],
    updatedAt: '2026-11-29T00:00:00.000Z',
  },
];

export function mapPlanRecordToEntitlements(plan: PlanRecord): PlanEntitlements {
  return {
    maxInvoicesPerMonth:
      plan.limits.maxInvoicesPerMonth < 0 ? null : plan.limits.maxInvoicesPerMonth,
    maxClients:
      plan.limits.maxSavedClientsAndItems < 0 ? null : plan.limits.maxSavedClientsAndItems,
    maxBusinessProfiles: plan.limits.maxBusinesses,
    maxTeamSeats: plan.limits.maxTeamUsers,
    allowedTemplates: ['Minimal', 'Classic', 'Modern', 'Executive', 'Editorial', 'Obsidian'],
    customColorsAllowed: plan.features.customColors,
    logoUploadAllowed: plan.features.logo,
    signatureAllowed: plan.features.signature,
    removeWatermarkAllowed: !plan.features.watermark,
    cloudSyncAllowed: true,
    emailDispatchAllowed: plan.features.whatsappEmailSharing === 'one_click',
    multiCurrencyAllowed: plan.id !== 'free',
    razorpayCheckoutAllowed: plan.features.paymentLinks,
    recurringAllowed: plan.features.recurringInvoices !== 'none',
    csvExportAllowed: plan.features.reportsAndExport !== 'none',
    upiQrAllowed: plan.features.upiQr,
    fullGstHsnAllowed: plan.features.gstInvoice === 'full',
    aiQueriesPerMonth: plan.id === 'business' ? null : plan.id === 'pro' ? 30 : 3,
  };
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanDefinition[] = DEFAULT_PLAN_RECORDS.map((p) => ({
  id: p.id,
  name: p.name,
  audience: p.audience,
  badge: p.badge,
  pricing: {
    INR: { monthly: p.monthlyPriceInr, annual: p.yearlyPriceInr },
    USD: { monthly: p.monthlyPriceUsd, annual: p.yearlyPriceUsd },
  },
  ctaLabel: p.ctaLabel,
  highlights: p.highlights,
  entitlements: mapPlanRecordToEntitlements(p),
}));

export interface ComparisonRow {
  label: string;
  free: string;
  pro: string;
  business: string;
}

export function buildComparisonRowsFromPlans(plans: PlanRecord[]): ComparisonRow[] {
  const byId = (id: SubscriptionPlanId) =>
    plans.find((p) => p.id === id) ||
    DEFAULT_PLAN_RECORDS.find((p) => p.id === id)!;

  const free = byId('free');
  const pro = byId('pro');
  const biz = byId('business');

  const fmtLimit = (n: number, suffix = '') => (n < 0 ? 'Unlimited' : `${n}${suffix}`);
  const fmtTemplates = (t: PlanRecord['limits']['templateAccess']) =>
    t === 'basic_3' ? '3 basic only' : t === 'all_custom_branding' ? 'All + custom branding' : 'All templates';
  const fmtBranding = (p: PlanRecord) => {
    const items: string[] = [];
    if (p.features.logo) items.push('Logo');
    if (p.features.signature) items.push('Signature');
    if (p.features.customColors) items.push('Colours');
    if (p.features.customBranding) items.push('Custom branding');
    return items.length === 1 ? `${items[0]} only` : items.join(', ') || 'None';
  };
  const fmtGst = (lvl: PlanRecord['features']['gstInvoice']) =>
    lvl === 'full' ? 'Full (CGST/SGST/IGST + HSN/SAC)' : 'Basic (no HSN/SAC)';
  const fmtRec = (lvl: PlanRecord['features']['recurringInvoices']) =>
    lvl === 'none' ? 'No' : lvl === 'basic' ? 'Basic' : 'Advanced';
  const fmtReports = (lvl: PlanRecord['features']['reportsAndExport']) =>
    lvl === 'none' ? 'No' : lvl === 'basic_csv' ? 'Basic (CSV)' : 'Full (CSV / Excel)';
  const fmtSupport = (lvl: PlanRecord['features']['support']) =>
    lvl === 'faq_community' ? 'FAQ / Community' : lvl === 'email' ? 'Email' : 'Priority';

  return [
    {
      label: 'Invoices per month',
      free: fmtLimit(free.limits.maxInvoicesPerMonth, ' / month'),
      pro: fmtLimit(pro.limits.maxInvoicesPerMonth, ' / month'),
      business: fmtLimit(biz.limits.maxInvoicesPerMonth, ' / month'),
    },
    {
      label: 'Templates',
      free: fmtTemplates(free.limits.templateAccess),
      pro: fmtTemplates(pro.limits.templateAccess),
      business: fmtTemplates(biz.limits.templateAccess),
    },
    {
      label: 'Watermark on PDF',
      free: free.features.watermark ? `Small "${free.features.watermarkText || 'Made with Navobill'}"` : 'None',
      pro: pro.features.watermark ? `Small "${pro.features.watermarkText || 'Made with Navobill'}"` : 'None',
      business: biz.features.watermark ? `Small "${biz.features.watermarkText || 'Made with Navobill'}"` : 'None',
    },
    {
      label: 'Logo, signature & colours',
      free: fmtBranding(free),
      pro: fmtBranding(pro),
      business: fmtBranding(biz),
    },
    {
      label: 'GST invoices',
      free: fmtGst(free.features.gstInvoice),
      pro: fmtGst(pro.features.gstInvoice),
      business: fmtGst(biz.features.gstInvoice),
    },
    {
      label: 'UPI QR & payment links',
      free: free.features.upiQr ? 'Yes' : 'No',
      pro: pro.features.upiQr ? 'Yes' : 'No',
      business: biz.features.upiQr ? 'Yes' : 'No',
    },
    {
      label: 'Saved clients & items',
      free: fmtLimit(free.limits.maxSavedClientsAndItems, ' max'),
      pro: fmtLimit(pro.limits.maxSavedClientsAndItems),
      business: fmtLimit(biz.limits.maxSavedClientsAndItems),
    },
    {
      label: 'Cloud history retention',
      free: fmtLimit(free.limits.cloudHistoryDays, ' days'),
      pro: fmtLimit(pro.limits.cloudHistoryDays, ' days'),
      business: fmtLimit(biz.limits.cloudHistoryDays, ' days'),
    },
    {
      label: 'Recurring invoices & reminders',
      free: fmtRec(free.features.recurringInvoices),
      pro: fmtRec(pro.features.recurringInvoices),
      business: fmtRec(biz.features.recurringInvoices),
    },
    {
      label: 'WhatsApp / email sharing',
      free: free.features.whatsappEmailSharing === 'one_click' ? 'One-click' : 'Manual only',
      pro: pro.features.whatsappEmailSharing === 'one_click' ? 'One-click' : 'Manual only',
      business: biz.features.whatsappEmailSharing === 'one_click' ? 'One-click' : 'Manual only',
    },
    {
      label: 'Businesses & team users',
      free: `${free.limits.maxBusinesses} business · ${free.limits.maxTeamUsers} user`,
      pro: `${pro.limits.maxBusinesses} business · ${pro.limits.maxTeamUsers} user`,
      business: `Up to ${biz.limits.maxBusinesses} businesses · ${biz.limits.maxTeamUsers} users`,
    },
    {
      label: 'Reports & export',
      free: fmtReports(free.features.reportsAndExport),
      pro: fmtReports(pro.features.reportsAndExport),
      business: fmtReports(biz.features.reportsAndExport),
    },
    {
      label: 'Support',
      free: fmtSupport(free.features.support),
      pro: fmtSupport(pro.features.support),
      business: fmtSupport(biz.features.support),
    },
  ];
}

export const PLAN_COMPARISON_ROWS: ComparisonRow[] =
  buildComparisonRowsFromPlans(DEFAULT_PLAN_RECORDS);

export function getPlanDefinition(planId?: SubscriptionPlanId): SubscriptionPlanDefinition {
  return SUBSCRIPTION_PLANS.find((p) => p.id === planId) || SUBSCRIPTION_PLANS[0];
}

export function getPlanEntitlements(planId?: SubscriptionPlanId): PlanEntitlements {
  return getPlanDefinition(planId).entitlements;
}

export function getPlanPrice(
  plan: PlanRecord,
  currency: PlanCurrency,
  cycle: BillingCycle
): number {
  if (currency === 'USD') {
    return cycle === 'annual' ? plan.yearlyPriceUsd : plan.monthlyPriceUsd;
  }
  return cycle === 'annual' ? plan.yearlyPriceInr : plan.monthlyPriceInr;
}

export function getPlanAmountInMinorUnits(
  planId: SubscriptionPlanId,
  cycle: BillingCycle,
  currency: PlanCurrency,
  livePlans?: PlanRecord[]
): number {
  const live = livePlans?.find((p) => p.id === planId);
  if (live) {
    return Math.round(getPlanPrice(live, currency, cycle) * 100);
  }
  const plan = getPlanDefinition(planId);
  const major = plan.pricing[currency][cycle];
  return Math.round(major * 100);
}

export function formatPlanCurrency(amount: number, currency: PlanCurrency): string {
  if (amount === 0) return currency === 'INR' ? '₹0' : '$0';
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}
