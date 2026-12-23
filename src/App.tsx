import React, { useState, useEffect, Suspense, lazy } from 'react';
import { defaultCmsContent } from './data/defaultCmsContent';
import { initialInvoices } from './data/initialInvoices';
import {
  BillingCycle,
  CmsContent,
  InvoiceData,
  InvoiceTemplateStyle,
  PlanCurrency,
  SubscriptionPlanId,
  TestimonialItem,
} from './types';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FeaturesSection } from './components/FeaturesSection';
import { PricingSection } from './components/PricingSection';
import { AboutSection } from './components/AboutSection';
import { FaqSection } from './components/FaqSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { CtaSection } from './components/CtaSection';
import { Footer } from './components/Footer';
import type { InvoiceCheckoutPayload } from './components/SubscriptionCheckoutModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BillingProvider, useBilling } from './context/BillingContext';
import { setStoredAdminPinToken } from './services/billingApi';
import {
  saveInvoiceToFirestore,
  deleteInvoiceFromFirestore,
  subscribeToUserInvoices,
  subscribeToTestimonials,
  deleteTestimonialFromFirestore,
} from './services/firestoreService';
import { calculateInvoiceMath } from './utils/invoiceCalculations';
import { usePageMeta } from './hooks/usePageMeta';
import { HomeAeoOverviewSection } from './components/HomeAeoOverviewSection';
import { ToolSeoBelowFold } from './components/ToolSeoBelowFold';
import { TemplatesHubPage } from './components/pages/TemplatesHubPage';
import { InvoiceTemplatePage } from './components/pages/InvoiceTemplatePage';
import { BlogHubPage } from './components/pages/BlogHubPage';
import { BlogPostPage } from './components/pages/BlogPostPage';
import { StaticInfoPage } from './components/pages/StaticInfoPage';
import { ComparePage } from './components/pages/ComparePage';
import { ToolsHubPage } from './components/pages/ToolsHubPage';
import { FreeToolPage } from './components/pages/FreeToolPage';
import { PublicRuntimeShell } from './components/PublicRuntimeShell';
import { AnalyticsConsentBanner } from './components/AnalyticsConsentBanner';
import { trackEvent } from './utils/analyticsTracker';
import {
  getBlogPostBySlug,
  getTemplateBySlug,
  getToolBySlug,
  HOME_FAQS,
  InvoiceTemplateDefinition,
  isKnownPagePath,
  isPrivateNoindexPath,
  normalizePathname,
} from './data/seoPages';

const InvoiceStudioView = lazy(() =>
  import('./components/InvoiceStudioView').then((m) => ({ default: m.InvoiceStudioView }))
);
const PlansPageView = lazy(() =>
  import('./components/PlansPageView').then((m) => ({ default: m.PlansPageView }))
);
const DashboardModal = lazy(() =>
  import('./components/DashboardModal').then((m) => ({ default: m.DashboardModal }))
);
const EmailModal = lazy(() =>
  import('./components/EmailModal').then((m) => ({ default: m.EmailModal }))
);
const TermsPrivacyModal = lazy(() =>
  import('./components/TermsPrivacyModal').then((m) => ({ default: m.TermsPrivacyModal }))
);
const AuthWhiteScreenModal = lazy(() =>
  import('./components/AuthWhiteScreenModal').then((m) => ({ default: m.AuthWhiteScreenModal }))
);
const SubscriptionCheckoutModal = lazy(() =>
  import('./components/SubscriptionCheckoutModal').then((m) => ({
    default: m.SubscriptionCheckoutModal,
  }))
);
const AddTestimonialModal = lazy(() =>
  import('./components/AddTestimonialModal').then((m) => ({ default: m.AddTestimonialModal }))
);
const StandaloneAdminContent = lazy(() =>
  import('./AdminApp').then((m) => ({ default: m.AdminAppContent }))
);

const LOCAL_STORAGE_CMS_KEY = 'navobill_cms_data_v1';
const LOCAL_STORAGE_INVOICES_KEY = 'navobill_invoices_data_v1';
const LOCAL_STORAGE_ADMIN_AUTH_KEY = 'navobill_admin_auth_v1';

import { migrateLegacyLocalStorageKeys } from './utils/migrateStorage';

