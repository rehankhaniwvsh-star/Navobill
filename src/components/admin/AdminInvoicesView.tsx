import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, Printer, Search, Trash2, X } from 'lucide-react';
import type { AnalyticsEventRecord, ManagedInvoiceRecord } from '../../types/adminOps';
import type { InvoiceTemplateStyle } from '../../types';

interface AdminInvoicesViewProps {
  invoices: ManagedInvoiceRecord[];
  analyticsEvents: AnalyticsEventRecord[];
  onDeleteInvoice: (invoiceId: string) => Promise<void>;
  onToast: (type: 'ok' | 'err', text: string) => void;
}

export const AdminInvoicesView: React.FC<AdminInvoicesViewProps> = ({
  invoices,
  analyticsEvents,
  onDeleteInvoice,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [minAmount, setMinAmount] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [previewInv, setPreviewInv] = useState<ManagedInvoiceRecord | null>(null);

  const eventCounts = useMemo(
    () => ({
      generated: analyticsEvents.filter((e) => e.eventName === 'invoice_generated').length,
      pdfs: analyticsEvents.filter((e) => e.eventName === 'pdf_downloaded').length,
      started: analyticsEvents.filter((e) => e.eventName === 'invoice_started').length,
    }),
    [analyticsEvents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minAmount ? Number(minAmount) : 0;
    return invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (min > 0 && inv.amount < min) return false;
      if (dateFrom && inv.issueDate < dateFrom) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        inv.businessName.toLowerCase().includes(q) ||
        inv.userEmail.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter, minAmount, dateFrom]);

  const handleExportCsv = () => {
    const headers = ['Invoice #', 'Business', 'Client', 'Issue Date', 'Due Date', 'Currency', 'Amount', 'Tax %', 'Status', 'Template'];
    const esc = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((i) => [
      i.invoiceNumber,
      i.businessName,
      i.clientName,
      i.issueDate,
      i.dueDate,
      i.currency,
      i.amount,
      i.taxRate,
      i.status,
      i.templateStyle,
    ]);
    const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `navobill-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async (inv: ManagedInvoiceRecord) => {
    try {
      const { downloadInvoicePdf } = await import('../../utils/pdfExport');
      await downloadInvoicePdf(
        {
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          businessName: inv.businessName,
          businessEmail: inv.userEmail,
          businessLogoLetter: inv.businessName.charAt(0).toUpperCase() || 'I',
          clientName: inv.clientName,
          clientEmail: inv.clientEmail,
          issueDate: inv.issueDate,
          dueDate: inv.dueDate,
          currency: inv.currency,
          status: inv.status,
          taxRate: inv.taxRate,
          taxType: 'add',
          discountAmount: 0,
          discountType: 'amount',
          themeColor: '#FF5238',
          templateStyle: (inv.templateStyle as InvoiceTemplateStyle) || 'Modern',
          hideWatermark: true,
          notes: 'Exported from Navobill Admin Panel',
          items: inv.items.map((it, idx) => ({
            id: `it_${idx}`,
            description: it.description,
            quantity: it.quantity,
            rate: it.rate,
          })),
        },
        inv.businessName,
        null
      );
      onToast('ok', `Downloaded PDF for ${inv.invoiceNumber}.`);
    } catch (err: any) {
      onToast('err', err?.message || 'Unable to generate PDF.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-neutral-900">Generated Invoices</h2>
          <p className="text-xs text-neutral-500">
            Search saved invoices by number, client, date, or amount; preview, download PDF, delete, or export CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Tracking Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-[11px] font-semibold text-neutral-500">Saved Invoices</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-neutral-900">
            {invoices.length}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-[11px] font-semibold text-neutral-500">Tracked Generated Events</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-neutral-900">
            {eventCounts.generated}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-[11px] font-semibold text-neutral-500">Tracked PDF Downloads</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {eventCounts.pdfs}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <p className="text-[11px] font-semibold text-neutral-500">Generator Sessions Started</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-neutral-700">
            {eventCounts.started}
          </p>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center space-y-2">
          <FileText className="w-8 h-8 text-neutral-300 mx-auto" />
          <p className="text-sm font-bold text-neutral-800">No cloud-saved invoices yet</p>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            Guest invoices remain client-side for privacy; tracking telemetry above shows{' '}
            <span className="font-mono font-bold text-neutral-900">{eventCounts.generated}</span>{' '}
            generated invoices and{' '}
            <span className="font-mono font-bold text-neutral-900">{eventCounts.pdfs}</span> PDF downloads.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="p-3 border-b border-neutral-200 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search invoice #, client, business, email…"
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-neutral-200 focus:outline-none focus:border-[#FF5238]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Sent">Sent</option>
              <option value="Overdue">Overdue</option>
              <option value="Draft">Draft</option>
            </select>
            <input
              type="number"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              placeholder="Min amount"
              className="w-28 px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200"
            />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-[11px] font-bold uppercase text-neutral-500">
                  <th className="py-2.5 px-4">Invoice #</th>
                  <th className="py-2.5 px-4">Client</th>
                  <th className="py-2.5 px-4">Issuer</th>
                  <th className="py-2.5 px-4">Issue Date</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-neutral-50">
                    <td className="py-2.5 px-4 font-mono font-bold text-neutral-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-2.5 px-4">
                      <p className="font-semibold text-neutral-900">{inv.clientName}</p>
                      <p className="text-[11px] text-neutral-500">{inv.clientEmail}</p>
                    </td>
                    <td className="py-2.5 px-4 text-neutral-700">{inv.businessName}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-neutral-600">
                      {inv.issueDate}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-neutral-900">
                      {inv.currency}
                      {inv.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded border text-[11px] font-semibold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : inv.status === 'Overdue'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : inv.status === 'Sent'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewInv(inv)}
                          title="Preview Invoice"
                          className="p-1.5 rounded border border-neutral-200 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(inv)}
                          title="Download PDF"
                          className="p-1.5 rounded border border-neutral-200 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onDeleteInvoice(inv.id)
                              .then(() => onToast('ok', `Deleted ${inv.invoiceNumber}.`))
                              .catch((e) => onToast('err', e.message))
                          }
                          title="Delete"
                          className="p-1.5 rounded border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoice Preview Modal */}
      {previewInv && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF5238]">
                  {previewInv.templateStyle} Template
                </p>
                <h3 className="text-base font-extrabold text-neutral-900 mt-0.5">
                  {previewInv.invoiceNumber}
                </h3>
                <p className="text-xs text-neutral-500">
                  From {previewInv.businessName} → {previewInv.clientName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewInv(null)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-neutral-200 rounded-xl divide-y divide-neutral-100 text-xs">
              {previewInv.items.map((item, i) => (
                <div key={i} className="px-4 py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-neutral-900">{item.description}</p>
                    <p className="text-[11px] text-neutral-500">
                      Qty {item.quantity} × {previewInv.currency}
                      {item.rate.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-neutral-900">
                    {previewInv.currency}
                    {(item.quantity * item.rate).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              <div className="px-4 py-3 bg-neutral-50 flex items-center justify-between font-bold">
                <span>Total (incl. {previewInv.taxRate}% tax)</span>
                <span className="font-mono text-sm text-neutral-900">
                  {previewInv.currency}
                  {previewInv.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownloadPdf(previewInv)}
                className="px-4 py-2 rounded-lg bg-[#FF5238] hover:bg-[#e5432b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
