import type {
  FaqEntry,
  InvoiceTemplateDefinition,
  PageMetaConfig,
} from './seoPages';

export type FreeToolSlug =
  | 'gst-calculator'
  | 'amount-to-words'
  | 'upi-qr-generator'
  | 'invoice-number-generator';

export interface FreeToolDefinition {
  slug: FreeToolSlug;
  path: string;
  name: string;
  shortTitle: string;
  badge: string;
  summary: string;
  meta: PageMetaConfig;
  introQuestion: string;
  introAnswer: string; // 40-60 word direct AEO answer
  howItWorksSteps: { title: string; detail: string }[];
  showGstNote?: boolean;
  relatedTemplateSlug: string;
  faqs: FaqEntry[];
}

export const ROUND3_TEMPLATES: InvoiceTemplateDefinition[] = [
  {
    slug: 'proforma-invoice',
    path: '/templates/proforma-invoice',
    name: 'Proforma Invoice Template',
    shortTitle: 'Proforma Invoice',
    audience: 'Indian B2B suppliers, agencies, exporters & service providers requesting advance approval',
    badge: 'Pre-Sale & Advance',
    meta: {
      path: '/templates/proforma-invoice',
      slug: 'proforma-invoice',
      title: 'Free Proforma Invoice Template (India PDF) | Navobill',
      description:
        'Create a clean proforma invoice format in India for advance approvals, export orders, and B2B estimates. Edit online with optional GST and free PDF download.',
      h1: 'Free Proforma Invoice Template for India (Editable PDF)',
      ogType: 'website',
      ogLabel: 'PROFORMA INVOICE',
      ogSubtitle: 'Advance Approval · B2B Orders · Optional GST · Free PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free editable Indian proforma invoice template for pre-sale advance approvals, B2B purchase orders, and delivery commitments with optional GST breakup.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Proforma Invoice', path: '/templates/proforma-invoice' },
      ],
    },
    introQuestion: 'What is a proforma invoice and when should I send one in India?',
    introAnswer:
      'A proforma invoice is a preliminary bill of sale sent before goods are dispatched or services begin. Indian businesses use it to confirm pricing, optional GST estimates, delivery timelines, and advance payment terms so buyers can approve purchase orders. Unlike a final tax invoice, it is not used for GST return filing.',
    includedFields: [
      'Supplier name, address, email & optional GSTIN',
      'Buyer company name, address & purchase order reference',
      'Proforma reference number (e.g., PI/26-27/014) & validity date',
      'Itemized quantities, unit rates & optional HSN/SAC codes',
      'Estimated CGST + SGST or IGST tax breakup & Indian Amount in Words',
      'Advance payment terms, bank NEFT/IFSC & UPI details',
    ],
    howToFillSteps: [
      {
        title: 'Label clearly as a Proforma Invoice with validity date',
        detail:
          'Use a dedicated prefix like PI/26-27/014 and set the due date to the quote validity or advance-payment deadline so accounting teams do not confuse it with a final tax invoice.',
      },
      {
        title: 'Enter itemized pricing and estimated GST split',
        detail:
          'List products or milestones with HSN/SAC codes, set the expected GST rate (CGST + SGST or IGST), and confirm shipping or installation charges upfront.',
      },
      {
        title: 'Download PDF and convert to Tax Invoice on delivery',
        detail:
          'Export the clean PDF to collect your client’s purchase order or booking advance, then issue a final numbered Tax Invoice once goods ship or work is completed.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Is a proforma invoice the same as a GST tax invoice in India?',
        answer:
          'No. A proforma invoice is a preliminary estimate used to confirm order value and request advance payment before supply. Once you supply the goods or services, GST-registered businesses issue a separate final Tax Invoice. Confirm rules with your CA.',
      },
      {
        question: 'Can I include CGST + SGST or IGST estimates on a proforma invoice?',
        answer:
          'Yes. Navobill lets you toggle between intra-state CGST + SGST and inter-state IGST so buyers see the exact total payable including estimated taxes.',
      },
      {
        question: 'Is this proforma invoice template free without signup?',
        answer:
          'Yes. You can edit all fields and download a crisp PDF directly in your browser without creating an account.',
      },
      {
        question: 'Can exporters use this proforma format in USD or EUR?',
        answer:
          'Yes. Switch the currency selector inside the generator from ₹ INR to $ USD, € EUR, or £ GBP and add SWIFT/wire details in the notes.',
      },
      {
        question: 'How should I number a proforma invoice?',
        answer:
          'Keep a separate sequence from your tax invoices—such as PI/26-27/001—so your regular GST invoice series stays consecutive and clean.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-proforma',
      invoiceNumber: 'PI/26-27/014',
      status: 'Draft',
      issueDate: '2026-11-29',
      dueDate: '2026-12-09',
      currency: '₹',
      businessName: 'Deccan Packaging Supplies',
      businessLogoLetter: 'D',
      businessEmail: 'sales@deccanpack.in',
      gstNumber: '36AACCD4521M1Z8',
      businessAddress: 'Balanagar Industrial Estate, Hyderabad, Telangana',
      clientName: 'Nirmaan Foods Pvt Ltd',
      clientEmail: 'procurement@nirmaanfoods.in',
      clientGst: '36AABCN8841K1Z4',
      clientAddress: 'Kukatpally, Hyderabad, Telangana',
      placeOfSupply: 'Telangana (36)',
      items: [
        {
          id: 'pi-1',
          description: 'Custom Printed Corrugated Boxes (5-Ply, 12x10x8 in)',
          hsnCode: '481910',
          quantity: 500,
          rate: 42,
        },
        {
          id: 'pi-2',
          description: 'Food-Grade Kraft Pouch Labels (Roll of 1,000)',
          hsnCode: '482110',
          quantity: 10,
          rate: 650,
        },
      ],
      taxRate: 18,
      gstMode: 'cgst_sgst',
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'PROFORMA INVOICE (Not a final GST Tax Invoice). 50% advance required to start production; balance before dispatch. Valid for 10 days.',
      themeColor: '#1E3A8A',
      templateStyle: 'Executive',
      hideWatermark: true,
    },
  },
  {
    slug: 'tax-invoice',
    path: '/templates/tax-invoice',
    name: 'Tax Invoice Template',
    shortTitle: 'Tax Invoice',
    audience: 'GST-registered Indian businesses, wholesalers, B2B agencies & manufacturers',
    badge: 'B2B GST Format',
    meta: {
      path: '/templates/tax-invoice',
      slug: 'tax-invoice',
      title: 'Free Tax Invoice Format for India (GST PDF) | Navobill',
      description:
        'Generate an Indian tax invoice online with Supplier & Buyer GSTIN, HSN/SAC column, CGST+SGST or IGST split, and Amount in Words. Free PDF with no signup.',
      h1: 'Free Tax Invoice Format for India (CGST, SGST, IGST & HSN)',
      ogType: 'website',
      ogLabel: 'TAX INVOICE FORMAT',
      ogSubtitle: 'GSTIN · HSN/SAC · CGST/SGST or IGST · Amount in Words',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian Tax Invoice format featuring Supplier and Buyer GSTIN, Place of Supply, HSN/SAC codes, CGST+SGST or IGST split, and Indian-format Amount in Words.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Tax Invoice', path: '/templates/tax-invoice' },
      ],
    },
    introQuestion: 'What fields belong on a standard Indian tax invoice?',
    introAnswer:
      'A standard Indian tax invoice includes the supplier’s legal name, address, and 15-digit GSTIN, a sequential invoice number (max 16 characters), invoice date, buyer’s name, address, and GSTIN, Place of Supply, item descriptions with HSN/SAC codes, taxable value, CGST + SGST or IGST split, grand total, and Amount in Words.',
    includedFields: [
      'Supplier name, registered address & 15-character GSTIN',
      'Buyer legal name, billing address, GSTIN & Place of Supply',
      'Consecutive tax invoice number (≤16 chars) & issue/due dates',
      'Itemized table with dedicated HSN (goods) / SAC (services) column',
      'Toggleable CGST + SGST (intra-state) or IGST (inter-state) math',
      'Automatic Indian-format Amount in Words (Lakhs & Crores)',
    ],
    howToFillSteps: [
      {
        title: 'Fill Supplier GSTIN, Buyer GSTIN & Place of Supply',
        detail:
          'Enter both GSTINs accurately and specify the Place of Supply state name and code (for example, Maharashtra (27) or Telangana (36)) to support clean B2B records.',
      },
      {
        title: 'Add HSN/SAC codes and choose CGST+SGST or IGST',
        detail:
          'Enter each item’s HSN or SAC code, quantity, and unit price. Select CGST + SGST for same-state sales or IGST for inter-state supplies.',
      },
      {
        title: 'Review Amount in Words & download clean PDF',
        detail:
          'Confirm the grand total and Indian Rupees in words match your ledger, add bank IFSC or UPI details, and download your A4 PDF. Verify filing compliance with your CA.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Does this tax invoice template support both CGST+SGST and IGST?',
        answer:
          'Yes. Switch between intra-state CGST + SGST (e.g., 9% + 9% on 18%) and inter-state IGST (18%) directly in the preview and invoice builder.',
      },
      {
        question: 'Can I enter different HSN or SAC codes on each line item?',
        answer:
          'Yes. Every line item row has its own HSN/SAC input field that prints in a dedicated column on the PDF.',
      },
      {
        question: 'Does the tax invoice format print Amount in Words in Indian Lakhs and Crores?',
        answer:
          'Yes. Navobill automatically converts your final invoice total into Indian Numbering System words (for example, "Rupees Fifty-Seven Thousand Eight Hundred Twenty Only").',
      },
      {
        question: 'How long can a GST tax invoice number be in India?',
        answer:
          'Under standard GST invoicing guidelines, a tax invoice number is up to 16 characters using letters, numbers, hyphens (-), or slashes (/)—for example, TAX/26-27/0108. Confirm rules with your CA.',
      },
      {
        question: 'Is Navobill an e-invoicing IRP portal?',
        answer:
          'No. Navobill creates editable PDF tax invoices quickly in your browser. If your business crosses statutory e-invoicing turnover limits (IRN/QR), confirm portal filing with your chartered accountant.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-tax-invoice',
      invoiceNumber: 'TAX/26-27/0108',
      status: 'Draft',
      issueDate: '2026-11-29',
      dueDate: '2026-12-14',
      currency: '₹',
      businessName: 'Surya Industrial Components',
      businessLogoLetter: 'S',
      businessEmail: 'accounts@suryacomponents.in',
      gstNumber: '27AADCS7124R1Z3',
      businessAddress: 'MIDC Bhosari, Pune, Maharashtra 411026',
      clientName: 'Apex Automation Systems Pvt Ltd',
      clientEmail: 'ap@apexautomation.in',
      clientGst: '29AABCA9031H1Z9',
      clientAddress: 'Peenya Industrial Area, Bengaluru, Karnataka 560058',
      placeOfSupply: 'Karnataka (29)',
      items: [
        {
          id: 'tax-1',
          description: 'Precision CNC Machined Aluminum Brackets',
          hsnCode: '848390',
          quantity: 120,
          rate: 350,
        },
        {
          id: 'tax-2',
          description: 'Industrial DIN-Rail Mounting Kits',
          hsnCode: '853890',
          quantity: 35,
          rate: 200,
        },
      ],
      taxRate: 18,
      gstMode: 'igst',
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'Inter-state supply from Maharashtra (27) to Karnataka (29): 18% IGST applied. Switch to CGST+SGST for intra-state sales. Confirm statutory requirements with your CA.',
      themeColor: '#1E3A8A',
      templateStyle: 'Classic',
      hideWatermark: true,
    },
  },
  {
    slug: 'quotation',
    path: '/templates/quotation',
    name: 'Quotation & Estimate Format',
    shortTitle: 'Quotation',
    audience: 'Agencies, interior designers, event planners, IT vendors & small shops sending price quotes',
    badge: 'Price Estimate',
    meta: {
      path: '/templates/quotation',
      slug: 'quotation',
      title: 'Free Quotation & Estimate Format (India PDF) | Navobill',
      description:
        'Make a professional business quotation or price estimate online with itemized rates, validity date, and optional GST breakup. Free PDF download, no signup.',
      h1: 'Free Quotation & Estimate Format for India (Online PDF)',
      ogType: 'website',
      ogLabel: 'QUOTATION FORMAT',
      ogSubtitle: 'Itemized Scope · Validity Date · Optional GST · Free PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian business quotation and price estimate format with scope breakdown, quote validity period, optional GST calculation, and instant PDF export.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Quotation', path: '/templates/quotation' },
      ],
    },
    introQuestion: 'How do I write a clear business quotation for a client in India?',
    introAnswer:
      'To write a clear quotation, include your business name and contact details, the prospect’s name, a unique quotation number (such as QT-2026-042), a quote validity expiry date, itemized deliverables or materials with rates, optional GST percentage, payment milestones, and terms—then export a locked PDF via Navobill so pricing stays neat.',
    includedFields: [
      'Vendor / business name, phone, email & address',
      'Prospect / client name, company & project reference',
      'Quotation number (QT-2026-xxx), quote date & validity expiry date',
      'Clear scope breakdown with quantity, unit rates & subtotals',
      'Optional GST estimate, discount & Indian Amount in Words',
      'Payment schedule (e.g., 40% advance / 60% on completion) & exclusions',
    ],
    howToFillSteps: [
      {
        title: 'Set a clear quote reference and validity period',
        detail:
          'Use a quote number like QT-2026-042 and set the Due / Valid Until date (commonly 15 or 30 days) so material or service rates stay protected against price changes.',
      },
      {
        title: 'Break scope into transparent line items',
        detail:
          'Separate design, materials, labour, and optional add-ons into individual lines so clients understand exactly what is included before saying yes.',
      },
      {
        title: 'Add payment terms and share as a PDF',
        detail:
          'Write your milestone split and delivery timeline in the Notes box, download the PDF, and send it over WhatsApp or email for quick sign-off.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'What is the difference between a quotation and an invoice?',
        answer:
          'A quotation is a price proposal shared before work starts so the client can review costs and approve the project. An invoice is issued after approval or delivery to request payment.',
      },
      {
        question: 'Should I show GST on a quotation in India?',
        answer:
          'If your business is GST-registered, showing the estimated GST rate (e.g., +18% GST) on your quotation prevents surprises later when you issue the tax invoice. Confirm applicable rates with your CA.',
      },
      {
        question: 'How long should a business quotation remain valid?',
        answer:
          'Most Indian freelancers, contractors, and vendors keep quotations valid for 15 to 30 days, noted clearly in the Valid Until date and terms box.',
      },
      {
        question: 'Can I turn an approved quotation into an invoice on Navobill?',
        answer:
          'Yes. Duplicate your saved draft in the builder, update the reference number from QT- to INV-, and export the final invoice PDF in seconds.',
      },
      {
        question: 'Is this quotation maker free on mobile phones?',
        answer:
          'Yes. Build and download clean quotation PDFs directly from your phone browser with no app install and no signup required.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-quotation',
      invoiceNumber: 'QT-2026-042',
      status: 'Draft',
      issueDate: '2026-11-29',
      dueDate: '2026-12-14',
      currency: '₹',
      businessName: 'Studio Kaveri Interiors',
      businessLogoLetter: 'K',
      businessEmail: 'quotes@studiokaveri.in',
      businessAddress: 'Jubilee Hills, Hyderabad, Telangana',
      clientName: 'Vikram & Divya Rao',
      clientEmail: 'vikram.rao@example.com',
      clientAddress: '3BHK Modular Kitchen & Wardrobe Proposal · Gachibowli',
      items: [
        { id: 'qt-1', description: 'Modular Kitchen Carcass & Acrylic Shutters (BWP Ply)', quantity: 1, rate: 145000 },
        { id: 'qt-2', description: 'Soft-Close Hettich Hardware & Pantry Tall Unit', quantity: 1, rate: 38000 },
        { id: 'qt-3', description: 'Site Measurement, 3D Renderings & Installation', quantity: 1, rate: 17000 },
      ],
      taxRate: 18,
      gstMode: 'cgst_sgst',
      showAmountInWords: true,
      discountAmount: 10000,
      notes:
        'QUOTATION VALID FOR 15 DAYS. Payment schedule: 40% booking advance, 40% before factory dispatch, 20% post installation. Appliances & granite countertop excluded unless specified.',
      themeColor: '#9A3412',
      templateStyle: 'Editorial',
      hideWatermark: true,
    },
  },
  {
    slug: 'payment-receipt',
    path: '/templates/payment-receipt',
    name: 'Payment Receipt Template',
    shortTitle: 'Payment Receipt',
    audience: 'Freelancers, landlords, schools, small shops & service providers confirming payment received',
    badge: 'Paid Confirmation',
    meta: {
      path: '/templates/payment-receipt',
      slug: 'payment-receipt',
      title: 'Free Payment Receipt Template (India PDF) | Navobill',
      description:
        'Generate an instant payment receipt PDF for rent, fees, client advances, or shop purchases. Add payment mode (UPI, NEFT, cash) and download free online.',
      h1: 'Free Payment Receipt Template & Maker for India (PDF)',
      ogType: 'website',
      ogLabel: 'PAYMENT RECEIPT',
      ogSubtitle: 'Paid Status · UPI / NEFT / Cash Ref · Amount in Words · PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian payment receipt template marked Paid with payer details, payment mode (UPI/NEFT/Cash), reference ID, Amount in Words, and instant PDF export.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Payment Receipt', path: '/templates/payment-receipt' },
      ],
    },
    introQuestion: 'What details should a payment receipt include?',
    introAnswer:
      'A proper payment receipt should show a unique receipt number, payment date, recipient (your name or business), payer’s name, itemized reason for payment (such as invoice settlement, advance deposit, or monthly fee), exact amount paid in figures and words, payment mode (UPI, NEFT, card, or cash), and transaction reference ID.',
    includedFields: [
      'Receipt number (e.g., RCPT-2026-118) & Paid status badge',
      'Receiver business/individual name, email & address',
      'Payer name, contact details & related invoice reference',
      'Itemized description of what the payment covers',
      'Exact total paid in ₹ + Indian-format Amount in Words',
      'Payment method (UPI / IMPS / NEFT / Cash) & UTR/reference note',
    ],
    howToFillSteps: [
      {
        title: 'Confirm receiver, payer & receipt number',
        detail:
          'Enter your business or personal name at the top, add the payer’s full name, and keep a clean receipt number such as RCPT-2026-118.',
      },
      {
        title: 'Describe the settled amount & payment mode',
        detail:
          'Mention the invoice or service being settled and record the payment mode (UPI, NEFT, Cheque, or Cash) plus UTR/transaction number in the Notes section.',
      },
      {
        title: 'Keep status as Paid and share the PDF receipt',
        detail:
          'Verify the Amount in Words matches the received amount and download your clean PDF receipt to send immediately on WhatsApp or email.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'How is a payment receipt different from an invoice?',
        answer:
          'An invoice requests payment for goods or services before money is received. A payment receipt is issued after you receive the money as written proof that the amount has been paid.',
      },
      {
        question: 'Can I issue a receipt for a partial or advance payment?',
        answer:
          'Yes. Label the line item clearly as "50% Booking Advance toward Invoice #..." and mention the remaining balance due in the Notes box.',
      },
      {
        question: 'Should I include the UPI UTR or bank transaction ID on the receipt?',
        answer:
          'Yes. Adding the UPI reference ID, NEFT UTR number, or cheque number in the Notes makes reconciliation effortless for both you and the payer.',
      },
      {
        question: 'Does this receipt template print the amount in Indian Rupees in words?',
        answer:
          'Yes. Amount in Words is enabled by default so every receipt prints both the numeric total and spelled-out Rupees in Indian format.',
      },
      {
        question: 'Is this payment receipt maker free without creating an account?',
        answer:
          'Yes. Open the template, fill in the details, and download your receipt PDF in seconds with zero signup.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-payment-receipt',
      invoiceNumber: 'RCPT-2026-118',
      status: 'Paid',
      issueDate: '2026-11-29',
      dueDate: '2026-11-29',
      currency: '₹',
      businessName: 'Arjun Verma Consulting',
      businessLogoLetter: 'A',
      businessEmail: 'arjun@vermaconsult.in',
      businessAddress: 'Madhapur, Hyderabad, Telangana',
      clientName: 'Sankalp EdTech Pvt Ltd',
      clientEmail: 'finance@sankalpedtech.in',
      clientAddress: 'Received With Thanks · Against Invoice INV-FL-097',
      items: [
        { id: 'rcpt-1', description: 'Full Settlement — Performance Marketing Audit (Nov 2026)', quantity: 1, rate: 18500 },
      ],
      taxRate: 0,
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'PAYMENT RECEIPT — PAID IN FULL. Received ₹18,500 via UPI/IMPS (UTR Ref: 633319482011) on 29 Nov 2026. No balance remaining against INV-FL-097.',
      themeColor: '#059669',
      templateStyle: 'Minimal',
      hideWatermark: true,
    },
  },
  {
    slug: 'rent-receipt',
    path: '/templates/rent-receipt',
    name: 'Rent Receipt Format (India HRA)',
    shortTitle: 'Rent Receipt',
    audience: 'Salaried employees claiming HRA, tenants & residential/commercial landlords in India',
    badge: 'India HRA Format',
    meta: {
      path: '/templates/rent-receipt',
      slug: 'rent-receipt',
      title: 'Free Rent Receipt Format for HRA (India PDF) | Navobill',
      description:
        'Create a clean monthly or quarterly house rent receipt format in India with tenant name, landlord PAN note, rental period, and amount in words. Free PDF.',
      h1: 'Free Rent Receipt Format for India & HRA Claims (PDF)',
      ogType: 'website',
      ogLabel: 'RENT RECEIPT FORMAT',
      ogSubtitle: 'Tenant & Landlord Details · PAN Note · Rental Period · PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian house rent receipt format for HRA documentation with landlord name, PAN note, rented property address, rental month/period, Amount in Words, and PDF export.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Rent Receipt', path: '/templates/rent-receipt' },
      ],
    },
    introQuestion: 'What must be included in an Indian rent receipt for HRA submission?',
    introAnswer:
      'An Indian house rent receipt generally includes the receipt number and date, tenant’s full name, landlord’s full name, rented property address, exact rental period (month or quarter), rent amount in numbers and Indian Rupees in words, payment mode (UPI/bank transfer), and landlord’s PAN if annual rent crosses statutory thresholds. Always verify HRA proof rules with your employer or CA.',
    includedFields: [
      'Landlord full name, contact & PAN note (when applicable)',
      'Tenant full name & rented property complete address',
      'Receipt number (e.g., RENT-2026-11) & payment date',
      'Exact rental period (monthly or quarterly breakdown)',
      'Rent paid in ₹ plus Indian-format Amount in Words',
      'Payment mode (Bank Transfer / UPI / Cheque) & signature space in Notes',
    ],
    howToFillSteps: [
      {
        title: 'Enter landlord name, PAN (if required) & property address',
        detail:
          'Put the landlord’s legal name in the From section and include the full rented house/flat address and landlord PAN in the address or notes line if required by your HR team.',
      },
      {
        title: 'Add tenant name and exact rental period',
        detail:
          'Enter the tenant’s full name (matching payslips) under Bill To, and write the exact month or quarter covered (e.g., "Monthly House Rent — November 2026").',
      },
      {
        title: 'Download PDF and obtain landlord signature',
        detail:
          'Verify the Amount in Words and bank/UPI transfer reference, download the clean PDF, and have the landlord sign (and affix a ₹1 revenue stamp where cash rules apply—confirm with your CA/HR).',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'When is the landlord’s PAN needed on an Indian rent receipt?',
        answer:
          'Employers in India commonly ask for the landlord’s PAN when annual house rent exceeds ₹1,00,000 per financial year for HRA claims. Confirm current income-tax and HR proof requirements with your chartered accountant or employer.',
      },
      {
        question: 'Can I generate quarterly rent receipts instead of monthly receipts?',
        answer:
          'Yes. Set Quantity to 3 with your monthly rent as Rate, and label the description "House Rent — Q3 (Oct, Nov & Dec 2026)" to generate a single quarterly receipt.',
      },
      {
        question: 'Does this rent receipt show the amount in Indian Rupees in words?',
        answer:
          'Yes. Navobill prints the exact rent in Indian Numbering System words (for example, "Rupees Twenty-Two Thousand Only").',
      },
      {
        question: 'Do I need a revenue stamp on a rent receipt?',
        answer:
          'A ₹1 revenue stamp is traditionally referenced for cash rent payments above ₹5,000, whereas UPI/bank-transfer receipts generally rely on bank proof plus landlord signature. Confirm with your HR department or CA.',
      },
      {
        question: 'Is this rent receipt generator free without signup?',
        answer:
          'Yes. Generate and download clean rent receipt PDFs right in your browser with no signup required.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-rent-receipt',
      invoiceNumber: 'RENT-2026-11',
      status: 'Paid',
      issueDate: '2026-11-29',
      dueDate: '2026-11-29',
      currency: '₹',
      businessName: 'Ramesh Kulkarni (Landlord)',
      businessLogoLetter: 'R',
      businessEmail: 'ramesh.kulkarni@example.com',
      businessAddress: 'Landlord PAN: ABCPK1234F · Flat 402, Green Park Residency, Kondapur, Hyderabad 500084',
      clientName: 'Siddharth Joshi (Tenant)',
      clientEmail: 'siddharth.joshi@example.com',
      clientAddress: 'Rented Property: Flat 402, Green Park Residency, Kondapur, Hyderabad 500084',
      items: [
        { id: 'rent-1', description: 'Residential House Rent — Period: 01 Nov 2026 to 30 Nov 2026', quantity: 1, rate: 22000 },
      ],
      taxRate: 0,
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'RENT RECEIPT — Received ₹22,000 from Siddharth Joshi via Bank Transfer/UPI (Ref: NEFT2611294821) toward residential house rent for November 2026. Landlord Signature: ______________________',
      themeColor: '#0F766E',
      templateStyle: 'Classic',
      hideWatermark: true,
    },
  },
  {
    slug: 'clinic-bill',
    path: '/templates/clinic-bill',
    name: 'Clinic & Doctor Medical Bill Format',
    shortTitle: 'Clinic Bill',
    audience: 'Independent doctors, dental clinics, physiotherapists, diagnostics & wellness practices in India',
    badge: 'Healthcare & Clinic',
    meta: {
      path: '/templates/clinic-bill',
      slug: 'clinic-bill',
      title: 'Free Clinic & Doctor Medical Bill Format | Navobill',
      description:
        'Create a clean clinic, doctor consultation, and medical receipt format online in India. Add consultation, lab, or procedure items and export PDF free.',
      h1: 'Free Clinic & Doctor Medical Bill Format for India (PDF)',
      ogType: 'website',
      ogLabel: 'CLINIC BILL FORMAT',
      ogSubtitle: 'OPD Consultation · Dental · Physio · Clean Patient PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free clinic and doctor medical receipt format for Indian OPD consultations, dental procedures, physiotherapy sessions, and diagnostic bills.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Clinic Bill', path: '/templates/clinic-bill' },
      ],
    },
    introQuestion: 'How do I create a clean medical or clinic bill for patients?',
    introAnswer:
      'To create a clinic or doctor bill, open Navobill’s clinic bill format, enter your clinic name, doctor qualification and registration number in the header, add the patient’s name and visit date, itemize consultation, diagnostic tests, or procedure fees, mark Paid if settled at reception, and export a clean PDF for WhatsApp or printing.',
    includedFields: [
      'Clinic name, doctor name, registration number & address',
      'Patient full name, visit date & receipt/bill number',
      'Itemized consultation, procedure, dressing & diagnostic lines',
      'Optional medicine/consumables breakdown & senior-citizen discount',
      'Amount paid in ₹ + Indian-format Amount in Words',
      'Clinic UPI QR code & follow-up appointment notes',
    ],
    howToFillSteps: [
      {
        title: 'Add clinic letterhead & doctor registration details',
        detail:
          'Put your clinic name at the top and mention the consulting doctor’s degree and Medical/Dental Council registration number in the business address line.',
      },
      {
        title: 'Itemize consultation, tests & procedure charges',
        detail:
          'Keep OPD consultation, X-ray/lab diagnostics, and clinical procedures on separate lines so patients can easily understand or submit receipts for reimbursement.',
      },
      {
        title: 'Set Paid status and print or WhatsApp the PDF',
        detail:
          'Mark the bill as Paid once payment is collected at the front desk, add next follow-up instructions in Notes, and download a neat A4 PDF.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Can dental clinics and physiotherapists use this clinic bill format?',
        answer:
          'Yes. Every line item is editable, making it ideal for OPD doctors, dentists, physiotherapists, dermatologists, optometrists, and diagnostic labs.',
      },
      {
        question: 'Does GST apply to doctor consultation bills in India?',
        answer:
          'Many clinical healthcare services in India have specific GST exemptions, while certain cosmetic procedures or retail items may attract GST. Keep Tax at 0% or confirm exact applicability with your CA.',
      },
      {
        question: 'Can I send the clinic bill directly to the patient on WhatsApp?',
        answer:
          'Yes. Download the PDF or PNG right from your reception computer or phone and share it immediately on WhatsApp.',
      },
      {
        question: 'Is patient billing data uploaded when I use Navobill without signing in?',
        answer:
          'When used without signing in, drafts stay strictly in your own browser local storage on your device rather than an external cloud server.',
      },
      {
        question: 'Is this clinic bill generator free to use?',
        answer:
          'Yes. You can create and download clean clinic bills on the free tier with zero signup required.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-clinic-bill',
      invoiceNumber: 'CLN-2026-309',
      status: 'Paid',
      issueDate: '2026-11-29',
      dueDate: '2026-11-29',
      currency: '₹',
      businessName: 'Prana Care Dental & Health Clinic',
      businessLogoLetter: 'P',
      businessEmail: 'desk@pranacareclinic.in',
      businessAddress: 'Dr. Kavita Nair (BDS, MDS · Reg No. A-18422) · Indiranagar, Bengaluru',
      clientName: 'Rajeshwari Menon (Patient ID: PC-842)',
      clientEmail: 'rajeshwari.m@example.com',
      clientAddress: 'OPD Visit Date: 29 Nov 2026',
      items: [
        { id: 'cln-1', description: 'Specialist Dental Consultation & Oral Exam', quantity: 1, rate: 600 },
        { id: 'cln-2', description: 'Ultrasonic Scaling & Polishing Procedure', quantity: 1, rate: 1800 },
        { id: 'cln-3', description: 'Digital RVG X-Ray (Single Tooth)', quantity: 1, rate: 400 },
      ],
      taxRate: 0,
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'Received ₹2,800 via UPI at reception. Next routine dental check-up advised after 6 months. This is a computer-generated clinic receipt.',
      themeColor: '#0284C7',
      templateStyle: 'Minimal',
      hideWatermark: true,
    },
  },
  {
    slug: 'restaurant-bill',
    path: '/templates/restaurant-bill',
    name: 'Restaurant & Cafe Bill Format',
    shortTitle: 'Restaurant Bill',
    audience: 'Restaurants, cafes, cloud kitchens, tiffin services & catering businesses in India',
    badge: 'Food & Catering',
    meta: {
      path: '/templates/restaurant-bill',
      slug: 'restaurant-bill',
      title: 'Free Restaurant & Cafe Bill Format (India) | Navobill',
      description:
        'Make a neat restaurant, cafe, cloud kitchen, or catering bill format online with itemized dishes, optional 5% GST split, and UPI QR. Free PDF download.',
      h1: 'Free Restaurant, Cafe & Catering Bill Format for India',
      ogType: 'website',
      ogLabel: 'RESTAURANT BILL',
      ogSubtitle: 'Dishes · Optional 5% GST (2.5% CGST+SGST) · FSSAI · UPI QR',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free restaurant, cafe, cloud kitchen, and catering bill format for India with itemized dishes, optional 5% GST (2.5% CGST + 2.5% SGST), FSSAI note, and UPI QR.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Restaurant Bill', path: '/templates/restaurant-bill' },
      ],
    },
    introQuestion: 'How do I make a restaurant or catering bill format in India?',
    introAnswer:
      'To create a restaurant or catering bill in India, open Navobill’s restaurant bill template, enter your outlet name, FSSAI number, and optional GSTIN, list ordered dishes or per-plate catering packages with quantities, apply optional 5% GST (2.5% CGST + 2.5% SGST) if registered, include a scannable UPI QR, and download a crisp PDF.',
    includedFields: [
      'Restaurant / cafe / caterer name, address, FSSAI & optional GSTIN',
      'Customer name, table/order reference & bill number',
      'Dish-wise or per-plate menu items, qty & prices',
      'Optional 5% GST split (2.5% CGST + 2.5% SGST) or 0% for unregistered outlets',
      'Packaging/delivery charges, advance adjustment & Amount in Words',
      'Scannable UPI QR for fast dine-in or catering settlement',
    ],
    howToFillSteps: [
      {
        title: 'Add outlet details, FSSAI license & optional GSTIN',
        detail:
          'Put your restaurant, cloud kitchen, or catering brand at the top and include your 14-digit FSSAI license number in the address or notes line.',
      },
      {
        title: 'List dishes, beverages or catering plates',
        detail:
          'Add each menu item or catering package with quantities and unit rates. For GST-registered restaurants, select 5% CGST + SGST (2.5% each) or confirm your applicable rate with your CA.',
      },
      {
        title: 'Share clean PDF on WhatsApp or print for the customer',
        detail:
          'Include your UPI ID for quick QR payment and download the PDF or PNG directly from your counter phone or tablet.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Can I split 5% restaurant GST into 2.5% CGST and 2.5% SGST?',
        answer:
          'Yes. Set the tax rate to 5% and keep GST mode on CGST + SGST—Navobill automatically calculates 2.5% CGST and 2.5% SGST on your bill.',
      },
      {
        question: 'Can cloud kitchens, tiffin services, and party caterers use this format?',
        answer:
          'Yes. You can customize every line item for monthly tiffin plans, corporate lunch boxes, or wedding catering per-plate quotes.',
      },
      {
        question: 'Where should I add my FSSAI registration number?',
        answer:
          'Place your 14-digit FSSAI number in the Business Address field or the bottom Notes box so it prints clearly on every bill.',
      },
      {
        question: 'Do unregistered small cafes have to charge GST?',
        answer:
          'Unregistered food outlets below applicable GST registration thresholds generally set Tax Rate to 0% and omit GSTIN. Confirm your registration status with a qualified CA.',
      },
      {
        question: 'Can customers scan a UPI QR code directly on the restaurant bill?',
        answer:
          'Yes. Enter your outlet UPI ID to print a scannable QR code compatible with Google Pay, PhonePe, Paytm, and BHIM.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-restaurant-bill',
      invoiceNumber: 'REST-2026-419',
      status: 'Paid',
      issueDate: '2026-11-29',
      dueDate: '2026-11-29',
      currency: '₹',
      businessName: 'Spice Courtyard Kitchen & Catering',
      businessLogoLetter: 'S',
      businessEmail: 'orders@spicecourtyard.in',
      gstNumber: '36AABCS5510L1Z2',
      businessAddress: 'FSSAI: 13624011000482 · Madhapur, Hyderabad, Telangana',
      clientName: 'Corporate Team Lunch — Horizon Labs',
      clientEmail: 'admin@horizonlabs.in',
      clientAddress: 'Order Ref: Catering Drop #419 · 20 Guests',
      placeOfSupply: 'Telangana (36)',
      items: [
        { id: 'rst-1', description: 'Hyderabadi Veg & Paneer Dum Biryani Platter', hsnCode: '996331', quantity: 20, rate: 260 },
        { id: 'rst-2', description: 'Tandoori Starters Assorted Box (20 Portions)', hsnCode: '996331', quantity: 1, rate: 2400 },
        { id: 'rst-3', description: 'Fresh Lime Soda & Gulab Jamun Combo', hsnCode: '996331', quantity: 20, rate: 95 },
      ],
      taxRate: 5,
      gstMode: 'cgst_sgst',
      showAmountInWords: true,
      discountAmount: 0,
      notes:
        'Thank you for ordering with Spice Courtyard Kitchen! 5% Restaurant GST (2.5% CGST + 2.5% SGST) applied as per SAC 996331. Confirm GST rules with your CA.',
      themeColor: '#D97706',
      templateStyle: 'Executive',
      hideWatermark: true,
    },
  },
  {
    slug: 'contractor-invoice',
    path: '/templates/contractor-invoice',
    name: 'Contractor, Plumber & Electrician Invoice',
    shortTitle: 'Contractor Invoice',
    audience: 'Plumbers, electricians, carpenters, AC technicians, painters & civil contractors in India',
    badge: 'Trades & Repairs',
    meta: {
      path: '/templates/contractor-invoice',
      slug: 'contractor-invoice',
      title: 'Free Contractor, Plumber & Electrician Bill | Navobill',
      description:
        'Create a clear contractor, plumber, electrician, or repair invoice in India with labour charges, material costs, and UPI QR. Download clean PDF free.',
      h1: 'Free Contractor, Plumber & Electrician Invoice Format',
      ogType: 'website',
      ogLabel: 'CONTRACTOR BILL',
      ogSubtitle: 'Labour · Spare Parts & Materials · Site Address · UPI QR PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free invoice template for Indian contractors, plumbers, electricians, carpenters, and repair technicians separating labour charges and spare parts/materials.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Contractor Invoice', path: '/templates/contractor-invoice' },
      ],
    },
    introQuestion: 'How do plumbers, electricians, and contractors make a clear bill?',
    introAnswer:
      'A clear contractor or trade bill separates labour/service charges from spare parts and materials, lists the customer’s site address and job completion date, deducts any material advance already received, and includes a scannable UPI QR code. Navobill lets technicians generate and WhatsApp a clean PDF from their phone in under two minutes.',
    includedFields: [
      'Contractor / technician name, phone number & service area',
      'Customer name, flat/site address & job bill number',
      'Separate lines for labour charges, inspection fee & spare parts',
      'Advance paid deduction & net balance payable',
      'Optional GST % for registered civil/electrical contractors',
      'UPI QR code & workmanship warranty note',
    ],
    howToFillSteps: [
      {
        title: 'Enter your service name & customer site address',
        detail:
          'Put your name or repair agency at the top and list the exact apartment, villa, or office address where the work was completed.',
      },
      {
        title: 'Separate labour charges from spare parts & materials',
        detail:
          'Add separate rows for visit/labour charges and purchased materials (wires, MCBs, pipes, valves, gas refill) so homeowners and societies approve your bill immediately.',
      },
      {
        title: 'Add warranty note & share PDF on WhatsApp',
        detail:
          'Note any service warranty (e.g., 30-day workmanship guarantee) and your UPI ID, then download the PDF right on your phone.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Can plumbers, electricians, AC mechanics, and painters all use this template?',
        answer:
          'Yes. Simply edit the line item descriptions for plumbing, electrical rewiring, AC servicing, carpentry, waterproofing, or civil repair work.',
      },
      {
        question: 'How do I show material advance paid by the homeowner?',
        answer:
          'Enter the advance amount in the Discount / Advance Deduction field and mention "Material advance received" in the Notes box so the remaining balance due is crystal clear.',
      },
      {
        question: 'Can I make this bill on my Android phone right at the job site?',
        answer:
          'Yes. Navobill is mobile-first—open it in Chrome on your phone, fill in the job details, and share the PDF directly on WhatsApp without installing an app.',
      },
      {
        question: 'Can housing societies and corporate offices accept this invoice format?',
        answer:
          'Yes. Add the society or office name, site location, and optional GSTIN/PAN so their treasurer or accounts team can process payment smoothly.',
      },
      {
        question: 'Is this contractor invoice generator free with no signup?',
        answer:
          'Yes. You can create and download contractor bills on the free plan with zero signup required.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-contractor',
      invoiceNumber: 'JOB-2026-215',
      status: 'Draft',
      issueDate: '2026-11-29',
      dueDate: '2026-12-01',
      currency: '₹',
      businessName: 'Shree Sai Electrical & Plumbing Works',
      businessLogoLetter: 'S',
      businessEmail: 'shreesai.works@example.com',
      businessAddress: 'Kothrud, Pune, Maharashtra · +91 98200 XXXXX',
      clientName: 'Anil Deshmukh',
      clientEmail: 'anil.deshmukh@example.com',
      clientAddress: 'Site: Flat B-704, Palm Grove Society, Baner, Pune',
      items: [
        { id: 'ctr-1', description: 'Electrician Labour — Inverter Wiring & DB MCB Replacement', quantity: 1, rate: 1800 },
        { id: 'ctr-2', description: 'Havells 32A Double-Pole MCB & Finolex 2.5 sqmm Wire', quantity: 1, rate: 1450 },
        { id: 'ctr-3', description: 'Plumbing Labour — Kitchen Mixer Tap & Angle Valve Fitting', quantity: 1, rate: 950 },
      ],
      taxRate: 0,
      showAmountInWords: true,
      discountAmount: 1000,
      notes:
        '₹1,000 material advance received on 28 Nov (adjusted above). Balance ₹3,200 payable via UPI or cash. 30-day workmanship support included on fittings.',
      themeColor: '#EA580C',
      templateStyle: 'Modern',
      hideWatermark: true,
    },
  },
  {
    slug: 'transport-receipt',
    path: '/templates/transport-receipt',
    name: 'Transport & Lorry Receipt (LR) Format',
    shortTitle: 'Transport Receipt',
    audience: 'Indian transporters, fleet owners, tempo/mini-truck operators, movers & logistics agencies',
    badge: 'Logistics & LR',
    meta: {
      path: '/templates/transport-receipt',
      slug: 'transport-receipt',
      title: 'Free Transport & Lorry Receipt (LR) Format | Navobill',
      description:
        'Generate a transport, courier, or goods delivery receipt (LR) format online with consignor, consignee, vehicle/route notes, and freight charges. Free PDF.',
      h1: 'Free Transport & Lorry Receipt (LR) Format for India (PDF)',
      ogType: 'website',
      ogLabel: 'TRANSPORT / LR FORMAT',
      ogSubtitle: 'Freight · Loading/Unloading · Vehicle & Route Notes · PDF',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian transport bill and lorry receipt (LR) format with consignor, consignee, vehicle number, route origin/destination, freight charges, and PDF download.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Templates', path: '/templates' },
        { name: 'Transport Receipt', path: '/templates/transport-receipt' },
      ],
    },
    introQuestion: 'What details should be on a transport bill or lorry receipt (LR) in India?',
    introAnswer:
      'An Indian transport bill or lorry receipt (LR) typically includes the transporter’s name, address, and optional GSTIN, LR/consignment number, dispatch date, consignor and consignee names, origin and destination cities, vehicle registration number, package count and weight, itemized freight, loading/unloading or halting charges, advance paid, and Amount in Words.',
    includedFields: [
      'Transporter / fleet agency name, phone & optional GSTIN',
      'Consignor & Consignee details with origin → destination route',
      'LR / Consignment number (e.g., LR/26-27/0642) & dispatch date',
      'Itemized freight, loading/unloading, toll & halting charges',
      'Vehicle number, package count & weight notes + Amount in Words',
      'Optional GTA GST / RCM note (confirm applicability with your CA)',
    ],
    howToFillSteps: [
      {
        title: 'Enter transporter details & LR / consignment number',
        detail:
          'Add your transport company name, office city, and optional GSTIN at the top, and assign a sequential consignment number like LR/26-27/0642.',
      },
      {
        title: 'Fill route, vehicle number & freight breakdown',
        detail:
          'Put the consignee/billing party under Bill To, note the origin city, destination city, and truck/tempo number, then list freight, loading/unloading, and toll charges separately.',
      },
      {
        title: 'Deduct driver advance & download clean PDF',
        detail:
          'Enter any booking or driver advance in the Advance/Discount field, confirm GTA/RCM notes with your CA if applicable, and export the PDF for WhatsApp or dispatch.',
      },
    ],
    showGstNote: true,
    faqs: [
      {
        question: 'Can small tempo, packers-and-movers, and logistics operators use this format?',
        answer:
          'Yes. You can edit the rows for full-truckload (FTL), part-load, tempo delivery, house shifting, or courier freight billing.',
      },
      {
        question: 'How does GST or Reverse Charge (RCM) work on GTA transport bills?',
        answer:
          'Goods Transport Agencies (GTA) in India can fall under Reverse Charge Mechanism (RCM) or forward charge (5% / 12%) depending on registration and option exercised. Always confirm the exact GST/RCM wording required for your business with a chartered accountant.',
      },
      {
        question: 'Where do I mention the truck number, packages, and e-Way bill number?',
        answer:
          'Put the vehicle number, route (From → To), package count, weight, and e-Way bill reference cleanly in the Client Address or Notes section so it prints prominently on the PDF.',
      },
      {
        question: 'Can I record "To Pay" or advance freight paid at loading?',
        answer:
          'Yes. Enter any advance paid at loading in the Advance/Discount field so the balance "To Pay" amount at delivery calculates automatically.',
      },
      {
        question: 'Is this transport receipt generator free without signing up?',
        answer:
          'Yes. Customize and download transport bills and lorry receipts directly from your phone or computer browser with no signup required.',
      },
    ],
    sampleInvoice: {
      id: 'tpl-transport',
      invoiceNumber: 'LR/26-27/0642',
      status: 'Draft',
      issueDate: '2026-11-29',
      dueDate: '2026-12-06',
      currency: '₹',
      businessName: 'Deccan Express Roadlines',
      businessLogoLetter: 'D',
      businessEmail: 'dispatch@deccanroadlines.in',
      gstNumber: '36AABCD8912E1Z6',
      businessAddress: 'Autonagar Transport Hub, Hyderabad, Telangana',
      clientName: 'Kiran Hardware Distributors',
      clientEmail: 'logistics@kiranhardware.in',
      clientAddress: 'Route: Hyderabad (TS) → Vijayawada (AP) · Vehicle: TS09UC4821 · 45 Cartons (1,250 kg)',
      placeOfSupply: 'Andhra Pradesh (37)',
      items: [
        { id: 'tr-1', description: 'Road Freight Charges (Hyderabad to Vijayawada — 14ft Truck)', hsnCode: '996511', quantity: 1, rate: 11500 },
        { id: 'tr-2', description: 'Loading & Unloading Labour (Hamali)', hsnCode: '996719', quantity: 1, rate: 1200 },
        { id: 'tr-3', description: 'Highway Toll & Weighbridge Slip Charges', hsnCode: '996511', quantity: 1, rate: 800 },
      ],
      taxRate: 0,
      showAmountInWords: true,
      discountAmount: 4000,
      notes:
        'LR / TRANSPORT BILL · ₹4,000 advance paid at loading (adjusted above). Balance ₹9,500 payable on POD delivery. Note: Confirm GTA GST / Reverse Charge (RCM) applicability with your CA.',
      themeColor: '#0EA5E9',
      templateStyle: 'Obsidian',
      hideWatermark: true,
    },
  },
];

