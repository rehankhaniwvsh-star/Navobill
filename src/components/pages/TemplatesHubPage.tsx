import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FileText,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  CORE_PAGES,
  GST_DISCLAIMER,
  HOME_FAQS,
  INVOICE_TEMPLATES,
  InvoiceTemplateDefinition,
  WHAT_IS_NAVOBILL,
} from '../../data/seoPages';
import { INVOICE_TEMPLATE_STYLES } from '../../data/invoiceTemplateStyles';
import { TemplateStyleMiniThumb } from '../TemplateStyleMiniThumb';
import type { InvoiceTemplateStyle } from '../../types';

interface TemplatesHubPageProps {
  onNavigate: (path: string) => void;
  onUseTemplate: (template: InvoiceTemplateDefinition) => void;
  onUseTemplateStyle?: (style: InvoiceTemplateStyle, recommendedHex?: string) => void;
}

export const TemplatesHubPage: React.FC<TemplatesHubPageProps> = ({
  onNavigate,
  onUseTemplate,
  onUseTemplateStyle,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [styleFilter, setStyleFilter] = useState<'All' | 'Premium' | 'Essential'>('All');
  const meta = CORE_PAGES['/templates'];

  const filteredStyles =
    styleFilter === 'All'
      ? INVOICE_TEMPLATE_STYLES
      : INVOICE_TEMPLATE_STYLES.filter((s) => s.category === styleFilter);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="min-h-[75vh] bg-[var(--background)] text-[var(--foreground)]">
      {/* Breadcrumb + Hero Header */}
      <section className="px-4 sm:px-6 pt-7 sm:pt-8 pb-10 sm:pb-12 border-b border-[var(--border)] bg-grid-mesh">
        <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--muted-foreground)]">
            <ol className="flex items-center gap-1.5 flex-wrap">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLinkClick(e, '/')}
                  className="hover:text-[var(--foreground)] transition-colors"
                >
                  Home
                </a>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5" />
              </li>
              <li aria-current="page" className="font-semibold text-[var(--foreground)]">
                Templates
              </li>
            </ol>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Free India-Ready Formats · No Signup · No Watermark
            </p>
            <h1 className="text-[1.9rem] sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.14] text-[#1A202C] dark:text-white [text-wrap:balance]">
              {meta.h1}
            </h1>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              {WHAT_IS_NAVOBILL} Pick any ready-made template below to preview realistic Indian line items, follow our quick filling guide, or open it directly in the invoice maker.
            </p>
          </div>
        </div>
      </section>

      {/* Premium Design Styles Showcase Gallery */}
      <section className="px-4 sm:px-6 pt-10 sm:pt-14 pb-4">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                Design Styles Gallery · Ready for A4 PDF &amp; PNG
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)] [text-wrap:balance]">
                Choose a Premium Invoice Style
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
                Pick between three distinct luxury editorial layouts — <strong className="text-[var(--foreground)]">Executive</strong>, <strong className="text-[var(--foreground)]">Editorial</strong>, and <strong className="text-[var(--foreground)]">Obsidian</strong> — or our three clean essentials. Every style exports pixel-accurately to PDF and PNG.
              </p>
            </div>

            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shrink-0 max-w-full overflow-x-auto no-scrollbar self-start sm:self-auto">
              {(['All', 'Premium', 'Essential'] as const).map((tab) => {
                const active = styleFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStyleFilter(tab)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--foreground)] text-[var(--background)]'
                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {tab === 'All' ? 'All Styles (6)' : tab === 'Premium' ? 'Premium (3)' : 'Essential (3)'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStyles.map((styleMeta) => (
              <article
                key={styleMeta.id}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--foreground)]/30 hover:shadow-lg transition-all"
              >
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#F4F3EF] dark:bg-[#121218] p-4 border border-[var(--border)] transition-transform duration-200 group-hover:-translate-y-0.5">
                    <TemplateStyleMiniThumb
                      styleId={styleMeta.id}
                      accentHex={styleMeta.recommendedHex}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-extrabold text-[var(--foreground)]">
                        {styleMeta.label}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                          styleMeta.category === 'Premium'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-[var(--muted-foreground)]'
                        }`}
                      >
                        {styleMeta.category}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                      {styleMeta.tagline}
                    </p>
                    <p className="text-[11px] font-medium text-[var(--foreground)]/80 pt-0.5">
                      Ideal for: {styleMeta.bestFor}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
                  <div className="flex items-center gap-2 text-[10.5px] font-mono text-[var(--muted-foreground)]">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: styleMeta.recommendedHex }}
                      aria-hidden="true"
                    />
                    <span>{styleMeta.recommendedHex}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onUseTemplateStyle) {
                        onUseTemplateStyle(styleMeta.id, styleMeta.recommendedHex);
                      } else {
                        onNavigate(`/invoice-generator?style=${styleMeta.id}`);
                      }
                    }}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--foreground)] hover:opacity-90 text-[var(--background)] text-xs font-bold transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Use This Style</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Reusable Industry Templates Grid */}
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-orange-600">
              Pre-Filled Formats by Profession · 6 Distinct Invoice Styles
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)] [text-wrap:balance]">
              Ready-Made Industry Templates
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {INVOICE_TEMPLATES.map((tpl) => {
              const sampleStyle = tpl.sampleInvoice.templateStyle || 'Modern';
              const accent = tpl.sampleInvoice.themeColor || '#FF5238';
              const sampleSubtotal = tpl.sampleInvoice.items.reduce(
                (acc, item) => acc + item.quantity * item.rate,
                0
              );
              const taxAmt = (sampleSubtotal * (tpl.sampleInvoice.taxRate || 0)) / 100;
              const grandTotal = Math.max(
                0,
                sampleSubtotal + taxAmt - (tpl.sampleInvoice.discountAmount || 0)
              );

              return (
                <article
                  key={tpl.slug}
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 hover:border-orange-500/40 hover:shadow-lg transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-orange-600 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-md truncate">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{tpl.badge}</span>
                      </span>
                      <span className="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">
                        {sampleStyle} · ₹0
                      </span>
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-[var(--foreground)] group-hover:text-orange-600 transition-colors leading-snug">
                        <a
                          href={tpl.path}
                          onClick={(e) => handleLinkClick(e, tpl.path)}
                        >
                          {tpl.name}
                        </a>
                      </h2>
                      <p className="text-xs text-[var(--muted-foreground)] mt-1 leading-relaxed">
                        Best for: {tpl.audience}
                      </p>
                    </div>

                    {/* Mini Live Styled Invoice Snapshot — reflects each template's real layout */}
                    <div
                      className={`rounded-xl overflow-hidden text-xs shadow-xs ${
                        sampleStyle === 'Editorial'
                          ? 'border border-[#DDD5C7] bg-[#FFFFFF]'
                          : 'border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#17171f]'
                      }`}
                    >
                      {sampleStyle === 'Executive' ? (
                        <div
                          className="px-3.5 py-2.5 bg-[#0F172A] text-white flex items-center justify-between gap-2"
                          style={{ borderBottom: `3px solid ${accent}` }}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[11.5px] truncate">
                              {tpl.sampleInvoice.businessName}
                            </div>
                            <div className="text-[9.5px] text-slate-300 uppercase tracking-wider">
                              Executive Layout
                            </div>
                          </div>
                          <span
                            className="font-mono text-[10px] font-bold shrink-0 tabular-nums"
                            style={{ color: accent }}
                          >
                            {tpl.sampleInvoice.invoiceNumber}
                          </span>
                        </div>
                      ) : sampleStyle === 'Editorial' ? (
                        <div className="px-3.5 py-2.5 bg-[#FAF7F2] border-b border-[#D6CFC2] flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <div
                              className="font-semibold text-[13px] text-[#1C1917] leading-tight truncate"
                              style={{ fontFamily: "'Lora', Georgia, serif" }}
                            >
                              {tpl.sampleInvoice.businessName}
                            </div>
                            <div className="text-[9px] uppercase tracking-[0.16em] text-[#78716C] mt-0.5">
                              {tpl.sampleInvoice.invoiceNumber}
                            </div>
                          </div>
                          <span
                            className="italic text-[12px] shrink-0 leading-none"
                            style={{ fontFamily: "'Lora', Georgia, serif", color: accent }}
                          >
                            Invoice
                          </span>
                        </div>
                      ) : sampleStyle === 'Obsidian' ? (
                        <div className="px-3.5 py-2.5 bg-[#111827] text-white flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-5 h-5 rounded text-[9px] font-extrabold text-white flex items-center justify-center shrink-0"
                              style={{ backgroundColor: accent }}
                            >
                              {tpl.sampleInvoice.businessLogoLetter || 'N'}
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-[11px] truncate">
                                {tpl.sampleInvoice.businessName}
                              </div>
                              <div className="font-mono text-[9.5px] text-slate-400 truncate">
                                {tpl.sampleInvoice.invoiceNumber}
                              </div>
                            </div>
                          </div>
                          <div className="rounded bg-white/10 border border-white/15 px-2 py-1 text-right shrink-0">
                            <div className="font-mono text-[10px] font-bold text-white tabular-nums">
                              {tpl.sampleInvoice.currency}
                              {grandTotal.toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                      ) : sampleStyle === 'Modern' ? (
                        <div
                          className="px-3.5 py-2.5 text-white flex items-center justify-between gap-2"
                          style={{ backgroundColor: accent }}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded bg-white/20 text-[9px] font-extrabold flex items-center justify-center shrink-0">
                              {tpl.sampleInvoice.businessLogoLetter || 'N'}
                            </span>
                            <span className="font-bold text-[11.5px] truncate">
                              {tpl.sampleInvoice.businessName}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] opacity-90 shrink-0 tabular-nums">
                            {tpl.sampleInvoice.invoiceNumber}
                          </span>
                        </div>
                      ) : sampleStyle === 'Classic' ? (
                        <div
                          className="px-3.5 py-2.5 bg-white dark:bg-[#17171f] flex items-center justify-between gap-2"
                          style={{ borderBottom: `2px solid ${accent}` }}
                        >
                          <div className="min-w-0">
                            <div className="font-serif font-bold text-[12px] text-slate-900 dark:text-slate-100 truncate">
                              {tpl.sampleInvoice.businessName}
                            </div>
                            <div className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate">
                              {tpl.sampleInvoice.gstNumber
                                ? `GSTIN ${tpl.sampleInvoice.gstNumber.slice(0, 10)}…`
                                : 'Classic Letterhead'}
                            </div>
                          </div>
                          <span
                            className="px-1.5 py-0.5 rounded font-mono text-[9.5px] font-bold text-white shrink-0 tabular-nums"
                            style={{ backgroundColor: accent }}
                          >
                            {tpl.sampleInvoice.invoiceNumber}
                          </span>
                        </div>
                      ) : (
                        <div className="px-3.5 py-2.5 bg-white dark:bg-[#17171f] border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: accent }}
                            />
                            <span className="font-bold text-[11.5px] text-slate-900 dark:text-slate-100 truncate">
                              {tpl.sampleInvoice.businessName}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                            {tpl.sampleInvoice.invoiceNumber}
                          </span>
                        </div>
                      )}

                      <div className="p-3.5 space-y-2">
                        <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                          {tpl.sampleInvoice.items.slice(0, 2).map((item) => (
                            <div key={item.id} className="flex items-center justify-between gap-2">
                              <span className="truncate min-w-0 flex-1">{item.description}</span>
                              <span className="font-mono text-slate-900 dark:text-slate-100 font-semibold shrink-0 tabular-nums">
                                {tpl.sampleInvoice.currency}
                                {(item.quantity * item.rate).toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div
                          className={`pt-2 flex items-center justify-between font-bold ${
                            sampleStyle === 'Editorial'
                              ? 'border-t border-[#1C1917] text-[#1C1917]'
                              : 'border-t border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                          }`}
                        >
                          <span className="text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                            Sample Total
                          </span>
                          <span
                            className={`font-mono tabular-nums ${
                              sampleStyle === 'Executive'
                                ? 'px-2 py-0.5 rounded bg-[#0F172A] text-white text-[11px]'
                                : ''
                            }`}
                            style={
                              sampleStyle === 'Editorial'
                                ? { fontFamily: "'Lora', Georgia, serif" }
                                : undefined
                            }
                          >
                            {tpl.sampleInvoice.currency}
                            {grandTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-xs text-[var(--muted-foreground)]">
                      {tpl.includedFields.slice(0, 3).map((field, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{field}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--border)]">
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl)}
                      className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--foreground)] hover:opacity-90 text-[var(--background)] text-xs font-bold transition-opacity cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                      <span>Use Free</span>
                    </button>
                    <a
                      href={tpl.path}
                      onClick={(e) => handleLinkClick(e, tpl.path)}
                      className="min-h-[42px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Honest GST Note */}
          <div className="mt-10 p-4 sm:p-5 rounded-2xl border border-amber-500/25 bg-amber-500/5 text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
            <strong className="text-[var(--foreground)]">Note on GST &amp; tax fields:</strong>{' '}
            {GST_DISCLAIMER}
          </div>
        </div>
      </section>

      {/* Template Hub FAQs */}
      <section className="px-4 sm:px-6 py-12 sm:py-16 border-t border-[var(--border)] bg-[var(--card)]">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
              Frequently Asked Questions About Free Invoice Templates
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Clear answers about pricing, signup requirements, watermarks, GST fields, and mobile PDF downloads.
            </p>
          </div>

          <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-2xl bg-[var(--background)] overflow-hidden">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[var(--muted)]/50 transition-colors"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                      {faq.question}
                    </h3>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--muted-foreground)] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
