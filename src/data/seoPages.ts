import { InvoiceData } from '../types';
import {
  FREE_TOOLS,
  ROUND3_TEMPLATES,
  TOOLS_HUB_FAQS,
  type FreeToolDefinition,
  type FreeToolSlug,
} from './round3Data';

export { FREE_TOOLS, TOOLS_HUB_FAQS, type FreeToolDefinition, type FreeToolSlug };

export const DEFAULT_SITE_URL = 'https://navobill.vercel.app';
export const BRAND_NAME = 'Navobill';
export const BRAND_TAGLINE = 'Invoices, paid faster';
export const FOUNDER_NAME = 'Sam';
export const FOUNDER_ROLE = 'Founder & Digital Creator';
export const BUSINESS_CITY = 'Hyderabad';
export const BUSINESS_REGION = 'Telangana';
export const BUSINESS_COUNTRY = 'IN';
export const BUSINESS_LOCATION = 'Hyderabad, Telangana, India';
export const CONTACT_EMAIL = 'navobills@gmail.com';
export const INSTAGRAM_HANDLE = 'navobill.official';
export const INSTAGRAM_URL = 'https://www.instagram.com/navobill.official/';
export const LAST_UPDATED_ISO = '2026-11-29';
export const LAST_UPDATED_DISPLAY = 'November 29, 2026';

export const WHAT_IS_NAVOBILL =
  'Navobill is a free online invoice generator for freelancers, tutors, tailors, photographers, home bakers, and small businesses in India. You can create branded invoices, add optional GST fields and UPI QR codes, and download clean PDF bills with no signup and no watermark.';

export const FOUNDER_ORIGIN_STORY =
  'Navobill was created in Hyderabad by Sam (Founder & Digital Creator) after seeing how many Indian freelancers, boutique tailors, home bakers, photographers, and tutors struggled with bloated accounting apps just to send one clean bill on WhatsApp. The goal was straightforward: build a fast, mobile-first invoice generator where anyone can create a branded PDF in under two minutes with zero forced signup and honest, transparent pricing.';

export const GST_DISCLAIMER =
  'General information only: Navobill provides editable invoice formats and optional tax calculation fields, not tax or legal advice. Please confirm GST invoicing rules, HSN/SAC codes, and filing requirements for your business with a qualified chartered accountant (CA).';

export const HOME_HOW_TO_STEPS = [
  {
    num: '01',
    title: 'Enter your business, client & items',
    body: 'Type your name or shop details, client info, invoice number, due date, and itemized quantities and rates with live total math.',
  },
  {
    num: '02',
    title: 'Add optional GST, brand color & UPI QR',
    body: 'Pick Modern, Classic, or Minimal layout, add optional CGST/SGST or IGST with HSN/SAC codes, and include your UPI ID or bank IFSC.',
  },
  {
    num: '03',
    title: 'Download clean PDF with no watermark',
    body: 'Export an A4 PDF or PNG directly from your browser and share it on WhatsApp or email—no signup wall and fast mobile access.',
  },
];

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface PageMetaConfig {
  path: string;
  slug: string;
  title: string; // 50-60 chars
  description: string; // 140-160 chars
  h1: string;
  ogType: 'website' | 'article';
  ogLabel: string;
  ogSubtitle: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  llmsSummary: string;
  breadcrumbs: { name: string; path: string }[];
}

export interface InvoiceTemplateDefinition {
  slug: string;
  path: string;
  name: string;
  shortTitle: string;
  audience: string;
  badge: string;
  meta: PageMetaConfig;
  introQuestion: string;
  introAnswer: string; // Direct 40-60 word AEO answer
  includedFields: string[];
  howToFillSteps: { title: string; detail: string }[];
  showGstNote?: boolean;
  faqs: FaqEntry[];
  sampleInvoice: InvoiceData;
}

export interface BlogPostDefinition {
  slug: string;
  path: string;
  title: string;
  meta: PageMetaConfig;
  author: string;
  authorRole?: string;
  publishedDate: string;
  publishedDisplay: string;
  updatedDate: string;
  updatedDisplay: string;
  readingTime: string;
  summary: string;
  showGstNote?: boolean;
  relatedTemplateSlug: string;
  sections: {
    heading: string; // Question-style H2 where natural
    directAnswer: string; // 40-60 word concise AEO paragraph
    details: string[];
    checklist?: string[];
  }[];
  faqs: FaqEntry[];
}

export interface ComparisonRow {
  criterion: string;
  navobill: string;
  vyapar: string;
  zohoInvoice: string;
  refrens: string;
}

export const COMPARE_ROWS: ComparisonRow[] = [
  {
    criterion: 'Best suited for',
    navobill: 'Freelancers, tutors, tailors, photographers, home bakers & small shops needing fast browser bills',
    vyapar: 'Indian retail shops & traders needing desktop/Android inventory and GST accounting [VERIFY]',
    zohoInvoice: 'Small businesses & freelancers already using or wanting full Zoho client portal billing [VERIFY]',
    refrens: 'Freelancers & agencies wanting invoicing alongside lead/CRM workflows [VERIFY]',
  },
  {
    criterion: 'Mandatory signup to try',
    navobill: 'No — open the builder and generate a PDF immediately in your browser',
    vyapar: 'Account / mobile number sign-in typically required [VERIFY]',
    zohoInvoice: 'Zoho account signup required [VERIFY]',
    refrens: 'Account signup required to save/manage invoices [VERIFY]',
  },
  {
    criterion: 'Free plan price & invoice limit',
    navobill: '₹0 Free plan (up to 10 invoices/month); Pro ₹149/mo (50/mo); Business ₹499/mo (Unlimited)',
    vyapar: 'Free Android tier with paid desktop & business plans [VERIFY current pricing & limits]',
    zohoInvoice: 'Historically offered a ₹0 free tier with annual invoice/customer caps [VERIFY current caps]',
    refrens: 'Free plan with document/feature limits and paid plans [VERIFY current limits & pricing]',
  },
  {
    criterion: 'PDF watermark / branding',
    navobill: 'Small "Made with Navobill" footer on Free plan (optional); zero watermark on Pro & Business',
    vyapar: 'Paid plans remove app branding / unlock custom themes [VERIFY]',
    zohoInvoice: 'Clean customizable templates; check free-tier footer rules [VERIFY]',
    refrens: 'Branding removal tied to paid tiers [VERIFY]',
  },
  {
    criterion: 'GST format (CGST/SGST/IGST, HSN/SAC, Amount in Words)',
    navobill: 'Yes — GSTIN, Place of Supply, HSN/SAC column, CGST+SGST / IGST split & Indian-format Amount in Words',
    vyapar: 'Yes — full GST billing & return reports [VERIFY]',
    zohoInvoice: 'Yes — Indian GSTIN, HSN/SAC & tax breakup [VERIFY]',
    refrens: 'Yes — GST invoice format with HSN/SAC & CGST/SGST/IGST [VERIFY]',
  },
  {
    criterion: 'Scannable UPI QR on invoice PDF',
    navobill: 'Yes — built-in UPI QR code (GPay, PhonePe, Paytm, BHIM) on Pro/Business & editable preview',
    vyapar: 'Yes — UPI QR supported on bills [VERIFY]',
    zohoInvoice: 'Supports payment links / UPI integrations [VERIFY]',
    refrens: 'Supports payment links & UPI details [VERIFY]',
  },
  {
    criterion: 'Browser-first on mobile (no app install)',
    navobill: 'Yes — works directly in Chrome/Safari on Android, iOS & desktop without installing an app',
    vyapar: 'Primarily Android & Windows desktop apps [VERIFY web availability]',
    zohoInvoice: 'Web app + Android/iOS mobile apps [VERIFY]',
    refrens: 'Web app + mobile browser access [VERIFY]',
  },
  {
    criterion: 'Inventory management & GSTR filing',
    navobill: 'Not built (focused purely on fast, clean invoicing — confirm filings with your CA)',
    vyapar: 'Yes — inventory stock tracking & GST reports [VERIFY]',
    zohoInvoice: 'Invoicing-focused; full accounting/inventory lives in Zoho Books [VERIFY]',
    refrens: 'Accounting/inventory modules available on paid plans [VERIFY]',
  },
  {
    criterion: 'Data privacy for quick guest bills',
    navobill: 'Guest drafts stay locally in your browser; optional Google/Email sign-in for cloud sync',
    vyapar: 'Device/cloud sync tied to user account [VERIFY]',
    zohoInvoice: 'Cloud-hosted on Zoho servers under your Zoho account [VERIFY]',
    refrens: 'Cloud-hosted under your Refrens account [VERIFY]',
  },
];