export const FREE_TOOLS: FreeToolDefinition[] = [
  {
    slug: 'gst-calculator',
    path: '/tools/gst-calculator',
    name: 'Free Indian GST Calculator',
    shortTitle: 'GST Calculator',
    badge: 'CGST · SGST · IGST',
    summary:
      'Calculate exclusive or inclusive Indian GST across 0%, 5%, 12%, 18%, and 28% slabs with instant CGST + SGST or IGST split and Rupees in words.',
    meta: {
      path: '/tools/gst-calculator',
      slug: 'gst-calculator',
      title: 'Free Indian GST Calculator (CGST, SGST, IGST) | Navobill',
      description:
        'Calculate exclusive or inclusive Indian GST instantly for 5%, 12%, 18%, and 28% slabs with automatic CGST+SGST or IGST split and Rupees in words. Free online.',
      h1: 'Free Indian GST Calculator (Exclusive & Inclusive CGST/SGST/IGST)',
      ogType: 'website',
      ogLabel: 'FREE GST CALCULATOR',
      ogSubtitle: '5% · 12% · 18% · 28% · CGST+SGST & IGST · Rupees in Words',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free browser-based Indian GST calculator supporting Exclusive and Inclusive GST math, standard slabs (0%, 5%, 12%, 18%, 28%), CGST+SGST vs IGST split, and Indian Amount in Words.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Free Tools', path: '/tools' },
        { name: 'GST Calculator', path: '/tools/gst-calculator' },
      ],
    },
    introQuestion: 'How do you calculate exclusive and inclusive GST in India?',
    introAnswer:
      'To add exclusive GST to a base amount, multiply the base amount by (GST % ÷ 100) and add it to the base price. To remove inclusive GST from a final bill total, divide the total by (1 + GST % ÷ 100) to find the taxable value. For same-state billing, split GST equally into CGST and SGST.',
    howItWorksSteps: [
      {
        title: 'Choose GST Exclusive (Add GST) or GST Inclusive (Remove GST)',
        detail:
          'Pick Exclusive when you know your pre-tax service/product price, or Inclusive when you want to reverse-calculate the base taxable value from a final MRP/invoice amount.',
      },
      {
        title: 'Select the GST slab and supply type',
        detail:
          'Tap 5%, 12%, 18%, or 28% (or enter a custom rate), then choose Intra-State (CGST + SGST) or Inter-State (IGST) to view the exact tax breakup.',
      },
      {
        title: 'Copy the summary or open directly in a GST Invoice',
        detail:
          'Copy the itemized tax breakup and Indian-format Rupees in words, or launch Navobill’s free GST invoice generator to create a clean PDF.',
      },
    ],
    showGstNote: true,
    relatedTemplateSlug: 'gst-invoice',
    faqs: [
      {
        question: 'What is the formula for calculating inclusive GST in India?',
        answer:
          'Taxable Base Value = Total Amount ÷ (1 + GST Rate ÷ 100). Total GST = Total Amount − Taxable Base Value. For example, on ₹11,800 inclusive of 18% GST, base value is ₹10,000 and GST is ₹1,800 (₹900 CGST + ₹900 SGST).',
      },
      {
        question: 'How is GST split between CGST, SGST, and IGST?',
        answer:
          'For intra-state supplies (buyer and seller in the same state), GST splits 50/50 into CGST and SGST (e.g., 9% + 9% for an 18% rate). For inter-state supplies across two states, the full rate applies as IGST (e.g., 18%).',
      },
      {
        question: 'Which GST slabs does this calculator support?',
        answer:
          'It includes one-tap presets for 0%, 5%, 12%, 18%, and 28%, plus a custom percentage input for special rates such as 0.25% or 3%.',
      },
      {
        question: 'Does this GST calculator store the amounts I type?',
        answer:
          'No. All calculations happen instantaneously in your own browser with zero signup and zero data sent to external servers.',
      },
      {
        question: 'Does this tool confirm which GST slab applies to my product or service?',
        answer:
          'No—this calculator handles tax arithmetic only. Always verify applicable GST slabs, HSN/SAC codes, and return filings with a qualified chartered accountant (CA).',
      },
    ],
  },
  {
    slug: 'amount-to-words',
    path: '/tools/amount-to-words',
    name: 'Indian Rupees Amount to Words Converter',
    shortTitle: 'Amount to Words',
    badge: 'Lakhs & Crores',
    summary:
      'Convert any number into Indian Numbering System words (Thousands, Lakhs, Crores & Paise) for GST invoices, bank cheques, and rent receipts.',
    meta: {
      path: '/tools/amount-to-words',
      slug: 'amount-to-words',
      title: 'Rupees Amount to Words Converter (Indian) | Navobill',
      description:
        'Convert numbers to Indian Rupees in words (Thousands, Lakhs, Crores & Paise) for GST invoices, cheques, and rent receipts. Instant one-click copy, ₹0 free.',
      h1: 'Free Indian Rupees Amount to Words Converter (Lakhs & Crores)',
      ogType: 'website',
      ogLabel: 'AMOUNT TO WORDS',
      ogSubtitle: 'Indian Format · Thousands, Lakhs, Crores & Paise · 1-Click Copy',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free Indian Rupees amount to words converter supporting Thousands, Lakhs, Crores, and Paise for GST invoices, bank cheques, and rent receipts.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Free Tools', path: '/tools' },
        { name: 'Amount to Words', path: '/tools/amount-to-words' },
      ],
    },
    introQuestion: 'How do you write Indian Rupees in words on an invoice or cheque?',
    introAnswer:
      'In India, currency amounts follow the Indian Numbering System—grouping digits by Thousands, Lakhs (1,00,000), and Crores (1,00,00,000) rather than millions. Always begin with "Rupees", spell out whole numbers clearly, append "and [X] Paise" if decimals exist, and end with "Only" to prevent tampering on invoices and cheques.',
    howItWorksSteps: [
      {
        title: 'Type or paste any invoice or cheque amount',
        detail:
          'Enter numbers with or without commas and decimals (for example, 125450.50). Both integer and two-decimal paise values convert live as you type.',
      },
      {
        title: 'Select currency format (₹ INR default)',
        detail:
          'Keep ₹ INR for Indian Rupees and Paise, or switch to $ USD, € EUR, or £ GBP when preparing international freelance bills.',
      },
      {
        title: 'Copy in one tap for invoices, cheques, or receipts',
        detail:
          'Click Copy Words to paste the exact Indian-format spelling into your invoice, rent receipt, or cheque writing screen.',
      },
    ],
    showGstNote: true,
    relatedTemplateSlug: 'tax-invoice',
    faqs: [
      {
        question: 'Why does Indian billing use Lakhs and Crores instead of Millions?',
        answer:
          'Indian GST invoices, bank cheques, and accounting statements follow the Indian Numbering System where 1,00,000 is One Lakh and 1,00,00,000 is One Crore.',
      },
      {
        question: 'How does the converter handle Paise (decimal values)?',
        answer:
          'Decimal values up to two places are automatically spelled out as Paise—for instance, ₹1,250.50 becomes "Rupees One Thousand Two Hundred Fifty and Fifty Paise Only".',
      },
      {
        question: 'Why should invoice and cheque amounts end with the word "Only"?',
        answer:
          'Ending the written amount with "Only" is standard Indian banking and invoicing practice so additional words or figures cannot be appended afterward.',
      },
      {
        question: 'Does Navobill’s GST invoice template add Amount in Words automatically?',
        answer:
          'Yes. Navobill’s GST Invoice, Tax Invoice, Rent Receipt, and Payment Receipt templates automatically calculate and print Indian-format Amount in Words on exported PDFs.',
      },
      {
        question: 'Is this converter free to use on mobile phones?',
        answer:
          'Yes. It runs 100% in your browser with instant results, zero signup, and zero cost.',
      },
    ],
  },
  {
    slug: 'upi-qr-generator',
    path: '/tools/upi-qr-generator',
    name: 'Free UPI QR Code Generator',
    shortTitle: 'UPI QR Generator',
    badge: 'GPay · PhonePe · Paytm',
    summary:
      'Create a scannable NPCI-standard UPI payment QR code with your UPI ID, shop or business name, optional fixed ₹ amount, and bill reference. Download PNG free.',
    meta: {
      path: '/tools/upi-qr-generator',
      slug: 'upi-qr-generator',
      title: 'Free UPI QR Code Generator (GPay, PhonePe) | Navobill',
      description:
        'Generate a scannable UPI payment QR code for Google Pay, PhonePe, Paytm, and BHIM with optional fixed ₹ amount and bill note. Free PNG download, no signup.',
      h1: 'Free UPI QR Code Generator for India (Instant PNG Download)',
      ogType: 'website',
      ogLabel: 'UPI QR GENERATOR',
      ogSubtitle: 'GPay · PhonePe · Paytm · BHIM · Fixed ₹ Amount · Free PNG',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free browser-based UPI QR code generator creating scannable NPCI UPI 2.0 payment QR codes (PNG download) compatible with Google Pay, PhonePe, Paytm, and BHIM.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Free Tools', path: '/tools' },
        { name: 'UPI QR Generator', path: '/tools/upi-qr-generator' },
      ],
    },
    introQuestion: 'How do I create a free UPI QR code with a fixed amount?',
    introAnswer:
      'Enter your valid UPI ID (such as yourshop@okhdfcbank or phone@ybl), your business or personal payee name, an optional fixed amount in ₹, and an invoice or bill note. Navobill builds a standard NPCI upi://pay QR code right in your browser so customers can scan with Google Pay, PhonePe, Paytm, or BHIM—downloadable free as PNG.',
    howItWorksSteps: [
      {
        title: 'Enter your UPI ID (VPA) and payee name',
        detail:
          'Type your exact bank or merchant UPI ID (e.g., name@okaxis or shop@ybl) and the name customers should see on their UPI app screen.',
      },
      {
        title: 'Optionally lock a ₹ amount and invoice reference',
        detail:
          'Leave the amount blank for an open counter QR where customers type the amount, or enter an exact bill total (e.g., ₹2,500) so it pre-fills automatically when scanned.',
      },
      {
        title: 'Test-scan and download the crisp PNG QR code',
        detail:
          'Scan the live preview with your own UPI app to verify your VPA spelling, then download the PNG to share on WhatsApp, print at your shop counter, or embed in an Navobill invoice.',
      },
    ],
    showGstNote: false,
    relatedTemplateSlug: 'freelancer-invoice',
    faqs: [
      {
        question: 'Does this UPI QR work with Google Pay, PhonePe, Paytm, and BHIM?',
        answer:
          'Yes. It generates a standard NPCI UPI 2.0 deep-link (upi://pay?pa=...&pn=...) recognized by major Indian UPI apps including GPay, PhonePe, Paytm, BHIM, and bank apps.',
      },
      {
        question: 'Does Navobill charge any commission or transaction fee on UPI payments?',
        answer:
          'No. Navobill does not process, hold, or touch your money—payments go directly from the payer’s UPI app to your own bank account linked to your UPI ID.',
      },
      {
        question: 'Can I generate a QR code without a fixed amount for my shop counter?',
        answer:
          'Yes. Simply leave the Amount (₹) input empty to create a reusable shop QR code where every customer enters their own payment amount.',
      },
      {
        question: 'Is my UPI ID sent to any server when generating the QR code?',
        answer:
          'No. The QR image is rendered locally inside your browser using JavaScript so your payment details stay private.',
      },
      {
        question: 'Why should I test-scan my QR code before sharing it?',
        answer:
          'Because a single typo in your UPI ID can cause failed transfers or wrong-payee alerts. Always scan your downloaded QR with your own UPI app first to confirm your verified bank name appears.',
      },
    ],
  },
  {
    slug: 'invoice-number-generator',
    path: '/tools/invoice-number-generator',
    name: 'Free Invoice Number Generator (Indian FY & GST)',
    shortTitle: 'Invoice Number Generator',
    badge: 'GST ≤16 Chars Check',
    summary:
      'Generate sequential Indian financial-year invoice numbers (like INV/26-27/001) with automatic GST 16-character length checks and one-click batch copy.',
    meta: {
      path: '/tools/invoice-number-generator',
      slug: 'invoice-number-generator',
      title: 'Free Invoice Number Generator (GST & FY) | Navobill',
      description:
        'Generate clean, sequential Indian financial-year invoice numbers (up to 16 characters for GST format) with custom prefixes and one-click batch copy. Free.',
      h1: 'Free Invoice Number Generator for India (FY & GST-Ready Format)',
      ogType: 'website',
      ogLabel: 'INVOICE NUMBERING',
      ogSubtitle: 'Financial Year (26-27) · ≤16 Chars GST Check · Batch Copy',
      changefreq: 'weekly',
      priority: '0.85',
      llmsSummary:
        'Free sequential invoice number generator built for Indian financial-year and GST numbering rules (up to 16 characters, letters/digits/hyphen/slash) with batch copy.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Free Tools', path: '/tools' },
        { name: 'Invoice Number Generator', path: '/tools/invoice-number-generator' },
      ],
    },
    introQuestion: 'What is the right invoice numbering format for Indian businesses and GST?',
    introAnswer:
      'A clean Indian invoice numbering system is unique, sequential, and resets cleanly each April–March financial year—for example, INV/26-27/001 or GST/26-27/001. Under Indian GST invoicing rules, invoice numbers must not exceed 16 characters and should use only letters, digits, hyphens (-), or forward slashes (/). Always confirm series rules with your CA.',
    howItWorksSteps: [
      {
        title: 'Pick an Indian Financial Year, Monthly, or Client preset',
        detail:
          'Choose from Indian FY (INV/26-27/001), GST Tax series (GST/26-27/001), Monthly (INV-202611-001), or custom client prefixes.',
      },
      {
        title: 'Set prefix, separator, starting number & zero-padding',
        detail:
          'Customize your prefix, pick slash (/) or hyphen (-), choose 3 to 5 padding digits, and verify the live GST 16-character compliance indicator.',
      },
      {
        title: 'Copy a single invoice number or an entire sequential batch',
        detail:
          'Copy the next number right into your Navobill invoice or copy up to 20 sequential numbers for your billing register or spreadsheet.',
      },
    ],
    showGstNote: true,
    relatedTemplateSlug: 'gst-invoice',
    faqs: [
      {
        question: 'Why does the generator check for a 16-character maximum length?',
        answer:
          'Indian GST invoicing guidelines specify that a tax invoice serial number should not exceed 16 characters and may contain alphabets, numerals, and special characters hyphen (-) or slash (/). Confirm rules with your CA.',
      },
      {
        question: 'When should Indian freelancers and businesses reset their invoice series?',
        answer:
          'Most Indian businesses start a fresh sequential series at the beginning of each financial year on April 1—for example, moving from INV/25-26/142 to INV/26-27/001.',
      },
      {
        question: 'Should proforma invoices and quotations use a different prefix?',
        answer:
          'Yes. Using separate prefixes like PI/26-27/001 for Proforma Invoices and QT/26-27/001 for Quotations keeps your main INV/ or GST/ tax invoice sequence strictly consecutive without gaps.',
      },
      {
        question: 'What special characters are safe in GST invoice numbers?',
        answer:
          'Stick strictly to letters (A–Z), numbers (0–9), hyphens (-), and forward slashes (/). Avoid spaces, hashtags (#), or symbols that GST portals may reject.',
      },
      {
        question: 'Is this invoice number generator free with no signup?',
        answer:
          'Yes. Generate and copy sequential invoice numbers immediately in your browser for ₹0.',
      },
    ],
  },
];

