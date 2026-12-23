import React, { useState, useEffect, useRef } from 'react';
import { InvoiceData, InvoiceItem, BrandSettings, SubscriptionPlanId } from '../types';
import { trackEvent } from '../utils/analyticsTracker';
import {
  Plus,
  Printer,
  Share2,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Copy,
  Check,
  Mail,
  Landmark,
  QrCode,
  Upload,
  RefreshCw,
  Bookmark,
  LayoutGrid,
  Image as ImageIcon,
  Palette,
  X,
  Search,
  ChevronRight,
  Lock,
  CreditCard,
  Sparkles,
  Users,
  Eye,
  Save,
} from 'lucide-react';
import { downloadInvoicePdf, downloadInvoicePng } from '../utils/pdfExport';
import { buildUpiUri, generateUpiQrDataUrl } from '../utils/upi';
import { BrandLogo } from './BrandLogo';
import { InvoiceSchema, validateStrict, ValidationErrorDetail } from '../schemas/strictSchemas';
import { UpiPaymentModal } from './UpiPaymentModal';
import { calculateInvoiceMath } from '../utils/invoiceCalculations';
import { formatAmountInWords } from '../utils/indianAmountWords';
import { useAuth } from '../context/AuthContext';
import { useBilling } from '../context/BillingContext';
import {
  ClientSuggestion,
  buildClientSuggestions,
  fetchPreviousClientsFromFirestore,
} from '../services/firestoreService';
import { INVOICE_TEMPLATE_STYLES } from '../data/invoiceTemplateStyles';
import { TemplateStyleMiniThumb } from './TemplateStyleMiniThumb';

interface InvoiceStudioViewProps {
  brand: BrandSettings;
  invoices: InvoiceData[];
  selectedInvoiceId: string | null;
  onBackToLanding: () => void;
  onSaveInvoice: (invoice: InvoiceData) => void;
  onDeleteInvoice: (id: string) => void;
  onSelectInvoiceById: (id: string) => void;
  onCreateNew: () => void;
  onOpenEmail: (invoice: InvoiceData) => void;
  onOpenDashboard?: () => void;
  onOpenUpgrade?: (plan?: SubscriptionPlanId) => void;
  onPayInvoiceRazorpay?: (invoice: InvoiceData) => void;
}

type StudioMode = 'form' | 'customize';
type FormTab = 'business' | 'customer' | 'details' | 'items';

const THEME_SWATCHES = [
  { name: 'Navobill Coral', hex: '#FF5238' },
  { name: 'Warm Orange', hex: '#EA580C' },
  { name: 'Teal Studio', hex: '#0F766E' },
  { name: 'Slate Ink', hex: '#0F172A' },
  { name: 'Indigo Pro', hex: '#4F46E5' },
  { name: 'Crimson', hex: '#DC2626' },
];