export const COMPARE_FAQS: FaqEntry[] = [
  {
    question: 'When should I choose Navobill over Vyapar, Zoho Invoice, or Refrens?',
    answer:
      'Choose Navobill if you want to create and download a clean Indian PDF or PNG invoice straight from your phone or laptop browser in under two minutes without mandatory signup, app installs, or complex accounting menus.',
  },
  {
    question: 'When might Vyapar or Zoho Books be a better fit than Navobill?',
    answer:
      'If your shop needs barcode inventory stock management, purchase order tracking, e-way bills, or direct GSTR-1/GSTR-3B filing reports, dedicated accounting software like Vyapar or Zoho Books (with guidance from your CA) is built for those workflows.',
  },
  {
    question: 'Why are some competitor cells marked [VERIFY] on this page?',
    answer:
      'Competitor pricing, free invoice caps, and tier rules change frequently. Rather than guessing or publishing outdated claims, Navobill transparently marks third-party details with [VERIFY] so you can check each vendor’s official pricing page before deciding.',
  },
  {
    question: 'Does Navobill support Indian GST invoices with CGST, SGST, IGST, and HSN/SAC?',
    answer:
      'Yes. Navobill’s GST invoice template and builder support Supplier & Client GSTIN, Place of Supply, per-item HSN/SAC codes, intra-state CGST + SGST or inter-state IGST tax breakup, and Indian-format Amount in Words (Lakhs/Crores).',
  },
  {
    question: 'Is Navobill free to test before upgrading?',
    answer:
      'Yes. You can open the invoice generator immediately with no signup, test templates, and use the ₹0 Free plan (up to 10 invoices/month). Paid plans (Pro ₹149/mo, Business ₹499/mo) are completely optional.',
  },
];

export const HOME_FAQS: FaqEntry[] = [
  {
    question: 'Is Navobill really free?',
    answer:
      'Yes. You can create, preview, and download clean PDF and PNG invoices on Navobill for ₹0 with no credit card required. Optional paid plans exist only if you later want multi-device cloud sync or advanced agency tools.',
  },
  {
    question: 'Do I need to sign up to make an invoice?',
    answer:
      'No signup is required. Open the Navobill invoice generator, type your business and client details, add your items, and download your invoice immediately. Signing in with Google or Email is completely optional.',
  },
  {
    question: 'Is there a watermark on downloaded PDF invoices?',
    answer:
      'No. Navobill lets you download clean PDF invoices without a watermark, so your bill displays only your own business name, logo, and payment details.',
  },
  {
    question: 'Is my invoice data stored on a server?',
    answer:
      'When you use Navobill without signing in, your drafts stay directly in your browser local storage on your phone or computer. Data is only synced to private cloud storage if you voluntarily sign in to an account.',
  },
  {
    question: 'Can I download my invoice as a PDF on my phone?',
    answer:
      'Yes. Navobill is mobile-first and works directly in Chrome, Safari, or any mobile browser without installing an app. Tap Download PDF to save and share your bill on WhatsApp or email.',
  },
  {
    question: 'Can I add GST and UPI QR codes to my invoice?',
    answer:
      'Yes. You can add optional tax percentages, GSTIN numbers in your business or client notes, and your UPI ID to generate a scannable UPI QR code compatible with Google Pay, PhonePe, Paytm, and BHIM. Always verify GST compliance with your accountant.',
  },
];

export const TOOL_FAQS: FaqEntry[] = [
  {
    question: 'How fast can I generate a free PDF invoice with Navobill?',
    answer:
      'Most freelancers and shop owners finish their first invoice in under two minutes. Enter your name, client name, line items, and currency (INR, USD, EUR, GBP), then click Download PDF—no signup or watermark.',
  },
  {
    question: 'Which currencies and formats are supported?',
    answer:
      'Navobill supports ₹ INR, $ USD, € EUR, £ GBP, and more. You can export crisp A4 PDF files for accounting or PNG images for quick WhatsApp sharing.',
  },
  {
    question: 'Can I upload my own logo and signature or brand color?',
    answer:
      'Yes. You can choose your accent color, switch between Modern, Classic, and Minimal layouts, and include your bank details or UPI payment ID right on the invoice.',
  },
  {
    question: 'Are my client names saved for next time?',
    answer:
      'Yes. Previously billed clients on your device auto-suggest when you type a new invoice, saving time on repeat monthly bills without forcing you to create an account.',
  },
  {
    question: 'Does Navobill add GST automatically?',
    answer:
      'You can enter any tax percentage (such as 5%, 12%, or 18%) and Navobill calculates the subtotal, tax amount, discount, and grand total automatically. Please confirm applicable GST rates and required fields with your CA.',
  },
];

