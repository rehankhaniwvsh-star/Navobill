import { InvoiceTemplateStyle } from '../types';

export interface InvoiceTemplateStyleMeta {
  id: InvoiceTemplateStyle;
  label: string;
  shortDesc: string;
  tagline: string;
  category: 'Essential' | 'Premium';
  recommendedHex: string;
  bestFor: string;
}

export const INVOICE_TEMPLATE_STYLE_ORDER: InvoiceTemplateStyle[] = [
  'Executive',
  'Editorial',
  'Obsidian',
  'Modern',
  'Classic',
  'Minimal',
];

export const INVOICE_TEMPLATE_STYLES: InvoiceTemplateStyleMeta[] = [
  {
    id: 'Executive',
    label: 'Executive',
    shortDesc: 'Slate header & ledger',
    tagline: 'Deep obsidian masthead, structured metadata grid, dark table header, and signatory block.',
    category: 'Premium',
    recommendedHex: '#C59B43',
    bestFor: 'Consultants, law firms & agencies',
  },
  {
    id: 'Editorial',
    label: 'Editorial',
    shortDesc: 'Serif luxury atelier',
    tagline: 'Warm ivory wash, Lora serif display typography, double hairline rules, and airy margins.',
    category: 'Premium',
    recommendedHex: '#7C5E3C',
    bestFor: 'Design studios, boutiques & creatives',
  },
  {
    id: 'Obsidian',
    label: 'Obsidian',
    shortDesc: 'Hero amount-due strip',
    tagline: 'Architectural dark header with a prominent Amount Due callout and KPI reference strip.',
    category: 'Premium',
    recommendedHex: '#FF5238',
    bestFor: 'SaaS teams, product studios & founders',
  },
  {
    id: 'Modern',
    label: 'Modern',
    shortDesc: 'Colored banner',
    tagline: 'Bold full-width brand color header with clean white body and sharp tabular alignment.',
    category: 'Essential',
    recommendedHex: '#FF5238',
    bestFor: 'Freelancers & growing small businesses',
  },
  {
    id: 'Classic',
    label: 'Classic',
    shortDesc: 'Crisp accent rule',
    tagline: 'Traditional white corporate letterhead anchored by a crisp brand-colored divider rule.',
    category: 'Essential',
    recommendedHex: '#1D4ED8',
    bestFor: 'B2B vendors, traders & GST billing',
  },
  {
    id: 'Minimal',
    label: 'Minimal',
    shortDesc: 'Clean minimal',
    tagline: 'Quiet monochrome hairline layout that puts numbers and line items front and center.',
    category: 'Essential',
    recommendedHex: '#334155',
    bestFor: 'Independent contractors & retainers',
  },
];

export const ALL_TEMPLATE_STYLE_IDS: InvoiceTemplateStyle[] = INVOICE_TEMPLATE_STYLES.map(
  (t) => t.id
);

export const getTemplateStyleMeta = (
  style?: InvoiceTemplateStyle | string
): InvoiceTemplateStyleMeta => {
  return (
    INVOICE_TEMPLATE_STYLES.find((t) => t.id === style) ||
    INVOICE_TEMPLATE_STYLES.find((t) => t.id === 'Modern')!
  );
};
