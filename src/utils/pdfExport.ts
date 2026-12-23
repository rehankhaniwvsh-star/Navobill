import { InvoiceData } from '../types';
import { buildUpiUri, generateUpiQrDataUrl } from './upi';
import { calculateInvoiceMath } from './invoiceCalculations';
import { formatAmountInWords } from './indianAmountWords';

const escapeHtml = (value?: string | number | null): string => {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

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

const getCleanFilenameBase = (invoice: InvoiceData): string => {
  const cleanClient = (invoice.clientName || 'Client')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_');
  const cleanNumber = (invoice.invoiceNumber || 'Invoice')
    .replace(/[^\w\s-]/g, '')
    .trim();
  return `${cleanNumber || 'Invoice'}_${cleanClient || 'Client'}`;
};

export interface PdfExportEntitlementOptions {
  allowUpiQr?: boolean;
  enforceWatermark?: boolean;
  watermarkText?: string;
  allowHsnSac?: boolean;
}

interface BuiltCanvasResult {
  canvas: HTMLCanvasElement;
  upiQrDataUrl: string;
  cleanup: () => void;
}

const buildOffscreenInvoiceCanvas = async (
  invoice: InvoiceData,
  brandName: string,
  options: PdfExportEntitlementOptions = {}
): Promise<BuiltCanvasResult> => {
  const allowUpiQr = options.allowUpiQr === true;
  const enforceWatermark = options.enforceWatermark === true;
  const watermarkText = options.watermarkText || `Made with ${brandName || 'Navobill'}`;
  const allowHsnSac = options.allowHsnSac !== false;
  const currencySymbol = invoice.currency || '₹';
  const primaryHex = invoice.themeColor || '#FF5238';
  const templateStyle = invoice.templateStyle || 'Modern';
  const bannerTextColor = getContrastTextColor(primaryHex);
  const bannerMutedColor =
    bannerTextColor === '#FFFFFF' ? 'rgba(255,255,255,0.86)' : 'rgba(15,23,42,0.75)';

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

  const statusUpper = (invoice.status || 'DRAFT').toUpperCase();
  let statusBg = '#F1F5F9';
  let statusColor = '#334155';
  let statusBorder = '#CBD5E1';

  if (statusUpper === 'PAID') {
    statusBg = '#ECFDF5';
    statusColor = '#047857';
    statusBorder = '#A7F3D0';
  } else if (statusUpper === 'SENT') {
    statusBg = '#EFF6FF';
    statusColor = '#1D4ED8';
    statusBorder = '#BFDBFE';
  } else if (statusUpper === 'OVERDUE') {
    statusBg = '#FFF1F2';
    statusColor = '#BE123C';
    statusBorder = '#FECDD3';
  }

  const bank = invoice.bankDetails;
  const upiId = allowUpiQr ? bank?.upiId?.trim() || '' : '';
  let upiQrDataUrl = '';

  if (allowUpiQr && upiId && invoice.showBankDetails !== false) {
    try {
      const upiUri = buildUpiUri({
        upiId,
        payeeName: invoice.businessName || brandName || 'Merchant',
        amount: grandTotal,
        currency: currencySymbol,
        invoiceNumber: invoice.invoiceNumber,
      });
      upiQrDataUrl = await generateUpiQrDataUrl(upiUri, 320);
    } catch (e) {
      console.warn('Could not generate UPI QR code for export:', e);
    }
  }

  const container = document.createElement('div');
  container.id = 'navobill-export-render-canvas';
  container.style.position = 'fixed';
  container.style.top = '-99999px';
  container.style.left = '-99999px';
  container.style.width = '794px';
  container.style.minHeight = '1123px';
  container.style.backgroundColor = '#FFFFFF';
  container.style.color = '#0F172A';
  container.style.fontFamily =
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  container.style.boxSizing = 'border-box';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.justifyContent = 'space-between';
  container.style.zIndex = '-9999';

  const logoLetter = escapeHtml(
    invoice.businessLogoLetter || (invoice.businessName || brandName).charAt(0).toUpperCase() || 'I'
  );

  const logoHtml = invoice.businessLogoUrl
    ? `<div style="width: 52px; height: 52px; border-radius: 10px; background: #FFFFFF; padding: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow: hidden;">
        <img src="${invoice.businessLogoUrl}" alt="Logo" style="max-width: 100%; max-height: 100%; object-fit: contain; display: block;" />
       </div>`
    : `<div style="width: 48px; height: 48px; border-radius: 10px; background: ${
        templateStyle === 'Modern' ? 'rgba(255,255,255,0.2)' : primaryHex
      }; color: ${
        templateStyle === 'Modern' ? bannerTextColor : '#FFFFFF'
      }; border: ${
        templateStyle === 'Modern' ? '1px solid rgba(255,255,255,0.3)' : 'none'
      }; font-weight: 800; font-size: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        ${logoLetter}
       </div>`;

  const senderSubLines: string[] = [];
  if (invoice.ownerName) senderSubLines.push(escapeHtml(invoice.ownerName));
  if (invoice.businessEmail) senderSubLines.push(escapeHtml(invoice.businessEmail));
  if (invoice.businessPhone) senderSubLines.push(escapeHtml(invoice.businessPhone));
  if (invoice.businessWebsite) senderSubLines.push(escapeHtml(invoice.businessWebsite));

  const isExec = templateStyle === 'Executive';
  const isEdit = templateStyle === 'Editorial';
  const isObs = templateStyle === 'Obsidian';

  const headerBannerHtml = isExec
    ? `
      <div style="background: #0F172A; color: #FFFFFF; padding: 32px 40px; border-bottom: 3px solid ${primaryHex}; display: flex; justify-content: space-between; align-items: flex-start; gap: 24px;">
        <div style="display: flex; align-items: flex-start; gap: 16px; max-width: 62%;">
          ${
            invoice.businessLogoUrl
              ? `<div style="width: 52px; height: 52px; border-radius: 6px; background: #FFFFFF; padding: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden;">
                  <img src="${invoice.businessLogoUrl}" alt="Logo" style="max-width: 100%; max-height: 100%; object-fit: contain; display: block;" />
                 </div>`
              : `<div style="width: 48px; height: 48px; border-radius: 6px; border: 1px solid ${primaryHex}; background: rgba(255,255,255,0.06); color: #FFFFFF; font-weight: 800; font-size: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${logoLetter}
                 </div>`
          }
          <div>
            <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #FFFFFF; line-height: 1.2;">
              ${escapeHtml(invoice.businessName || brandName)}
            </h1>
            ${
              senderSubLines.length > 0
                ? `<div style="margin-top: 5px; font-size: 11.5px; color: #CBD5E1; line-height: 1.5;">${senderSubLines.join(' • ')}</div>`
                : ''
            }
            ${
              invoice.gstNumber
                ? `<div style="margin-top: 3px; font-size: 10.5px; font-family: 'IBM Plex Mono', monospace; color: #94A3B8;">GSTIN / TAX ID: ${escapeHtml(invoice.gstNumber)}</div>`
                : ''
            }
            ${
              invoice.businessAddress
                ? `<div style="margin-top: 4px; font-size: 11px; color: #94A3B8; white-space: pre-line; line-height: 1.4;">${escapeHtml(invoice.businessAddress)}</div>`
                : ''
            }
          </div>
        </div>
        <div style="text-align: right; flex-shrink: 0;">
          <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.22em; color: ${primaryHex};">
            TAX INVOICE
          </div>
          <div style="font-size: 21px; font-weight: 700; color: #FFFFFF; font-family: 'IBM Plex Mono', monospace; margin-top: 4px;">
            ${escapeHtml(invoice.invoiceNumber)}
          </div>
          <div style="font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.14em; color: #94A3B8; margin-top: 5px;">
            STATUS: <span style="color: #FFFFFF;">${statusUpper}</span>
          </div>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); background: #F8FAFC; border-bottom: 1px solid #E2E8F0; font-size: 11.5px;">
        <div style="padding: 12px 20px 12px 40px; border-right: 1px solid #E2E8F0;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Issue Date</div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A; margin-top: 2px;">${escapeHtml(invoice.issueDate || '—')}</div>
        </div>
        <div style="padding: 12px 20px; border-right: 1px solid #E2E8F0;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Due Date</div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A; margin-top: 2px;">${escapeHtml(invoice.dueDate || '—')}</div>
        </div>
        <div style="padding: 12px 20px; border-right: 1px solid #E2E8F0;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">${invoice.placeOfSupply ? 'Place of Supply' : 'Currency'}</div>
          <div style="font-weight: 600; color: #0F172A; margin-top: 2px;">${escapeHtml(invoice.placeOfSupply || currencySymbol)}</div>
        </div>
        <div style="padding: 12px 40px 12px 20px; text-align: right;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Total Amount</div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-weight: 800; color: #0F172A; margin-top: 2px;">${escapeHtml(currencySymbol)}${grandTotal.toLocaleString('en-IN')}</div>
        </div>
      </div>
    `
    : isEdit
    ? `
      <div style="padding: 38px 44px 26px 44px; background: #FAF7F2; border-bottom: 1px solid #D6CFC2;">
        <div style="padding-bottom: 22px; border-bottom: 1px solid #D6CFC2; display: flex; justify-content: space-between; align-items: flex-end; gap: 24px;">
          <div style="display: flex; align-items: flex-start; gap: 14px; max-width: 64%;">
            ${
              invoice.businessLogoUrl
                ? `<div style="width: 48px; height: 48px; border-radius: 3px; background: #FFFFFF; border: 1px solid #E5DFD5; padding: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden;">
                    <img src="${invoice.businessLogoUrl}" alt="Logo" style="max-width: 100%; max-height: 100%; object-fit: contain; display: block;" />
                   </div>`
                : ''
            }
            <div>
              <h1 style="margin: 0; font-family: 'Lora', Georgia, serif; font-size: 26px; font-weight: 600; color: #1C1917; line-height: 1.15; letter-spacing: -0.01em;">
                ${escapeHtml(invoice.businessName || brandName)}
              </h1>
              ${
                senderSubLines.length > 0
                  ? `<div style="margin-top: 6px; font-size: 11.5px; color: #78716C; line-height: 1.5;">${senderSubLines.join('  ·  ')}</div>`
                  : ''
              }
              ${
                invoice.gstNumber
                  ? `<div style="margin-top: 3px; font-size: 10.5px; font-family: 'IBM Plex Mono', monospace; color: #78716C;">GST / Tax No: ${escapeHtml(invoice.gstNumber)}</div>`
                  : ''
              }
              ${
                invoice.businessAddress
                  ? `<div style="margin-top: 4px; font-size: 11px; color: #78716C; white-space: pre-line; line-height: 1.4;">${escapeHtml(invoice.businessAddress)}</div>`
                  : ''
              }
            </div>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 32px; font-weight: 500; color: ${primaryHex}; line-height: 1;">
              Invoice
            </div>
            <div style="font-family: 'IBM Plex Mono', monospace; font-size: 12px; letter-spacing: 0.08em; color: #44403C; margin-top: 8px;">
              NO. ${escapeHtml(invoice.invoiceNumber)}
            </div>
            <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.18em; color: #78716C; margin-top: 4px;">
              ${statusUpper}
            </div>
          </div>
        </div>
      </div>
    `
    : isObs
    ? `
      <div style="background: #111827; color: #FFFFFF; padding: 30px 40px; display: flex; justify-content: space-between; align-items: center; gap: 24px;">
        <div style="display: flex; align-items: flex-start; gap: 15px; max-width: 58%;">
          ${
            invoice.businessLogoUrl
              ? `<div style="width: 52px; height: 52px; border-radius: 10px; background: #FFFFFF; padding: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden;">
                  <img src="${invoice.businessLogoUrl}" alt="Logo" style="max-width: 100%; max-height: 100%; object-fit: contain; display: block;" />
                 </div>`
              : `<div style="width: 48px; height: 48px; border-radius: 10px; background: ${primaryHex}; color: #FFFFFF; font-weight: 800; font-size: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${logoLetter}
                 </div>`
          }
          <div>
            <h1 style="margin: 0; font-size: 21px; font-weight: 800; color: #FFFFFF; line-height: 1.2;">
              ${escapeHtml(invoice.businessName || brandName)}
            </h1>
            ${
              senderSubLines.length > 0
                ? `<div style="margin-top: 5px; font-size: 11px; color: #CBD5E1; line-height: 1.5;">${senderSubLines.join(' • ')}</div>`
                : ''
            }
            ${
              invoice.gstNumber
                ? `<div style="margin-top: 3px; font-size: 10.5px; font-family: 'IBM Plex Mono', monospace; color: #94A3B8;">GST/VAT: ${escapeHtml(invoice.gstNumber)}</div>`
                : ''
            }
            ${
              invoice.businessAddress
                ? `<div style="margin-top: 4px; font-size: 11px; color: #94A3B8; white-space: pre-line; line-height: 1.4;">${escapeHtml(invoice.businessAddress)}</div>`
                : ''
            }
          </div>
        </div>
        <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.16); border-radius: 12px; padding: 14px 20px; text-align: right; min-width: 190px; flex-shrink: 0;">
          <div style="font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.18em; color: #94A3B8;">
            Amount Due
          </div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-size: 24px; font-weight: 800; color: #FFFFFF; margin-top: 3px; line-height: 1.15;">
            ${escapeHtml(currencySymbol)}${grandTotal.toLocaleString('en-IN')}
          </div>
          <div style="margin-top: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;">
            <span style="color: ${primaryHex};">${statusUpper}</span>
            <span style="color: #475569; margin: 0 5px;">·</span>
            <span style="font-family: 'IBM Plex Mono', monospace; color: #CBD5E1;">${escapeHtml(invoice.invoiceNumber)}</span>
          </div>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); background: #FFFFFF; border-bottom: 1px solid #E2E8F0; font-size: 11.5px;">
        <div style="padding: 11px 20px 11px 40px; border-right: 1px solid #E2E8F0;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Invoice No.</div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-weight: 700; color: #0F172A; margin-top: 2px;">${escapeHtml(invoice.invoiceNumber)}</div>
        </div>
        <div style="padding: 11px 20px; border-right: 1px solid #E2E8F0;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Issue Date</div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A; margin-top: 2px;">${escapeHtml(invoice.issueDate || '—')}</div>
        </div>
        <div style="padding: 11px 20px; border-right: 1px solid #E2E8F0;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Due Date</div>
          <div style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A; margin-top: 2px;">${escapeHtml(invoice.dueDate || '—')}</div>
        </div>
        <div style="padding: 11px 40px 11px 20px; text-align: right;">
          <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #94A3B8;">Status</div>
          <div style="font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: ${statusColor}; margin-top: 2px;">${statusUpper}</div>
        </div>
      </div>
    `
    : templateStyle === 'Modern'
    ? `
      <div style="background: ${primaryHex}; color: ${bannerTextColor}; padding: 32px 40px; display: flex; justify-content: space-between; align-items: flex-start; gap: 24px;">
        <div style="display: flex; align-items: flex-start; gap: 16px; max-width: 62%;">
          ${logoHtml}
          <div>
            <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: ${bannerTextColor}; line-height: 1.2;">
              ${escapeHtml(invoice.businessName || brandName)}
            </h1>
            ${
              senderSubLines.length > 0
                ? `<div style="margin-top: 5px; font-size: 11.5px; color: ${bannerMutedColor}; line-height: 1.5;">${senderSubLines.join(' • ')}</div>`
                : ''
            }
            ${
              invoice.gstNumber
                ? `<div style="margin-top: 3px; font-size: 11px; font-family: 'IBM Plex Mono', monospace; color: ${bannerMutedColor};">GST/VAT: ${escapeHtml(invoice.gstNumber)}</div>`
                : ''
            }
            ${
              invoice.businessAddress
                ? `<div style="margin-top: 4px; font-size: 11px; color: ${bannerMutedColor}; white-space: pre-line; line-height: 1.4;">${escapeHtml(invoice.businessAddress)}</div>`
                : ''
            }
          </div>
        </div>

        <div style="text-align: right; flex-shrink: 0;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: ${bannerMutedColor};">
            INVOICE
          </div>
          <div style="font-size: 20px; font-weight: 800; color: ${bannerTextColor}; font-family: 'IBM Plex Mono', monospace; margin-top: 2px;">
            ${escapeHtml(invoice.invoiceNumber)}
          </div>
          <div style="margin-top: 6px;">
            <span style="display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; background: ${statusBg}; color: ${statusColor}; border: 1px solid ${statusBorder};">
              ${statusUpper}
            </span>
          </div>
        </div>
      </div>
    `
    : `
      <div style="padding: 34px 40px 22px 40px; border-bottom: ${
        templateStyle === 'Classic' ? `2px solid ${primaryHex}` : '1px solid #E2E8F0'
      }; display: flex; justify-content: space-between; align-items: flex-start; gap: 24px;">
        <div style="display: flex; align-items: flex-start; gap: 14px; max-width: 62%;">
          ${logoHtml}
          <div>
            <h1 style="margin: 0; font-size: 20px; font-weight: 800; color: #0F172A; line-height: 1.2;">
              ${escapeHtml(invoice.businessName || brandName)}
            </h1>
            ${
              senderSubLines.length > 0
                ? `<div style="margin-top: 4px; font-size: 11.5px; color: #64748B; line-height: 1.45;">${senderSubLines.join(' • ')}</div>`
                : ''
            }
            ${
              invoice.gstNumber
                ? `<div style="margin-top: 3px; font-size: 11px; font-family: 'IBM Plex Mono', monospace; color: #64748B;">GST/VAT: ${escapeHtml(invoice.gstNumber)}</div>`
                : ''
            }
            ${
              invoice.businessAddress
                ? `<div style="margin-top: 4px; font-size: 11px; color: #64748B; white-space: pre-line; line-height: 1.4;">${escapeHtml(invoice.businessAddress)}</div>`
                : ''
            }
          </div>
        </div>

        <div style="text-align: right; flex-shrink: 0;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: ${primaryHex};">
            INVOICE
          </div>
          <div style="font-size: 19px; font-weight: 800; color: #0F172A; font-family: 'IBM Plex Mono', monospace; margin-top: 2px;">
            ${escapeHtml(invoice.invoiceNumber)}
          </div>
          <span style="display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 6px; background: ${statusBg}; color: ${statusColor}; border: 1px solid ${statusBorder};">
            ${statusUpper}
          </span>
        </div>
      </div>
    `;

  const hasHsnColumn =
    allowHsnSac && (invoice.items || []).some((i) => Boolean(i.hsnCode?.trim()));
  const taxBreakdownHtml =
    taxRate > 0
      ? isTaxDeduct
        ? `
          <div style="display: flex; justify-content: space-between; color: #E11D48;">
            <span>Tax Deduction (TDS -${taxRate}%)</span>
            <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #E11D48;">
              -${escapeHtml(currencySymbol)}${taxAmount.toLocaleString('en-IN')}
            </span>
          </div>
        `
        : invoice.gstMode === 'cgst_sgst'
        ? `
          <div style="display: flex; justify-content: space-between; color: #64748B;">
            <span>CGST (+${taxRate / 2}%)</span>
            <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A;">
              +${escapeHtml(currencySymbol)}${(taxAmount / 2).toLocaleString('en-IN')}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between; color: #64748B;">
            <span>SGST (+${taxRate / 2}%)</span>
            <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A;">
              +${escapeHtml(currencySymbol)}${(taxAmount / 2).toLocaleString('en-IN')}
            </span>
          </div>
        `
        : invoice.gstMode === 'igst'
        ? `
          <div style="display: flex; justify-content: space-between; color: #64748B;">
            <span>IGST (+${taxRate}%)</span>
            <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A;">
              +${escapeHtml(currencySymbol)}${taxAmount.toLocaleString('en-IN')}
            </span>
          </div>
        `
        : `
          <div style="display: flex; justify-content: space-between; color: #64748B;">
            <span>Tax (+${taxRate}%)</span>
            <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A;">
              +${escapeHtml(currencySymbol)}${taxAmount.toLocaleString('en-IN')}
            </span>
          </div>
        `
      : '';

  const amountInWordsHtml = invoice.showAmountInWords
    ? `
      <div style="background: ${isEdit ? '#FAF7F2' : '#F8FAFC'}; border: 1px solid ${isEdit ? '#E5DFD5' : '#E2E8F0'}; border-radius: 8px; padding: 10px 14px; margin-bottom: 16px;">
        <div style="font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 2px;">
          Amount in Words
        </div>
        <div style="font-size: 11.5px; font-weight: 700; color: #0F172A;">
          ${escapeHtml(formatAmountInWords(grandTotal, currencySymbol))}
        </div>
      </div>
    `
    : '';

  const hasBankSection =
    invoice.showBankDetails !== false &&
    bank &&
    (bank.bankName ||
      bank.accountNumber ||
      bank.accountName ||
      bank.routingCode ||
      bank.iban ||
      (allowUpiQr && bank.upiId));

  const bodyPad = isEdit ? '30px 44px 26px 44px' : '28px 40px 24px 40px';
  const billToLabelColor = isEdit ? '#78716C' : isExec || isObs ? '#64748B' : primaryHex;
  const billToClientStyle = isEdit
    ? `font-family: 'Lora', Georgia, serif; font-size: 17px; font-weight: 600; color: #1C1917; line-height: 1.3;`
    : `font-size: 15.5px; font-weight: 700; color: #0F172A; line-height: 1.3;`;
  const tableHeaderRowHtml = isExec
    ? `<tr style="background: #0F172A; color: #FFFFFF; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;">
        <th style="padding: 10px 8px 10px 12px; width: 36px;">#</th>
        <th style="padding: 10px 10px;">DESCRIPTION</th>
        ${hasHsnColumn ? `<th style="padding: 10px 10px; width: 92px;">HSN/SAC</th>` : ''}
        <th style="padding: 10px 10px; text-align: center; width: 64px;">QTY</th>
        <th style="padding: 10px 10px; text-align: right; width: 112px;">RATE</th>
        <th style="padding: 10px 12px 10px 10px; text-align: right; width: 120px;">AMOUNT</th>
      </tr>`
    : isObs
    ? `<tr style="background: #F1F5F9; color: #334155; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;">
        <th style="padding: 10px 8px 10px 12px; width: 36px; border-radius: 6px 0 0 6px;">#</th>
        <th style="padding: 10px 10px;">DESCRIPTION</th>
        ${hasHsnColumn ? `<th style="padding: 10px 10px; width: 92px;">HSN/SAC</th>` : ''}
        <th style="padding: 10px 10px; text-align: center; width: 64px;">QTY</th>
        <th style="padding: 10px 10px; text-align: right; width: 112px;">RATE</th>
        <th style="padding: 10px 12px 10px 10px; text-align: right; width: 120px; border-radius: 0 6px 6px 0;">AMOUNT</th>
      </tr>`
    : isEdit
    ? `<tr style="border-top: 1px solid #D6CFC2; border-bottom: 1px solid #D6CFC2; font-size: 10px; font-weight: 600; color: #78716C; text-transform: uppercase; letter-spacing: 0.14em;">
        <th style="padding: 10px 8px 10px 0; width: 32px;">#</th>
        <th style="padding: 10px 10px;">Description</th>
        ${hasHsnColumn ? `<th style="padding: 10px 10px; width: 92px;">HSN/SAC</th>` : ''}
        <th style="padding: 10px 10px; text-align: center; width: 64px;">Qty</th>
        <th style="padding: 10px 10px; text-align: right; width: 112px;">Rate</th>
        <th style="padding: 10px 0 10px 10px; text-align: right; width: 120px;">Amount</th>
      </tr>`
    : `<tr style="border-bottom: 2px solid ${primaryHex}; font-size: 10px; font-weight: 800; color: ${primaryHex}; text-transform: uppercase; letter-spacing: 0.06em;">
        <th style="padding: 10px 8px 10px 0; width: 32px;">#</th>
        <th style="padding: 10px 10px;">DESCRIPTION</th>
        ${hasHsnColumn ? `<th style="padding: 10px 10px; width: 92px;">HSN/SAC</th>` : ''}
        <th style="padding: 10px 10px; text-align: center; width: 64px;">QTY</th>
        <th style="padding: 10px 10px; text-align: right; width: 112px;">RATE</th>
        <th style="padding: 10px 0 10px 10px; text-align: right; width: 120px;">AMOUNT</th>
      </tr>`;

  const totalBarHtml = isExec
    ? `<div style="margin-top: 8px; padding: 12px 16px; background: #0F172A; border-radius: 6px; display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #CBD5E1;">Total Due</span>
        <span style="font-size: 19px; font-weight: 800; font-family: 'IBM Plex Mono', monospace; color: #FFFFFF;">${escapeHtml(currencySymbol)}${grandTotal.toLocaleString('en-IN')}</span>
      </div>`
    : isEdit
    ? `<div style="margin-top: 8px; padding: 10px 0; border-top: 2px solid #1C1917; border-bottom: 2px solid #1C1917; display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.16em; color: #57534E;">Total Due</span>
        <span style="font-size: 21px; font-weight: 700; font-family: 'Lora', Georgia, serif; color: #1C1917;">${escapeHtml(currencySymbol)}${grandTotal.toLocaleString('en-IN')}</span>
      </div>`
    : isObs
    ? `<div style="margin-top: 8px; padding: 10px 16px; background: #F8FAFC; border: 2px solid #111827; border-radius: 8px; display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.14em; color: #111827;">Total Payable</span>
        <span style="font-size: 19px; font-weight: 800; font-family: 'IBM Plex Mono', monospace; color: ${primaryHex};">${escapeHtml(currencySymbol)}${grandTotal.toLocaleString('en-IN')}</span>
      </div>`
    : `<div style="height: 1px; background: #E2E8F0; margin: 4px 0;"></div>
      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-size: 14px; font-weight: 700; color: #0F172A;">Total Due</span>
        <span style="font-size: 18px; font-weight: 800; font-family: 'IBM Plex Mono', monospace; color: ${primaryHex};">
          ${escapeHtml(currencySymbol)}${grandTotal.toLocaleString('en-IN')}
        </span>
      </div>`;

  const bankCardBg = isEdit
    ? '#FAF7F2'
    : isExec || isObs
    ? '#F8FAFC'
    : 'linear-gradient(135deg, rgba(254, 243, 199, 0.35) 0%, rgba(255, 237, 213, 0.45) 100%), #FFFBF7';
  const bankCardBorder = isEdit
    ? '#D6CFC2'
    : isExec || isObs
    ? '#E2E8F0'
    : 'rgba(249, 115, 22, 0.3)';
  const bankHeaderColor = isEdit ? '#44403C' : isExec || isObs ? '#0F172A' : '#C2410C';
  const bankIconBg = isEdit ? '#E5DFD5' : isExec || isObs ? '#0F172A' : 'rgba(249, 115, 22, 0.15)';
  const bankIconStroke = isEdit ? '#44403C' : isExec || isObs ? '#FFFFFF' : '#EA580C';
  const bankItemBorder = isEdit ? '#E5DFD5' : isExec || isObs ? '#E2E8F0' : 'rgba(249, 115, 22, 0.18)';
  const bankAccentText = isEdit || isExec || isObs ? primaryHex : '#EA580C';

  container.innerHTML = `
    <div style="flex: 1; display: flex; flex-direction: column;">
      ${headerBannerHtml}

      <div style="padding: ${bodyPad}; flex: 1; display: flex; flex-direction: column;">
        <!-- Bill To & Dates -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 22px; border-bottom: 1px solid ${isEdit ? '#E5DFD5' : '#F1F5F9'};">
          <div style="max-width: 58%;">
            <div style="font-size: 10px; font-weight: 800; color: ${billToLabelColor}; text-transform: uppercase; letter-spacing: ${isEdit ? '0.16em' : '0.08em'}; margin-bottom: 5px;">
              ${isEdit ? 'Billed To' : 'BILL TO'}
            </div>
            <div style="${billToClientStyle}">
              ${escapeHtml(invoice.clientName || 'Valued Client')}
            </div>
            ${
              invoice.clientEmail
                ? `<div style="font-size: 12px; color: #475569; margin-top: 2px;">${escapeHtml(invoice.clientEmail)}</div>`
                : ''
            }
            ${
              invoice.clientPhone
                ? `<div style="font-size: 11.5px; color: #64748B; margin-top: 2px;">${escapeHtml(invoice.clientPhone)}</div>`
                : ''
            }
            ${
              invoice.clientGst
                ? `<div style="font-size: 11px; font-family: 'IBM Plex Mono', monospace; color: #64748B; margin-top: 2px;">GST/VAT: ${escapeHtml(invoice.clientGst)}</div>`
                : ''
            }
            ${
              invoice.clientAddress
                ? `<div style="font-size: 11.5px; color: #64748B; margin-top: 4px; white-space: pre-line; line-height: 1.45;">${escapeHtml(invoice.clientAddress)}</div>`
                : ''
            }
            ${
              invoice.placeOfSupply && !isExec
                ? `<div style="font-size: 11px; font-weight: 600; color: #334155; margin-top: 4px;">Place of Supply: ${escapeHtml(invoice.placeOfSupply)}</div>`
                : ''
            }
          </div>

          ${
            isExec || isObs
              ? invoice.placeOfSupply
                ? `<div style="text-align: right; min-width: 32%;">
                    <div style="font-size: 9.5px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 3px;">Place of Supply</div>
                    <div style="font-size: 12px; font-weight: 600; color: #0F172A;">${escapeHtml(invoice.placeOfSupply)}</div>
                   </div>`
                : ''
              : `
          <div style="text-align: right; min-width: 35%;">
            <div style="display: flex; justify-content: flex-end; gap: 28px;">
              <div>
                <div style="font-size: 10px; font-weight: 700; color: ${isEdit ? '#78716C' : '#64748B'}; text-transform: uppercase; letter-spacing: ${isEdit ? '0.14em' : '0.06em'}; margin-bottom: 4px;">
                  ${isEdit ? 'Issued' : 'ISSUE DATE'}
                </div>
                <div style="font-size: 12.5px; font-weight: 600; color: #0F172A; font-family: 'IBM Plex Mono', monospace;">
                  ${escapeHtml(invoice.issueDate || '—')}
                </div>
              </div>
              <div>
                <div style="font-size: 10px; font-weight: 700; color: ${isEdit ? '#78716C' : '#64748B'}; text-transform: uppercase; letter-spacing: ${isEdit ? '0.14em' : '0.06em'}; margin-bottom: 4px;">
                  ${isEdit ? 'Payment Due' : 'DUE DATE'}
                </div>
                <div style="font-size: 12.5px; font-weight: 600; color: #0F172A; font-family: 'IBM Plex Mono', monospace;">
                  ${escapeHtml(invoice.dueDate || '—')}
                </div>
              </div>
            </div>
          </div>`
          }
        </div>

        <!-- Line Items Table -->
        <div style="margin-top: 20px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 12px; text-align: left;">
            <thead>
              ${tableHeaderRowHtml}
            </thead>
            <tbody>
              ${(invoice.items || [])
                .map(
                  (item, index) => `
                <tr style="border-bottom: 1px solid ${isEdit ? '#EFEAE1' : '#F1F5F9'};">
                  <td style="padding: 12px 8px 12px ${isExec || isObs ? '12px' : '0'}; font-family: 'IBM Plex Mono', monospace; color: #64748B; font-size: 11px;">
                    ${index + 1}
                  </td>
                  <td style="padding: 12px 10px; font-weight: 600; color: ${isEdit ? '#1C1917' : '#0F172A'}; line-height: 1.4;">
                    ${escapeHtml(item.description || 'Deliverable')}
                  </td>
                  ${
                    hasHsnColumn
                      ? `<td style="padding: 12px 10px; font-family: 'IBM Plex Mono', monospace; color: #64748B; font-size: 11px;">${escapeHtml(
                          item.hsnCode?.trim() || '—'
                        )}</td>`
                      : ''
                  }
                  <td style="padding: 12px 10px; text-align: center; color: #475569; font-weight: 500;">
                    ${item.quantity || 1}
                  </td>
                  <td style="padding: 12px 10px; text-align: right; font-family: 'IBM Plex Mono', monospace; color: #334155; font-weight: 500;">
                    ${escapeHtml(currencySymbol)}${(item.rate || 0).toLocaleString('en-IN')}
                  </td>
                  <td style="padding: 12px ${isExec || isObs ? '12px' : '0'} 12px 10px; text-align: right; font-family: 'IBM Plex Mono', monospace; font-weight: 700; color: ${isEdit ? '#1C1917' : '#0F172A'};">
                    ${escapeHtml(currencySymbol)}${((item.quantity || 1) * (item.rate || 0)).toLocaleString('en-IN')}
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <!-- Summary / Totals Row -->
        <div style="display: flex; justify-content: ${isExec ? 'space-between' : 'flex-end'}; align-items: flex-end; gap: 24px; margin-top: 20px; margin-bottom: 18px;">
          ${
            isExec
              ? `<div style="padding-bottom: 4px;">
                  <div style="width: 170px; border-bottom: 1px solid #CBD5E1; margin-bottom: 6px;"></div>
                  <div style="font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #94A3B8;">Authorized Signatory</div>
                  <div style="font-size: 11px; font-weight: 600; color: #334155; margin-top: 2px;">${escapeHtml(invoice.ownerName || invoice.businessName || brandName)}</div>
                 </div>`
              : ''
          }
          <div style="width: 288px; display: flex; flex-direction: column; gap: 6px; font-size: 12px;">
            <div style="display: flex; justify-content: space-between; color: #64748B;">
              <span>Subtotal</span>
              <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600; color: #0F172A;">
                ${escapeHtml(currencySymbol)}${subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            ${
              discountValue > 0
                ? `
              <div style="display: flex; justify-content: space-between; color: #059669;">
                <span>Discount ${discountType === 'percentage' ? `(-${rawDiscount}%)` : ''}</span>
                <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 600;">
                  -${escapeHtml(currencySymbol)}${discountValue.toLocaleString('en-IN')}
                </span>
              </div>
            `
                : ''
            }

            ${
              discountValue > 0 && taxRate > 0
                ? `
              <div style="display: flex; justify-content: space-between; color: #64748B; font-size: 11px; border-top: 1px dashed #E2E8F0; padding-top: 4px;">
                <span>Net Taxable Base</span>
                <span style="font-family: 'IBM Plex Mono', monospace;">
                  ${escapeHtml(currencySymbol)}${taxableAmount.toLocaleString('en-IN')}
                </span>
              </div>
            `
                : ''
            }

            ${taxBreakdownHtml}

            ${totalBarHtml}
          </div>
        </div>

        ${amountInWordsHtml}

        <!-- Bank & Payment Details Card with Integrated UPI QR Code -->
        ${
          hasBankSection && bank
            ? `
          <div style="background: ${bankCardBg}; border: 1px solid ${bankCardBorder}; border-radius: 14px; padding: 16px 18px; margin-bottom: 18px;">
            <div style="display: flex; align-items: center; gap: 8px; border-bottom: 1px solid ${bankItemBorder}; padding-bottom: 10px; margin-bottom: 12px;">
              <div style="width: 24px; height: 24px; border-radius: 6px; background: ${bankIconBg}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${bankIconStroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 21h18M3 10h18M5 10v11M19 10v11M9 10v11M14 10v11M12 2L2 7h20L12 2z"/>
                </svg>
              </div>
              <div>
                <span style="font-size: 11px; font-weight: 800; color: ${bankHeaderColor}; text-transform: uppercase; letter-spacing: 0.08em; display: block; line-height: 1.2;">
                  PAYMENT & BANK WIRE DETAILS
                </span>
                <span style="font-size: 9.5px; color: #64748B; display: block; margin-top: 1px;">
                  Direct wire transfer or instant 0% fee UPI mobile checkout
                </span>
              </div>
            </div>

            <div style="display: flex; gap: 16px; align-items: center;">
              <div style="flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
                ${
                  bank.bankName
                    ? `
                  <div style="background: #FFFFFF; border: 1px solid ${bankItemBorder}; border-radius: 8px; padding: 8px 11px;">
                    <span style="font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; display: block; margin-bottom: 2px;">BANK NAME</span>
                    <span style="font-size: 11.5px; font-weight: 700; color: #0F172A; display: block;">${escapeHtml(bank.bankName)}</span>
                  </div>
                `
                    : ''
                }
                ${
                  bank.accountName || invoice.businessName
                    ? `
                  <div style="background: #FFFFFF; border: 1px solid ${bankItemBorder}; border-radius: 8px; padding: 8px 11px;">
                    <span style="font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; display: block; margin-bottom: 2px;">BENEFICIARY</span>
                    <span style="font-size: 11.5px; font-weight: 700; color: #0F172A; display: block;">${escapeHtml(bank.accountName || invoice.businessName)}</span>
                  </div>
                `
                    : ''
                }
                ${
                  bank.accountNumber
                    ? `
                  <div style="background: #FFFFFF; border: 1px solid ${bankItemBorder}; border-radius: 8px; padding: 8px 11px;">
                    <span style="font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; display: block; margin-bottom: 2px;">ACCOUNT NUMBER</span>
                    <span style="font-size: 11.5px; font-weight: 800; font-family: 'IBM Plex Mono', monospace; color: #0F172A; display: block;">${escapeHtml(bank.accountNumber)}</span>
                  </div>
                `
                    : ''
                }
                ${
                  bank.routingCode
                    ? `
                  <div style="background: #FFFFFF; border: 1px solid ${bankItemBorder}; border-radius: 8px; padding: 8px 11px;">
                    <span style="font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; display: block; margin-bottom: 2px;">IFSC / ROUTING / SWIFT</span>
                    <span style="font-size: 11.5px; font-weight: 700; font-family: 'IBM Plex Mono', monospace; color: #0F172A; display: block;">${escapeHtml(bank.routingCode)}</span>
                  </div>
                `
                    : ''
                }
                ${
                  bank.iban
                    ? `
                  <div style="background: #FFFFFF; border: 1px solid ${bankItemBorder}; border-radius: 8px; padding: 8px 11px;">
                    <span style="font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; display: block; margin-bottom: 2px;">IBAN</span>
                    <span style="font-size: 10.5px; font-weight: 700; font-family: 'IBM Plex Mono', monospace; color: #0F172A; display: block;">${escapeHtml(bank.iban)}</span>
                  </div>
                `
                    : ''
                }
                ${
                  allowUpiQr && bank.upiId
                    ? `
                  <div style="background: #FFFFFF; border: 1px solid ${bankCardBorder}; border-radius: 8px; padding: 8px 11px;">
                    <span style="font-size: 9px; font-weight: 700; color: ${bankAccentText}; text-transform: uppercase; display: block; margin-bottom: 2px;">UPI ID (VPA)</span>
                    <span style="font-size: 11.5px; font-weight: 800; font-family: 'IBM Plex Mono', monospace; color: ${bankAccentText}; display: block;">${escapeHtml(bank.upiId)}</span>
                  </div>
                `
                    : ''
                }
              </div>

              ${
                upiQrDataUrl
                  ? `
                <div style="flex-shrink: 0; width: 136px; background: #FFFFFF; border: 1px solid ${bankCardBorder}; border-radius: 12px; padding: 10px 12px; text-align: center; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06); display: flex; flex-direction: column; align-items: center;">
                  <img src="${upiQrDataUrl}" alt="Scan to pay via UPI" style="width: 96px; height: 96px; display: block; margin: 0 auto; border-radius: 6px;" />
                  <span style="font-size: 9px; font-weight: 900; color: ${bankAccentText}; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 6px; display: block;">
                    SCAN TO PAY (UPI)
                  </span>
                  <span style="font-size: 8px; font-weight: 600; color: #64748B; margin-top: 2px; display: block;">
                    GPay • PhonePe • Paytm • BHIM
                  </span>
                  <span style="font-size: 9.5px; font-weight: 800; font-family: 'IBM Plex Mono', monospace; color: #0F172A; margin-top: 5px; display: inline-block; background: #F8FAFC; padding: 2px 8px; border-radius: 4px; border: 1px solid #E2E8F0;">
                    ${escapeHtml(currencySymbol)}${grandTotal.toLocaleString()}
                  </span>
                </div>
              `
                  : ''
              }
            </div>

            <div style="margin-top: 10px; font-size: 10px; color: #475569;">
              <strong style="font-weight: 700; color: ${bankHeaderColor};">Note:</strong> ${escapeHtml(bank.paymentInstructions || 'Please specify invoice number in wire transfer reference.')}
            </div>
          </div>
        `
            : ''
        }

        <!-- Notes & Terms Box -->
        ${
          invoice.notes
            ? `
          <div style="background: ${isEdit ? '#FAF7F2' : '#F8FAFC'}; border: 1px solid ${isEdit ? '#E5DFD5' : '#E2E8F0'}; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
            <div style="font-size: 9.5px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 3px;">
              Notes & Terms:
            </div>
            <div style="font-size: 11px; color: #334155; line-height: 1.45; white-space: pre-line;">
              ${escapeHtml(invoice.notes)}
            </div>
          </div>
        `
            : ''
        }
      </div>
    </div>

    ${
      !enforceWatermark
        ? '<div style="height: 20px;"></div>'
        : `<div style="text-align: center; font-size: 9.5px; color: #94A3B8; padding: 10px 40px 20px 40px;">
            ${escapeHtml(watermarkText)}
          </div>`
    }
  `;

  document.body.appendChild(container);

  const cleanup = () => {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  };

  try {
    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
      logging: false,
    });
    return { canvas, upiQrDataUrl, cleanup };
  } catch (err) {
    cleanup();
    throw err;
  }
};

/**
 * Downloads a high-resolution, pixel-perfect invoice PDF.
 */
export const downloadInvoicePdf = async (
  invoice: InvoiceData,
  brandName: string = 'Navobill',
  _sourceElement?: HTMLElement | null,
  options: PdfExportEntitlementOptions = {}
) => {
  try {
    const { canvas, cleanup } = await buildOffscreenInvoiceCanvas(invoice, brandName, options);
    try {
      const imgData = canvas.toDataURL('image/png');
      const { default: jsPDF } = await import('jspdf');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`${getCleanFilenameBase(invoice)}.pdf`);
    } finally {
      cleanup();
    }
  } catch (canvasErr) {
    console.error('html2canvas rendering failed, running resilient fallback:', canvasErr);
    let upiQrDataUrl = '';
    const upiId = options.allowUpiQr ? invoice.bankDetails?.upiId?.trim() : '';
    if (options.allowUpiQr && upiId && invoice.showBankDetails !== false) {
      try {
        const { grandTotal } = calculateInvoiceMath(invoice);
        const uri = buildUpiUri({
          upiId,
          payeeName: invoice.businessName || brandName || 'Merchant',
          amount: grandTotal,
          currency: invoice.currency || '₹',
          invoiceNumber: invoice.invoiceNumber,
        });
        upiQrDataUrl = await generateUpiQrDataUrl(uri, 320);
      } catch {}
    }
    await runDirectJsPdfFallback(invoice, brandName, upiQrDataUrl, options);
  }
};

/**
 * Downloads a crisp 2x retina PNG image of the invoice document.
 */
export const downloadInvoicePng = async (
  invoice: InvoiceData,
  brandName: string = 'Navobill',
  options: PdfExportEntitlementOptions = {}
) => {
  const { canvas, cleanup } = await buildOffscreenInvoiceCanvas(invoice, brandName, options);
  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${getCleanFilenameBase(invoice)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    cleanup();
  }
};

/**
 * Clean fallback using direct jsPDF in case of canvas failure.
 * Maps '₹' to 'Rs. ' to avoid jsPDF winansi character encoding corruption ('¹').
 */
const runDirectJsPdfFallback = async (
  invoice: InvoiceData,
  brandName: string,
  upiQrDataUrl: string,
  options: PdfExportEntitlementOptions = {}
) => {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeCurrency = invoice.currency === '₹' ? 'Rs. ' : invoice.currency || '$ ';

  const primaryHex = invoice.themeColor || '#FF5238';
  let cleanHex = primaryHex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(cleanHex, 16) || 0xff5238;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  // Business Logo & Brand
  doc.setFillColor(r, g, b);
  doc.roundedRect(15, 14, 10, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  const letter = invoice.businessLogoLetter || brandName.charAt(0) || 'I';
  doc.text(letter, 20, 21, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.businessName || brandName, 28, 19);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(invoice.businessEmail || 'navobills@gmail.com', 28, 24);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.invoiceNumber, 195, 19, { align: 'right' });

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text((invoice.status || 'DRAFT').toUpperCase(), 195, 24, { align: 'right' });

  doc.setDrawColor(226, 232, 240);
  doc.line(15, 28, 195, 28);

  let y = 40;
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO', 15, y);
  doc.text('ISSUE DATE', 130, y);
  doc.text('DUE DATE', 170, y);

  y += 5;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.clientName || 'Client', 15, y);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.issueDate || '—', 130, y);
  doc.text(invoice.dueDate || '—', 170, y);

  y += 5;
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(invoice.clientEmail || '', 15, y);

  if (invoice.clientAddress) {
    const addressLines = doc.splitTextToSize(invoice.clientAddress, 95);
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    addressLines.forEach((line: string) => {
      y += 4.5;
      doc.text(line, 15, y);
    });
  }

  if (invoice.placeOfSupply) {
    y += 4.5;
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Place of Supply: ${invoice.placeOfSupply}`, 15, y);
  }

  const fallbackHasHsn =
    options.allowHsnSac !== false &&
    (invoice.items || []).some((i) => Boolean(i.hsnCode?.trim()));

  y += 10;
  doc.setFillColor(248, 250, 252);
  doc.rect(15, y, 180, 8, 'F');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('DESCRIPTION', 18, y + 5.5);
  if (fallbackHasHsn) {
    doc.text('HSN/SAC', 102, y + 5.5);
  }
  doc.text('QTY', 128, y + 5.5, { align: 'center' });
  doc.text('RATE', 160, y + 5.5, { align: 'right' });
  doc.text('AMOUNT', 192, y + 5.5, { align: 'right' });

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);

  (invoice.items || []).forEach((item) => {
    const amt = (item.quantity || 1) * (item.rate || 0);
    y += 7;
    doc.text(item.description || 'Deliverable', 18, y);
    if (fallbackHasHsn) {
      doc.text(item.hsnCode?.trim() || '-', 102, y);
    }
    doc.text(String(item.quantity || 1), 128, y, { align: 'center' });
    doc.text(`${safeCurrency}${item.rate.toLocaleString('en-IN')}`, 160, y, { align: 'right' });
    doc.text(`${safeCurrency}${amt.toLocaleString('en-IN')}`, 192, y, { align: 'right' });

    doc.setDrawColor(241, 245, 249);
    doc.line(15, y + 2, 195, y + 2);
  });

  const math = calculateInvoiceMath(invoice);
  y += 10;
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Subtotal:', 160, y, { align: 'right' });
  doc.setTextColor(15, 23, 42);
  doc.text(`${safeCurrency}${math.subtotal.toLocaleString('en-IN')}`, 192, y, { align: 'right' });

  if (math.discountValue > 0) {
    y += 6;
    doc.setTextColor(5, 150, 105);
    const discLabel =
      math.discountType === 'percentage' ? `Discount (${math.rawDiscount}%):` : 'Discount:';
    doc.text(discLabel, 160, y, { align: 'right' });
    doc.text(`-${safeCurrency}${math.discountValue.toLocaleString('en-IN')}`, 192, y, { align: 'right' });
  }

  if (math.taxRate > 0) {
    if (math.isTaxDeduct) {
      y += 6;
      doc.setTextColor(225, 29, 72);
      doc.text(`Tax Deducted (TDS -${math.taxRate}%):`, 160, y, { align: 'right' });
      doc.text(`-${safeCurrency}${math.taxAmount.toLocaleString('en-IN')}`, 192, y, { align: 'right' });
    } else if (invoice.gstMode === 'cgst_sgst') {
      y += 6;
      doc.setTextColor(100, 116, 139);
      doc.text(`CGST (+${math.taxRate / 2}%):`, 160, y, { align: 'right' });
      doc.setTextColor(15, 23, 42);
      doc.text(`+${safeCurrency}${(math.taxAmount / 2).toLocaleString('en-IN')}`, 192, y, { align: 'right' });
      y += 6;
      doc.setTextColor(100, 116, 139);
      doc.text(`SGST (+${math.taxRate / 2}%):`, 160, y, { align: 'right' });
      doc.setTextColor(15, 23, 42);
      doc.text(`+${safeCurrency}${(math.taxAmount / 2).toLocaleString('en-IN')}`, 192, y, { align: 'right' });
    } else if (invoice.gstMode === 'igst') {
      y += 6;
      doc.setTextColor(100, 116, 139);
      doc.text(`IGST (+${math.taxRate}%):`, 160, y, { align: 'right' });
      doc.setTextColor(15, 23, 42);
      doc.text(`+${safeCurrency}${math.taxAmount.toLocaleString('en-IN')}`, 192, y, { align: 'right' });
    } else {
      y += 6;
      doc.setTextColor(100, 116, 139);
      doc.text(`Tax (+${math.taxRate}%):`, 160, y, { align: 'right' });
      doc.setTextColor(15, 23, 42);
      doc.text(`+${safeCurrency}${math.taxAmount.toLocaleString('en-IN')}`, 192, y, { align: 'right' });
    }
  }

  y += 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Total Due:', 160, y, { align: 'right' });
  doc.setTextColor(r, g, b);
  doc.text(`${safeCurrency}${math.grandTotal.toLocaleString('en-IN')}`, 192, y, { align: 'right' });

  if (invoice.showAmountInWords) {
    y += 7;
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    const wordsLine = `Amount in Words: ${formatAmountInWords(math.grandTotal, invoice.currency)}`;
    const wrapped = doc.splitTextToSize(wordsLine, 180);
    wrapped.forEach((line: string) => {
      doc.text(line, 15, y);
      y += 4.5;
    });
  }

  const bankDetails = invoice.bankDetails;
  if (bankDetails && invoice.showBankDetails !== false) {
    y += 12;
    doc.setFillColor(255, 251, 247);
    doc.setDrawColor(254, 215, 170);
    doc.roundedRect(15, y, 180, 32, 3, 3, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(194, 65, 12);
    doc.text('PAYMENT & BANK WIRE DETAILS', 19, y + 6);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    const l1: string[] = [];
    if (bankDetails.bankName) l1.push(`Bank: ${bankDetails.bankName}`);
    if (bankDetails.accountName) l1.push(`Beneficiary: ${bankDetails.accountName}`);
    if (bankDetails.accountNumber) l1.push(`A/C: ${bankDetails.accountNumber}`);

    const l2: string[] = [];
    if (bankDetails.routingCode) l2.push(`IFSC: ${bankDetails.routingCode}`);
    if (options.allowUpiQr && bankDetails.upiId) l2.push(`UPI ID: ${bankDetails.upiId}`);

    doc.text(l1.join('  •  '), 19, y + 12);
    if (l2.length > 0) doc.text(l2.join('  •  '), 19, y + 17);
    if (bankDetails.paymentInstructions) {
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Note: ${bankDetails.paymentInstructions}`, 19, y + 23);
    }

    if (options.allowUpiQr && upiQrDataUrl) {
      try {
        doc.addImage(upiQrDataUrl, 'PNG', 168, y + 3, 24, 24);
        doc.setFontSize(5.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(194, 65, 12);
        doc.text('SCAN TO PAY (UPI)', 180, y + 29, { align: 'center' });
      } catch {}
    }
  }

  if (options.enforceWatermark === true) {
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(options.watermarkText || `Made with ${brandName || 'Navobill'}`, 105, 282, {
      align: 'center',
    });
  }

  doc.save(`${getCleanFilenameBase(invoice)}.pdf`);
};