export const INVOICE_TEMPLATES: InvoiceTemplateDefinition[] = [
  {
    slug: 'freelancer-invoice',
    path: '/templates/freelancer-invoice',
    name: 'Freelancer Invoice Template',
    shortTitle: 'Freelancer Invoice',
    audience: 'Indian freelancers, designers, developers, writers & consultants',
    badge: 'Most Popular',
    meta: {
      path: '/templates/freelancer-invoice',
      slug: 'freelancer-invoice',
      title: 'Free Freelancer Invoice Template (India PDF) | Navobill',
      description:
        'Create a clean freelancer invoice in India with INR or USD rates, UPI QR, bank details, and instant PDF download. Free online template with zero watermark.',
      h1: 'Free Freelancer Invoice Template for India (No Signup, No Watermark)',
      ogType: 'website',
      ogLabel: 'FREELANCER TEMPLATE',
      ogSubtitle: 'INR / USD · UPI QR · Instant PDF · Zero Watermark',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free freelancer invoice template for Indian independent professionals with project line items, UPI QR, bank details, and PDF export.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Freelancer Invoice', path: '/templates/freelancer-invoice' },
      ],
    },
    introQuestion: 'How do I create a freelancer invoice for free in India?',
    introAnswer:
      'To create a freelancer invoice for free in India, open Navobill’s freelancer template, enter your name and contact details, add your client’s name, list project deliverables with rates in ₹ or $, add your UPI ID or bank details, and download a clean watermark-free PDF without signing up.',
    includedFields: [
      'Freelancer name, email, phone & optional PAN/GSTIN note',
      'Client name, company & billing email',
      'Unique invoice number (e.g., INV-2026-014) & due date',
      'Itemized deliverables, quantity/hours, rate & subtotal',
      'Optional tax/GST %, discount & grand total in ₹ or $',
      'Bank transfer details (IFSC/Account) & scannable UPI QR code',
    ],
    howToFillSteps: [
      {
        title: 'Add your personal or studio details',
        detail:
          'Enter your full name (or studio brand), email address, and city. If you are billing an Indian company, you can include your PAN or GSTIN in the notes section.',
      },
      {
        title: 'List deliverables clearly',
        detail:
          'Break down each milestone or service (for example, "UI Design – 5 Screens" or "Blog Articles – 4 Posts") so clients approve your bill without back-and-forth questions.',
      },
      {
        title: 'Include easy payment instructions & download PDF',
        detail:
          'Add your UPI ID or bank IFSC details, set a clear due date (such as Net 7 or Net 14), and download your watermark-free PDF ready for WhatsApp or email.',
      },
    ],
    faqs: [
      {
        question: 'Is this freelancer invoice template free with no watermark?',
        answer:
          'Yes. You can customize every field and download a clean PDF invoice for ₹0 with no signup and no Navobill watermark.',
      },
      {
        question: 'Can Indian freelancers bill US or UK clients in USD or GBP?',
        answer:
          'Yes. Switch the currency selector inside the generator from ₹ INR to $ USD, £ GBP, or € EUR and include SWIFT/wire details in the payment notes.',
      },
      {
        question: 'Do freelancers without GST registration need a GST number on invoices?',
        answer:
          'Unregistered freelancers generally issue a regular bill or invoice without charging GST. Confirm your registration threshold and invoice format with a qualified CA.',
      },
      {
        question: 'Can I add a scannable UPI QR code for Indian clients?',
        answer:
          'Yes. Enter your UPI ID (such as name@okhdfcbank) in payment settings to display a scannable QR code directly on the PDF.',
      },
      {
        question: 'Does Navobill store my client list on external servers?',
        answer:
          'No—unless you choose to sign in for cloud sync, your invoices and client names stay locally in your own browser.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-freelancer',
      invoiceNumber: 'INV-FL-104',
      status: 'Draft',
      issueDate: '2026-11-28',
      dueDate: '2026-12-05',
      currency: '₹',
      businessName: 'Rohan Mehta Design',
      businessLogoLetter: 'R',
      businessEmail: 'rohan@mehtadesign.in',
      businessAddress: 'Indiranagar, Bengaluru, Karnataka',
      clientName: 'Kora Digital Pvt Ltd',
      clientEmail: 'accounts@koradigital.in',
      clientAddress: 'Bandra West, Mumbai, Maharashtra',
      items: [
        { id: 'fl-1', description: 'Mobile App UI Design (8 Screens)', quantity: 1, rate: 24000 },
        { id: 'fl-2', description: 'Interactive Figma Prototype & Handoff', quantity: 1, rate: 8000 },
      ],
      taxRate: 0,
      discountAmount: 0,
      notes: 'Payment due within 7 days via UPI or NEFT/IMPS. Thank you for the project!',
      themeColor: '#FF5238',
      templateStyle: 'Obsidian',
      hideWatermark: true,
    },
  },
  {
    slug: 'gst-invoice',
    path: '/templates/gst-invoice',
    name: 'GST Invoice Template',
    shortTitle: 'GST Invoice',
    audience: 'GST-registered freelancers, agencies, traders & small businesses in India',
    badge: 'India Tax Ready',
    meta: {
      path: '/templates/gst-invoice',
      slug: 'gst-invoice',
      title: 'Free GST Invoice Format & Generator (India) | Navobill',
      description:
        'Generate a clean Indian GST invoice format online with GSTIN, HSN/SAC notes, tax calculation, and instant PDF export. Free to use with no signup or watermark.',
      h1: 'Free GST Invoice Generator & Format for India (No Signup)',
      ogType: 'website',
      ogLabel: 'GST INVOICE FORMAT',
      ogSubtitle: 'GSTIN · HSN/SAC · Auto Tax Math · Free PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian GST invoice format and online generator with GSTIN, HSN/SAC fields, tax percentage calculation, and watermark-free PDF download.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'GST Invoice', path: '/templates/gst-invoice' },
      ],
    },
    introQuestion: 'How do I make a GST invoice for free online?',
    introAnswer:
      'To make a GST invoice for free online, open Navobill’s GST invoice template, fill in your business name, address, and 15-digit GSTIN, add the buyer’s GSTIN and Place of Supply, enter each item with its HSN or SAC code, pick CGST + SGST (intra-state) or IGST (inter-state), and download a clean PDF with Amount in Words.',
    includedFields: [
      'Supplier legal name, address & 15-digit GSTIN',
      'Buyer name, billing address, GSTIN & Place of Supply',
      'Sequential tax invoice number & invoice date',
      'Dedicated HSN/SAC code column for every line item',
      'Automatic CGST + SGST (intra-state) or IGST (inter-state) tax split',
      'Total invoice value in ₹ plus Amount in Words (Indian Lakhs/Crores format)',
    ],
    howToFillSteps: [
      {
        title: 'Enter supplier GSTIN, buyer GSTIN & Place of Supply',
        detail:
          'Add your registered business name, address, and 15-character GSTIN in the business section, plus your client’s GSTIN and Place of Supply (state name and code) for B2B billing.',
      },
      {
        title: 'Add items with HSN/SAC codes and choose CGST+SGST or IGST',
        detail:
          'Fill each row’s dedicated HSN (goods) or SAC (services) code, set the GST rate (such as 5%, 12%, or 18%), and pick CGST + SGST for same-state supplies or IGST for inter-state supplies.',
      },
      {
        title: 'Verify Amount in Words and download your PDF',
        detail:
          'Check the automatic Indian-format Amount in Words (Rupees in Thousands, Lakhs, or Crores), attach UPI or bank details, and download your clean PDF. Confirm filing rules with your CA.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Is Navobill’s GST invoice generator completely free?',
        answer:
          'Yes. You can fill in the GST invoice template and download a clean PDF without signing up or paying any fee.',
      },
      {
        question: 'Does the GST template calculate CGST + SGST and IGST separately?',
        answer:
          'Yes. Select CGST + SGST for intra-state billing to automatically split the tax rate equally (for example, 9% CGST + 9% SGST on an 18% supply), or select IGST for inter-state billing (18% IGST).',
      },
      {
        question: 'Does the GST invoice include a dedicated HSN/SAC column?',
        answer:
          'Yes. Every line item includes an optional HSN/SAC code field that displays cleanly in its own column on both the live preview and downloaded PDF.',
      },
      {
        question: 'Does it print the grand total as Amount in Words in Indian format?',
        answer:
          'Yes. Navobill converts the grand total automatically into Indian Numbering System words (Thousands, Lakhs, and Crores—for example, "Rupees Thirty-Five Thousand Four Hundred Only").',
      },
      {
        question: 'Does Navobill guarantee legal GST compliance?',
        answer:
          'Navobill provides editable invoice formats and calculation helpers for general convenience, not tax advice. Always verify e-invoicing thresholds, HSN digit requirements, and statutory filings with a qualified chartered accountant.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-gst',
      invoiceNumber: 'GST/26-27/019',
      status: 'Draft',
      issueDate: '2026-11-29',
      dueDate: '2026-12-13',
      currency: '₹',
      businessName: 'Verma Tech Solutions',
      businessLogoLetter: 'V',
      businessEmail: 'billing@vermatech.in',
      gstNumber: '36ABCDE1234F1Z5',
      businessAddress: 'HITEC City, Hyderabad, Telangana 500081',
      clientName: 'Aarav Retail Pvt Ltd',
      clientEmail: 'finance@aaravretail.in',
      clientGst: '36PQRSX9876K1Z2',
      clientAddress: 'Jubilee Hills, Hyderabad, Telangana 500033',
      placeOfSupply: 'Telangana (36)',
      items: [
        {
          id: 'gst-1',
          description: 'Website Maintenance & Security Retainer',
          hsnCode: '998314',
          quantity: 1,
          rate: 20000,
        },
        {
          id: 'gst-2',
          description: 'Cloud Server Setup & Optimization',
          hsnCode: '998315',
          quantity: 1,
          rate: 10000,
        },
      ],
      taxRate: 18,
      gstMode: 'cgst_sgst',
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'Intra-state supply within Telangana (36): 9% CGST + 9% SGST applied. Switch to IGST in the builder for inter-state billing. Verify GST details with your CA before filing.',
      themeColor: '#1E3A8A',
      templateStyle: 'Executive',
      hideWatermark: true,
    },
  },
  {
    slug: 'tailor-bill',
    path: '/templates/tailor-bill',
    name: 'Tailor Bill Format',
    shortTitle: 'Tailor Bill',
    audience: 'Tailors, boutiques, blouse & suit designers, and alteration shops in India',
    badge: 'Boutique & Shop',
    meta: {
      path: '/templates/tailor-bill',
      slug: 'tailor-bill',
      title: 'Free Tailor Bill Format & Invoice Template | Navobill',
      description:
        'Make a neat tailoring & boutique bill format online for stitching, alterations, fabric charges, and advance payments. Download clean PDF with zero watermark.',
      h1: 'Free Tailor Bill Format & Boutique Invoice Maker (No Signup)',
      ogType: 'website',
      ogLabel: 'TAILOR BILL FORMAT',
      ogSubtitle: 'Stitching · Alterations · Advance Paid · WhatsApp PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free tailor and boutique bill format for stitching charges, fabric add-ons, alterations, delivery dates, and UPI QR PDF bills.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Tailor Bill', path: '/templates/tailor-bill' },
      ],
    },
    introQuestion: 'How do I make a tailor bill on my phone for free?',
    introAnswer:
      'To make a tailor bill on your phone for free, open Navobill’s tailor bill format in your mobile browser, enter your shop or boutique name, add the customer’s name, list each stitched outfit with rates and advance paid as a discount, and download a clean PDF to send on WhatsApp—no signup needed.',
    includedFields: [
      'Boutique / tailoring shop name, phone & address',
      'Customer name, phone/email & bill number',
      'Order date & trial / delivery date (Due Date field)',
      'Garment-wise stitching, lining, embroidery & alteration charges',
      'Advance received (via discount/notes) & remaining balance due',
      'Shop UPI QR code for quick pickup payments',
    ],
    howToFillSteps: [
      {
        title: 'Add your boutique name and delivery date',
        detail:
          'Put your tailoring shop name, WhatsApp number, and address at the top, and set the Due Date to the customer’s garment pickup or trial date.',
      },
      {
        title: 'List each garment and extra work separately',
        detail:
          'Add separate lines for blouse stitching, suit tailoring, lining fabric, falls/pico, or handwork so the customer sees a transparent breakup.',
      },
      {
        title: 'Record advance paid and send on WhatsApp',
        detail:
          'Enter any advance paid in the Discount/Advance field (or mention it in Notes), add your UPI ID, and download the clean PDF bill to share on WhatsApp.',
      },
    ],
    faqs: [
      {
        question: 'Can I make a tailor bill on my Android or iPhone without downloading an app?',
        answer:
          'Yes. Navobill runs directly in Chrome or Safari on your phone and downloads a clean PDF you can forward directly on WhatsApp.',
      },
      {
        question: 'How do I show an advance payment on a boutique bill?',
        answer:
          'Enter the advance amount in the Discount / Deduction field or note "Advance Paid: ₹500" in the bill notes so the final balance payable is crystal clear.',
      },
      {
        question: 'Can I add measurement notes or trial dates?',
        answer:
          'Yes. Use the Notes box at the bottom of the bill for trial dates, fitting instructions, or fabric care notes.',
      },
      {
        question: 'Is there any signup or monthly fee for small tailors?',
        answer:
          'No. Creating and downloading tailor bills on Navobill is free with no signup and no watermark.',
      },
      {
        question: 'Can customers pay by scanning UPI QR on the bill?',
        answer:
          'Yes. Adding your shop UPI ID prints a scannable UPI QR code on the PDF so customers can pay with GPay, PhonePe, or Paytm.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-tailor',
      invoiceNumber: 'TLR-082',
      status: 'Draft',
      issueDate: '2026-11-28',
      dueDate: '2026-12-03',
      currency: '₹',
      businessName: 'Meera Boutique & Tailors',
      businessLogoLetter: 'M',
      businessEmail: 'meeraboutique@example.com',
      businessAddress: 'Lajpat Nagar II, New Delhi',
      clientName: 'Priya Nair',
      clientEmail: 'priya.nair@example.com',
      clientAddress: 'Delivery / Trial Date: 03 Dec 2026',
      items: [
        { id: 'tlr-1', description: 'Designer Padded Blouse Stitching + Lining', quantity: 2, rate: 1200 },
        { id: 'tlr-2', description: 'Anarkali Suit Stitching & Tassels', quantity: 1, rate: 1800 },
        { id: 'tlr-3', description: 'Saree Fall & Pico Finishing', quantity: 2, rate: 150 },
      ],
      taxRate: 0,
      discountAmount: 1000,
      notes: '₹1,000 advance received at order booking (adjusted above). Balance due at pickup via UPI or cash.',
      themeColor: '#9A3412',
      templateStyle: 'Editorial',
      hideWatermark: true,
    },
  },
  {
    slug: 'photographer-invoice',
    path: '/templates/photographer-invoice',
    name: 'Photographer Invoice Template',
    shortTitle: 'Photographer Invoice',
    audience: 'Wedding, portrait, event, product & freelance photographers in India',
    badge: 'Creative Pro',
    meta: {
      path: '/templates/photographer-invoice',
      slug: 'photographer-invoice',
      title: 'Free Photographer Invoice Template (India) | Navobill',
      description:
        'Create wedding, portrait, and commercial photography invoices with shoot packages, editing fees, and booking advances. Free PDF download, no signup needed.',
      h1: 'Free Photographer Invoice Template for Weddings & Shoots',
      ogType: 'website',
      ogLabel: 'PHOTOGRAPHER TEMPLATE',
      ogSubtitle: 'Shoot Packages · Editing · Advances · Clean PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free photography invoice template for wedding, portrait, and commercial shoots with packages, album prints, editing fees, and UPI/bank payment.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Photographer Invoice', path: '/templates/photographer-invoice' },
      ],
    },
    introQuestion: 'What should a photography invoice include?',
    introAnswer:
      'A clear photography invoice should include your studio name and contact details, the client’s name, shoot date and venue, itemized coverage packages (hours, candid photography, reels, or editing), any booking advance already paid, payment due date, and UPI or bank transfer details. Navobill lets you build and export it free with no watermark.',
    includedFields: [
      'Photography studio name, email, phone & Instagram handle',
      'Client name, event/shoot date & billing details',
      'Package line items (shoot hours, drone, candid, reels, albums)',
      'Travel/outstation charges & post-production editing fees',
      'Booking advance adjustment & balance due before final gallery',
      'UPI QR & NEFT bank transfer details',
    ],
    howToFillSteps: [
      {
        title: 'Enter studio identity and event date',
        detail:
          'Add your photography brand name and set the due date to your milestone payment date (such as 50% on booking or balance before album delivery).',
      },
      {
        title: 'Itemize shoot coverage and deliverables',
        detail:
          'List each deliverable—full-day shoot, candid team, edited high-res photos, wedding reel, or printed photobook—so expectations stay clear.',
      },
      {
        title: 'Add usage/delivery notes and download PDF',
        detail:
          'Mention gallery turnaround time (for example, 14 working days) and advance received in Notes, then export your watermark-free PDF.',
      },
    ],
    faqs: [
      {
        question: 'Is this photography invoice template free for wedding photographers?',
        answer:
          'Yes. You can create unlimited event and wedding photography invoices on Navobill with zero signup and zero watermark.',
      },
      {
        question: 'How do I bill a 50% booking advance and 50% balance?',
        answer:
          'You can either list "50% Booking Advance" as the line item on Invoice #1, or list the full package total and subtract the booking deposit in the Discount/Advance field.',
      },
      {
        question: 'Can I include album printing and travel expenses?',
        answer:
          'Yes. Click Add Item inside the invoice builder to add separate rows for printed albums, drone rental, or outstation travel.',
      },
      {
        question: 'Can I add GST if my photography studio is GST-registered?',
        answer:
          'Yes. Enter your GSTIN in the business address/notes and set the applicable GST rate (commonly 18% for photography services—confirm with your CA).',
      },
      {
        question: 'Can I download the invoice as an image for WhatsApp?',
        answer:
          'Yes. Navobill supports both crisp A4 PDF downloads and PNG exports for quick WhatsApp sharing.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-photographer',
      invoiceNumber: 'PHO-2026-031',
      status: 'Draft',
      issueDate: '2026-11-28',
      dueDate: '2026-12-06',
      currency: '₹',
      businessName: 'FrameCraft Photography',
      businessLogoLetter: 'F',
      businessEmail: 'bookings@framecraft.in',
      businessAddress: 'Koregaon Park, Pune, Maharashtra',
      clientName: 'Ananya & Kabir Kapoor',
      clientEmail: 'kapoor.wedding@example.com',
      clientAddress: 'Event: Engagement Shoot — 06 Dec 2026',
      items: [
        { id: 'pho-1', description: 'Candid & Traditional Photography (6 Hours)', quantity: 1, rate: 28000 },
        { id: 'pho-2', description: 'Color-Graded High-Res Gallery (250+ Photos)', quantity: 1, rate: 7000 },
        { id: 'pho-3', description: '60-Second Highlight Reel Edit', quantity: 1, rate: 5000 },
      ],
      taxRate: 0,
      discountAmount: 15000,
      notes: '₹15,000 booking advance received. Balance due on shoot day. Edited gallery delivered within 10 working days.',
      themeColor: '#0F172A',
      templateStyle: 'Minimal',
      hideWatermark: true,
    },
  },
  {
    slug: 'tutor-fee-invoice',
    path: '/templates/tutor-fee-invoice',
    name: 'Tutor Fee Invoice Template',
    shortTitle: 'Tutor Fee Invoice',
    audience: 'Home tutors, online teachers, music/art instructors & coaching classes in India',
    badge: 'Education',
    meta: {
      path: '/templates/tutor-fee-invoice',
      slug: 'tutor-fee-invoice',
      title: 'Free Tutor Fee Invoice & Tuition Bill Format | Navobill',
      description:
        'Generate clean monthly tuition fee bills and coaching receipts for students and parents in India. Add UPI QR, batch dates, and download PDF with no watermark.',
      h1: 'Free Tutor Fee Invoice & Monthly Tuition Bill Format',
      ogType: 'website',
      ogLabel: 'TUTOR FEE BILL',
      ogSubtitle: 'Monthly Tuition · Hourly Classes · UPI QR · Free PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free tutor fee invoice and monthly tuition receipt template for home tutors, online teachers, and coaching batches in India.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Tutor Fee Invoice', path: '/templates/tutor-fee-invoice' },
      ],
    },
    introQuestion: 'How do I create a monthly tuition fee invoice for parents?',
    introAnswer:
      'To create a monthly tuition fee invoice for parents, open Navobill’s tutor fee template, enter your name or coaching centre, add the student and parent name, enter the month or number of classes taught with your rate in ₹, add your UPI ID for instant QR payment, and download a clean PDF to share on WhatsApp.',
    includedFields: [
      'Tutor or coaching academy name, phone & subject',
      'Student name, class/grade & parent contact details',
      'Receipt/invoice number, billing month & payment due date',
      'Monthly fee or per-hour class breakdown + study material charges',
      'Sibling discount or scholarship adjustment (optional)',
      'UPI QR code so parents can pay in seconds',
    ],
    howToFillSteps: [
      {
        title: 'Fill in tutor and student details',
        detail:
          'Add your name or tuition centre at the top and enter the student’s name and class/grade (for example, "Aarav Verma — Class 10 CBSE") under Client.',
      },
      {
        title: 'Enter monthly package or per-session count',
        detail:
          'Use Quantity = 1 for a monthly fee, or enter exact session counts (such as 12 classes × ₹500/hour) along with any worksheet or test-series fees.',
      },
      {
        title: 'Attach UPI QR and send to parents',
        detail:
          'Include your UPI ID so parents can scan and pay via GPay or PhonePe directly from the PDF, with zero signup and zero watermark.',
      },
    ],
    faqs: [
      {
        question: 'Is this tutor fee invoice free for home tutors and small coaching batches?',
        answer:
          'Yes. Home tutors, online teachers, and music or dance instructors can create and download tuition bills for ₹0 with no signup or watermark.',
      },
      {
        question: 'Can I bill hourly online classes instead of a flat monthly fee?',
        answer:
          'Yes. Enter the number of sessions in Quantity and your per-class rate in Rate—Navobill multiplies and totals everything automatically.',
      },
      {
        question: 'Can I reuse student names every month?',
        answer:
          'Yes. Navobill remembers previously billed students on your browser so you can auto-fill parent details each month in seconds.',
      },
      {
        question: 'Can parents pay directly via UPI from the tuition bill?',
        answer:
          'Yes. Add your UPI ID in the payment details section to print a scannable UPI QR code right on the fee invoice.',
      },
      {
        question: 'Can I mark the bill as Paid to use it as a fee receipt?',
        answer:
          'Yes. Switch the status to Paid inside the invoice generator before downloading the PDF to send parents an official-looking payment receipt.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-tutor',
      invoiceNumber: 'TUT-DEC-015',
      status: 'Draft',
      issueDate: '2026-11-28',
      dueDate: '2026-12-05',
      currency: '₹',
      businessName: 'Neha Sharma Tuition Classes',
      businessLogoLetter: 'N',
      businessEmail: 'neha.tutor@example.com',
      businessAddress: 'Maths & Science (Classes 8–12) · Jaipur, Rajasthan',
      clientName: 'Aarav Gupta (Class 10 CBSE)',
      clientEmail: 'parent.gupta@example.com',
      clientAddress: 'Batch: Evening Mon–Fri (5:00 PM – 6:30 PM)',
      items: [
        { id: 'tut-1', description: 'Monthly Maths & Science Tuition (December 2026)', quantity: 1, rate: 3500 },
        { id: 'tut-2', description: 'Printed Practice Worksheets & Mock Tests', quantity: 1, rate: 300 },
      ],
      taxRate: 0,
      discountAmount: 0,
      notes: 'Fees due by 5th of every month. Pay easily by scanning the UPI QR code above and share the screenshot on WhatsApp.',
      themeColor: '#0D9488',
      templateStyle: 'Modern',
      hideWatermark: true,
    },
  },
  {
    slug: 'home-baker-bill',
    path: '/templates/home-baker-bill',
    name: 'Home Baker Bill Format',
    shortTitle: 'Home Baker Bill',
    audience: 'Home bakers, custom cake makers, cloud kitchens & dessert businesses in India',
    badge: 'Home Business',
    meta: {
      path: '/templates/home-baker-bill',
      slug: 'home-baker-bill',
      title: 'Free Home Baker Bill Format & Cake Invoice | Navobill',
      description:
        'Create custom cake and bakery order bills online with flavour notes, delivery charges, and UPI QR payment. Free home baker invoice PDF with no signup needed.',
      h1: 'Free Home Baker Bill Format & Custom Cake Invoice Maker',
      ogType: 'website',
      ogLabel: 'HOME BAKER BILL',
      ogSubtitle: 'Custom Cakes · Hampers · Delivery · UPI QR PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free home baker and custom cake order bill format for Indian home bakeries with flavours, custom toppers, delivery fees, advance paid, and UPI QR.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Home Baker Bill', path: '/templates/home-baker-bill' },
      ],
    },
    introQuestion: 'How do I make a custom cake bill for my home bakery?',
    introAnswer:
      'To make a custom cake bill for your home bakery, open Navobill’s home baker template, enter your bakery name and FSSAI registration note if applicable, list cake weight, flavour, toppers, and delivery charges, deduct any booking advance, add your UPI ID, and download a watermark-free PDF to send on Instagram DM or WhatsApp.',
    includedFields: [
      'Home bakery name, Instagram handle, phone & optional FSSAI note',
      'Customer name, delivery address & pickup/delivery date',
      'Cake weight, flavour, eggless/customisation & gift hamper rows',
      'Packaging, custom topper & delivery fee line items',
      'Booking advance received & remaining balance on delivery',
      'Scannable UPI QR code for instant order confirmation',
    ],
    howToFillSteps: [
      {
        title: 'Add your home bakery brand and delivery date',
        detail:
          'Put your bakery name, city, and optional FSSAI number in the business header, and set the Due Date to the customer’s celebration or delivery date.',
      },
      {
        title: 'List cake flavour, weight, and extras clearly',
        detail:
          'Specify exact weight (e.g., 1.5 kg Belgian Chocolate Eggless), custom fondant toppers, cupcake boxes, and delivery fees so there are zero surprises.',
      },
      {
        title: 'Add UPI QR and send on WhatsApp or Instagram',
        detail:
          'Show any advance already paid, add your UPI ID for instant payment, and export a clean PDF or PNG with no signup and no watermark.',
      },
    ],
    faqs: [
      {
        question: 'Is this home baker bill maker free to use on mobile?',
        answer:
          'Yes. Most home bakers use Navobill right from their phone browser and share the downloaded PDF or PNG directly on WhatsApp or Instagram DM.',
      },
      {
        question: 'Can I show eggless notes, cake message, and delivery time?',
        answer:
          'Yes. Add the cake message, allergen/eggless confirmation, and pickup or delivery slot in the Notes section at the bottom of the bill.',
      },
      {
        question: 'How do I include a 50% advance payment for custom cake orders?',
        answer:
          'Put the advance received in the Discount / Advance field or write the 50% booking split in Notes so the customer knows the exact amount to pay now.',
      },
      {
        question: 'Can I add my bakery logo and brand color?',
        answer:
          'Yes. Choose a warm accent color that matches your bakery brand and download a clean bill with zero Navobill watermark.',
      },
      {
        question: 'Do I need to create an account to make a bakery bill?',
        answer:
          'No signup is required. Open the template, customize your order details, and download immediately.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-baker',
      invoiceNumber: 'CAKE-204',
      status: 'Draft',
      issueDate: '2026-11-28',
      dueDate: '2026-12-01',
      currency: '₹',
      businessName: 'Whisk & Crumb Home Bakery',
      businessLogoLetter: 'W',
      businessEmail: 'orders@whiskandcrumb.in',
      businessAddress: 'Banjara Hills, Hyderabad · @whiskandcrumb',
      clientName: 'Sneha Reddy',
      clientEmail: 'sneha.reddy@example.com',
      clientAddress: 'Delivery Slot: 01 Dec, 4:00 PM – 5:00 PM',
      items: [
        { id: 'bak-1', description: '1.5 kg Belgian Dark Chocolate Cake (Eggless)', quantity: 1, rate: 2100 },
        { id: 'bak-2', description: 'Box of 6 Assorted Cupcakes (Biscoff & Red Velvet)', quantity: 1, rate: 650 },
        { id: 'bak-3', description: 'Custom Acrylic "Happy Birthday" Topper + Delivery', quantity: 1, rate: 250 },
      ],
      taxRate: 0,
      discountAmount: 1000,
      notes: '₹1,000 advance paid to confirm slot. Balance ₹2,000 payable via UPI before dispatch. Cake message: "Happy Birthday Riya!"',
      themeColor: '#BE185D',
      templateStyle: 'Classic',
      hideWatermark: true,
    },
  },
  ...ROUND3_TEMPLATES,
];