const getContrastTextColor = (hex: string): string => {
  let clean = (hex || '#FF5238').replace('#', '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return '#FFFFFF';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? '#0F172A' : '#FFFFFF';
};

const compressLogoToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 256;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png', 0.9));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

export const InvoiceStudioView: React.FC<InvoiceStudioViewProps> = ({
  brand,
  invoices,
  selectedInvoiceId,
  onBackToLanding,
  onSaveInvoice,
  onDeleteInvoice,
  onSelectInvoiceById,
  onCreateNew,
  onOpenEmail,
  onOpenDashboard,
  onOpenUpgrade,
  onPayInvoiceRazorpay,
}) => {
  const { currentUser, isAuthenticated } = useAuth();
  const { entitlements, legacyEntitlements: planEntitlements, authorizeExport } = useBilling();
  const currentPlan = entitlements.effectivePlanId;
  const allowUpiQr = entitlements.features.upiQr;
  const enforceWatermark = entitlements.features.watermark;
  const watermarkText = entitlements.features.watermarkText || `Made with ${brand.brandName || 'Navobill'}`;
  const allowHsnSac = entitlements.features.gstInvoice === 'full';
  const monthlyInvoiceCount = entitlements.invoicesUsedThisMonth;
  const isAtFreeMonthlyLimit = entitlements.blocked;
  const [limitPromptMessage, setLimitPromptMessage] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<InvoiceData>(() => {
    const found = invoices.find(
      (i) => i.id === selectedInvoiceId || i.invoiceNumber === selectedInvoiceId
    );
    if (found) return found;
    return (
      invoices[0] || {
        id: `inv-${Date.now()}`,
        businessName: brand.brandName || 'Navobill Studio',
        businessEmail: brand.contactEmail || 'navobills@gmail.com',
        businessLogoLetter: brand.logoLetter || 'I',
        clientName: 'Customer Name',
        clientEmail: 'client@example.com',
        invoiceNumber: 'INV-2611-5117',
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        currency: '₹',
        status: 'Draft',
        taxRate: 5,
        taxType: 'add',
        discountAmount: 0,
        discountType: 'amount',
        themeColor: brand.primaryColor || '#FF5238',
        templateStyle: 'Modern',
        showBankDetails: true,
        notes: 'Thank you for your business.',
        bankDetails: brand.defaultBankDetails || {
          bankName: 'HDFC Bank Ltd',
          accountName: brand.brandName || 'Navobill Studio',
          accountNumber: '50200084729103',
          routingCode: 'HDFC0001234',
          iban: 'IN50HDFC00012345020008472',
          upiId: 'navobill@hdfcbank',
          paymentInstructions: 'Please include invoice number in wire transfer narration.',
        },
        items: [{ id: 'item-1', description: 'Web Design & Development', quantity: 1, rate: 25000 }],
      }
    );
  });

  const [studioMode, setStudioMode] = useState<StudioMode>('form');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [activeTab, setActiveTab] = useState<FormTab>('business');
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [savedSearch, setSavedSearch] = useState('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrorDetail[]>([]);
  const [generalError, setGeneralError] = useState<string>('');
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const [remoteClients, setRemoteClients] = useState<ClientSuggestion[]>([]);
  const [showClientSuggestions, setShowClientSuggestions] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);

  const printableCardRef = useRef<HTMLDivElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const savedDrawerRef = useRef<HTMLDivElement>(null);
  const clientSuggestRef = useRef<HTMLDivElement>(null);

  // Fetch past client profiles from Firestore when authenticated
  useEffect(() => {
    let active = true;
    if (!currentUser?.id) {
      setRemoteClients([]);
      return;
    }
    fetchPreviousClientsFromFirestore(currentUser.id)
      .then((list) => {
        if (active) setRemoteClients(list);
      })
      .catch(() => {
        // Fallback smoothly to local invoices list
      });
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  // Close client suggestion dropdown on outside click
  useEffect(() => {
    if (!showClientSuggestions) return;
    const handleOutside = (e: MouseEvent) => {
      if (clientSuggestRef.current && !clientSuggestRef.current.contains(e.target as Node)) {
        setShowClientSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showClientSuggestions]);

  const allClientSuggestions = React.useMemo(
    () => buildClientSuggestions(invoices, remoteClients),
    [invoices, remoteClients]
  );

  const matchingClientSuggestions = React.useMemo(() => {
    const rawQuery = (invoice.clientName || '').trim().toLowerCase();
    const isPlaceholder = rawQuery === 'new client' || rawQuery === 'customer name';
    if (!rawQuery || isPlaceholder) {
      return allClientSuggestions.slice(0, 5);
    }
    return allClientSuggestions
      .filter(
        (c) =>
          c.clientName.toLowerCase().includes(rawQuery) ||
          c.clientEmail.toLowerCase().includes(rawQuery) ||
          (c.clientGst || '').toLowerCase().includes(rawQuery)
      )
      .slice(0, 6);
  }, [allClientSuggestions, invoice.clientName]);

  const handleApplyClientSuggestion = (client: ClientSuggestion) => {
    setInvoice((prev) => ({
      ...prev,
      clientName: client.clientName,
      clientEmail: client.clientEmail || prev.clientEmail,
      clientPhone: client.clientPhone || '',
      clientGst: client.clientGst || '',
      clientAddress: client.clientAddress || '',
    }));
    setShowClientSuggestions(false);
    setActiveSuggestionIdx(-1);
    showToast(`Filled client details for ${client.clientName}`);
  };

  // Sync state when selected invoice ID changes or external list updates
  useEffect(() => {
    if (selectedInvoiceId) {
      const found = invoices.find(
        (i) => i.id === selectedInvoiceId || i.invoiceNumber === selectedInvoiceId
      );
      if (found) {
        setInvoice(found);
      }
    }
  }, [selectedInvoiceId, invoices]);

  // Close Saved dropdown on outside click
  useEffect(() => {
    if (!savedDrawerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (savedDrawerRef.current && !savedDrawerRef.current.contains(e.target as Node)) {
        setSavedDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [savedDrawerOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Accounting Calculations
  const {
    subtotal,
    discountType,
    rawDiscount,
    discountValue,
    taxableAmount,
    taxRate,
    taxAmount,
    isTaxDeduct,
    grandTotal,
  } = calculateInvoiceMath(invoice);

  // Live Scannable UPI QR Code generation (Pro & Business only — hidden & excluded for Free)
  useEffect(() => {
    let isMounted = true;
    const upiId = allowUpiQr ? invoice.bankDetails?.upiId?.trim() : '';
    if (allowUpiQr && upiId && invoice.showBankDetails !== false) {
      const uri = buildUpiUri({
        upiId,
        payeeName: invoice.businessName || brand.brandName || 'Merchant',
        amount: grandTotal,
        currency: invoice.currency,
        invoiceNumber: invoice.invoiceNumber,
      });
      generateUpiQrDataUrl(uri, 300).then((url) => {
        if (isMounted) setUpiQrDataUrl(url);
      });
    } else {
      setUpiQrDataUrl('');
    }
    return () => {
      isMounted = false;
    };
  }, [
    allowUpiQr,
    invoice.bankDetails?.upiId,
    invoice.showBankDetails,
    invoice.businessName,
    brand.brandName,
    grandTotal,
    invoice.currency,
    invoice.invoiceNumber,
  ]);

  const handleGenerateNewNumber = () => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const nextNumber = `INV-${yy}${mm}-${rand}`;
    setInvoice((prev) => ({ ...prev, invoiceNumber: nextNumber }));
    showToast(`Generated ${nextNumber}`);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressLogoToDataUrl(file);
      setInvoice((prev) => ({ ...prev, businessLogoUrl: compressed }));
      showToast('Business logo uploaded!');
    } catch (err) {
      console.error('Logo upload failed:', err);
      showToast('Could not process image file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddItem = () => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      description: 'Service / Deliverable',
      quantity: 1,
      rate: 5000,
    };
    setInvoice((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const handleItemChange = (
    id: string,
    field: keyof InvoiceItem,
    value: string | number
  ) => {
    if (validationErrors.length > 0) {
      setValidationErrors([]);
      setGeneralError('');
    }
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
  };

  const handleRemoveItem = (id: string) => {
    if (invoice.items.length <= 1) {
      showToast('Invoice must have at least one line item');
      return;
    }
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== id),
    }));
  };

  const handleSave = async () => {
    setValidationErrors([]);
    setGeneralError('');

    const validation = validateStrict(InvoiceSchema, invoice);
    if (!validation.success) {
      setValidationErrors(validation.details);
      setGeneralError(validation.error);
      showToast('Validation Error: Please review highlighted fields.');
      return;
    }

    setSavingDraft(true);
    try {
      const res = await fetch('/api/invoices/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ invoice: validation.data }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : {};
      if (!res.ok || !data.success) {
        if (data.details && Array.isArray(data.details)) {
          setValidationErrors(data.details);
        }
        setGeneralError(data.error || 'Server rejected invoice payload.');
        return;
      }

      onSaveInvoice(validation.data);
      showToast('Invoice draft saved!');
    } catch {
      onSaveInvoice(validation.data);
      showToast('Invoice saved locally.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      const authRes = await authorizeExport();
      if (!authRes.allowed) {
        const msg =
          authRes.error ||
          `Monthly invoice limit (${authRes.entitlements.maxInvoicesPerMonth}) reached on ${authRes.entitlements.planName}. Upgrade to continue generating PDFs.`;
        setLimitPromptMessage(msg);
        showToast(msg);
        return;
      }

      if (authRes.warning) {
        showToast(authRes.warning);
      } else {
        showToast('Generating high-resolution PDF...');
      }

      await downloadInvoicePdf(
        invoice,
        brand.brandName || 'Navobill',
        printableCardRef.current,
        {
          allowUpiQr: authRes.entitlements.features.upiQr,
          enforceWatermark: authRes.entitlements.features.watermark,
          watermarkText:
            authRes.entitlements.features.watermarkText ||
            `Made with ${brand.brandName || 'Navobill'}`,
          allowHsnSac: authRes.entitlements.features.gstInvoice === 'full',
        }
      );
      void trackEvent('pdf_downloaded', {
        invoiceNumber: invoice.invoiceNumber,
        template: invoice.templateStyle || 'Modern',
      });
      showToast('PDF downloaded!');
    } catch (err) {
      console.error('PDF error:', err);
      showToast('Opening print dialog...');
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadPng = async () => {
    try {
      setDownloadingPng(true);
      const authRes = await authorizeExport();
      if (!authRes.allowed) {
        const msg =
          authRes.error ||
          `Monthly invoice limit (${authRes.entitlements.maxInvoicesPerMonth}) reached on ${authRes.entitlements.planName}. Upgrade to continue exporting.`;
        setLimitPromptMessage(msg);
        showToast(msg);
        return;
      }

      showToast(authRes.warning || 'Exporting high-DPI PNG...');
      await downloadInvoicePng(invoice, brand.brandName || 'Navobill', {
        allowUpiQr: authRes.entitlements.features.upiQr,
        enforceWatermark: authRes.entitlements.features.watermark,
        watermarkText:
          authRes.entitlements.features.watermarkText ||
          `Made with ${brand.brandName || 'Navobill'}`,
        allowHsnSac: authRes.entitlements.features.gstInvoice === 'full',
      });
      showToast('PNG image downloaded!');
    } catch (err) {
      console.error('PNG export error:', err);
      showToast('Could not export PNG image.');
    } finally {
      setDownloadingPng(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShareLink = () => {
    const link = `${window.location.origin}/#invoice-${invoice.invoiceNumber}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    showToast('Invoice share link copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleStatusChange = (newStatus: InvoiceData['status']) => {
    const updated = { ...invoice, status: newStatus };
    const validation = validateStrict(InvoiceSchema, updated);
    if (!validation.success) {
      setValidationErrors(validation.details);
      setGeneralError(validation.error);
      return;
    }
    setInvoice(updated);
    onSaveInvoice(updated);
    showToast(`Status updated to ${newStatus}`);
  };

  const calculateInvoiceTotalFormatted = (inv: InvoiceData) => {
    const { grandTotal: tot } = calculateInvoiceMath(inv);
    return `${inv.currency || '₹'}${tot.toLocaleString()}`;
  };

  const themeHex = invoice.themeColor || brand.primaryColor || '#FF5238';
  const bannerTextColor = getContrastTextColor(themeHex);
  const bannerMutedColor =
    bannerTextColor === '#FFFFFF' ? 'rgba(255,255,255,0.85)' : 'rgba(15,23,42,0.72)';
  const templateStyle = invoice.templateStyle || 'Modern';

  const senderMetaItems = [
    invoice.ownerName,
    invoice.businessEmail,
    invoice.businessPhone,
    invoice.businessWebsite,
  ].filter(Boolean) as string[];

  const hasBankSection =
    invoice.showBankDetails !== false &&
    invoice.bankDetails &&
    (invoice.bankDetails.bankName ||
      invoice.bankDetails.accountNumber ||
      invoice.bankDetails.accountName ||
      invoice.bankDetails.routingCode ||
      invoice.bankDetails.iban ||
      invoice.bankDetails.upiId);

  const filteredSavedInvoices = invoices.filter((inv) => {
    const q = savedSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      inv.invoiceNumber.toLowerCase().includes(q) ||
      (inv.clientName || '').toLowerCase().includes(q) ||
      (inv.businessName || '').toLowerCase().includes(q)
    );
  });

  const inputClass =
    'w-full px-3 py-2 text-xs bg-[var(--background)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 focus:border-[var(--primary)] transition-colors';

  const labelClass = 'block text-[11px] font-semibold text-[var(--foreground)] mb-1';

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans pb-24 lg:pb-16 overflow-x-clip">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-50 bg-[var(--foreground)] text-[var(--background)] text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Studio Dedicated Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[var(--card)]/95 backdrop-blur-md border-b border-[var(--border)]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand Logo returning to Landing */}
          <button
            type="button"
            onClick={onBackToLanding}
            className="shrink-0 cursor-pointer flex items-center"
            title="Return to Home"
          >
            <BrandLogo
              brandName={brand.brandName || 'Navobill'}
              size="sm"
              showTagline={false}
            />
          </button>

          {/* Center: Create / Saved / Dashboard */}
          <nav className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setSavedDrawerOpen(false);
                setStudioMode('form');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !savedDrawerOpen
                  ? 'bg-[var(--accent)] text-[var(--primary)] border border-[var(--primary)]/20'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create</span>
            </button>

            <div className="relative" ref={savedDrawerRef}>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  savedDrawerOpen
                    ? 'bg-[var(--accent)] text-[var(--primary)] border border-[var(--primary)]/20'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Saved</span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-[var(--muted)] text-[var(--foreground)] tabular-nums">
                  {invoices.length}
                </span>
              </button>

              {/* Saved Invoices Switcher Popover */}
              {savedDrawerOpen && (
                <div className="fixed inset-x-3 top-[60px] sm:inset-x-auto sm:top-auto sm:absolute sm:left-0 sm:mt-2 w-auto sm:w-96 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl p-3 z-50 space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]">
                    <span className="text-xs font-bold text-[var(--foreground)]">
                      Saved Invoices ({invoices.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setSavedDrawerOpen(false)}
                      className="p-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={savedSearch}
                      onChange={(e) => setSavedSearch(e.target.value)}
                      placeholder="Search invoice # or client..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--background)] border border-[var(--border)] rounded-lg focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
                    {filteredSavedInvoices.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
                        No matching invoices found.
                      </div>
                    ) : (
                      filteredSavedInvoices.map((inv) => {
                        const isActive =
                          (inv.id || inv.invoiceNumber) ===
                          (invoice.id || invoice.invoiceNumber);
                        return (
                          <div
                            key={inv.id || inv.invoiceNumber}
                            className={`flex items-center justify-between gap-2 py-2 px-2 rounded-lg transition-colors ${
                              isActive ? 'bg-[var(--accent)]/60' : 'hover:bg-[var(--muted)]/50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectInvoiceById(inv.id || inv.invoiceNumber);
                                setSavedDrawerOpen(false);
                              }}
                              className="flex-1 text-left min-w-0 cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[var(--foreground)]">
                                  {inv.invoiceNumber}
                                </span>
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)]">
                                  {inv.status}
                                </span>
                              </div>
                              <div className="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">
                                {inv.clientName || 'Client'} •{' '}
                                <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
                                  {calculateInvoiceTotalFormatted(inv)}
                                </span>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectInvoiceById(inv.id || inv.invoiceNumber);
                                  setSavedDrawerOpen(false);
                                }}
                                className="p-1 text-[var(--muted-foreground)] hover:text-[var(--primary)] rounded cursor-pointer"
                                title="Open in editor"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteInvoice(inv.id || inv.invoiceNumber)}
                                className="p-1 text-[var(--muted-foreground)] hover:text-rose-600 rounded cursor-pointer"
                                title="Delete invoice"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {isAuthenticated && onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
            )}
          </nav>

          {/* Right: Plan Indicator + Primary New Invoice CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenUpgrade?.(currentPlan === 'free' ? 'pro' : 'business')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer font-mono tabular-nums ${
                entitlements.blocked
                  ? 'bg-red-500/10 border-red-500/30 text-red-700'
                  : entitlements.warning80
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-800'
                  : 'bg-[var(--muted)] hover:bg-[var(--accent)] border-[var(--border)] text-[var(--foreground)]'
              }`}
              title="View or upgrade subscription plan"
            >
              <Sparkles className="w-3 h-3 text-[var(--primary)]" />
              <span>
                {entitlements.planName}
                {entitlements.subscriptionStatus === 'trialing' ? ' Trial' : ''}
                {entitlements.maxInvoicesPerMonth >= 0
                  ? ` · ${monthlyInvoiceCount}/${entitlements.maxInvoicesPerMonth}/mo`
                  : ' · Unlimited'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isAtFreeMonthlyLimit && onOpenUpgrade) {
                  const nextPlan = currentPlan === 'pro' ? 'business' : 'pro';
                  const msg = `${entitlements.planName} monthly limit (${entitlements.maxInvoicesPerMonth} invoices) reached — upgrade to ${
                    nextPlan === 'business' ? 'Business (Unlimited)' : 'Pro (50/mo)'
                  }.`;
                  setLimitPromptMessage(msg);
                  showToast(msg);
                  onOpenUpgrade(nextPlan);
                  return;
                }
                onCreateNew();
              }}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-bold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Invoice</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-5 space-y-4">
        {/* Server-Verified Monthly Quota Banner (80% Warning or 100% Blocked Upgrade Prompt) */}
        {(entitlements.blocked || limitPromptMessage) && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-700 dark:text-red-300 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Lock className="w-4 h-4 text-red-600 shrink-0" />
              <div>
                <span className="font-bold">Monthly Invoice Limit Reached: </span>
                <span>
                  {limitPromptMessage ||
                    `You have used ${entitlements.invoicesUsedThisMonth} of ${entitlements.maxInvoicesPerMonth} invoices on ${entitlements.planName} this month.`}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenUpgrade?.(currentPlan === 'pro' ? 'business' : 'pro')}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Upgrade Plan
            </button>
          </div>
        )}

        {!entitlements.blocked && entitlements.warning80 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="tabular-nums">
                <strong>Approaching Monthly Limit ({entitlements.usagePercent}%):</strong> You have
                generated{' '}
                <span className="font-mono font-bold">
                  {entitlements.invoicesUsedThisMonth}/{entitlements.maxInvoicesPerMonth}
                </span>{' '}
                invoices this month on {entitlements.planName}.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenUpgrade?.(currentPlan === 'pro' ? 'business' : 'pro')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Upgrade Now
            </button>
          </div>
        )}

        {/* Strict Schema Validation Rejection Alert Banner */}
        {validationErrors.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-xs text-red-600 dark:text-red-400 space-y-2">
            <div className="flex items-center justify-between font-bold">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>Validation Error: Please fix the following fields</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setValidationErrors([]);
                  setGeneralError('');
                }}
                className="text-red-500 hover:text-red-700 font-bold px-2 py-0.5 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="text-[11px] opacity-90">
              {generalError || 'Input failed validation checks and was not saved.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
              {validationErrors.map((err, idx) => (
                <div
                  key={idx}
                  className="bg-red-500/10 rounded px-2.5 py-1 font-mono text-[11px] flex items-center gap-1.5"
                >
                  <span className="font-bold text-red-700 dark:text-red-300">
                    [{err.field}]:
                  </span>
                  <span>{err.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mobile Segmented Toggle: Edit Form | Live Preview (< lg) */}
        <div
          role="tablist"
          aria-label="Editor view switcher"
          className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'edit'}
            onClick={() => setMobilePane('edit')}
            className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              mobilePane === 'edit'
                ? 'bg-[var(--foreground)] text-[var(--background)] shadow-xs'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Edit Form</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'preview'}
            onClick={() => setMobilePane('preview')}
            className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              mobilePane === 'preview'
                ? 'bg-[var(--foreground)] text-[var(--background)] shadow-xs'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Form / Customize Controls */}
          <div className={`lg:col-span-6 space-y-4 ${mobilePane === 'edit' ? 'block' : 'hidden'} lg:block`}>
            {/* Top Mode Toggle: Invoice Form | Customize */}
            <div className="bg-[var(--muted)] p-1 rounded-xl border border-[var(--border)] grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setStudioMode('form')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  studioMode === 'form'
                    ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                Invoice Form
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('customize')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  studioMode === 'customize'
                    ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                Customize
              </button>
            </div>

            {studioMode === 'form' ? (
              <>
                {/* Invoice Number & Quick Save Bar */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-bold text-[var(--foreground)]">Invoice</span>
                    <span className="font-mono text-xs font-semibold text-[var(--muted-foreground)] truncate">
                      #{invoice.invoiceNumber}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleGenerateNewNumber}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                      <span>New Number</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={savingDraft}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {savingDraft ? (
                        <Clock className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>{savingDraft ? 'Saving...' : 'Save Draft'}</span>
                    </button>
                  </div>
                </div>

                {/* 4-Tab Bar: Business | Customer | Details | Items */}
                <div className="bg-[var(--muted)] p-1 rounded-xl border border-[var(--border)] grid grid-cols-4 gap-1">
                  {(
                    [
                      { id: 'business', label: 'Business' },
                      { id: 'customer', label: 'Customer' },
                      { id: 'details', label: 'Details' },
                      { id: 'items', label: 'Items' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 px-2 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'bg-[var(--card)] text-[var(--foreground)] font-bold shadow-xs'
                          : 'text-[var(--muted-foreground)] font-medium hover:text-[var(--foreground)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Active Form Tab Panel */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
                  {activeTab === 'business' && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="text-sm font-bold text-[var(--foreground)]">
                          Business Information
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                          Your company details
                        </p>
                      </div>

                      {/* Business Logo Upload */}
                      <div className="space-y-1.5">
                        <span className={labelClass}>Business Logo</span>
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-16 rounded-xl bg-[var(--muted)] border border-[var(--border)] flex items-center justify-center overflow-hidden shrink-0">
                            {invoice.businessLogoUrl ? (
                              <img
                                src={invoice.businessLogoUrl}
                                alt="Business Logo"
                                className="w-full h-full object-contain p-1"
                              />
                            ) : (
                              <Upload className="w-5 h-5 text-[var(--muted-foreground)]" />
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              ref={logoFileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!planEntitlements.logoUploadAllowed && onOpenUpgrade) {
                                  showToast('Custom logo upload is unlocked on Pro & Business plans.');
                                  onOpenUpgrade('pro');
                                  return;
                                }
                                logoFileInputRef.current?.click();
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {!planEntitlements.logoUploadAllowed ? (
                                <Lock className="w-3.5 h-3.5 text-[var(--primary)]" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {!planEntitlements.logoUploadAllowed
                                  ? 'Upload Logo (Pro)'
                                  : invoice.businessLogoUrl
                                  ? 'Change Logo'
                                  : 'Upload Logo'}
                              </span>
                            </button>

                            {invoice.businessLogoUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setInvoice((prev) => ({ ...prev, businessLogoUrl: '' }))
                                }
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Business Name</label>
                          <input
                            type="text"
                            value={invoice.businessName}
                            placeholder="Your Business"
                            onChange={(e) => {
                              const newName = e.target.value;
                              const initial = newName.trim().charAt(0).toUpperCase() || 'I';
                              setInvoice((prev) => ({
                                ...prev,
                                businessName: newName,
                                businessLogoLetter: initial,
                              }));
                            }}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Owner Name</label>
                          <input
                            type="text"
                            value={invoice.ownerName || ''}
                            placeholder="John Doe"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, ownerName: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>GST/VAT Number</label>
                          <input
                            type="text"
                            value={invoice.gstNumber || ''}
                            placeholder="Optional"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, gstNumber: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Email</label>
                          <input
                            type="email"
                            value={invoice.businessEmail}
                            placeholder="business@email.com"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, businessEmail: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Phone</label>
                          <input
                            type="text"
                            value={invoice.businessPhone || ''}
                            placeholder="+1 234 567 890"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, businessPhone: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Website</label>
                          <input
                            type="text"
                            value={invoice.businessWebsite || ''}
                            placeholder="www.business.com"
                            onChange={(e) =>
                              setInvoice((prev) => ({
                                ...prev,
                                businessWebsite: e.target.value,
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Address</label>
                        <textarea
                          rows={3}
                          value={invoice.businessAddress || ''}
                          placeholder="Street, City, State, Zip"
                          onChange={(e) =>
                            setInvoice((prev) => ({ ...prev, businessAddress: e.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'customer' && (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-sm font-bold text-[var(--foreground)]">
                            Customer Information
                          </h2>
                          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                            Type a client name to auto-fill details from previous invoices
                          </p>
                        </div>
                        {allClientSuggestions.length > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--muted)] text-[10.5px] font-semibold text-[var(--muted-foreground)] tabular-nums">
                            <Users className="w-3 h-3 text-[var(--primary)]" />
                            <span>{allClientSuggestions.length} saved clients</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="relative" ref={clientSuggestRef}>
                          <label className={labelClass}>Customer Name</label>
                          <input
                            type="text"
                            value={invoice.clientName}
                            placeholder="Start typing client name..."
                            autoComplete="off"
                            onFocus={() => {
                              setShowClientSuggestions(true);
                              setActiveSuggestionIdx(-1);
                            }}
                            onChange={(e) => {
                              setInvoice((prev) => ({ ...prev, clientName: e.target.value }));
                              setShowClientSuggestions(true);
                              setActiveSuggestionIdx(-1);
                            }}
                            onKeyDown={(e) => {
                              if (!showClientSuggestions || matchingClientSuggestions.length === 0) {
                                return;
                              }
                              if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                setActiveSuggestionIdx((idx) =>
                                  idx < matchingClientSuggestions.length - 1 ? idx + 1 : 0
                                );
                              } else if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                setActiveSuggestionIdx((idx) =>
                                  idx > 0 ? idx - 1 : matchingClientSuggestions.length - 1
                                );
                              } else if (e.key === 'Enter' && activeSuggestionIdx >= 0) {
                                e.preventDefault();
                                handleApplyClientSuggestion(
                                  matchingClientSuggestions[activeSuggestionIdx]
                                );
                              } else if (e.key === 'Escape') {
                                setShowClientSuggestions(false);
                              }
                            }}
                            className={inputClass}
                          />

                          {/* Client Suggestions Dropdown */}
                          {showClientSuggestions && matchingClientSuggestions.length > 0 && (
                            <div className="absolute left-0 right-0 mt-1.5 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl z-40 overflow-hidden">
                              <div className="px-3 py-1.5 bg-[var(--muted)]/50 border-b border-[var(--border)] flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                                <span>Previous Clients</span>
                                <span>Click to fill</span>
                              </div>
                              <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border)]">
                                {matchingClientSuggestions.map((client, idx) => {
                                  const highlighted = idx === activeSuggestionIdx;
                                  return (
                                    <button
                                      key={`${client.clientName}-${client.clientEmail}-${idx}`}
                                      type="button"
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleApplyClientSuggestion(client);
                                      }}
                                      className={`w-full px-3 py-2 text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                                        highlighted
                                          ? 'bg-[var(--accent)]'
                                          : 'hover:bg-[var(--muted)]/60'
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-[var(--foreground)] truncate">
                                          {client.clientName}
                                        </div>
                                        {client.clientEmail && (
                                          <div className="text-[11px] text-[var(--muted-foreground)] truncate">
                                            {client.clientEmail}
                                            {client.clientPhone ? ` • ${client.clientPhone}` : ''}
                                          </div>
                                        )}
                                        {client.clientAddress && (
                                          <div className="text-[10px] text-[var(--muted-foreground)]/80 truncate mt-0.5">
                                            {client.clientAddress}
                                          </div>
                                        )}
                                      </div>

                                      {client.lastInvoiceNumber && (
                                        <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)] shrink-0">
                                          {client.lastInvoiceNumber}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className={labelClass}>Customer Email</label>
                          <input
                            type="email"
                            value={invoice.clientEmail}
                            placeholder="client@example.com"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, clientEmail: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Phone</label>
                          <input
                            type="text"
                            value={invoice.clientPhone || ''}
                            placeholder="+1 234 567 890"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, clientPhone: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>GST/VAT Number</label>
                          <input
                            type="text"
                            value={invoice.clientGst || ''}
                            placeholder="Optional"
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, clientGst: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Billing Address</label>
                        <textarea
                          rows={3}
                          value={invoice.clientAddress || ''}
                          placeholder="Street, City, State, Zip, Country"
                          onChange={(e) =>
                            setInvoice((prev) => ({ ...prev, clientAddress: e.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'details' && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="text-sm font-bold text-[var(--foreground)]">
                          Invoice Details & Payment
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                          Dates, currency, status, bank wire & instant UPI QR
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className={labelClass}>Invoice Number</label>
                          <input
                            type="text"
                            value={invoice.invoiceNumber}
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, invoiceNumber: e.target.value }))
                            }
                            className={`${inputClass} font-mono font-bold`}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Currency</label>
                          <select
                            value={invoice.currency}
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, currency: e.target.value }))
                            }
                            className={`${inputClass} font-semibold`}
                          >
                            <option value="₹">₹ (INR)</option>
                            <option value="$">$ (USD)</option>
                            <option value="€">€ (EUR)</option>
                            <option value="£">£ (GBP)</option>
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>Status</label>
                          <select
                            value={invoice.status}
                            onChange={(e) =>
                              handleStatusChange(e.target.value as InvoiceData['status'])
                            }
                            className={`${inputClass} font-semibold`}
                          >
                            <option value="Draft">Draft</option>
                            <option value="Sent">Sent</option>
                            <option value="Paid">Paid</option>
                            <option value="Overdue">Overdue</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Issue Date</label>
                          <input
                            type="date"
                            value={invoice.issueDate}
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, issueDate: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Due Date</label>
                          <input
                            type="date"
                            value={invoice.dueDate}
                            onChange={(e) =>
                              setInvoice((prev) => ({ ...prev, dueDate: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      {/* Bank & UPI Details */}
                      <div className="pt-2 border-t border-[var(--border)] space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-bold text-[var(--foreground)]">
                            <Landmark className="w-4 h-4 text-[var(--primary)]" />
                            <span>
                              {allowUpiQr ? 'Bank & UPI Payment Details' : 'Bank Wire Details'}
                            </span>
                          </div>
                          {allowUpiQr && (
                            <button
                              type="button"
                              onClick={() => setUpiModalOpen(true)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--primary)] hover:underline cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Test UPI QR</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Bank Name</label>
                            <input
                              type="text"
                              value={invoice.bankDetails?.bankName || ''}
                              placeholder="HDFC Bank Ltd"
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  bankDetails: { ...prev.bankDetails, bankName: e.target.value },
                                }))
                              }
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Beneficiary Name</label>
                            <input
                              type="text"
                              value={invoice.bankDetails?.accountName || ''}
                              placeholder="Navobill Studio"
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  bankDetails: { ...prev.bankDetails, accountName: e.target.value },
                                }))
                              }
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Account Number</label>
                            <input
                              type="text"
                              value={invoice.bankDetails?.accountNumber || ''}
                              placeholder="50200084729103"
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  bankDetails: {
                                    ...prev.bankDetails,
                                    accountNumber: e.target.value,
                                  },
                                }))
                              }
                              className={`${inputClass} font-mono`}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>IFSC / Routing / SWIFT</label>
                            <input
                              type="text"
                              value={invoice.bankDetails?.routingCode || ''}
                              placeholder="HDFC0001234"
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  bankDetails: {
                                    ...prev.bankDetails,
                                    routingCode: e.target.value,
                                  },
                                }))
                              }
                              className={`${inputClass} font-mono`}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>IBAN</label>
                            <input
                              type="text"
                              value={invoice.bankDetails?.iban || ''}
                              placeholder="IN50HDFC..."
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  bankDetails: { ...prev.bankDetails, iban: e.target.value },
                                }))
                              }
                              className={`${inputClass} font-mono`}
                            />
                          </div>

                          {allowUpiQr ? (
                            <div>
                              <label className={labelClass}>UPI ID (VPA)</label>
                              <input
                                type="text"
                                value={invoice.bankDetails?.upiId || ''}
                                placeholder="navobill@hdfcbank"
                                onChange={(e) =>
                                  setInvoice((prev) => ({
                                    ...prev,
                                    bankDetails: { ...prev.bankDetails, upiId: e.target.value },
                                  }))
                                }
                                className={`${inputClass} font-mono`}
                              />
                            </div>
                          ) : (
                            <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--muted)]/40 p-2.5 flex items-center justify-between gap-2">
                              <div className="text-[11px] text-[var(--muted-foreground)]">
                                <span className="font-bold text-[var(--foreground)] flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-[var(--primary)]" />
                                  UPI QR &amp; Payment Links
                                </span>
                                <span>Available on Pro &amp; Business plans</span>
                              </div>
                              {onOpenUpgrade && (
                                <button
                                  type="button"
                                  onClick={() => onOpenUpgrade('pro')}
                                  className="px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-[var(--primary)] text-white whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  Upgrade
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {allowUpiQr && upiQrDataUrl && (
                          <div className="p-2.5 bg-[var(--accent)] border border-[var(--primary)]/20 rounded-xl flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={upiQrDataUrl}
                                alt="UPI QR"
                                onClick={() => setUpiModalOpen(true)}
                                className="w-10 h-10 rounded bg-white p-0.5 border border-[var(--border)] cursor-pointer"
                              />
                              <div>
                                <div className="text-[11px] font-bold text-[var(--primary)] tabular-nums">
                                  Live UPI QR Active ({invoice.currency}
                                  {grandTotal.toLocaleString()})
                                </div>
                                <div className="text-[10px] text-[var(--muted-foreground)]">
                                  Scannable by GPay, PhonePe, Paytm, BHIM
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setUpiModalOpen(true)}
                              className="px-2.5 py-1 text-[11px] font-bold bg-[var(--primary)] text-white rounded-lg cursor-pointer shrink-0"
                            >
                              Open QR
                            </button>
                          </div>
                        )}

                        <div>
                          <label className={labelClass}>Payment Instructions</label>
                          <input
                            type="text"
                            value={invoice.bankDetails?.paymentInstructions || ''}
                            placeholder="Please specify invoice number in wire reference."
                            onChange={(e) =>
                              setInvoice((prev) => ({
                                ...prev,
                                bankDetails: {
                                  ...prev.bankDetails,
                                  paymentInstructions: e.target.value,
                                },
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Notes & Terms</label>
                        <textarea
                          rows={2}
                          value={invoice.notes}
                          placeholder="Thank you for your business."
                          onChange={(e) =>
                            setInvoice((prev) => ({ ...prev, notes: e.target.value }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'items' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-sm font-bold text-[var(--foreground)]">
                            Line Items & Taxes
                          </h2>
                          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                            Add deliverables, discounts, and GST/VAT or TDS
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleAddItem}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Item</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {invoice.items.map((item, idx) => (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono font-bold text-[var(--muted-foreground)]">
                                ITEM #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                className="p-1 text-[var(--muted-foreground)] hover:text-rose-600 rounded cursor-pointer"
                                title="Remove Item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-2">
                              <input
                                type="text"
                                value={item.description}
                                placeholder="Item description or service name"
                                onChange={(e) =>
                                  handleItemChange(item.id, 'description', e.target.value)
                                }
                                className={inputClass}
                              />
                              <input
                                type="text"
                                value={item.hsnCode || ''}
                                placeholder="HSN / SAC"
                                maxLength={20}
                                aria-label="HSN or SAC code (optional)"
                                onChange={(e) =>
                                  handleItemChange(item.id, 'hsnCode', e.target.value)
                                }
                                className={`${inputClass} font-mono text-xs`}
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-2.5 items-end">
                              <div>
                                <label className="block text-[10px] font-semibold text-[var(--muted-foreground)] mb-1">
                                  Qty
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  value={item.quantity}
                                  onChange={(e) =>
                                    handleItemChange(
                                      item.id,
                                      'quantity',
                                      Math.max(1, Number(e.target.value) || 1)
                                    )
                                  }
                                  className={`${inputClass} tabular-nums`}
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-semibold text-[var(--muted-foreground)] mb-1">
                                  Rate ({invoice.currency})
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={item.rate}
                                  onChange={(e) =>
                                    handleItemChange(
                                      item.id,
                                      'rate',
                                      Math.max(0, Number(e.target.value) || 0)
                                    )
                                  }
                                  className={`${inputClass} tabular-nums`}
                                />
                              </div>

                              <div className="text-right pb-1.5">
                                <span className="block text-[10px] text-[var(--muted-foreground)]">
                                  Amount
                                </span>
                                <span className="font-mono text-xs font-bold text-[var(--foreground)] tabular-nums">
                                  {invoice.currency}
                                  {((item.quantity || 1) * (item.rate || 0)).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Tax & Discount Controls */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border)]">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[11px] font-semibold text-[var(--foreground)]">
                              Tax / TDS (%)
                            </label>
                            <div className="inline-flex rounded-lg border border-[var(--border)] p-0.5 bg-[var(--muted)] text-[10px]">
                              <button
                                type="button"
                                onClick={() =>
                                  setInvoice((prev) => ({ ...prev, taxType: 'add' }))
                                }
                                className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                                  invoice.taxType !== 'deduct'
                                    ? 'bg-[var(--primary)] text-white'
                                    : 'text-[var(--muted-foreground)]'
                                }`}
                              >
                                + Add
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setInvoice((prev) => ({ ...prev, taxType: 'deduct' }))
                                }
                                className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                                  invoice.taxType === 'deduct'
                                    ? 'bg-rose-600 text-white'
                                    : 'text-[var(--muted-foreground)]'
                                }`}
                              >
                                - TDS
                              </button>
                            </div>
                          </div>

                          <div className="relative">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={invoice.taxRate}
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  taxRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                                }))
                              }
                              className={`${inputClass} pr-24 tabular-nums`}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono text-[var(--muted-foreground)] tabular-nums pointer-events-none">
                              {isTaxDeduct ? '-' : '+'}
                              {invoice.currency}
                              {Math.round(taxAmount).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[11px] font-semibold text-[var(--foreground)]">
                              Discount
                            </label>
                            <div className="inline-flex rounded-lg border border-[var(--border)] p-0.5 bg-[var(--muted)] text-[10px]">
                              <button
                                type="button"
                                onClick={() =>
                                  setInvoice((prev) => ({ ...prev, discountType: 'percentage' }))
                                }
                                className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                                  invoice.discountType === 'percentage'
                                    ? 'bg-amber-600 text-white'
                                    : 'text-[var(--muted-foreground)]'
                                }`}
                              >
                                %
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setInvoice((prev) => ({ ...prev, discountType: 'amount' }))
                                }
                                className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                                  invoice.discountType !== 'percentage'
                                    ? 'bg-amber-600 text-white'
                                    : 'text-[var(--muted-foreground)]'
                                }`}
                              >
                                {invoice.currency}
                              </button>
                            </div>
                          </div>

                          <div className="relative">
                            <input
                              type="number"
                              min={0}
                              max={invoice.discountType === 'percentage' ? 100 : undefined}
                              value={invoice.discountAmount}
                              onChange={(e) =>
                                setInvoice((prev) => ({
                                  ...prev,
                                  discountAmount: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className={`${inputClass} pr-24 tabular-nums`}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono text-emerald-600 tabular-nums pointer-events-none">
                              -{invoice.currency}
                              {Math.round(discountValue).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Indian GST Split (CGST/SGST vs IGST), Place of Supply & Amount in Words */}
                      <div className="space-y-3 pt-2 border-t border-[var(--border)]">
                        {invoice.taxType !== 'deduct' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-semibold text-[var(--foreground)]">
                                GST Breakdown Format
                              </label>
                              <div className="grid grid-cols-3 rounded-lg border border-[var(--border)] p-0.5 bg-[var(--muted)] text-[10px]">
                                {(
                                  [
                                    { id: 'single', label: 'Standard' },
                                    { id: 'cgst_sgst', label: 'CGST+SGST' },
                                    { id: 'igst', label: 'IGST' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() =>
                                      setInvoice((prev) => ({
                                        ...prev,
                                        gstMode: opt.id,
                                        showAmountInWords:
                                          opt.id !== 'single' ? true : prev.showAmountInWords,
                                      }))
                                    }
                                    className={`px-2 py-1 rounded font-semibold cursor-pointer transition-colors ${
                                      (invoice.gstMode || 'single') === opt.id
                                        ? 'bg-[var(--primary)] text-white'
                                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-semibold text-[var(--foreground)]">
                                Place of Supply (Optional)
                              </label>
                              <input
                                type="text"
                                value={invoice.placeOfSupply || ''}
                                placeholder="e.g., Telangana (36)"
                                maxLength={80}
                                onChange={(e) =>
                                  setInvoice((prev) => ({
                                    ...prev,
                                    placeOfSupply: e.target.value,
                                  }))
                                }
                                className={inputClass}
                              />
                            </div>
                          </div>
                        )}

                        <label className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] cursor-pointer text-xs">
                          <span className="font-medium text-[var(--foreground)]">
                            Show Amount in Words (Indian format — Lakhs / Crores)
                          </span>
                          <input
                            type="checkbox"
                            checked={Boolean(invoice.showAmountInWords)}
                            onChange={(e) =>
                              setInvoice((prev) => ({
                                ...prev,
                                showAmountInWords: e.target.checked,
                              }))
                            }
                            className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                          />
                        </label>
                      </div>

                      {/* Quick Totals Summary Strip */}
                      <div className="p-3.5 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)] space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[var(--muted-foreground)]">
                            Calculated Total Due
                          </span>
                          <span
                            className="font-mono text-base font-extrabold tabular-nums"
                            style={{ color: themeHex }}
                          >
                            {invoice.currency}
                            {grandTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                        {invoice.showAmountInWords && (
                          <p className="text-[11px] text-[var(--muted-foreground)] leading-snug">
                            <strong className="text-[var(--foreground)]">In words:</strong>{' '}
                            {formatAmountInWords(grandTotal, invoice.currency)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* CUSTOMIZE PANEL */
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 sm:p-6 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[var(--primary)]" />
                  <div>
                    <h2 className="text-sm font-bold text-[var(--foreground)]">
                      Customize Invoice Appearance
                    </h2>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Adjust header accent color, template layout, and sections
                    </p>
                  </div>
                </div>

                {/* Theme Swatches */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>Brand Theme Color</label>
                    {!planEntitlements.customColorsAllowed && (
                      <button
                        type="button"
                        onClick={() => onOpenUpgrade?.('pro')}
                        className="text-[10.5px] font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Custom colors on Pro</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {THEME_SWATCHES.map((swatch, idx) => {
                      const active = themeHex.toLowerCase() === swatch.hex.toLowerCase();
                      const locked = !planEntitlements.customColorsAllowed && idx > 0;
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => {
                            if (locked && onOpenUpgrade) {
                              showToast('Custom brand colors are included in Pro.');
                              onOpenUpgrade('pro');
                              return;
                            }
                            setInvoice((prev) => ({ ...prev, themeColor: swatch.hex }));
                          }}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--foreground)]'
                              : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span>{swatch.name}</span>
                          {locked && <Lock className="w-3 h-3 opacity-60" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2.5 pt-1">
                    <input
                      type="color"
                      value={themeHex}
                      disabled={!planEntitlements.customColorsAllowed}
                      onChange={(e) =>
                        setInvoice((prev) => ({ ...prev, themeColor: e.target.value }))
                      }
                      className="w-9 h-9 rounded-lg border border-[var(--border)] cursor-pointer bg-transparent p-0.5 disabled:opacity-50"
                    />
                    <input
                      type="text"
                      value={themeHex}
                      disabled={!planEntitlements.customColorsAllowed}
                      onChange={(e) =>
                        setInvoice((prev) => ({ ...prev, themeColor: e.target.value }))
                      }
                      className={`${inputClass} max-w-[140px] font-mono uppercase disabled:opacity-50`}
                    />
                  </div>
                </div>

                {/* Template Style Selector */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className={labelClass}>Template Layout</label>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      6 styles · 3 premium
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {INVOICE_TEMPLATE_STYLES.map((tplMeta) => {
                      const tpl = tplMeta.id;
                      const active = templateStyle === tpl;
                      const locked = !planEntitlements.allowedTemplates.includes(tpl);
                      return (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => {
                            if (locked && onOpenUpgrade) {
                              showToast(`${tpl} layout unlocks on Pro & Business plans.`);
                              onOpenUpgrade('pro');
                              return;
                            }
                            setInvoice((prev) => ({ ...prev, templateStyle: tpl }));
                            void trackEvent('template_changed', { template: tpl });
                          }}
                          className={`group p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
                            active
                              ? 'border-[var(--primary)] bg-[var(--accent)] ring-1 ring-[var(--primary)]/25 text-[var(--foreground)]'
                              : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--foreground)]/30 hover:text-[var(--foreground)]'
                          }`}
                        >
                          <TemplateStyleMiniThumb
                            styleId={tpl}
                            accentHex={themeHex}
                            compact
                          />
                          <div className="px-0.5">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold text-[var(--foreground)]">
                              <span className="truncate">{tplMeta.label}</span>
                              {locked ? (
                                <Lock className="w-3 h-3 text-[var(--primary)] shrink-0" />
                              ) : tplMeta.category === 'Premium' ? (
                                <span className="text-[8.5px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 shrink-0">
                                  Premium
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5 truncate">
                              {tplMeta.shortDesc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Toggle Payment Box */}
                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[var(--foreground)]">
                      Show Bank Wire & UPI QR Box
                    </div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">
                      Include remittance & scannable QR on preview and exports
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setInvoice((prev) => ({
                        ...prev,
                        showBankDetails: prev.showBankDetails === false ? true : false,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
                      invoice.showBankDetails !== false
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                        : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)]'
                    }`}
                  >
                    {invoice.showBankDetails !== false ? 'Visible' : 'Hidden'}
                  </button>
                </div>

                {/* Plan-Enforced PDF Watermark Status */}
                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[var(--foreground)] flex items-center gap-1.5">
                      <span>PDF Watermark Policy</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">
                      {enforceWatermark
                        ? `Small "${watermarkText}" footer appears on Free PDFs — upgrade to Pro/Business to remove.`
                        : 'Clean, watermark-free PDFs enabled on your current plan.'}
                    </div>
                  </div>
                  {enforceWatermark ? (
                    <button
                      type="button"
                      onClick={() => onOpenUpgrade?.('pro')}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-[var(--primary)]/30 bg-[var(--accent)] text-[var(--primary)] cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Remove on Pro
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white shrink-0">
                      Watermark-Free
                    </span>
                  )}
                </div>

                {/* Quick Invoice Actions */}
                <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenEmail(invoice)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span>Email Client</span>
                    </button>

                    {allowUpiQr && (
                      <button
                        type="button"
                        onClick={() => setUpiModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[var(--primary)]" />
                        <span>UPI QR Modal</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteInvoice(invoice.id || invoice.invoiceNumber)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-500/10 border border-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Invoice</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Export Action Bar & Live Preview Sheet */}
          <div className={`lg:col-span-6 lg:sticky lg:top-20 space-y-3 ${mobilePane === 'preview' ? 'block' : 'hidden'} lg:block`}>
            {/* Top Export Toolbar */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-1.5 shadow-xs flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {downloadingPdf ? (
                    <Clock className="w-3.5 h-3.5 animate-spin text-[var(--primary)]" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                  )}
                  <span>{downloadingPdf ? 'PDF...' : 'PDF'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={downloadingPng}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {downloadingPng ? (
                    <Clock className="w-3.5 h-3.5 animate-spin text-[var(--primary)]" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-[var(--primary)]" />
                  )}
                  <span>{downloadingPng ? 'PNG...' : 'PNG'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span>Print</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--background)] hover:bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  )}
                  <span>{copiedLink ? 'Copied' : 'Share'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenEmail(invoice)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Email invoice to client"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Email</span>
                </button>

                {onPayInvoiceRazorpay && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!planEntitlements.razorpayCheckoutAllowed && onOpenUpgrade) {
                        showToast('Online Razorpay invoice checkout requires the Business plan.');
                        onOpenUpgrade('business');
                        return;
                      }
                      onPayInvoiceRazorpay(invoice);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#111116] hover:bg-[#23232e] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title={
                      planEntitlements.razorpayCheckoutAllowed
                        ? 'Collect online payment via Razorpay Checkout'
                        : 'Unlock Razorpay invoice checkout on Business plan'
                    }
                  >
                    {!planEntitlements.razorpayCheckoutAllowed ? (
                      <Lock className="w-3 h-3 text-amber-400" />
                    ) : (
                      <CreditCard className="w-3.5 h-3.5 text-orange-400" />
                    )}
                    <span>Pay Online</span>
                  </button>
                )}

                {allowUpiQr && invoice.bankDetails?.upiId && (
                  <button
                    type="button"
                    onClick={() => setUpiModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title="Open UPI QR Checkout"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pay UPI</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Invoice Document Card (Always crisp white paper surface) */}
            <div
              ref={printableCardRef}
              id="invoice-printable-card"
              className={`bg-white text-slate-900 rounded-xl shadow-lg overflow-hidden print-invoice-modal ${
                templateStyle === 'Editorial'
                  ? 'border border-[#E5DFD5]'
                  : 'border border-slate-200'
              }`}
            >
              {/* Header Variants: Executive / Editorial / Obsidian / Modern / Classic / Minimal */}
              {templateStyle === 'Executive' ? (
                <>
                  <div
                    className="px-6 sm:px-8 py-6 sm:py-7 bg-[#0F172A] text-white flex flex-wrap items-start justify-between gap-4"
                    style={{ borderBottom: `3px solid ${themeHex}` }}
                  >
                    <div className="flex items-start gap-3.5 min-w-0 max-w-md">
                      {invoice.businessLogoUrl ? (
                        <div className="w-12 h-12 rounded-md bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={invoice.businessLogoUrl}
                            alt="Business Logo"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-11 h-11 rounded-md font-extrabold text-lg flex items-center justify-center shrink-0 border"
                          style={{
                            borderColor: themeHex,
                            color: '#FFFFFF',
                            backgroundColor: 'rgba(255,255,255,0.06)',
                          }}
                        >
                          {invoice.businessLogoLetter || brand.logoLetter || 'I'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight text-white truncate">
                          {invoice.businessName || brand.brandName || 'Your Business'}
                        </div>
                        {senderMetaItems.length > 0 && (
                          <p className="text-[11px] mt-1 leading-relaxed text-slate-300 break-words">
                            {senderMetaItems.join(' • ')}
                          </p>
                        )}
                        {invoice.gstNumber && (
                          <p className="text-[10.5px] font-mono mt-0.5 text-slate-400">
                            GSTIN / TAX ID: {invoice.gstNumber}
                          </p>
                        )}
                        {invoice.businessAddress && (
                          <p className="text-[11px] mt-1 whitespace-pre-line leading-snug text-slate-400">
                            {invoice.businessAddress}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className="text-[10px] font-extrabold uppercase tracking-[0.22em]"
                        style={{ color: themeHex }}
                      >
                        TAX INVOICE
                      </div>
                      <div className="font-mono text-lg sm:text-xl font-bold text-white mt-1 tabular-nums">
                        {invoice.invoiceNumber}
                      </div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 mt-1">
                        Status: <span className="text-white">{invoice.status}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50 border-b border-slate-200 text-xs">
                    <div className="px-5 py-3">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Issue Date
                      </div>
                      <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                        {invoice.issueDate}
                      </div>
                    </div>
                    <div className="px-5 py-3">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Due Date
                      </div>
                      <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                        {invoice.dueDate}
                      </div>
                    </div>
                    <div className="px-5 py-3">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        {invoice.placeOfSupply ? 'Place of Supply' : 'Currency'}
                      </div>
                      <div className="font-semibold text-slate-900 mt-0.5 truncate">
                        {invoice.placeOfSupply || invoice.currency}
                      </div>
                    </div>
                    <div className="px-5 py-3 sm:text-right">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Total Amount
                      </div>
                      <div className="font-mono font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                        {invoice.currency}
                        {grandTotal.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </>
              ) : templateStyle === 'Editorial' ? (
                <div className="px-6 sm:px-9 pt-8 pb-6 bg-[#FAF7F2] border-b border-[#D6CFC2]">
                  <div className="pb-5 border-b border-[#D6CFC2] flex flex-wrap items-end justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 max-w-md">
                      {invoice.businessLogoUrl && (
                        <div className="w-11 h-11 rounded-sm bg-white border border-[#E5DFD5] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={invoice.businessLogoUrl}
                            alt="Business Logo"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div
                          className="text-xl sm:text-2xl font-semibold text-[#1C1917] tracking-tight leading-tight"
                          style={{ fontFamily: "'Lora', Georgia, serif" }}
                        >
                          {invoice.businessName || brand.brandName || 'Your Business'}
                        </div>
                        {senderMetaItems.length > 0 && (
                          <p className="text-[11px] text-[#78716C] mt-1.5 leading-relaxed">
                            {senderMetaItems.join('  ·  ')}
                          </p>
                        )}
                        {invoice.gstNumber && (
                          <p className="text-[10.5px] font-mono text-[#78716C] mt-0.5">
                            GST / Tax No: {invoice.gstNumber}
                          </p>
                        )}
                        {invoice.businessAddress && (
                          <p className="text-[11px] text-[#78716C] mt-1 whitespace-pre-line leading-snug">
                            {invoice.businessAddress}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className="text-2xl sm:text-3xl italic font-medium leading-none"
                        style={{
                          fontFamily: "'Lora', Georgia, serif",
                          color: themeHex,
                        }}
                      >
                        Invoice
                      </div>
                      <div className="font-mono text-xs tracking-[0.08em] text-[#44403C] mt-2 tabular-nums">
                        NO. {invoice.invoiceNumber}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-[#78716C] mt-1">
                        {invoice.status}
                      </div>
                    </div>
                  </div>
                </div>
              ) : templateStyle === 'Obsidian' ? (
                <>
                  <div className="px-6 sm:px-8 py-6 sm:py-7 bg-[#111827] text-white flex flex-wrap items-center justify-between gap-5">
                    <div className="flex items-start gap-3.5 min-w-0 max-w-md">
                      {invoice.businessLogoUrl ? (
                        <div className="w-12 h-12 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={invoice.businessLogoUrl}
                            alt="Business Logo"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-11 h-11 rounded-lg font-extrabold text-lg flex items-center justify-center shrink-0 text-white"
                          style={{ backgroundColor: themeHex }}
                        >
                          {invoice.businessLogoLetter || brand.logoLetter || 'I'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight text-white truncate">
                          {invoice.businessName || brand.brandName || 'Your Business'}
                        </div>
                        {senderMetaItems.length > 0 && (
                          <p className="text-[11px] mt-1 leading-relaxed text-slate-300 break-words">
                            {senderMetaItems.join(' • ')}
                          </p>
                        )}
                        {invoice.gstNumber && (
                          <p className="text-[10.5px] font-mono mt-0.5 text-slate-400">
                            GST/VAT: {invoice.gstNumber}
                          </p>
                        )}
                        {invoice.businessAddress && (
                          <p className="text-[11px] mt-1 whitespace-pre-line leading-snug text-slate-400">
                            {invoice.businessAddress}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.06] border border-white/15 px-4 sm:px-5 py-3 sm:py-3.5 text-left sm:text-right shrink-0 w-full sm:w-auto sm:min-w-[170px]">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        Amount Due
                      </div>
                      <div className="font-mono text-xl sm:text-2xl font-extrabold text-white mt-0.5 tabular-nums leading-tight">
                        {invoice.currency}
                        {grandTotal.toLocaleString('en-IN')}
                      </div>
                      <div className="flex items-center justify-end gap-2 mt-1.5 text-[10px] font-semibold uppercase tracking-wider">
                        <span style={{ color: themeHex }}>{invoice.status}</span>
                        <span className="text-slate-600">·</span>
                        <span className="font-mono text-slate-300">{invoice.invoiceNumber}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-white text-xs">
                    <div className="px-5 py-2.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Invoice No.
                      </div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5 tabular-nums">
                        {invoice.invoiceNumber}
                      </div>
                    </div>
                    <div className="px-5 py-2.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Issue Date
                      </div>
                      <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                        {invoice.issueDate}
                      </div>
                    </div>
                    <div className="px-5 py-2.5">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Due Date
                      </div>
                      <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                        {invoice.dueDate}
                      </div>
                    </div>
                    <div className="px-5 py-2.5 sm:text-right">
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Status
                      </div>
                      <div
                        className="font-bold uppercase tracking-wider text-[11px] mt-0.5"
                        style={{
                          color:
                            invoice.status === 'Paid'
                              ? '#047857'
                              : invoice.status === 'Overdue'
                              ? '#BE123C'
                              : invoice.status === 'Sent'
                              ? '#1D4ED8'
                              : '#475569',
                        }}
                      >
                        {invoice.status}
                      </div>
                    </div>
                  </div>
                </>
              ) : templateStyle === 'Modern' ? (
                <div
                  className="px-6 sm:px-8 py-6 sm:py-7 flex flex-wrap items-start justify-between gap-4"
                  style={{ backgroundColor: themeHex, color: bannerTextColor }}
                >
                  <div className="flex items-start gap-3.5 min-w-0 max-w-md">
                    {invoice.businessLogoUrl ? (
                      <div className="w-12 h-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                        <img
                          src={invoice.businessLogoUrl}
                          alt="Business Logo"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-11 h-11 rounded-lg font-extrabold text-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.2)',
                          color: bannerTextColor,
                          border: '1px solid rgba(255,255,255,0.3)',
                        }}
                      >
                        {invoice.businessLogoLetter || brand.logoLetter || 'I'}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div
                        className="text-lg sm:text-xl font-extrabold leading-tight truncate"
                        style={{ color: bannerTextColor }}
                      >
                        {invoice.businessName || brand.brandName || 'Your Business'}
                      </div>
                      {senderMetaItems.length > 0 && (
                        <p
                          className="text-[11px] mt-1 leading-relaxed break-words"
                          style={{ color: bannerMutedColor }}
                        >
                          {senderMetaItems.join(' • ')}
                        </p>
                      )}
                      {invoice.gstNumber && (
                        <p
                          className="text-[10.5px] font-mono mt-0.5"
                          style={{ color: bannerMutedColor }}
                        >
                          GST/VAT: {invoice.gstNumber}
                        </p>
                      )}
                      {invoice.businessAddress && (
                        <p
                          className="text-[11px] mt-1 whitespace-pre-line leading-snug"
                          style={{ color: bannerMutedColor }}
                        >
                          {invoice.businessAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className="text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: bannerMutedColor }}
                    >
                      INVOICE
                    </div>
                    <div
                      className="font-mono text-base sm:text-lg font-extrabold mt-0.5 tabular-nums"
                      style={{ color: bannerTextColor }}
                    >
                      {invoice.invoiceNumber}
                    </div>
                    <span
                      className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        invoice.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : invoice.status === 'Sent'
                          ? 'bg-blue-50 text-blue-700'
                          : invoice.status === 'Overdue'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-white/90 text-slate-800'
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  className="px-6 sm:px-8 pt-6 pb-5 flex flex-wrap items-start justify-between gap-4"
                  style={{
                    borderBottom:
                      templateStyle === 'Classic'
                        ? `2px solid ${themeHex}`
                        : '1px solid #E2E8F0',
                  }}
                >
                  <div className="flex items-start gap-3.5 min-w-0 max-w-md">
                    {invoice.businessLogoUrl ? (
                      <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                        <img
                          src={invoice.businessLogoUrl}
                          alt="Business Logo"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-10 h-10 rounded-lg font-extrabold text-base flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: themeHex }}
                      >
                        {invoice.businessLogoLetter || brand.logoLetter || 'I'}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="text-lg font-extrabold text-slate-900 leading-tight">
                        {invoice.businessName || brand.brandName || 'Your Business'}
                      </div>
                      {senderMetaItems.length > 0 && (
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {senderMetaItems.join(' • ')}
                        </p>
                      )}
                      {invoice.gstNumber && (
                        <p className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                          GST/VAT: {invoice.gstNumber}
                        </p>
                      )}
                      {invoice.businessAddress && (
                        <p className="text-[11px] text-slate-500 mt-0.5 whitespace-pre-line">
                          {invoice.businessAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className="text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: themeHex }}
                    >
                      INVOICE
                    </div>
                    <div className="font-mono text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {invoice.invoiceNumber}
                    </div>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        invoice.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : invoice.status === 'Sent'
                          ? 'bg-blue-50 text-blue-700'
                          : invoice.status === 'Overdue'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </div>
                </div>
              )}

              {/* Document Body */}
              <div
                className={`${
                  templateStyle === 'Editorial' ? 'p-6 sm:p-9' : 'p-6 sm:p-8'
                } space-y-6`}
              >
                {/* Bill To + Dates */}
                <div
                  className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b ${
                    templateStyle === 'Editorial' ? 'border-[#E5DFD5]' : 'border-slate-100'
                  }`}
                >
                  <div className="space-y-0.5 text-xs">
                    <div
                      className={`text-[10px] font-extrabold uppercase ${
                        templateStyle === 'Editorial' ? 'tracking-[0.18em] text-[#78716C]' : 'tracking-[0.08em]'
                      }`}
                      style={
                        templateStyle === 'Editorial'
                          ? undefined
                          : templateStyle === 'Executive' || templateStyle === 'Obsidian'
                          ? { color: '#64748B' }
                          : { color: themeHex }
                      }
                    >
                      {templateStyle === 'Editorial' ? 'Billed To' : 'BILL TO'}
                    </div>
                    <div
                      className={`${
                        templateStyle === 'Editorial'
                          ? 'text-base font-semibold text-[#1C1917]'
                          : 'text-sm font-bold text-slate-900'
                      } pt-0.5`}
                      style={
                        templateStyle === 'Editorial'
                          ? { fontFamily: "'Lora', Georgia, serif" }
                          : undefined
                      }
                    >
                      {invoice.clientName || 'Customer Name'}
                    </div>
                    {invoice.clientEmail && (
                      <div className="text-slate-600">{invoice.clientEmail}</div>
                    )}
                    {invoice.clientPhone && (
                      <div className="text-slate-500">{invoice.clientPhone}</div>
                    )}
                    {invoice.clientGst && (
                      <div className="text-[11px] font-mono text-slate-500">
                        GST/VAT: {invoice.clientGst}
                      </div>
                    )}
                    {invoice.clientAddress && (
                      <div className="text-slate-500 whitespace-pre-line pt-0.5">
                        {invoice.clientAddress}
                      </div>
                    )}
                    {invoice.placeOfSupply && templateStyle !== 'Executive' && (
                      <div className="text-[11px] font-semibold text-slate-600 pt-1">
                        Place of Supply: {invoice.placeOfSupply}
                      </div>
                    )}
                  </div>

                  {templateStyle !== 'Executive' && templateStyle !== 'Obsidian' && (
                    <div className="flex items-center gap-6 text-xs sm:text-right shrink-0">
                      <div>
                        <div
                          className={`text-[10px] font-bold uppercase ${
                            templateStyle === 'Editorial'
                              ? 'tracking-[0.16em] text-[#78716C]'
                              : 'tracking-wider text-slate-400'
                          }`}
                        >
                          {templateStyle === 'Editorial' ? 'Issued' : 'ISSUE DATE'}
                        </div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                          {invoice.issueDate}
                        </div>
                      </div>
                      <div>
                        <div
                          className={`text-[10px] font-bold uppercase ${
                            templateStyle === 'Editorial'
                              ? 'tracking-[0.16em] text-[#78716C]'
                              : 'tracking-wider text-slate-400'
                          }`}
                        >
                          {templateStyle === 'Editorial' ? 'Payment Due' : 'DUE DATE'}
                        </div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                          {invoice.dueDate}
                        </div>
                      </div>
                    </div>
                  )}
                  {(templateStyle === 'Executive' || templateStyle === 'Obsidian') &&
                    invoice.placeOfSupply && (
                      <div className="text-xs sm:text-right shrink-0">
                        <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                          Place of Supply
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {invoice.placeOfSupply}
                        </div>
                      </div>
                    )}
                </div>

                {/* Line Items Table (# | DESCRIPTION | [HSN/SAC] | QTY | RATE | AMOUNT) */}
                {(() => {
                  const hasHsnColumn =
                    allowHsnSac && invoice.items.some((i) => Boolean(i.hsnCode?.trim()));
                  const isExec = templateStyle === 'Executive';
                  const isEdit = templateStyle === 'Editorial';
                  const isObs = templateStyle === 'Obsidian';
                  return (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          {isExec ? (
                            <tr className="bg-[#0F172A] text-white text-[10px] font-bold uppercase tracking-[0.12em]">
                              <th className="py-2.5 pl-3 pr-2 w-9">#</th>
                              <th className="py-2.5 px-2">DESCRIPTION</th>
                              {hasHsnColumn && <th className="py-2.5 px-2 w-24">HSN/SAC</th>}
                              <th className="py-2.5 px-2 text-center w-14">QTY</th>
                              <th className="py-2.5 px-2 text-right w-24">RATE</th>
                              <th className="py-2.5 pl-2 pr-3 text-right w-28">AMOUNT</th>
                            </tr>
                          ) : isObs ? (
                            <tr className="bg-slate-100 text-slate-700 text-[10px] font-extrabold uppercase tracking-[0.1em]">
                              <th className="py-2.5 pl-3 pr-2 w-9 rounded-l-md">#</th>
                              <th className="py-2.5 px-2">DESCRIPTION</th>
                              {hasHsnColumn && <th className="py-2.5 px-2 w-24">HSN/SAC</th>}
                              <th className="py-2.5 px-2 text-center w-14">QTY</th>
                              <th className="py-2.5 px-2 text-right w-24">RATE</th>
                              <th className="py-2.5 pl-2 pr-3 text-right w-28 rounded-r-md">AMOUNT</th>
                            </tr>
                          ) : isEdit ? (
                            <tr className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C] border-y border-[#D6CFC2]">
                              <th className="py-2.5 pr-2 w-8">#</th>
                              <th className="py-2.5 px-2">Description</th>
                              {hasHsnColumn && <th className="py-2.5 px-2 w-24">HSN/SAC</th>}
                              <th className="py-2.5 px-2 text-center w-14">Qty</th>
                              <th className="py-2.5 px-2 text-right w-24">Rate</th>
                              <th className="py-2.5 pl-2 text-right w-28">Amount</th>
                            </tr>
                          ) : (
                            <tr
                              className="text-[10px] font-extrabold uppercase tracking-wider"
                              style={{
                                color: themeHex,
                                borderBottom: `2px solid ${themeHex}`,
                              }}
                            >
                              <th className="py-2.5 pr-2 w-8">#</th>
                              <th className="py-2.5 px-2">DESCRIPTION</th>
                              {hasHsnColumn && <th className="py-2.5 px-2 w-24">HSN/SAC</th>}
                              <th className="py-2.5 px-2 text-center w-14">QTY</th>
                              <th className="py-2.5 px-2 text-right w-24">RATE</th>
                              <th className="py-2.5 pl-2 text-right w-28">AMOUNT</th>
                            </tr>
                          )}
                        </thead>
                        <tbody
                          className={
                            isEdit ? 'divide-y divide-[#EFEAE1]' : 'divide-y divide-slate-100'
                          }
                        >
                          {invoice.items.map((item, idx) => (
                            <tr key={item.id}>
                              <td
                                className={`py-3 ${
                                  isExec || isObs ? 'pl-3 pr-2' : 'pr-2'
                                } font-mono text-[11px] text-slate-400 tabular-nums`}
                              >
                                {idx + 1}
                              </td>
                              <td
                                className={`py-3 px-2 font-semibold ${
                                  isEdit ? 'text-[#1C1917]' : 'text-slate-900'
                                }`}
                              >
                                {item.description || 'Deliverable'}
                              </td>
                              {hasHsnColumn && (
                                <td className="py-3 px-2 font-mono text-[11px] text-slate-500">
                                  {item.hsnCode?.trim() || '—'}
                                </td>
                              )}
                              <td className="py-3 px-2 text-center text-slate-600 tabular-nums">
                                {item.quantity}
                              </td>
                              <td className="py-3 px-2 text-right font-mono text-slate-700 tabular-nums">
                                {invoice.currency}
                                {item.rate.toLocaleString('en-IN')}
                              </td>
                              <td
                                className={`py-3 ${
                                  isExec || isObs ? 'pl-2 pr-3' : 'pl-2'
                                } text-right font-mono font-bold ${
                                  isEdit ? 'text-[#1C1917]' : 'text-slate-900'
                                } tabular-nums`}
                              >
                                {invoice.currency}
                                {(item.quantity * item.rate).toLocaleString('en-IN')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}

                {/* Totals Breakdown */}
                <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
                  {templateStyle === 'Executive' ? (
                    <div className="hidden sm:block text-left pb-1">
                      <div className="w-40 border-b border-slate-300 mb-1.5" />
                      <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        Authorized Signatory
                      </div>
                      <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                        {invoice.ownerName || invoice.businessName || brand.brandName}
                      </div>
                    </div>
                  ) : (
                    <div />
                  )}

                  <div className="w-full sm:w-76 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {invoice.currency}
                        {subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {discountValue > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span>
                          Discount {discountType === 'percentage' ? `(-${rawDiscount}%)` : ''}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          -{invoice.currency}
                          {discountValue.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    {discountValue > 0 && taxRate > 0 && (
                      <div className="flex justify-between text-[11px] text-slate-500 border-t border-dashed border-slate-200 pt-1">
                        <span>Net Taxable Base</span>
                        <span className="font-mono tabular-nums">
                          {invoice.currency}
                          {taxableAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    {taxRate > 0 && isTaxDeduct && (
                      <div className="flex justify-between text-rose-600">
                        <span>{`Tax Deduction (TDS -${taxRate}%)`}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          -{invoice.currency}
                          {taxAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    {taxRate > 0 && !isTaxDeduct && invoice.gstMode === 'cgst_sgst' && (
                      <>
                        <div className="flex justify-between text-slate-500">
                          <span>{`CGST (+${taxRate / 2}%)`}</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            +{invoice.currency}
                            {(taxAmount / 2).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>{`SGST (+${taxRate / 2}%)`}</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            +{invoice.currency}
                            {(taxAmount / 2).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </>
                    )}

                    {taxRate > 0 && !isTaxDeduct && invoice.gstMode === 'igst' && (
                      <div className="flex justify-between text-slate-500">
                        <span>{`IGST (+${taxRate}%)`}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          +{invoice.currency}
                          {taxAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    {taxRate > 0 &&
                      !isTaxDeduct &&
                      invoice.gstMode !== 'cgst_sgst' &&
                      invoice.gstMode !== 'igst' && (
                        <div className="flex justify-between text-slate-500">
                          <span>{`Tax (+${taxRate}%)`}</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            +{invoice.currency}
                            {taxAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                    {templateStyle === 'Executive' ? (
                      <div className="mt-2 px-4 py-3 bg-[#0F172A] text-white rounded-md flex justify-between items-baseline">
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-300">
                          Total Due
                        </span>
                        <span className="font-mono text-lg font-extrabold text-white tabular-nums">
                          {invoice.currency}
                          {grandTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ) : templateStyle === 'Editorial' ? (
                      <div className="mt-2 py-2.5 border-y-2 border-[#1C1917] flex justify-between items-baseline">
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#57534E]">
                          Total Due
                        </span>
                        <span
                          className="text-xl font-bold text-[#1C1917] tabular-nums"
                          style={{ fontFamily: "'Lora', Georgia, serif" }}
                        >
                          {invoice.currency}
                          {grandTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ) : templateStyle === 'Obsidian' ? (
                      <div className="mt-2 px-4 py-2.5 border-2 border-[#111827] rounded-lg flex justify-between items-baseline bg-slate-50/70">
                        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#111827]">
                          Total Payable
                        </span>
                        <span
                          className="font-mono text-lg font-extrabold tabular-nums"
                          style={{ color: themeHex }}
                        >
                          {invoice.currency}
                          {grandTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="h-px bg-slate-200 my-1.5" />
                        <div className="flex justify-between items-baseline text-sm font-bold text-slate-900">
                          <span>Total Due</span>
                          <span
                            className="font-mono text-lg font-extrabold tabular-nums"
                            style={{ color: themeHex }}
                          >
                            {invoice.currency}
                            {grandTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {invoice.showAmountInWords && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-[11px] ${
                      templateStyle === 'Editorial'
                        ? 'bg-[#FAF7F2] border border-[#E5DFD5] text-[#44403C]'
                        : 'bg-slate-50 border border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Amount in Words
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatAmountInWords(grandTotal, invoice.currency)}
                    </span>
                  </div>
                )}

                {/* Bank Wire & Scannable UPI QR Card */}
                {hasBankSection && invoice.bankDetails && (
                  <div
                    className={`rounded-xl p-4 text-xs space-y-3 border ${
                      templateStyle === 'Editorial'
                        ? 'bg-[#FAF7F2] border-[#D6CFC2]'
                        : templateStyle === 'Executive' || templateStyle === 'Obsidian'
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-orange-50/50 border-orange-200/80'
                    }`}
                  >
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b ${
                        templateStyle === 'Editorial'
                          ? 'border-[#E5DFD5]'
                          : templateStyle === 'Executive' || templateStyle === 'Obsidian'
                          ? 'border-slate-200'
                          : 'border-orange-200/60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center ${
                            templateStyle === 'Executive' || templateStyle === 'Obsidian'
                              ? 'bg-[#0F172A] text-white'
                              : templateStyle === 'Editorial'
                              ? 'bg-[#E5DFD5] text-[#44403C]'
                              : 'bg-orange-500/15 text-orange-600'
                          }`}
                        >
                          <Landmark className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div
                            className={`uppercase text-[10px] tracking-wider font-extrabold ${
                              templateStyle === 'Executive' || templateStyle === 'Obsidian'
                                ? 'text-[#0F172A]'
                                : templateStyle === 'Editorial'
                                ? 'text-[#44403C]'
                                : 'text-orange-800'
                            }`}
                          >
                            Payment & Bank Wire Details
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Wire transfer or instant 0% fee UPI scan
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {allowUpiQr && invoice.bankDetails.upiId && (
                          <button
                            type="button"
                            onClick={() => setUpiModalOpen(true)}
                            className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-lg text-white cursor-pointer ${
                              templateStyle === 'Executive' || templateStyle === 'Obsidian'
                                ? 'bg-[#0F172A] hover:bg-slate-800'
                                : templateStyle === 'Editorial'
                                ? 'bg-[#1C1917] hover:bg-[#44403C]'
                                : 'bg-orange-600 hover:bg-orange-700'
                            }`}
                          >
                            <QrCode className="w-3 h-3" />
                            <span>Pay via UPI</span>
                          </button>
                        )}
                        {invoice.bankDetails.accountNumber && (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(
                                invoice.bankDetails?.accountNumber || ''
                              );
                              showToast('Account number copied!');
                            }}
                            className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-1 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy A/C</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {invoice.bankDetails.bankName && (
                          <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold block">
                              Bank Name
                            </span>
                            <span className="font-semibold text-slate-900">
                              {invoice.bankDetails.bankName}
                            </span>
                          </div>
                        )}
                        {invoice.bankDetails.accountName && (
                          <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold block">
                              Beneficiary
                            </span>
                            <span className="font-semibold text-slate-900">
                              {invoice.bankDetails.accountName}
                            </span>
                          </div>
                        )}
                        {invoice.bankDetails.accountNumber && (
                          <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold block">
                              Account Number
                            </span>
                            <span className="font-mono font-bold text-slate-900 tabular-nums">
                              {invoice.bankDetails.accountNumber}
                            </span>
                          </div>
                        )}
                        {invoice.bankDetails.routingCode && (
                          <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold block">
                              IFSC / Routing
                            </span>
                            <span className="font-mono font-semibold text-slate-900">
                              {invoice.bankDetails.routingCode}
                            </span>
                          </div>
                        )}
                        {invoice.bankDetails.iban && (
                          <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold block">
                              IBAN
                            </span>
                            <span className="font-mono font-semibold text-slate-900 text-[11px]">
                              {invoice.bankDetails.iban}
                            </span>
                          </div>
                        )}
                        {allowUpiQr && invoice.bankDetails.upiId && (
                          <div className="bg-white p-2 rounded-lg border border-slate-200">
                            <span
                              className="text-[9px] uppercase font-bold block"
                              style={{ color: themeHex }}
                            >
                              UPI ID (VPA)
                            </span>
                            <span
                              className="font-mono font-bold"
                              style={{ color: themeHex }}
                            >
                              {invoice.bankDetails.upiId}
                            </span>
                          </div>
                        )}
                      </div>

                      {allowUpiQr && upiQrDataUrl && (
                        <button
                          type="button"
                          onClick={() => setUpiModalOpen(true)}
                          className="flex flex-col items-center p-2.5 bg-white border border-slate-300 hover:border-slate-500 rounded-xl shadow-xs cursor-pointer transition-colors shrink-0"
                          title="Click to open interactive UPI payment modal"
                        >
                          <img
                            src={upiQrDataUrl}
                            alt="Scan to pay via UPI"
                            className="w-24 h-24 object-contain rounded"
                          />
                          <span
                            className="text-[9px] font-black uppercase tracking-wider mt-1.5"
                            style={{ color: themeHex }}
                          >
                            SCAN TO PAY
                          </span>
                          <span className="text-[9.5px] font-mono font-bold text-slate-800 mt-0.5 tabular-nums">
                            {invoice.currency}
                            {grandTotal.toLocaleString()}
                          </span>
                        </button>
                      )}
                    </div>

                    {invoice.bankDetails.paymentInstructions && (
                      <div className="text-[10.5px] text-slate-600 pt-1">
                        <strong className="text-slate-800">Note:</strong>{' '}
                        {invoice.bankDetails.paymentInstructions}
                      </div>
                    )}
                  </div>
                )}

                {/* Notes & Terms */}
                {invoice.notes && (
                  <div
                    className={`rounded-lg p-3.5 text-xs space-y-1 border ${
                      templateStyle === 'Editorial'
                        ? 'bg-[#FAF7F2] border-[#E5DFD5]'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Notes & Terms
                    </div>
                    <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                      {invoice.notes}
                    </p>
                  </div>
                )}

                {/* Free Plan Bottom Watermark (Free PDFs only; hidden on Pro & Business) */}
                {enforceWatermark && (
                  <div className="text-center pt-3 border-t border-slate-100 text-[10px] text-slate-400">
                    {watermarkText}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Slim Mobile Sticky Bottom Action Bar (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--card)]/95 backdrop-blur-md border-t border-[var(--border)] px-3 pt-2 pb-safe">
        <div className="flex items-center gap-2 pb-2">
          <button
            type="button"
            onClick={() => {
              const next = mobilePane === 'edit' ? 'preview' : 'edit';
              setMobilePane(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-bold text-[var(--foreground)] cursor-pointer whitespace-nowrap"
          >
            {mobilePane === 'edit' ? (
              <>
                <Eye className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Preview</span>
              </>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Edit Form</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={savingDraft}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-bold text-[var(--foreground)] cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
            <span>{savingDraft ? 'Saving' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {downloadingPdf ? (
              <Clock className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            <span>{downloadingPdf ? 'PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* UPI Payment Modal */}
      <UpiPaymentModal
        isOpen={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        upiId={invoice.bankDetails?.upiId || ''}
        payeeName={invoice.businessName || brand.brandName}
        amount={grandTotal}
        currency={invoice.currency}
        invoiceNumber={invoice.invoiceNumber}
        onUpdateUpiId={(newUpiId) => {
          const updated: InvoiceData = {
            ...invoice,
            bankDetails: {
              ...(invoice.bankDetails || {}),
              upiId: newUpiId,
            },
          };
          setInvoice(updated);
          onSaveInvoice(updated);
          showToast(`UPI ID updated to ${newUpiId}`);
        }}
        onMarkAsPaid={() => {
          handleStatusChange('Paid');
          showToast('Invoice marked as Paid via UPI!');
        }}
      />
    </div>
  );
};