export const TOOLS_HUB_FAQS: FaqEntry[] = [
  {
    question: 'Are all Navobill billing and GST tools completely free?',
    answer:
      'Yes. You can use the GST Calculator, Indian Rupees Amount to Words Converter, UPI QR Code Generator, and Invoice Number Generator for ₹0 with no signup required.',
  },
  {
    question: 'Do these free tools store the numbers or UPI IDs I enter?',
    answer:
      'No. Every calculation and QR code runs locally inside your browser—nothing you type into these calculators is uploaded to external servers.',
  },
  {
    question: 'Do these tools work smoothly on mobile phones in India?',
    answer:
      'Yes. Every tool is mobile-first and works directly inside Chrome, Safari, or any phone browser without installing an app.',
  },
  {
    question: 'Can I go straight from a calculator to making a clean PDF invoice?',
    answer:
      'Yes. Every tool links directly into Navobill’s free online invoice generator and matching Indian templates (GST Invoice, Tax Invoice, Freelancer Invoice, and more).',
  },
  {
    question: 'Are Navobill’s calculators a substitute for a chartered accountant (CA)?',
    answer:
      'No. These tools automate everyday billing math and formatting for convenience. Always verify statutory GST slabs, HSN/SAC codes, and tax filings with a qualified CA.',
  },
];