export const BLOG_POSTS: BlogPostDefinition[] = [
  {
    slug: 'how-to-write-invoice-freelancer-india',
    path: '/blog/how-to-write-invoice-freelancer-india',
    title: 'How to Write an Invoice as a Freelancer in India',
    meta: {
      path: '/blog/how-to-write-invoice-freelancer-india',
      slug: 'how-to-write-invoice-freelancer-india',
      title: 'How to Write an Invoice as a Freelancer in India | Navobill',
      description:
        'Step-by-step guide to writing a clear freelance invoice in India: essential fields, numbering, UPI & bank details, tax notes, and free PDF template download.',
      h1: 'How to Write an Invoice as a Freelancer in India (2026 Guide)',
      ogType: 'article',
      ogLabel: 'FREELANCE GUIDE',
      ogSubtitle: 'Essential Fields · Numbering · UPI & NEFT · Free PDF',
      changefreq: 'monthly',
      priority: '0.8',
      llmsSummary:
        'Practical guide on writing a clear freelance invoice in India including numbering, deliverables, UPI/bank details, and free PDF format.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: 'How to Write an Invoice as a Freelancer in India', path: '/blog/how-to-write-invoice-freelancer-india' },
      ],
    },
    author: FOUNDER_NAME,
    authorRole: FOUNDER_ROLE,
    publishedDate: '2026-11-28',
    publishedDisplay: 'November 28, 2026',
    updatedDate: LAST_UPDATED_ISO,
    updatedDisplay: LAST_UPDATED_DISPLAY,
    readingTime: '5 min read',
    summary:
      'Everything an Indian freelancer needs to include on a clean, professional invoice—without overcomplicating billing or paying for bloated software.',
    showGstNote: true,
    relatedTemplateSlug: 'freelancer-invoice',
    sections: [
      {
        heading: 'What should an Indian freelancer include on an invoice?',
        directAnswer:
          'Every Indian freelancer invoice should include your name and contact details, the client’s name and billing address, a unique sequential invoice number, issue and due dates, itemized deliverables with rates in ₹ (or $ for overseas clients), any applicable tax or discount, and clear UPI or bank NEFT details.',
        details: [
          'Keep every line item concrete so accounts teams do not pause payment to ask what a charge covers. Instead of writing "Design work", write "Landing Page UI Design — 5 Sections".',
          'Use a simple sequential format like INV-2026-001, INV-2026-002 so both you and your client can track bills easily during tax season.',
        ],
        checklist: [
          'Your name (or studio name), email, phone, and city',
          'Client legal name, company name, and billing email',
          'Unique invoice number, issue date, and payment due date (e.g., Net 7 or Net 14)',
          'Itemized services, quantity/hours, rate, and total amount',
          'Payment details: UPI ID / QR code and Bank Account + IFSC',
        ],
      },
      {
        heading: 'Do unregistered freelancers in India need to charge GST?',
        directAnswer:
          'If your annual freelance turnover is below the GST registration threshold and you are not registered under GST, you generally issue a regular invoice without adding GST. Only GST-registered suppliers should charge GST and print their GSTIN. Always verify your exact obligations with a chartered accountant.',
        details: [
          'Many clients in India still request your PAN on freelance bills for TDS deduction purposes (commonly under Section 194J or 194C). You can place your PAN cleanly in the Notes or Business Address line.',
        ],
      },
      {
        heading: 'How can I get my freelance invoices paid faster?',
        directAnswer:
          'Freelancers get paid faster when the invoice removes friction: send the bill the same day you deliver work, set an exact calendar due date instead of vague terms, attach a clean PDF rather than an editable Word file, and include a scannable UPI QR code for Indian clients.',
        details: [
          'Using a free online invoice generator like Navobill lets you create a watermark-free PDF in under two minutes with zero signup, directly from your laptop or phone.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I send a freelancer invoice as a PDF on WhatsApp?',
        answer:
          'Yes. Exporting as a clean A4 PDF keeps formatting locked across Android, iPhone, and desktop—and works cleanly on both WhatsApp and email.',
      },
      {
        question: 'What payment term is best for new freelance clients in India?',
        answer:
          'Many freelancers ask for a 30%–50% advance before starting and set Net 7 or Net 14 for the final balance.',
      },
    ],
  },
  {
    slug: 'what-to-include-gst-invoice',
    path: '/blog/what-to-include-gst-invoice',
    title: 'What to Include in a GST Invoice in India',
    meta: {
      path: '/blog/what-to-include-gst-invoice',
      slug: 'what-to-include-gst-invoice',
      title: 'What to Include in a GST Invoice in India | Navobill',
      description:
        'Plain-English checklist of fields commonly included on a GST invoice in India—GSTIN, invoice number, HSN/SAC, CGST/SGST/IGST—plus a free editable format.',
      h1: 'What to Include in a GST Invoice in India (Checklist & Format)',
      ogType: 'article',
      ogLabel: 'GST CHECKLIST',
      ogSubtitle: 'GSTIN · HSN/SAC · CGST/SGST vs IGST · Free Template',
      changefreq: 'monthly',
      priority: '0.8',
      llmsSummary:
        'Plain-English checklist of key fields on an Indian GST invoice including GSTIN, sequential numbering, HSN/SAC codes, and CGST/SGST vs IGST.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: 'What to Include in a GST Invoice', path: '/blog/what-to-include-gst-invoice' },
      ],
    },
    author: FOUNDER_NAME,
    authorRole: FOUNDER_ROLE,
    publishedDate: '2026-11-28',
    publishedDisplay: 'November 28, 2026',
    updatedDate: LAST_UPDATED_ISO,
    updatedDisplay: LAST_UPDATED_DISPLAY,
    readingTime: '4 min read',
    summary:
      'A clear, human-friendly checklist of the fields Indian businesses commonly put on a GST tax invoice—plus how to format one quickly using a free template.',
    showGstNote: true,
    relatedTemplateSlug: 'gst-invoice',
    sections: [
      {
        heading: 'Which key fields belong on a GST invoice in India?',
        directAnswer:
          'A standard Indian GST invoice typically includes the supplier’s name, address, and 15-digit GSTIN, a sequential invoice number (up to 16 characters), invoice date, buyer name and GSTIN (for B2B), Place of Supply, item descriptions with HSN or SAC codes, taxable value, tax rate breakup (CGST/SGST or IGST), and total payable.',
        details: [
          'Keep your invoice numbering consecutive within each financial year (for example, GST/26-27/001) and avoid skipping numbers.',
        ],
        checklist: [
          'Supplier legal name, address, and 15-character GSTIN',
          'Unique consecutive invoice number (max 16 characters) & issue date',
          'Recipient name, billing address, state code & GSTIN (if registered)',
          'Place of Supply (determines intra-state vs inter-state tax)',
          'Description of goods or services along with HSN (goods) or SAC (services) code',
          'Taxable value, discount (if any), CGST + SGST or IGST rate & tax amount, and grand total',
        ],
      },
      {
        heading: 'When do you use CGST + SGST versus IGST?',
        directAnswer:
          'In general GST billing, supplies within the same state or union territory split the tax equally into CGST and SGST (for example, 9% CGST + 9% SGST on an 18% service). Supplies across two different states generally apply IGST (18% IGST). Always verify state rules and exemptions with your accountant.',
        details: [
          'Double-check whether your business falls under e-invoicing turnover thresholds or reverse-charge rules—your CA can confirm what applies to your specific turnover and HSN/SAC category.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I make a GST invoice online without paying for accounting software?',
        answer:
          'Yes. You can format and download clean PDF invoices with GSTIN, HSN/SAC notes, and automatic tax calculation for free on Navobill, then verify your returns with your CA.',
      },
      {
        question: 'Is Navobill a tax filing portal?',
        answer:
          'No. Navobill helps you create clean, editable PDF invoices quickly. GST return filing (GSTR-1/GSTR-3B) and compliance checks should be confirmed with your chartered accountant or the official GST portal.',
      },
    ],
  },
  {
    slug: 'how-to-ask-client-for-payment-politely',
    path: '/blog/how-to-ask-client-for-payment-politely',
    title: 'How to Ask a Client for Payment Politely',
    meta: {
      path: '/blog/how-to-ask-client-for-payment-politely',
      slug: 'how-to-ask-client-for-payment-politely',
      title: 'How to Ask a Client for Payment Politely | Navobill',
      description:
        'Copy-ready WhatsApp and email templates to follow up on unpaid invoices politely without hurting client relationships—built for freelancers and small teams.',
      h1: 'How to Ask a Client for Payment Politely (Email & WhatsApp Scripts)',
      ogType: 'article',
      ogLabel: 'PAYMENT SCRIPTS',
      ogSubtitle: 'Polite Reminders · WhatsApp & Email · Faster Payouts',
      changefreq: 'monthly',
      priority: '0.8',
      llmsSummary:
        'Polite email and WhatsApp payment reminder scripts for freelancers, tutors, photographers, and small businesses following up on overdue invoices.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: 'How to Ask a Client for Payment Politely', path: '/blog/how-to-ask-client-for-payment-politely' },
      ],
    },
    author: FOUNDER_NAME,
    authorRole: FOUNDER_ROLE,
    publishedDate: '2026-11-28',
    publishedDisplay: 'November 28, 2026',
    updatedDate: LAST_UPDATED_ISO,
    updatedDisplay: LAST_UPDATED_DISPLAY,
    readingTime: '4 min read',
    summary:
      'Short, respectful follow-up messages for WhatsApp and email so you get paid on time without feeling awkward or damaging repeat business.',
    relatedTemplateSlug: 'freelancer-invoice',
    sections: [
      {
        heading: 'How do you politely remind a client about an unpaid invoice?',
        directAnswer:
          'Keep your reminder short, warm, and specific: mention the invoice number, exact amount, and due date, re-attach the PDF so they do not have to search their inbox, include your UPI ID or bank details, and ask a simple closing question such as "Could you please confirm when this is scheduled?"',
        details: [
          'Most delayed payments happen because an invoice got buried in WhatsApp chats or waiting on an accounts team—not out of bad intent. A calm, helpful nudge works best.',
        ],
        checklist: [
          '2 days before due date: Friendly heads-up with the PDF attached',
          '1–3 days overdue: Short check-in assuming it slipped through the cracks',
          '7+ days overdue: Firm, polite follow-up requesting a confirmed transfer date',
        ],
      },
      {
        heading: 'What is a polite WhatsApp message to ask for payment?',
        directAnswer:
          'Use a brief, courteous message on WhatsApp: "Hi [Name], hope you are doing well! Sharing a quick reminder for Invoice #[Number] (₹[Amount]), which was due on [Date]. I have re-attached the PDF with my UPI QR for easy payment. Please let me know once processed—thank you!"',
        details: [
          'Including the scannable UPI QR directly on your Navobill PDF makes it effortless for clients, parents, or customers to clear the bill in under 30 seconds.',
        ],
      },
    ],
    faqs: [
      {
        question: 'When should I send the first payment reminder?',
        answer:
          'Send a friendly nudge 1–2 days before the due date or on the morning after the due date, always with the invoice PDF re-attached.',
      },
      {
        question: 'Should I remind clients on WhatsApp or email?',
        answer:
          'For Indian clients, tutors, tailors, photographers, and home bakers, WhatsApp gets much faster responses—while corporate B2B clients usually need an email thread with the accounts department.',
      },
    ],
  },
];