function AppContent() {
  // Seamlessly migrate legacy localStorage keys to navobill_* keys preserving user data
  migrateLegacyLocalStorageKeys();
  const {
    currentUser,
    currentPlan,
    planEntitlements,
    isAuthReady,
    isAuthenticated,
    needsSignUpCompletion,
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
  } = useAuth();
  const { entitlements: billingEntitlements, authorizeExport } = useBilling();

  const [cms, setCms] = useState<CmsContent>(() => {
    try {
      const saved =
        localStorage.getItem(LOCAL_STORAGE_CMS_KEY) ||
        localStorage.getItem('billnest_cms_data_v1') ||
        localStorage.getItem('invoiceify_cms_data_v1') ||
        localStorage.getItem('ledgerly_cms_data_v1');
      if (saved) {
        const cleansedJson = saved
          .replace(/Invoiceify/g, 'Navobill')
          .replace(/invoiceify/g, 'navobill')
          .replace(/Ledgerly/g, 'Navobill')
          .replace(/ledgerly/g, 'navobill')
          .replace(/Billnest/g, 'Navobill')
          .replace(/billnest/g, 'navobill')
          .replace(/Billsnest/g, 'Navobill')
          .replace(/billsnest/g, 'navobill')
          .replace(/NavoBill/g, 'Navobill')
          .replace(/navobills\.vercel\.app/g, 'navobill.vercel.app')
          .replace(/navobill(?!s@)/g, 'navobill');
        const parsed: CmsContent = JSON.parse(cleansedJson);
        if (parsed.brand && parsed.brand.logoLetter === 'I') {
          parsed.brand.logoLetter = 'N';
        }
        if (parsed.about?.stats?.[1]?.label === 'Locked features') {
          parsed.hero.eyebrow = defaultCmsContent.hero.eyebrow;
          parsed.about = defaultCmsContent.about;
          parsed.features.title = defaultCmsContent.features.title;
          parsed.features.subtitle = defaultCmsContent.features.subtitle;
          if (parsed.faqs?.items?.[0]) {
            parsed.faqs.items[0] = defaultCmsContent.faqs.items[0];
          }
        }
        // Strip legacy placeholder testimonials if cached in localStorage
        if (Array.isArray(parsed.testimonials)) {
          const placeholderIds = new Set(['t-1', 't-2', 't-3']);
          const placeholderAuthors = new Set([
            'aarav sharma',
            'elena rostova',
            'marcus vance',
          ]);
          parsed.testimonials = parsed.testimonials.filter(
            (t) =>
              t &&
              !placeholderIds.has(t.id) &&
              !placeholderAuthors.has((t.author || '').trim().toLowerCase())
          );
        }
        return parsed;
      }
    } catch (err) {
      console.warn('Failed to load saved CMS data from localStorage:', err);
    }
    return defaultCmsContent;
  });

  const [invoices, setInvoices] = useState<InvoiceData[]>(() => {
    try {
      const saved =
        localStorage.getItem(LOCAL_STORAGE_INVOICES_KEY) ||
        localStorage.getItem('billnest_invoices_data_v1') ||
        localStorage.getItem('invoiceify_invoices_data_v1') ||
        localStorage.getItem('ledgerly_invoices_data_v1');
      if (saved) {
        const cleansedJson = saved
          .replace(/Invoiceify/g, 'Navobill')
          .replace(/invoiceify/g, 'navobill')
          .replace(/Ledgerly/g, 'Navobill')
          .replace(/ledgerly/g, 'navobill')
          .replace(/Billnest/g, 'Navobill')
          .replace(/billnest/g, 'navobill')
          .replace(/Billsnest/g, 'Navobill')
          .replace(/billsnest/g, 'navobill')
          .replace(/NavoBill/g, 'Navobill')
          .replace(/navobills\.vercel\.app/g, 'navobill.vercel.app')
          .replace(/navobill(?!s@)/g, 'navobill');
        const parsed: InvoiceData[] = JSON.parse(cleansedJson);
        return parsed;
      }
    } catch (err) {
      console.warn('Failed to load saved invoices from localStorage:', err);
    }
    return initialInvoices;
  });

  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePathname(window.location.pathname) : '/'
  );
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    initialInvoices[0]?.id || 'inv-101'
  );

  // Keep <title>, <meta description>, canonical, OG & Twitter tags synced on route transitions
  usePageMeta(pathname);

  const navigate = (targetPath: string) => {
    const cleanTarget = normalizePathname(targetPath);
    if (cleanTarget === '/admin' || cleanTarget.startsWith('/admin/')) {
      if (typeof window !== 'undefined') {
        window.location.href = cleanTarget;
      }
      return;
    }
    if (typeof window !== 'undefined') {
      if (normalizePathname(window.location.pathname) !== cleanTarget) {
        window.history.pushState({}, '', cleanTarget === '/' ? '/' : cleanTarget);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setPathname(cleanTarget);
  };

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [cmsAdminOpen, setCmsAdminOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailModalMode, setEmailModalMode] = useState<'invoice' | 'reminder'>('invoice');
  const [adminAuthModalOpen, setAdminAuthModalOpen] = useState(false);
  const [termsPrivacyModalOpen, setTermsPrivacyModalOpen] = useState(false);
  const [termsPrivacyTab, setTermsPrivacyTab] = useState<'privacy' | 'terms'>('privacy');

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanId>('pro');
  const [checkoutCycle, setCheckoutCycle] = useState<BillingCycle>('monthly');
  const [checkoutCurrency, setCheckoutCurrency] = useState<PlanCurrency>('INR');
  const [invoiceCheckoutPayload, setInvoiceCheckoutPayload] =
    useState<InvoiceCheckoutPayload | null>(null);
  const [addTestimonialModalOpen, setAddTestimonialModalOpen] = useState(false);
  const [firestoreTestimonials, setFirestoreTestimonials] = useState<TestimonialItem[]>([]);

  // Admin authentication state
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_ADMIN_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Optional sign-in modal only opens when explicitly visiting /login or /signup
  useEffect(() => {
    if (pathname === '/plans' || pathname === '/pricing') {
      void trackEvent('pricing_viewed', { path: pathname });
    } else if (pathname === '/invoice-generator' || pathname === '/create') {
      void trackEvent('invoice_started', { path: pathname });
    }
    if (isAuthReady && !isAuthenticated && !needsSignUpCompletion) {
      if (pathname === '/login' || window.location.hash === '#login') {
        openAuthModal('signin');
      } else if (pathname === '/signup' || window.location.hash === '#signup') {
        void trackEvent('signup_clicked', { source: pathname });
        openAuthModal('signup');
      }
    }
  }, [isAuthReady, isAuthenticated, needsSignUpCompletion, pathname]);

  // Real-time Firestore synchronization for authenticated user's invoices
  useEffect(() => {
    if (currentUser?.id) {
      const unsubscribe = subscribeToUserInvoices(currentUser.id, (remoteInvoices) => {
        if (remoteInvoices && remoteInvoices.length > 0) {
          setInvoices(remoteInvoices);
          try {
            localStorage.setItem(LOCAL_STORAGE_INVOICES_KEY, JSON.stringify(remoteInvoices));
          } catch {}
        }
      });
      return () => unsubscribe();
    }
  }, [currentUser?.id]);

  // Real-time Firestore subscription for public customer testimonials
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = subscribeToTestimonials((remoteTestimonials) => {
        setFirestoreTestimonials(remoteTestimonials);
      });
    } catch (err) {
      console.warn('Firestore testimonials subscription error:', err);
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleDeleteFirestoreTestimonial = async (testimonialId: string) => {
    try {
      await deleteTestimonialFromFirestore(testimonialId);
      setFirestoreTestimonials((prev) => prev.filter((item) => item.id !== testimonialId));
    } catch (err) {
      console.warn('Failed to delete testimonial:', err);
    }
  };

  // When auth succeeds, automatically open the Dashboard!
  const handleAuthSuccessRedirectDashboard = () => {
    closeAuthModal();
    setDashboardOpen(true);
  };

  // Redirect directly to the separate standalone Admin Panel
  const handleRequestOpenCms = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/admin';
    }
  };

  const handleLockAdmin = () => {
    setIsAdminAuthenticated(false);
    setStoredAdminPinToken(null);
    try {
      localStorage.removeItem(LOCAL_STORAGE_ADMIN_AUTH_KEY);
    } catch {}
  };

  // URL Hash listener for #login / #signup / #dashboard
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#login') {
        openAuthModal('signin');
      } else if (window.location.hash === '#signup') {
        openAuthModal('signup');
      } else if (window.location.hash === '#dashboard') {
        setDashboardOpen(true);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    if (window.location.hash === '#login') {
      openAuthModal('signin');
    } else if (window.location.hash === '#signup') {
      openAuthModal('signup');
    }

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Support deep-link actions (/dashboard, /terms, /features, /pricing)
  useEffect(() => {
    if (pathname === '/dashboard') {
      if (isAuthenticated) {
        setDashboardOpen(true);
      } else if (isAuthReady) {
        openAuthModal('signin');
      }
    } else if (pathname === '/terms') {
      setTermsPrivacyTab('terms');
      setTermsPrivacyModalOpen(true);
    } else if (pathname === '/features') {
      setTimeout(() => {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else if (pathname === '/pricing') {
      setTimeout(() => {
        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [pathname, isAuthenticated, isAuthReady]);

  // Synchronize Google Search Console verification meta tag (per-page <title> is managed by usePageMeta)
  useEffect(() => {
    if (cms.brand?.googleSiteVerification) {
      let meta = document.querySelector('meta[name="google-site-verification"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'google-site-verification');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', cms.brand.googleSiteVerification);
    }
  }, [cms.brand?.googleSiteVerification]);

  // Persist invoices to localStorage and Firestore
  const saveInvoicesToStorage = (updatedList: InvoiceData[], changedInvoice?: InvoiceData) => {
    setInvoices(updatedList);
    try {
      localStorage.setItem(LOCAL_STORAGE_INVOICES_KEY, JSON.stringify(updatedList));
    } catch (err) {
      console.error('Failed to save invoices to localStorage:', err);
    }
    if (currentUser?.id && changedInvoice) {
      saveInvoiceToFirestore(currentUser.id, changedInvoice).catch((e) =>
        console.warn('Firestore invoice sync error:', e)
      );
    }
  };

  const handleSaveInvoice = (updatedInvoice: InvoiceData) => {
    const existingIndex = invoices.findIndex(
      (i) => i.id === updatedInvoice.id || i.invoiceNumber === updatedInvoice.invoiceNumber
    );
    let updatedList: InvoiceData[];
    if (existingIndex >= 0) {
      updatedList = [...invoices];
      updatedList[existingIndex] = updatedInvoice;
    } else {
      updatedList = [updatedInvoice, ...invoices];
    }
    saveInvoicesToStorage(updatedList, updatedInvoice);
    setSelectedInvoiceId(updatedInvoice.id || updatedInvoice.invoiceNumber);
  };

  const handleUpdateInvoiceStatus = (id: string, newStatus: InvoiceData['status']) => {
    let updatedTarget: InvoiceData | undefined;
    const updatedList = invoices.map((inv) => {
      if (inv.id === id || inv.invoiceNumber === id) {
        updatedTarget = { ...inv, status: newStatus };
        return updatedTarget;
      }
      return inv;
    });
    saveInvoicesToStorage(updatedList, updatedTarget);
  };

  const handleDeleteInvoice = (id: string) => {
    const updatedList = invoices.filter(
      (inv) => inv.id !== id && inv.invoiceNumber !== id
    );
    saveInvoicesToStorage(updatedList);
    if (currentUser?.id) {
      deleteInvoiceFromFirestore(currentUser.id, id).catch((e) =>
        console.warn('Firestore invoice delete error:', e)
      );
    }
    if (updatedList.length > 0) {
      setSelectedInvoiceId(updatedList[0].id || updatedList[0].invoiceNumber);
    } else {
      handleCreateNewInvoice();
    }
  };

  const handleDuplicateInvoice = (invoice: InvoiceData) => {
    const newInvoice: InvoiceData = {
      ...invoice,
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-00${Math.floor(40 + Math.random() * 50)}`,
      status: 'Draft',
      clientName: `${invoice.clientName} (Copy)`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    };
    saveInvoicesToStorage([newInvoice, ...invoices], newInvoice);
    setSelectedInvoiceId(newInvoice.id);
    navigate('/invoice-generator');
  };

  const handleSelectInvoiceForEdit = (invoice: InvoiceData) => {
    setSelectedInvoiceId(invoice.id || invoice.invoiceNumber);
    setDashboardOpen(false);
    navigate('/invoice-generator');
  };

  const handleOpenUpgrade = (
    plan: SubscriptionPlanId = 'pro',
    cycle: BillingCycle = 'monthly',
    currency: PlanCurrency = 'INR'
  ) => {
    void trackEvent('checkout_started', { plan, cycle, currency });
    setInvoiceCheckoutPayload(null);
    setCheckoutPlan(plan === 'free' ? 'pro' : plan);
    setCheckoutCycle(cycle);
    setCheckoutCurrency(currency);
    setCheckoutModalOpen(true);
  };

  const handlePayInvoiceRazorpay = (inv: InvoiceData) => {
    const { grandTotal } = calculateInvoiceMath(inv);
    setInvoiceCheckoutPayload({
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.clientName,
      clientEmail: inv.clientEmail,
      amountMajor: grandTotal,
      currency: inv.currency === '$' ? 'USD' : 'INR',
      businessName: inv.businessName || cms.brand.brandName || 'Navobill',
      onPaymentVerified: () => {
        handleUpdateInvoiceStatus(inv.id || inv.invoiceNumber, 'Paid');
      },
    });
    setCheckoutModalOpen(true);
  };

  const handleCreateNewInvoice = () => {
    if (billingEntitlements.blocked) {
      setDashboardOpen(false);
      handleOpenUpgrade(billingEntitlements.effectivePlanId === 'pro' ? 'business' : 'pro');
      return;
    }

    // Default to configured brand name and professional billing email rather than personal Google account
    const businessTitle = cms.brand.brandName || 'NavoBill Studio';
    const businessEmail = cms.brand.contactEmail || 'navobills@gmail.com';

    const newInv: InvoiceData = {
      id: `inv-${Date.now()}`,
      businessName: businessTitle,
      businessEmail: businessEmail,
      businessLogoLetter: cms.brand.logoLetter || businessTitle.charAt(0).toUpperCase() || 'I',
      clientName: 'New Client',
      clientEmail: 'client@example.com',
      invoiceNumber: `INV-00${Math.floor(50 + Math.random() * 45)}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      currency: '₹',
      status: 'Draft',
      taxRate: 5,
      taxType: 'add',
      discountAmount: 0,
      discountType: 'amount',
      themeColor: cms.brand.primaryColor || '#FF5238',
      templateStyle: planEntitlements.allowedTemplates.includes('Modern')
        ? 'Modern'
        : 'Minimal',
      hideWatermark: true,
      notes: 'Thank you for your business.',
      bankDetails: cms.brand.defaultBankDetails || {
        bankName: 'HDFC Bank Ltd',
        accountName: businessTitle,
        accountNumber: '50200084729103',
        routingCode: 'HDFC0001234',
        iban: 'IN50HDFC00012345020008472',
        upiId: 'navobill@hdfcbank',
        paymentInstructions: 'Please specify invoice number in wire transfer reference.',
      },
      items: [
        { id: `item-${Date.now()}`, description: 'Web design & Development', quantity: 1, rate: 25000 },
      ],
    };

    saveInvoicesToStorage([newInv, ...invoices], newInv);
    void trackEvent('cta_clicked', { action: 'create_invoice', invoiceNumber: newInv.invoiceNumber });
    void trackEvent('invoice_generated', { invoiceNumber: newInv.invoiceNumber, template: newInv.templateStyle || 'Modern' });
    setSelectedInvoiceId(newInv.id);
    setDashboardOpen(false);
    navigate('/invoice-generator');
  };

  const handleUseTemplate = (template: InvoiceTemplateDefinition) => {
    const sample = template.sampleInvoice;
    const newInv: InvoiceData = {
      ...sample,
      id: `inv-${template.slug}-${Date.now()}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      businessLogoLetter: sample.businessName.charAt(0).toUpperCase() || 'I',
      taxType: 'add',
      discountType: 'amount',
      hideWatermark: true,
      bankDetails: cms.brand.defaultBankDetails,
      items: sample.items.map((item, idx) => ({
        ...item,
        id: `item-${Date.now()}-${idx}`,
      })),
    };

    saveInvoicesToStorage([newInv, ...invoices], newInv);
    void trackEvent('template_changed', { template: template.slug });
    void trackEvent('invoice_generated', { template: template.slug });
    setSelectedInvoiceId(newInv.id);
    setDashboardOpen(false);
    navigate('/invoice-generator');
  };

  const handleUseTemplateStyle = (style: InvoiceTemplateStyle, recommendedHex?: string) => {
    const businessTitle = cms.brand.brandName || 'NavoBill Studio';
    const businessEmail = cms.brand.contactEmail || 'navobills@gmail.com';

    const newInv: InvoiceData = {
      id: `inv-${style.toLowerCase()}-${Date.now()}`,
      businessName: businessTitle,
      businessEmail,
      businessLogoLetter: cms.brand.logoLetter || businessTitle.charAt(0).toUpperCase() || 'N',
      clientName: 'Meridian Technologies Pvt Ltd',
      clientEmail: 'accounts@meridian.in',
      invoiceNumber: `INV-00${Math.floor(50 + Math.random() * 45)}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      currency: '₹',
      status: 'Sent',
      taxRate: 18,
      taxType: 'add',
      gstMode: 'cgst_sgst',
      showAmountInWords: true,
      discountAmount: 0,
      discountType: 'amount',
      themeColor: recommendedHex || cms.brand.primaryColor || '#FF5238',
      templateStyle: style,
      hideWatermark: true,
      notes: 'Thank you for your business. Kindly remit payment by the due date referencing the invoice number.',
      bankDetails: cms.brand.defaultBankDetails || {
        bankName: 'HDFC Bank Ltd',
        accountName: businessTitle,
        accountNumber: '50200084729103',
        routingCode: 'HDFC0001234',
        upiId: 'navobill@hdfcbank',
        paymentInstructions: 'Please specify invoice number in wire transfer reference.',
      },
      items: [
        {
          id: `item-${Date.now()}-1`,
          description: 'Brand Strategy & Design System',
          quantity: 1,
          rate: 30000,
          hsnCode: '998314',
        },
        {
          id: `item-${Date.now()}-2`,
          description: 'Responsive Web Development & Launch',
          quantity: 1,
          rate: 18000,
          hsnCode: '998313',
        },
      ],
    };

    saveInvoicesToStorage([newInv, ...invoices], newInv);
    void trackEvent('template_changed', { template: style });
    void trackEvent('invoice_generated', { template: style });
    setSelectedInvoiceId(newInv.id);
    setDashboardOpen(false);
    navigate('/invoice-generator');
  };

  // Support deep links like /invoice-generator?template=gst-invoice or ?style=Executive
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (pathname === '/invoice-generator' || pathname === '/create') {
      const params = new URLSearchParams(window.location.search);
      const tplSlug = params.get('template');
      const styleParam = params.get('style') as InvoiceTemplateStyle | null;
      if (tplSlug) {
        const tpl = getTemplateBySlug(tplSlug);
        if (tpl) {
          handleUseTemplate(tpl);
          window.history.replaceState({}, '', '/invoice-generator');
        }
      } else if (
        styleParam &&
        ['Modern', 'Classic', 'Minimal', 'Executive', 'Editorial', 'Obsidian'].includes(styleParam)
      ) {
        handleUseTemplateStyle(styleParam);
        window.history.replaceState({}, '', '/invoice-generator');
      }
    }
  }, [pathname]);

  const handleOpenEmailModal = (invoice: InvoiceData) => {
    setSelectedInvoiceId(invoice.id || invoice.invoiceNumber);
    setEmailModalMode('invoice');
    setEmailModalOpen(true);
  };

  const handleSendReminderModal = (invoice: InvoiceData) => {
    setSelectedInvoiceId(invoice.id || invoice.invoiceNumber);
    setEmailModalMode('reminder');
    setEmailModalOpen(true);
  };

  const handleEmailSuccess = (invoiceId: string) => {
    const target = invoices.find(
      (inv) => inv.id === invoiceId || inv.invoiceNumber === invoiceId
    );
    if (emailModalMode === 'invoice' || target?.status === 'Draft') {
      handleUpdateInvoiceStatus(invoiceId, 'Sent');
    }
  };

  const handleDownloadPdf = async (invoice: InvoiceData) => {
    const authz = await authorizeExport();
    if (!authz.allowed) {
      setDashboardOpen(false);
      handleOpenUpgrade(authz.entitlements.effectivePlanId === 'pro' ? 'business' : 'pro');
      return;
    }
    const { downloadInvoicePdf } = await import('./utils/pdfExport');
    await downloadInvoicePdf(invoice, cms.brand.brandName, null, {
      allowUpiQr: authz.entitlements.features.upiQr,
      enforceWatermark: authz.entitlements.features.watermark,
      watermarkText: authz.entitlements.features.watermarkText || 'Made with NavoBill',
      allowHsnSac: authz.entitlements.features.gstInvoice === 'full',
    });
    void trackEvent('pdf_downloaded', { invoiceNumber: invoice.invoiceNumber });
  };

  const handleSaveCms = (updated: CmsContent) => {
    setCms(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_CMS_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save CMS state to localStorage:', err);
    }
  };

  const handleResetCms = () => {
    setCms(defaultCmsContent);
    try {
      localStorage.removeItem(LOCAL_STORAGE_CMS_KEY);
    } catch (err) {
      console.error('Failed to clear CMS localStorage:', err);
    }
  };

  const activeInvoice =
    invoices.find((i) => i.id === selectedInvoiceId || i.invoiceNumber === selectedInvoiceId) ||
    invoices[0];

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isGeneratorRoute = pathname === '/invoice-generator' || pathname === '/create';
  const isPlansRoute = pathname === '/plans';
  const isTemplatesHubRoute = pathname === '/templates';
  const activeTemplate = pathname.startsWith('/templates/')
    ? getTemplateBySlug(pathname.replace('/templates/', ''))
    : undefined;
  const isToolsHubRoute = pathname === '/tools';
  const activeTool = pathname.startsWith('/tools/')
    ? getToolBySlug(pathname.replace('/tools/', ''))
    : undefined;
  const isBlogHubRoute = pathname === '/blog';
  const activeBlogPost = pathname.startsWith('/blog/')
    ? getBlogPostBySlug(pathname.replace('/blog/', ''))
    : undefined;
  const isCompareRoute = pathname === '/compare';
  const staticInfoRoute: 'about' | 'contact' | 'privacy' | null =
    pathname === '/about'
      ? 'about'
      : pathname === '/contact'
      ? 'contact'
      : pathname === '/privacy'
      ? 'privacy'
      : null;

  const homeFaqData = {
    title: 'Frequently Asked Questions',
    subtitle: 'Honest answers about free PDF invoicing, zero signup, zero watermark, GST fields, and data privacy.',
    items: HOME_FAQS.map((item, idx) => ({
      id: `home-faq-${idx + 1}`,
      question: item.question,
      answer: item.answer,
      category: 'General',
    })),
  };

  const renderFooter = () => (
    <Footer
      brand={cms.brand}
      onNavigate={navigate}
      onOpenCms={handleRequestOpenCms}
      onOpenGenerator={handleCreateNewInvoice}
      onOpenDashboard={() => setDashboardOpen(true)}
      onOpenPlans={() => navigate('/plans')}
      onOpenPrivacy={() => navigate('/privacy')}
      onOpenTerms={() => {
        setTermsPrivacyTab('terms');
        setTermsPrivacyModalOpen(true);
      }}
      isAdminAuthenticated={isAdminAuthenticated}
    />
  );

  const isHomeRoute =
    pathname === '/' || pathname === '/pricing' || isPrivateNoindexPath(pathname);
  const isNotFoundRoute = !isKnownPagePath(pathname);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-sm font-medium text-neutral-600">
            Loading NavoBill Admin Panel…
          </div>
        }
      >
        <StandaloneAdminContent />
      </Suspense>
    );
  }

  return (
    <PublicRuntimeShell pathname={pathname} onNavigate={navigate}>
    <div
      className="min-h-screen text-[var(--foreground)] bg-[var(--background)] selection:bg-[var(--accent)] selection:text-[var(--primary)]"
    >
      {/* Universal Top Header Bar (shown on Home, Templates, Blog, About, Contact, Privacy, 404) */}
      {!isGeneratorRoute && !isPlansRoute && (
        <Header
          brand={cms.brand}
          currentPath={pathname}
          onNavigate={navigate}
          onOpenCms={handleRequestOpenCms}
          onOpenGenerator={handleCreateNewInvoice}
          onOpenDashboard={() => setDashboardOpen(true)}
          onOpenUpgrade={(plan) => handleOpenUpgrade(plan)}
          onOpenPlans={() => navigate('/plans')}
          isAdminOpen={false}
          isAdminAuthenticated={false}
          onLockAdmin={handleLockAdmin}
        />
      )}

      {isGeneratorRoute ? (
        /* /invoice-generator — Interactive Free Invoice Builder + Short SEO/AEO Guide & FAQ below */
        <>
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-medium text-[var(--muted-foreground)]">
                Loading free invoice generator…
              </div>
            }
          >
            <InvoiceStudioView
              brand={cms.brand}
              invoices={invoices}
              selectedInvoiceId={selectedInvoiceId}
              onBackToLanding={() => navigate('/')}
              onSaveInvoice={handleSaveInvoice}
              onDeleteInvoice={handleDeleteInvoice}
              onSelectInvoiceById={(id) => setSelectedInvoiceId(id)}
              onCreateNew={handleCreateNewInvoice}
              onOpenEmail={handleOpenEmailModal}
              onOpenDashboard={() => setDashboardOpen(true)}
              onOpenUpgrade={(plan) => handleOpenUpgrade(plan)}
              onPayInvoiceRazorpay={handlePayInvoiceRazorpay}
            />
          </Suspense>
          <ToolSeoBelowFold onNavigate={navigate} />
          {renderFooter()}
        </>
      ) : isPlansRoute ? (
        /* Dedicated Plans & Comparison Page */
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-sm font-medium text-[var(--muted-foreground)]">
              Loading plans…
            </div>
          }
        >
          <PlansPageView
            brand={cms.brand}
            onBackToLanding={() => navigate('/')}
            onSelectPlan={(planId, cycle, currency) =>
              handleOpenUpgrade(planId, cycle, currency)
            }
            onOpenGenerator={handleCreateNewInvoice}
            onOpenDashboard={() => setDashboardOpen(true)}
          />
        </Suspense>
      ) : isTemplatesHubRoute ? (
        <>
          <TemplatesHubPage
            onNavigate={navigate}
            onUseTemplate={handleUseTemplate}
            onUseTemplateStyle={handleUseTemplateStyle}
          />
          {renderFooter()}
        </>
      ) : activeTemplate ? (
        <>
          <InvoiceTemplatePage
            template={activeTemplate}
            onNavigate={navigate}
            onUseTemplate={handleUseTemplate}
          />
          {renderFooter()}
        </>
      ) : isToolsHubRoute ? (
        <>
          <ToolsHubPage onNavigate={navigate} />
          {renderFooter()}
        </>
      ) : activeTool ? (
        <>
          <FreeToolPage tool={activeTool} onNavigate={navigate} />
          {renderFooter()}
        </>
      ) : isBlogHubRoute ? (
        <>
          <BlogHubPage onNavigate={navigate} />
          {renderFooter()}
        </>
      ) : activeBlogPost ? (
        <>
          <BlogPostPage
            post={activeBlogPost}
            onNavigate={navigate}
            onUseTemplate={handleUseTemplate}
          />
          {renderFooter()}
        </>
      ) : isCompareRoute ? (
        <>
          <ComparePage onNavigate={navigate} />
          {renderFooter()}
        </>
      ) : staticInfoRoute ? (
        <>
          <StaticInfoPage page={staticInfoRoute} onNavigate={navigate} />
          {renderFooter()}
        </>
      ) : isNotFoundRoute || !isHomeRoute ? (
        <>
          <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Error 404</p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#1A202C] dark:text-white tracking-tight">
              Page Not Found
            </h1>
            <p className="mt-4 text-base text-[var(--muted-foreground)] max-w-xl mx-auto">
              We couldn’t find that page on NavoBill. You can open our free watermark-free invoice generator or browse Indian invoice templates below.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="/invoice-generator"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/invoice-generator');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#FF5238] hover:bg-[#EA452C] text-white font-semibold text-sm transition-colors"
              >
                Open Free Invoice Generator
              </a>
              <a
                href="/templates"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/templates');
                }}
                className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-sm font-semibold transition-colors"
              >
                Browse Templates
              </a>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                Back to Home
              </a>
            </div>
          </main>
          {renderFooter()}
        </>
      ) : (
        /* / (Home Page) — Single H1 Hero + What is NavoBill + 3-Step Guide + Templates + Real FAQs */
        <main>
          <HeroSection
            hero={cms.hero}
            brand={cms.brand}
            onNavigate={navigate}
            onOpenGenerator={handleCreateNewInvoice}
            onOpenDashboard={() => setDashboardOpen(true)}
            onOpenCms={handleRequestOpenCms}
          />

          <HomeAeoOverviewSection
            onNavigate={navigate}
            onUseTemplate={handleUseTemplate}
          />

          <FeaturesSection
            features={cms.features}
            primaryColor={cms.brand.primaryColor}
          />

          <PricingSection
            onSelectPlan={(planId, cycle, currency) =>
              handleOpenUpgrade(planId, cycle, currency)
            }
            onOpenGenerator={handleCreateNewInvoice}
            onOpenPlansPage={() => navigate('/plans')}
          />

          <AboutSection
            about={cms.about}
            brandName={cms.brand?.brandName || 'NavoBill'}
            primaryColor={cms.brand.primaryColor}
          />

          <FaqSection
            faqs={homeFaqData}
            primaryColor={cms.brand.primaryColor}
          />

          <TestimonialsSection
            testimonials={cms.testimonials}
            firestoreTestimonials={firestoreTestimonials}
            primaryColor={cms.brand.primaryColor}
            onOpenAddTestimonial={() => setAddTestimonialModalOpen(true)}
            onDeleteTestimonial={handleDeleteFirestoreTestimonial}
          />

          <CtaSection
            cta={cms.cta}
            brand={cms.brand}
            onOpenGenerator={handleCreateNewInvoice}
          />

          {renderFooter()}
        </main>
      )}

      <Suspense fallback={null}>
        {isAuthModalOpen && (
          <AuthWhiteScreenModal
            isOpen={isAuthModalOpen}
            required={false}
            onClose={closeAuthModal}
            onSuccessRedirectDashboard={handleAuthSuccessRedirectDashboard}
            brandName={cms.brand?.brandName || 'NavoBill'}
            tagline={cms.brand?.tagline || 'Invoices, paid faster'}
            logoLetter={cms.brand?.logoLetter || 'I'}
          />
        )}

        {termsPrivacyModalOpen && (
          <TermsPrivacyModal
            isOpen={termsPrivacyModalOpen}
            onClose={() => setTermsPrivacyModalOpen(false)}
            initialTab={termsPrivacyTab}
            brandName={cms.brand?.brandName || 'NavoBill'}
            contactEmail={cms.brand?.contactEmail || 'navobills@gmail.com'}
          />
        )}

        {dashboardOpen && (
          <DashboardModal
            isOpen={dashboardOpen}
            onClose={() => setDashboardOpen(false)}
            invoices={invoices}
            brand={cms.brand}
            onSelectInvoice={handleSelectInvoiceForEdit}
            onCreateNewInvoice={handleCreateNewInvoice}
            onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
            onDeleteInvoice={handleDeleteInvoice}
            onDuplicateInvoice={handleDuplicateInvoice}
            onDownloadPdf={handleDownloadPdf}
            onEmailInvoice={handleOpenEmailModal}
            onSendReminder={handleSendReminderModal}
            onOpenUpgrade={(plan) => handleOpenUpgrade(plan)}
          />
        )}

        {checkoutModalOpen && (
          <SubscriptionCheckoutModal
            isOpen={checkoutModalOpen}
            onClose={() => {
              setCheckoutModalOpen(false);
              setInvoiceCheckoutPayload(null);
            }}
            initialPlan={checkoutPlan}
            initialCycle={checkoutCycle}
            initialCurrency={checkoutCurrency}
            invoiceCheckout={invoiceCheckoutPayload}
          />
        )}

        {emailModalOpen && (
          <EmailModal
            isOpen={emailModalOpen}
            onClose={() => setEmailModalOpen(false)}
            invoice={activeInvoice || null}
            brand={cms.brand}
            mode={emailModalMode}
            onSendSuccess={handleEmailSuccess}
          />
        )}

        {addTestimonialModalOpen && (
          <AddTestimonialModal
            isOpen={addTestimonialModalOpen}
            onClose={() => setAddTestimonialModalOpen(false)}
          />
        )}
      </Suspense>
      <AnalyticsConsentBanner currentPath={pathname} />
    </div>
    </PublicRuntimeShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BillingProvider>
        <AppContent />
      </BillingProvider>
    </AuthProvider>
  );
}
