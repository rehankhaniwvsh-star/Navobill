import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileDown,
  FileText,
  Globe,
  Hash,
  IndianRupee,
  Lock,
  PenLine,
  QrCode,
  ReceiptText,
  SlidersHorizontal,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  FREE_TOOLS,
  GST_DISCLAIMER,
  INVOICE_TEMPLATES,
  InvoiceTemplateDefinition,
  WHAT_IS_NAVOBILL,
  type FreeToolSlug,
} from '../data/seoPages';
import { DEFAULT_PLAN_RECORDS } from '../data/subscriptionPlans';

interface HomeAeoOverviewSectionProps {
  onNavigate: (path: string) => void;
  onUseTemplate: (template: InvoiceTemplateDefinition) => void;
}

type TemplateCategory = 'All' | 'Freelance' | 'GST' | 'Shop' | 'Services' | 'Education';

const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'All',
  'Freelance',
  'GST',
  'Shop',
  'Services',
  'Education',
];

const TEMPLATE_CATEGORY_MAP: Record<string, TemplateCategory[]> = {
  'freelancer-invoice': ['Freelance', 'Services'],
  'gst-invoice': ['GST'],
  'tailor-bill': ['Shop', 'Services'],
  'photographer-invoice': ['Freelance', 'Services'],
  'tutor-fee-invoice': ['Education'],
  'home-baker-bill': ['Shop'],
  'proforma-invoice': ['GST', 'Services'],
  'tax-invoice': ['GST'],
  quotation: ['Freelance', 'Services'],
  'payment-receipt': ['Services'],
  'rent-receipt': ['Services'],
  'clinic-bill': ['Services'],
  'restaurant-bill': ['Shop'],
  'contractor-invoice': ['Services'],
  'transport-receipt': ['Services'],
};

const TOOL_CARD_META: Record<
  FreeToolSlug,
  {
    icon: React.ComponentType<{ className?: string }>;
    shortDesc: string;
  }
> = {
  'gst-calculator': {
    icon: Calculator,
    shortDesc: 'Instant CGST, SGST & IGST math across Indian slabs.',
  },
  'amount-to-words': {
    icon: FileText,
    shortDesc: 'Convert figures to Lakhs, Crores & Paise in one tap.',
  },
  'upi-qr-generator': {
    icon: QrCode,
    shortDesc: 'Build scannable GPay, PhonePe & Paytm payment QR.',
  },
  'invoice-number-generator': {
    icon: Hash,
    shortDesc: 'Sequential Indian FY & ≤16-char GST numbering.',
  },
};

const DEFAULT_VISIBLE_TEMPLATES = 6;