export const CORE_PAGES: Record<string, PageMetaConfig> = {
  '/': {
    path: '/',
    slug: 'home',
    title: 'Navobill: Free Online Invoice Generator (No Signup)',
    description:
      'Create and download professional PDF invoices online for free with Navobill. No signup, no watermark, optional GST fields, logo upload, and UPI QR codes.',
    h1: 'Free Online Invoice Generator — No Signup, No Watermark',
    ogType: 'website',
    ogLabel: 'FREE INVOICE GENERATOR',
    ogSubtitle: 'Invoices, paid faster · No Signup · No Watermark · India Ready',
    changefreq: 'daily',
    priority: '1.0',
    llmsSummary:
      'Home page of Navobill: free online invoice generator with no signup and no watermark for freelancers, tutors, tailors, photographers, home bakers, and small businesses in India.',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  '/invoice-generator': {
    path: '/invoice-generator',
    slug: 'invoice-generator',
    title: 'Free Online Invoice Generator — No Watermark | Navobill',
    description:
      'Use Navobill’s free online invoice generator to create clean PDF bills in under 2 minutes. No signup, no watermark, INR & GST fields, and instant UPI QR.',
    h1: 'Free Online Invoice Generator (Instant PDF, No Watermark)',
    ogType: 'website',
    ogLabel: 'LIVE INVOICE BUILDER',
    ogSubtitle: 'Create & Download Clean PDF Bills in Under 2 Minutes',
    changefreq: 'daily',
    priority: '0.95',
    llmsSummary:
      'Interactive free online invoice builder with live preview, INR/USD currencies, optional GST calculation, UPI QR code, and instant watermark-free PDF export.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Invoice Generator', path: '/invoice-generator' },
    ],
  },
  '/templates': {
    path: '/templates',
    slug: 'templates',
    title: 'Free Invoice Templates for India — PDF Format | Navobill',
    description:
      'Browse 15 free Indian invoice, bill, quotation & receipt templates—GST, tax invoice, proforma, rent receipt, clinic, restaurant, contractor & more. Free PDF.',
    h1: 'Free Invoice, Bill & Receipt Templates for India (15 Formats)',
    ogType: 'website',
    ogLabel: '15 INVOICE TEMPLATES',
    ogSubtitle: 'GST · Tax · Proforma · Quotation · Rent · Clinic · Tailor · Baker',
    changefreq: 'weekly',
    priority: '0.9',
    llmsSummary:
      'Hub of 15 free editable Indian invoice, quotation, bill, and receipt templates (Freelancer, GST, Tax, Proforma, Quotation, Payment Receipt, Rent Receipt, Clinic, Restaurant, Contractor, Transport, Tailor, Photographer, Tutor, Home Baker).',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Templates', path: '/templates' },
    ],
  },
  '/tools': {
    path: '/tools',
    slug: 'tools',
    title: 'Free Billing & GST Tools for India (Online) | Navobill',
    description:
      'Use Navobill’s free online Indian billing tools: GST calculator (CGST/SGST/IGST), Rupees amount to words converter, UPI QR generator, and invoice numbering.',
    h1: 'Free Indian Billing, GST & UPI QR Tools Online',
    ogType: 'website',
    ogLabel: 'FREE BILLING TOOLS',
    ogSubtitle: 'GST Calculator · Amount to Words · UPI QR · Invoice Numbers',
    changefreq: 'weekly',
    priority: '0.9',
    llmsSummary:
      'Hub of free browser-based Indian billing calculators and utilities: GST Calculator, Rupees Amount to Words Converter, UPI QR Code Generator, and FY/GST Invoice Number Generator.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Free Tools', path: '/tools' },
    ],
  },
  '/blog': {
    path: '/blog',
    slug: 'blog',
    title: 'Invoicing & GST Guides for Freelancers in India | Navobill',
    description:
      'Practical guides on freelance invoicing, GST bill formats, and polite payment reminders for Indian freelancers, tutors, tailors, creators, and small shops.',
    h1: 'Invoicing, GST & Payment Guides for India',
    ogType: 'website',
    ogLabel: 'NAVOBILL BLOG',
    ogSubtitle: 'Plain-English Invoicing, GST Checklists & Payment Scripts',
    changefreq: 'weekly',
    priority: '0.8',
    llmsSummary:
      'Practical invoicing, GST checklist, and payment follow-up guides written for freelancers and small businesses in India.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
    ],
  },
  '/compare': {
    path: '/compare',
    slug: 'compare',
    title: 'Navobill vs Vyapar, Zoho Invoice & Refrens | Navobill',
    description:
      'Honest side-by-side comparison of Navobill vs Vyapar, Zoho Invoice, and Refrens for Indian freelancers and small businesses—covering pricing, signup, GST, and UPI QR.',
    h1: 'Navobill vs Vyapar, Zoho Invoice & Refrens (Honest Comparison)',
    ogType: 'website',
    ogLabel: 'INVOICE APP COMPARISON',
    ogSubtitle: 'Navobill vs Vyapar · Zoho Invoice · Refrens (India)',
    changefreq: 'monthly',
    priority: '0.75',
    llmsSummary:
      'Factual comparison table of Navobill against Vyapar, Zoho Invoice, and Refrens across signup, free tier, GST fields, UPI QR, and mobile browser speed, with [VERIFY] markers on third-party details.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Compare', path: '/compare' },
    ],
  },
  '/about': {
    path: '/about',
    slug: 'about',
    title: 'About Navobill — Free Invoice Maker for India | Navobill',
    description:
      'Meet Sam (Founder & Digital Creator in Hyderabad) and learn how Navobill helps Indian freelancers, tutors, tailors, and small shops make clean PDF invoices free.',
    h1: 'About Navobill — Simple, Watermark-Free Invoicing',
    ogType: 'website',
    ogLabel: 'ABOUT NAVOBILL',
    ogSubtitle: 'Built by Sam in Hyderabad · Freelancers & Small Shops',
    changefreq: 'monthly',
    priority: '0.6',
    llmsSummary:
      'About Navobill: founded by Sam (Founder & Digital Creator) in Hyderabad, Telangana, India. Origin story, contact navobills@gmail.com, and official Instagram @navobill.official.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
  },
  '/contact': {
    path: '/contact',
    slug: 'contact',
    title: 'Contact Navobill — Support, Feedback & Help | Navobill',
    description:
      'Get in touch with Sam at Navobill (navobills@gmail.com) or Instagram @navobill.official for support, template requests, or bug reports.',
    h1: 'Contact Navobill Support & Template Requests',
    ogType: 'website',
    ogLabel: 'CONTACT NAVOBILL',
    ogSubtitle: 'navobills@gmail.com · @navobill.official · Hyderabad',
    changefreq: 'monthly',
    priority: '0.5',
    llmsSummary:
      'Contact details for Navobill support (navobills@gmail.com), template suggestions, and Instagram @navobill.official.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
  '/privacy': {
    path: '/privacy',
    slug: 'privacy',
    title: 'Privacy Policy — How Navobill Handles Your Data | Navobill',
    description:
      'Read Navobill’s plain-language privacy policy explaining local browser storage, optional account cloud sync, and how your invoice details stay under control.',
    h1: 'Privacy Policy — How Navobill Protects Your Invoice Data',
    ogType: 'website',
    ogLabel: 'PRIVACY POLICY',
    ogSubtitle: 'Browser-First Local Storage · Optional Cloud Sync',
    changefreq: 'monthly',
    priority: '0.4',
    llmsSummary:
      'Plain-language privacy policy detailing local browser storage for no-signup usage and optional authenticated Firestore cloud sync.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
  },
};

