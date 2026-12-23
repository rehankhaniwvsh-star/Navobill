export interface HeroData {
  eyebrow: string;
  headlineMain: string;
  headlineAccent: string;
  subheadline: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  previewInvoice: {
    clientName: string;
    clientEmail: string;
    invoiceNumber: string;
    items: Array<{ description: string; amount: number }>;
    total: number;
    currencySymbol: string;
    status: 'Paid' | 'Sent' | 'Draft' | 'Overdue';
  };
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconName: string; // Lucide icon name
}

export interface StatItem {
  id: string;
  number: string;
  label: string;
}

export interface StepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  theme: 'ruby' | 'gold' | 'rust';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  company: string;
  avatarUrl?: string;
  quote: string;
  rating: number;
  userId?: string;
  createdAt?: string;
  source?: 'firestore' | 'cms';
  approved?: boolean;
}

export interface BankDetails {
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  routingCode?: string; // Routing / IFSC / Sort Code / SWIFT / BIC
  iban?: string;
  upiId?: string;
  paymentInstructions?: string;
}

export interface BrandSettings {
  brandName: string;
  tagline: string;
  primaryColor: string; // e.g. #7A1E2B
  accentColor: string;  // e.g. #E8DCC8
  backgroundColor: string; // e.g. #FBF9F6
  contactEmail: string;
  instagramHandle?: string; // e.g. navobill.official
  logoLetter: string;
  googleSiteVerification?: string; // Google Search Console code or full meta content
  adminPin?: string; // Secret security PIN for CMS Admin panel (default: 1234)
  showAdminButtonInHeader?: boolean; // Whether the CMS Admin button is visible publicly in the header
  defaultBankDetails?: BankDetails;
}

export interface FooterRatingEntry {
  id: string;
  rating: number; // 1 to 5
  message: string;
  authorName: string;
  createdAt: string;
}

export interface CmsContent {
  brand: BrandSettings;
  hero: HeroData;
  about: {
    eyebrow: string;
    title: string;
    paragraph1: string;
    paragraph2: string;
    stats: StatItem[];
  };
  features: {
    title: string;
    subtitle: string;
    items: FeatureItem[];
  };
  howItWorks: {
    title: string;
    steps: StepItem[];
  };
  faqs: {
    title: string;
    subtitle: string;
    items: FaqItem[];
  };
  testimonials: TestimonialItem[];
  cta: {
    headline: string;
    buttonText: string;
  };
  lastUpdated: string;
}

export type SubscriptionPlanId = 'free' | 'pro' | 'business';
export type BillingCycle = 'monthly' | 'annual';
export type PlanCurrency = 'INR' | 'USD';

export interface SubscriptionPaymentRecord {
  id: string;
  orderId: string;
  paymentId: string;
  planId: SubscriptionPlanId;
  billingCycle: BillingCycle;
  currency: PlanCurrency;
  amount: number; // in major currency units (e.g., 199 or 4.99)
  status: 'verified';
  createdAt: string;
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  provider?: 'google' | 'email' | 'github' | string;
  createdAt: string;
  lastLoginAt?: string;
  companyName?: string;
  businessName?: string;
  role?: string;
  onboardingCompleted?: boolean;
  password?: string;
  plan?: SubscriptionPlanId;
  billingCycle?: BillingCycle;
  subscriptionStatus?: 'active' | 'trialing' | 'cancelled';
  subscriptionCurrency?: PlanCurrency;
  subscriptionStartedAt?: string;
  subscriptionExpiresAt?: string;
  lastPaymentId?: string;
  lastOrderId?: string;
  [key: string]: any;
}

export type UserProfile = UserAccount;

export interface CustomerOnboardingAnswers {
  businessName?: string;
  businessType?: string;
  industry?: string;
  monthlyInvoiceVolume?: string;
  primaryCurrency?: string;
  defaultTaxRate?: number;
  acceptedTerms?: boolean;
  [key: string]: any;
}

export interface InvoiceItem {
  id: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  rate: number;
}

export type GstTaxMode = 'single' | 'cgst_sgst' | 'igst';

export interface InvoiceData {
  id?: string;
  businessName: string;
  businessEmail: string;
  businessLogoLetter: string;
  businessLogoUrl?: string;
  ownerName?: string;
  gstNumber?: string;
  businessPhone?: string;
  businessWebsite?: string;
  businessAddress?: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  clientGst?: string;
  clientAddress?: string;
  placeOfSupply?: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  taxRate: number;
  taxType?: 'add' | 'deduct';
  gstMode?: GstTaxMode;
  showAmountInWords?: boolean;
  discountAmount: number;
  discountType?: 'amount' | 'percentage';
  notes: string;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
  currency: string;
  themeColor?: string;
  templateStyle?: InvoiceTemplateStyle;
  bankDetails?: BankDetails;
  showBankDetails?: boolean;
  hideWatermark?: boolean;
  createdAt?: string;
}

export type InvoiceTemplateStyle =
  | 'Classic'
  | 'Modern'
  | 'Minimal'
  | 'Executive'
  | 'Editorial'
  | 'Obsidian';