const formatMiniAmount = (amount: number, currency: string) => {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${currency}${safe.toLocaleString('en-IN')}`;
};

const MiniInvoiceThumbnail: React.FC<{ template: InvoiceTemplateDefinition }> = ({
  template,
}) => {
  const sample = template.sampleInvoice;
  const accent = sample.themeColor || '#ff5238';
  const style = sample.templateStyle || 'Modern';
  const items = sample.items.slice(0, 2);

  const subtotal = sample.items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
    0
  );
  const discount = Number(sample.discountAmount) || 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * ((Number(sample.taxRate) || 0) / 100);
  const grandTotal = taxable + tax;

  return (
    <div
      aria-hidden="true"
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[#f4f3ef] dark:bg-[#121218] p-3 flex items-center justify-center select-none"
    >
      {/* Subtle paper backdrop dot pattern */}
      <div
        className="w-full max-w-[238px] rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#1c1c25] shadow-sm overflow-hidden text-[9px] leading-tight text-[#111116] dark:text-[#f4f4f8]"
      >
        {/* Top Header Style Variant */}
        {style === 'Executive' ? (
          <div
            className="px-2.5 py-2 bg-[#0F172A] text-white flex items-center justify-between gap-2"
            style={{ borderBottom: `2px solid ${accent}` }}
          >
            <span className="font-bold truncate text-[9px]">{sample.businessName}</span>
            <span className="font-mono text-[7.5px] shrink-0 tabular-nums" style={{ color: accent }}>
              {sample.invoiceNumber}
            </span>
          </div>
        ) : style === 'Editorial' ? (
          <div className="px-2.5 py-2 bg-[#FAF7F2] border-b border-[#D6CFC2] flex items-center justify-between gap-2">
            <span
              className="font-semibold truncate text-[9.5px] text-[#1C1917]"
              style={{ fontFamily: "'Lora', Georgia, serif" }}
            >
              {sample.businessName}
            </span>
            <span
              className="italic text-[8.5px] shrink-0"
              style={{ fontFamily: "'Lora', Georgia, serif", color: accent }}
            >
              Invoice
            </span>
          </div>
        ) : style === 'Obsidian' ? (
          <div className="px-2.5 py-2 bg-[#111827] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: accent }} />
              <span className="font-bold truncate text-[9px]">{sample.businessName}</span>
            </div>
            <span className="font-mono text-[7.5px] bg-white/10 px-1.5 py-0.5 rounded shrink-0 tabular-nums">
              {formatMiniAmount(grandTotal, sample.currency)}
            </span>
          </div>
        ) : style === 'Modern' ? (
          <div
            className="px-2.5 py-2 text-white flex items-center justify-between gap-2"
            style={{ backgroundColor: accent }}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-4 h-4 rounded bg-white/20 text-[8px] font-extrabold flex items-center justify-center shrink-0">
                {sample.businessLogoLetter || 'I'}
              </span>
              <span className="font-bold truncate text-[9px]">{sample.businessName}</span>
            </div>
            <span className="font-mono text-[8px] opacity-90 shrink-0 tabular-nums">
              {sample.invoiceNumber}
            </span>
          </div>
        ) : style === 'Classic' ? (
          <div className="px-2.5 py-2 border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-serif font-bold truncate text-[9.5px]">{sample.businessName}</div>
              <div className="text-[7.5px] text-neutral-500 dark:text-neutral-400 truncate">
                {sample.gstNumber ? `GSTIN ${sample.gstNumber.slice(0, 10)}…` : 'Tax & Bill Format'}
              </div>
            </div>
            <span
              className="px-1.5 py-0.5 rounded text-[7.5px] font-mono font-bold text-white shrink-0 tabular-nums"
              style={{ backgroundColor: accent }}
            >
              {sample.invoiceNumber}
            </span>
          </div>
        ) : (
          <div className="px-2.5 pt-2 pb-1.5 flex items-center justify-between gap-2 border-b border-black/10 dark:border-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: accent }}
              />
              <span className="font-bold truncate text-[9px]">{sample.businessName}</span>
            </div>
            <span className="font-mono text-[7.5px] text-neutral-500 dark:text-neutral-400 shrink-0 tabular-nums">
              {sample.invoiceNumber}
            </span>
          </div>
        )}

        {/* Client + Line Items */}
        <div className="px-2.5 py-2 space-y-1.5">
          <div className="flex items-center justify-between text-[7.5px] text-neutral-500 dark:text-neutral-400">
            <span className="truncate">Bill to: {sample.clientName}</span>
            {sample.taxRate > 0 && (
              <span className="font-mono font-semibold text-neutral-700 dark:text-neutral-300 shrink-0 ml-1 tabular-nums">
                GST {sample.taxRate}%
              </span>
            )}
          </div>

          <div className="space-y-1 border-t border-black/5 dark:border-white/10 pt-1.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 text-[8px]"
              >
                <span className="truncate text-neutral-700 dark:text-neutral-300">
                  {item.description}
                </span>
                <span className="font-mono font-semibold shrink-0 tabular-nums">
                  {formatMiniAmount((Number(item.quantity) || 0) * (Number(item.rate) || 0), sample.currency)}
                </span>
              </div>
            ))}
          </div>

          {/* Total Footer */}
          <div className="flex items-center justify-between pt-1.5 border-t border-black/10 dark:border-white/10">
            <span className="text-[7.5px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Total Due
            </span>
            <span
              className="font-mono font-extrabold text-[9.5px] tabular-nums"
              style={{ color: accent }}
            >
              {formatMiniAmount(grandTotal, sample.currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const HomeAeoOverviewSection: React.FC<HomeAeoOverviewSectionProps> = ({
  onNavigate,
  onUseTemplate,
}) => {
  const freePlan = useMemo(
    () => DEFAULT_PLAN_RECORDS.find((p) => p.id === 'free') || DEFAULT_PLAN_RECORDS[0],
    []
  );

  const [activeCategory, setActiveCategory] = useState<TemplateCategory>('All');
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [stepperInView, setStepperInView] = useState(false);
  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);

  const stepperRef = useRef<HTMLDivElement | null>(null);
  const mobileCarouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stepperRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setStepperInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStepperInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const filteredTemplates = useMemo(() => {
    if (activeCategory === 'All') return INVOICE_TEMPLATES;
    return INVOICE_TEMPLATES.filter((tpl) => {
      const cats = TEMPLATE_CATEGORY_MAP[tpl.slug] || ['Services'];
      return cats.includes(activeCategory);
    });
  }, [activeCategory]);

  const visibleTemplates = useMemo(() => {
    if (showAllTemplates) return filteredTemplates;
    return filteredTemplates.slice(0, DEFAULT_VISIBLE_TEMPLATES);
  }, [filteredTemplates, showAllTemplates]);

  const remainingTemplateCount = Math.max(0, filteredTemplates.length - visibleTemplates.length);

  const handleCategoryChange = (cat: TemplateCategory) => {
    setActiveCategory(cat);
    setShowAllTemplates(false);
    setMobileSlideIndex(0);
    if (mobileCarouselRef.current) {
      mobileCarouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleMobileCarouselScroll = () => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const firstCard = container.querySelector<HTMLElement>('[data-carousel-card="true"]');
    if (!firstCard) return;
    const stepWidth = firstCard.offsetWidth + 16; // card width + gap-4 (16px)
    if (stepWidth <= 0) return;
    const idx = Math.round(container.scrollLeft / stepWidth);
    const clamped = Math.max(0, Math.min(visibleTemplates.length - 1, idx));
    setMobileSlideIndex(clamped);
  };

  const scrollToMobileSlide = (index: number) => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const cards = container.querySelectorAll<HTMLElement>('[data-carousel-card="true"]');
    const target = cards[index];
    if (!target) return;
    container.scrollTo({
      left: target.offsetLeft - 20,
      behavior: 'smooth',
    });
    setMobileSlideIndex(index);
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  // Match Section 1 facts strictly to the live Free plan definition
  const freeFactTiles = useMemo(() => {
    const monthlyCap =
      freePlan.limits.maxInvoicesPerMonth > 0
        ? `No credit card · ${freePlan.limits.maxInvoicesPerMonth}/mo`
        : 'No credit card';
    const exportSubtitle = freePlan.features.watermark
      ? `Print-ready · small "${freePlan.features.watermarkText || 'Made with Navobill'}" footer`
      : 'Clean, print-ready';
    const fieldsSubtitle = freePlan.features.upiQr
      ? 'Itemised rows & UPI QR'
      : 'Itemised rows · UPI QR on Pro';

    return [
      {
        key: 'price',
        kicker: 'Price',
        label: '₹0',
        sub: monthlyCap,
        icon: IndianRupee,
      },
      {
        key: 'access',
        kicker: 'Access',
        label: 'No signup',
        sub: 'Drafts save in your browser',
        icon: Unlock,
      },
      {
        key: 'export',
        kicker: 'Export',
        label: 'A4 PDF & PNG',
        sub: exportSubtitle,
        icon: FileDown,
      },
      {
        key: 'fields',
        kicker: 'Fields',
        label: 'GST, discounts, bank & IFSC',
        sub: fieldsSubtitle,
        icon: ReceiptText,
      },
      {
        key: 'currencies',
        kicker: 'Currencies',
        label: 'INR, USD, EUR, GBP',
        sub: 'and more',
        icon: Globe,
      },
    ];
  }, [freePlan]);

  return (
    <section
      id="what-is-navobill"
      className="overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        {/* ============================================================
            INTRO + SECTION 1: CONCRETE FACTS INCLUDED AT ₹0 (FEATURE GRID)
           ============================================================ */}
        <div className="py-10 sm:py-16 space-y-8 sm:space-y-10">
          {/* Existing "What is Navobill?" editorial intro preserved intact */}
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400">
              Free Online Invoice Maker · India
            </p>
            <h2 className="text-[28px] sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-[var(--foreground)] [text-wrap:balance]">
              What is Navobill?
            </h2>
            <p className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed max-w-[65ch]">
              {WHAT_IS_NAVOBILL}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="/invoice-generator"
                onClick={(e) => handleLink(e, '/invoice-generator')}
                className="btn-pill-dark inline-flex items-center gap-2 min-h-[44px] pl-5 pr-3.5 py-2.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                <span>Open Free Invoice Generator</span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
              <a
                href="/templates"
                onClick={(e) => handleLink(e, '/templates')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-sm font-semibold text-[var(--foreground)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                <span>Browse All {INVOICE_TEMPLATES.length} Templates</span>
              </a>
            </div>
          </div>

          {/* Section 1: 5 Compact Fact Tiles */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-[var(--foreground)]">
                Concrete facts included at ₹0
              </h3>
              <span className="text-xs font-medium text-[var(--muted-foreground)]">
                Free plan · transparent limits
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              {freeFactTiles.map((tile, idx) => {
                const Icon = tile.icon;
                const isFifthTile = idx === 4;
                return (
                  <div
                    key={tile.key}
                    className={`group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-orange-500/35 ${
                      isFifthTile ? 'col-span-2 lg:col-span-1' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-10 h-10 rounded-full bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--muted-foreground)]">
                        {tile.kicker}
                      </span>
                    </div>

                    <div className="space-y-1 min-w-0">
                      <p className="text-sm sm:text-[15px] font-extrabold tracking-tight text-[var(--foreground)] leading-snug tabular-nums">
                        {tile.label}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)] leading-snug">
                        {tile.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Small Trust Strip */}
            <div
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-2 text-xs sm:text-sm font-medium text-[var(--muted-foreground)]"
              aria-label="Key product assurances"
            >
              <span>No signup</span>
              <span aria-hidden="true" className="text-orange-700 dark:text-orange-400 font-bold">
                ·
              </span>
              <span>Works on phone</span>
              <span aria-hidden="true" className="text-orange-700 dark:text-orange-400 font-bold">
                ·
              </span>
              <span>Made for India</span>
            </div>
          </div>
        </div>

        {/* ============================================================
            SECTION 2: HOW DO I CREATE A FREE INVOICE IN 3 STEPS?
           ============================================================ */}
        <div
          ref={stepperRef}
          className="py-10 sm:py-16 border-t border-[var(--border)] space-y-8 sm:space-y-10"
        >
          <div className="max-w-[65ch] space-y-2.5">
            <h2 className="text-[28px] sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-[var(--foreground)] [text-wrap:balance]">
              How do I create a free invoice in 3 steps?
            </h2>
            <p className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed">
              Enter your bill details, add optional GST and bank info, and export a print-ready PDF in under two minutes.
            </p>
          </div>

          {/* Connected Stepper Wrapper */}
          <div className="relative">
            {/* Desktop horizontal connector rail */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-6 left-[16.66%] right-[16.66%] h-[2px] bg-[var(--border)] overflow-hidden rounded-full"
            >
              <div
                className="inv-stepper-line h-full w-full bg-gradient-to-r from-[#ff5238] via-[#ff7a00] to-[#ff5238] origin-left transition-transform duration-700 ease-out"
                style={{ transform: stepperInView ? 'scaleX(1)' : 'scaleX(0)' }}
              />
            </div>

            {/* Mobile vertical connector rail */}
            <div
              aria-hidden="true"
              className="md:hidden absolute left-[19px] top-6 bottom-6 w-[2px] bg-[var(--border)] overflow-hidden rounded-full"
            >
              <div
                className="inv-stepper-line w-full h-full bg-gradient-to-b from-[#ff5238] via-[#ff7a00] to-[#ff5238] origin-top transition-transform duration-700 ease-out"
                style={{ transform: stepperInView ? 'scaleY(1)' : 'scaleY(0)' }}
              />
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-5">
              {/* STEP 01 */}
              <li
                className={`inv-reveal relative flex md:flex-col items-start gap-4 md:gap-5 transition-[opacity,transform] duration-500 ${
                  stepperInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
              >
                <div className="relative z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[var(--card)] border-2 border-[#ff5238] text-orange-700 dark:text-orange-400 font-mono font-extrabold text-sm md:text-base flex items-center justify-center shrink-0 shadow-xs tabular-nums md:mx-auto">
                  01
                </div>

                <div className="flex-1 min-w-0 w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 flex flex-col justify-between gap-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-orange-500/35">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-lg bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <PenLine className="w-4 h-4" />
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
                        Enter business, client &amp; items
                      </h3>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                      Type your name, client details, and itemised quantities with live total math.
                    </p>
                  </div>

                  {/* Mini Form UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-2 text-[11px]"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5">
                        <span className="block text-[9px] text-[var(--muted-foreground)]">From</span>
                        <span className="font-semibold text-[var(--foreground)] truncate block">
                          Aarav Studio
                        </span>
                      </div>
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5">
                        <span className="block text-[9px] text-[var(--muted-foreground)]">Bill To</span>
                        <span className="font-semibold text-[var(--foreground)] truncate block">
                          Meera Crafts
                        </span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[var(--muted-foreground)] truncate">UI Design × 1</span>
                      <span className="font-mono font-bold text-[var(--foreground)] tabular-nums shrink-0">
                        ₹18,000
                      </span>
                    </div>
                  </div>
                </div>
              </li>

              {/* STEP 02 */}
              <li
                className={`inv-reveal relative flex md:flex-col items-start gap-4 md:gap-5 transition-[opacity,transform] duration-500 delay-100 ${
                  stepperInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
              >
                <div className="relative z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[var(--card)] border-2 border-[#ff5238] text-orange-700 dark:text-orange-400 font-mono font-extrabold text-sm md:text-base flex items-center justify-center shrink-0 shadow-xs tabular-nums md:mx-auto">
                  02
                </div>

                <div className="flex-1 min-w-0 w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 flex flex-col justify-between gap-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-orange-500/35">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-lg bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <SlidersHorizontal className="w-4 h-4" />
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
                        Add GST, layout &amp; bank IFSC
                      </h3>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                      Pick a layout, add optional GST % and bank IFSC, or enable UPI QR on Pro.
                    </p>
                  </div>

                  {/* Mini Options UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-2 text-[11px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-700 dark:text-orange-400 font-semibold text-[10px]">
                          GST 18%
                        </span>
                        <span className="px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] text-[10px]">
                          Bank &amp; IFSC
                        </span>
                      </div>
                      <span className="flex items-center gap-1">
                        <span className="w-3.5 h-3.5 rounded-full bg-[#ff5238] ring-2 ring-[#ff5238]/30" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#1e293b]" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#0f766e]" />
                      </span>
                    </div>
                    <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px]">
                      <span className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
                        <QrCode className="w-3.5 h-3.5 text-orange-700 dark:text-orange-400" />
                        <span>Scannable UPI QR</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--muted-foreground)]">
                        {freePlan.features.upiQr ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Included</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>Pro</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </li>

              {/* STEP 03 */}
              <li
                className={`inv-reveal relative flex md:flex-col items-start gap-4 md:gap-5 transition-[opacity,transform] duration-500 delay-200 ${
                  stepperInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
              >
                <div className="relative z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[var(--card)] border-2 border-[#ff5238] text-orange-700 dark:text-orange-400 font-mono font-extrabold text-sm md:text-base flex items-center justify-center shrink-0 shadow-xs tabular-nums md:mx-auto">
                  03
                </div>

                <div className="flex-1 min-w-0 w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 flex flex-col justify-between gap-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-orange-500/35">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-lg bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Download className="w-4 h-4" />
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
                        Download A4 PDF or PNG
                      </h3>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                      {freePlan.features.watermark
                        ? 'Export straight from your browser (small Navobill footer on Free; zero watermark on Pro).'
                        : 'Export a crisp A4 PDF or PNG directly from your browser and share on WhatsApp.'}
                    </p>
                  </div>

                  {/* Mini Export UI Illustration */}
                  <div
                    aria-hidden="true"
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-2 text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[var(--foreground)] truncate">
                        <FileText className="w-3.5 h-3.5 text-orange-700 dark:text-orange-400 shrink-0" />
                        <span className="truncate">INV-2026-042.pdf</span>
                      </span>
                      <span className="text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        A4 Ready
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#d94326] text-white font-bold text-[10px] py-1.5 px-2.5">
                        <Download className="w-3 h-3" />
                        <span>Download PDF</span>
                      </span>
                      <span className="rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] font-semibold text-[10px] py-1.5 px-2.5">
                        PNG
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            </ol>
          </div>

          {/* Primary Button below Stepper */}
          <div className="flex justify-start sm:justify-center pt-1">
            <a
              href="/invoice-generator"
              onClick={(e) => handleLink(e, '/invoice-generator')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#d94326] hover:bg-[#be351b] text-white text-sm sm:text-base font-bold shadow-sm hover:shadow-md transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
            >
              <span>Open Free Invoice Generator</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* ============================================================
            SECTION 3: WHICH FREE INVOICE TEMPLATES CAN I CUSTOMIZE?
           ============================================================ */}
        <div className="py-10 sm:py-16 border-t border-[var(--border)] space-y-6 sm:space-y-8">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-[65ch]">
              <h2 className="text-[28px] sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-[var(--foreground)] [text-wrap:balance]">
                Which free invoice templates can I customize?
              </h2>
              <p className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed">
                Pick from {INVOICE_TEMPLATES.length} ready-made Indian formats pre-filled with sample line items and tax layouts.
              </p>
            </div>
            <a
              href="/templates"
              onClick={(e) => handleLink(e, '/templates')}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-orange-700 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] rounded-lg px-1"
            >
              <span>View all {INVOICE_TEMPLATES.length} templates</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Category Filter Chips */}
          <div
            role="group"
            aria-label="Filter invoice templates by category"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
          >
            {TEMPLATE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleCategoryChange(category)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] ${
                    isActive
                      ? 'bg-[#111116] dark:bg-[#ff5238] text-white shadow-xs'
                      : 'border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-orange-500/40 hover:bg-[var(--muted)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* DESKTOP & TABLET GRID (sm+) */}
          <div
            key={`desktop-${activeCategory}`}
            className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-5 inv-filter-animate"
          >
            {visibleTemplates.map((tpl) => (
              <article
                key={tpl.slug}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-col justify-between gap-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-orange-500/40"
              >
                <div className="space-y-3.5">
                  {/* Thumbnail + Desktop Hover Quick-Preview Overlay */}
                  <div className="relative rounded-xl overflow-hidden">
                    <MiniInvoiceThumbnail template={tpl} />
                    <div className="absolute inset-0 bg-[#111116]/65 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 p-3">
                      <button
                        type="button"
                        onClick={() => onUseTemplate(tpl)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#d94326] hover:bg-[#be351b] text-white text-xs font-bold shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Use Free</span>
                      </button>
                      <a
                        href={tpl.path}
                        onClick={(e) => handleLink(e, tpl.path)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white text-[#111116] hover:bg-neutral-100 text-xs font-bold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Quick Preview</span>
                      </a>
                    </div>
                  </div>

                  {/* Metadata + Title + Audience */}
                  <div className="space-y-1.5 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 dark:text-orange-400">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>{tpl.badge}</span>
                      </span>
                      <span className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] shrink-0">
                        {tpl.sampleInvoice.templateStyle || 'Modern'} · Free
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
                      <a
                        href={tpl.path}
                        onClick={(e) => handleLink(e, tpl.path)}
                        className="hover:text-orange-700 dark:hover:text-orange-400 transition-colors focus-visible:outline-none focus-visible:underline"
                      >
                        {tpl.name}
                      </a>
                    </h3>

                    <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed line-clamp-2">
                      {tpl.audience}
                    </p>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)] px-1">
                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#111116] dark:bg-[#ff5238] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-300 dark:text-white" />
                    <span>Use Free</span>
                  </button>
                  <a
                    href={tpl.path}
                    onClick={(e) => handleLink(e, tpl.path)}
                    className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[var(--foreground)] hover:text-orange-700 dark:hover:text-orange-400 hover:bg-[var(--muted)] transition-colors ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238]"
                  >
                    <span>Preview</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* MOBILE SCROLL-SNAP CAROUSEL (< sm) WITH NEXT CARD PEEKING + PAGINATION DOTS */}
          <div className="sm:hidden space-y-3">
            <div
              key={`mobile-${activeCategory}`}
              ref={mobileCarouselRef}
              onScroll={handleMobileCarouselScroll}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-pl-5 -mx-5 px-5 pb-2 no-scrollbar inv-filter-animate"
              aria-label="Invoice templates carousel"
            >
              {visibleTemplates.map((tpl) => (
                <article
                  key={tpl.slug}
                  data-carousel-card="true"
                  className="w-[82vw] max-w-[310px] shrink-0 snap-start rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-col justify-between gap-3.5 shadow-xs"
                >
                  <div className="space-y-3">
                    <MiniInvoiceThumbnail template={tpl} />

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 dark:text-orange-400">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span>{tpl.badge}</span>
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)]">
                          {tpl.sampleInvoice.templateStyle || 'Modern'} · Free
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
                        <a
                          href={tpl.path}
                          onClick={(e) => handleLink(e, tpl.path)}
                          className="focus-visible:outline-none focus-visible:underline"
                        >
                          {tpl.name}
                        </a>
                      </h3>

                      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed line-clamp-2">
                        {tpl.audience}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)]">
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#111116] dark:bg-[#ff5238] text-white text-xs font-bold active:scale-[0.98] transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-300 dark:text-white" />
                      <span>Use Free</span>
                    </button>
                    <a
                      href={tpl.path}
                      onClick={(e) => handleLink(e, tpl.path)}
                      className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238]"
                    >
                      <span>Preview</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Mobile Carousel Pagination Dots (fits cleanly inside 360px) */}
            {visibleTemplates.length > 1 && (
              <div className="flex items-center justify-center gap-1">
                {visibleTemplates.length <= 7 ? (
                  visibleTemplates.map((tpl, idx) => {
                    const active = idx === mobileSlideIndex;
                    return (
                      <button
                        key={tpl.slug}
                        type="button"
                        onClick={() => scrollToMobileSlide(idx)}
                        aria-label={`View template ${idx + 1} of ${visibleTemplates.length}: ${tpl.shortTitle}`}
                        aria-current={active ? 'true' : undefined}
                        className="w-11 h-11 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] cursor-pointer"
                      >
                        <span
                          className={`block h-2 rounded-full transition-all duration-200 ${
                            active
                              ? 'w-6 bg-[#d94326]'
                              : 'w-2 bg-[var(--border)] dark:bg-neutral-700'
                          }`}
                        />
                      </button>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToMobileSlide(Math.max(0, mobileSlideIndex - 1))}
                      disabled={mobileSlideIndex === 0}
                      aria-label="Previous template"
                      className="w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--card)] flex items-center justify-center text-[var(--foreground)] disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono font-semibold text-[var(--muted-foreground)] tabular-nums">
                      {mobileSlideIndex + 1} / {visibleTemplates.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        scrollToMobileSlide(
                          Math.min(visibleTemplates.length - 1, mobileSlideIndex + 1)
                        )
                      }
                      disabled={mobileSlideIndex >= visibleTemplates.length - 1}
                      aria-label="Next template"
                      className="w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--card)] flex items-center justify-center text-[var(--foreground)] disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Show More / Show Fewer Button */}
          {filteredTemplates.length > DEFAULT_VISIBLE_TEMPLATES && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowAllTemplates((prev) => !prev);
                  if (showAllTemplates) {
                    setMobileSlideIndex(0);
                    mobileCarouselRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                  }
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] hover:border-orange-500/40 text-sm font-bold text-[var(--foreground)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                <span>
                  {showAllTemplates
                    ? 'Show fewer templates'
                    : `Show more templates (+${remainingTemplateCount})`}
                </span>
                <ArrowRight
                  className={`w-4 h-4 text-orange-700 dark:text-orange-400 transition-transform duration-200 ${
                    showAllTemplates ? '-rotate-90' : ''
                  }`}
                />
              </button>
            </div>
          )}
        </div>

        {/* ============================================================
            SECTION 4: FREE INDIAN BILLING TOOLS -> 4 CLICKABLE TOOL CARDS
           ============================================================ */}
        <div className="py-10 sm:py-16 border-t border-[var(--border)] space-y-6 sm:space-y-8">
          <div className="max-w-[65ch] space-y-2">
            <h2 className="text-[28px] sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-[var(--foreground)] [text-wrap:balance]">
              Free Indian billing tools
            </h2>
            <p className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed">
              Quick browser utilities for GST math, Rupees in words, UPI QR codes, and FY invoice numbering.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {FREE_TOOLS.map((tool) => {
              const meta = TOOL_CARD_META[tool.slug];
              const Icon = meta?.icon || Calculator;
              return (
                <a
                  key={tool.slug}
                  href={tool.path}
                  onClick={(e) => handleLink(e, tool.path)}
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 min-h-[168px] flex flex-col justify-between gap-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-md hover:border-orange-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                >
                  <div className="space-y-3 min-w-0">
                    <span
                      className="w-11 h-11 rounded-full bg-orange-500/10 dark:bg-orange-500/15 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <Icon className="w-5 h-5" />
                    </span>

                    <div className="space-y-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-[var(--foreground)] group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors leading-snug">
                        {tool.shortTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-snug line-clamp-2">
                        {meta?.shortDesc || tool.summary}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-orange-700 dark:text-orange-400">
                    <span>Open tool</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* ============================================================
            CLOSING CALL-TO-ACTION BAND + QUIET GST DISCLAIMER
           ============================================================ */}
        <div className="pb-12 sm:pb-16 space-y-6">
          <div className="rounded-2xl border border-orange-500/25 bg-gradient-to-br from-[#fff5f2] via-[#ffffff] to-[#fff7ed] dark:from-[#261816] dark:via-[#18181f] dark:to-[#221914] p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
            <div className="space-y-2 max-w-[65ch]">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)] [text-wrap:balance]">
                Ready to send your first clean invoice?
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
                Start for ₹0 directly in your browser — drafts stay private on your device with no signup required.
              </p>
            </div>

            <a
              href="/invoice-generator"
              onClick={(e) => handleLink(e, '/invoice-generator')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#d94326] hover:bg-[#be351b] text-white text-sm sm:text-base font-bold whitespace-nowrap shrink-0 shadow-sm hover:shadow-md transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5238] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]"
            >
              <span>Create your first invoice</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
            <strong className="text-[var(--foreground)]">Note:</strong> {GST_DISCLAIMER}
          </p>
        </div>
      </div>
    </section>
  );
};