export function normalizePathname(rawPath: string): string {
  const withoutQuery = (rawPath || '/').split('?')[0].split('#')[0];
  const trimmed = withoutQuery.replace(/\/+$/, '') || '/';
  return trimmed.toLowerCase();
}

export function getAllSitemapPages(): PageMetaConfig[] {
  return [
    CORE_PAGES['/'],
    CORE_PAGES['/invoice-generator'],
    CORE_PAGES['/templates'],
    ...INVOICE_TEMPLATES.map((t) => t.meta),
    CORE_PAGES['/tools'],
    ...FREE_TOOLS.map((tool) => tool.meta),
    CORE_PAGES['/blog'],
    ...BLOG_POSTS.map((p) => p.meta),
    CORE_PAGES['/compare'],
    CORE_PAGES['/about'],
    CORE_PAGES['/contact'],
    CORE_PAGES['/privacy'],
  ];
}

export function getTemplateBySlug(slug: string): InvoiceTemplateDefinition | undefined {
  return INVOICE_TEMPLATES.find((t) => t.slug === slug.toLowerCase());
}

export function getToolBySlug(slug: string): FreeToolDefinition | undefined {
  return FREE_TOOLS.find((t) => t.slug === slug.toLowerCase());
}

export function getBlogPostBySlug(slug: string): BlogPostDefinition | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug.toLowerCase());
}

export function getPageMetaForPath(rawPath: string): PageMetaConfig {
  const normalized = normalizePathname(rawPath);

  // Legacy route aliases mapped cleanly to canonical targets
  if (normalized === '/create') return CORE_PAGES['/invoice-generator'];
  if (normalized === '/pricing' || normalized === '/plans') return CORE_PAGES['/'];

  if (CORE_PAGES[normalized]) {
    return CORE_PAGES[normalized];
  }

  if (normalized.startsWith('/templates/')) {
    const slug = normalized.replace('/templates/', '');
    const tpl = getTemplateBySlug(slug);
    if (tpl) return tpl.meta;
  }

  if (normalized.startsWith('/tools/')) {
    const slug = normalized.replace('/tools/', '');
    const tool = getToolBySlug(slug);
    if (tool) return tool.meta;
  }

  if (normalized.startsWith('/blog/')) {
    const slug = normalized.replace('/blog/', '');
    const post = getBlogPostBySlug(slug);
    if (post) return post.meta;
  }

  return CORE_PAGES['/'];
}

export const PRIVATE_NOINDEX_PATHS = [
  '/dashboard',
  '/admin',
  '/account',
  '/settings',
  '/login',
  '/signup',
] as const;

export function isPrivateNoindexPath(rawPath: string): boolean {
  const normalized = normalizePathname(rawPath);
  return PRIVATE_NOINDEX_PATHS.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function isKnownPagePath(rawPath: string): boolean {
  const normalized = normalizePathname(rawPath);
  if (
    normalized === '/create' ||
    normalized === '/pricing' ||
    normalized === '/plans' ||
    isPrivateNoindexPath(normalized)
  ) {
    return true;
  }
  if (CORE_PAGES[normalized]) {
    return true;
  }
  if (normalized.startsWith('/templates/')) {
    return Boolean(getTemplateBySlug(normalized.replace('/templates/', '')));
  }
  if (normalized.startsWith('/tools/')) {
    return Boolean(getToolBySlug(normalized.replace('/tools/', '')));
  }
  if (normalized.startsWith('/blog/')) {
    return Boolean(getBlogPostBySlug(normalized.replace('/blog/', '')));
  }
  return false;
}
