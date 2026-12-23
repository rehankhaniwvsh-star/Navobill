import React from 'react';
import type { InvoiceTemplateStyle } from '../types';

interface TemplateStyleMiniThumbProps {
  styleId: InvoiceTemplateStyle;
  accentHex?: string;
  compact?: boolean;
}

/**
 * Pure visual miniature invoice layout thumbnail used inside the
 * Invoice Studio template picker and the /templates Design Styles gallery.
 */
export const TemplateStyleMiniThumb: React.FC<TemplateStyleMiniThumbProps> = ({
  styleId,
  accentHex = '#FF5238',
  compact = false,
}) => {
  const heightClass = compact ? 'h-16' : 'h-48 sm:h-52';
  const paperPad = compact ? 'p-1.5' : 'p-4';

  if (styleId === 'Executive') {
    return (
      <div
        aria-hidden="true"
        className={`w-full ${heightClass} rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs select-none`}
      >
        <div
          className={`${compact ? 'px-1.5 py-1.5' : 'px-3.5 py-3'} bg-[#0F172A] flex items-start justify-between gap-2`}
          style={{ borderBottom: `${compact ? 2 : 3}px solid ${accentHex}` }}
        >
          <div className="space-y-1 min-w-0">
            <div className={`${compact ? 'w-10 h-1.5' : 'w-20 h-2.5'} rounded-xs bg-white/95`} />
            {!compact && <div className="w-24 h-1.5 rounded-xs bg-white/40" />}
          </div>
          <div className="text-right space-y-1 shrink-0">
            <div
              className={`${compact ? 'w-7 h-1' : 'w-12 h-1.5'} rounded-xs ml-auto`}
              style={{ backgroundColor: accentHex }}
            />
            {!compact && <div className="w-14 h-2 rounded-xs bg-white/90 ml-auto" />}
          </div>
        </div>
        {!compact && (
          <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/90 px-3 py-1.5 text-[7px] font-mono text-slate-500">
            <div className="pr-2">
              <div className="uppercase tracking-wider text-[6px] text-slate-400">Issued</div>
              <div className="font-semibold text-slate-800">23 Dec 2026</div>
            </div>
            <div className="px-2">
              <div className="uppercase tracking-wider text-[6px] text-slate-400">Due</div>
              <div className="font-semibold text-slate-800">06 Jan 2027</div>
            </div>
            <div className="pl-2 text-right">
              <div className="uppercase tracking-wider text-[6px] text-slate-400">Status</div>
              <div className="font-bold text-emerald-700">PAID</div>
            </div>
          </div>
        )}
        <div className={`${paperPad} flex-1 flex flex-col justify-between`}>
          <div className={compact ? 'space-y-1' : 'space-y-2'}>
            {!compact && (
              <div className="bg-[#0F172A] rounded-xs px-2 py-1 flex justify-between items-center">
                <div className="w-14 h-1 rounded-xs bg-white/80" />
                <div className="w-8 h-1 rounded-xs bg-white/80" />
              </div>
            )}
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-10 h-1' : 'w-24 h-1.5'} rounded-xs bg-slate-300`} />
              <div className={`${compact ? 'w-5 h-1' : 'w-10 h-1.5'} rounded-xs bg-slate-700`} />
            </div>
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-8 h-1' : 'w-20 h-1.5'} rounded-xs bg-slate-200`} />
              <div className={`${compact ? 'w-4 h-1' : 'w-8 h-1.5'} rounded-xs bg-slate-500`} />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 pt-1">
            {!compact ? (
              <div className="space-y-0.5">
                <div className="w-16 h-px bg-slate-300" />
                <div className="text-[6px] uppercase tracking-wider text-slate-400 font-semibold">
                  Authorized Sign.
                </div>
              </div>
            ) : (
              <div />
            )}
            <div
              className={`${compact ? 'px-1.5 py-0.5' : 'px-2.5 py-1.5'} bg-[#0F172A] rounded-xs flex items-center gap-2`}
            >
              {!compact && (
                <span className="text-[6.5px] uppercase tracking-wider text-slate-300 font-semibold">
                  Total
                </span>
              )}
              <span
                className={`${compact ? 'w-5 h-1.5' : 'w-10 h-2'} rounded-xs`}
                style={{ backgroundColor: '#FFFFFF' }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (styleId === 'Editorial') {
    return (
      <div
        aria-hidden="true"
        className={`w-full ${heightClass} rounded-lg border border-[#E5DFD5] bg-[#FFFFFF] overflow-hidden flex flex-col shadow-xs select-none`}
      >
        <div
          className={`${compact ? 'px-1.5 py-1.5' : 'px-4 pt-4 pb-3'} bg-[#FAF7F2] border-b border-[#D6CFC2]`}
        >
          <div className={`${compact ? 'border-b border-[#E5DFD5] pb-1' : 'border-b border-[#D6CFC2] pb-2.5'} flex items-end justify-between gap-2`}>
            <div className="min-w-0">
              <div
                className={`${compact ? 'text-[7px]' : 'text-[13px]'} leading-none text-[#1C1917] font-semibold tracking-tight truncate`}
                style={{ fontFamily: "'Lora', Georgia, serif" }}
              >
                Atelier Studio
              </div>
              {!compact && (
                <div className="text-[6.5px] uppercase tracking-[0.18em] text-[#78716C] mt-1">
                  Invoice · No. 048
                </div>
              )}
            </div>
            {!compact && (
              <div
                className="text-[11px] italic text-[#7C5E3C] leading-none"
                style={{ fontFamily: "'Lora', Georgia, serif" }}
              >
                Invoice
              </div>
            )}
          </div>
        </div>
        <div className={`${paperPad} flex-1 flex flex-col justify-between`}>
          <div className={compact ? 'space-y-1' : 'space-y-2.5'}>
            {!compact && (
              <div className="flex justify-between text-[6.5px] text-[#78716C] uppercase tracking-[0.14em] border-b border-[#E5DFD5] pb-1">
                <span>Description</span>
                <span>Amount</span>
              </div>
            )}
            <div className="flex justify-between items-center border-b border-[#F0EBE2] pb-1">
              <div className={`${compact ? 'w-11 h-1' : 'w-24 h-1.5'} rounded-xs bg-[#D6CFC2]`} />
              <div className={`${compact ? 'w-5 h-1' : 'w-10 h-1.5'} rounded-xs bg-[#44403C]`} />
            </div>
            <div className="flex justify-between items-center border-b border-[#F0EBE2] pb-1">
              <div className={`${compact ? 'w-8 h-1' : 'w-20 h-1.5'} rounded-xs bg-[#E5DFD5]`} />
              <div className={`${compact ? 'w-4 h-1' : 'w-8 h-1.5'} rounded-xs bg-[#78716C]`} />
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <div className={`${compact ? 'w-10 border-y border-[#1C1917] py-0.5' : 'w-28 border-y border-[#1C1917] py-1.5'} flex items-center justify-between`}>
              {!compact && (
                <span className="text-[6.5px] uppercase tracking-[0.14em] text-[#57534E]">
                  Total Due
                </span>
              )}
              <span
                className={`${compact ? 'text-[7px]' : 'text-[11px]'} font-bold text-[#1C1917] leading-none`}
                style={{ fontFamily: "'Lora', Georgia, serif" }}
              >
                ₹42,500
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (styleId === 'Obsidian') {
    return (
      <div
        aria-hidden="true"
        className={`w-full ${heightClass} rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs select-none`}
      >
        <div className={`${compact ? 'p-1.5' : 'p-3.5'} bg-[#111827] flex items-center justify-between gap-2`}>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`${compact ? 'w-2.5 h-2.5' : 'w-4 h-4'} rounded-xs shrink-0`}
                style={{ backgroundColor: accentHex }}
              />
              <div className={`${compact ? 'w-8 h-1.5' : 'w-16 h-2.5'} rounded-xs bg-white/95`} />
            </div>
            {!compact && <div className="w-20 h-1.5 rounded-xs bg-white/35" />}
          </div>
          <div
            className={`${compact ? 'px-1.5 py-1' : 'px-2.5 py-1.5'} rounded bg-white/10 border border-white/15 text-right shrink-0`}
          >
            {!compact && (
              <div className="text-[6px] uppercase tracking-[0.14em] text-slate-300">
                Amount Due
              </div>
            )}
            <div
              className={`${compact ? 'text-[6.5px]' : 'text-[10.5px]'} font-mono font-bold text-white leading-tight tabular-nums`}
            >
              ₹42,500
            </div>
          </div>
        </div>
        {!compact && (
          <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 px-3 py-1.5 text-[6.5px] font-mono">
            <div className="pr-1.5">
              <div className="text-slate-400 uppercase">Ref</div>
              <div className="font-bold text-slate-900">INV-048</div>
            </div>
            <div className="px-1.5">
              <div className="text-slate-400 uppercase">Due</div>
              <div className="font-bold text-slate-900">06 Jan</div>
            </div>
            <div className="pl-1.5 text-right">
              <div className="text-slate-400 uppercase">Terms</div>
              <div className="font-bold text-slate-900">Net 14</div>
            </div>
          </div>
        )}
        <div className={`${paperPad} flex-1 flex flex-col justify-between`}>
          <div className={compact ? 'space-y-1' : 'space-y-2'}>
            {!compact && (
              <div className="bg-slate-100 rounded px-2 py-1 flex justify-between">
                <div className="w-14 h-1 rounded-xs bg-slate-500" />
                <div className="w-8 h-1 rounded-xs bg-slate-500" />
              </div>
            )}
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-10 h-1' : 'w-24 h-1.5'} rounded-xs bg-slate-300`} />
              <div className={`${compact ? 'w-5 h-1' : 'w-10 h-1.5'} rounded-xs bg-slate-800`} />
            </div>
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-8 h-1' : 'w-20 h-1.5'} rounded-xs bg-slate-200`} />
              <div className={`${compact ? 'w-4 h-1' : 'w-8 h-1.5'} rounded-xs bg-slate-500`} />
            </div>
          </div>
          <div className="flex justify-end">
            <div
              className={`${compact ? 'px-1.5 py-0.5' : 'px-2.5 py-1.5'} rounded border border-[#111827] flex items-center gap-2`}
            >
              {!compact && (
                <span className="text-[6.5px] font-bold uppercase tracking-wider text-slate-500">
                  Payable
                </span>
              )}
              <span
                className={`${compact ? 'w-4 h-1.5' : 'w-9 h-2'} rounded-xs`}
                style={{ backgroundColor: accentHex }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (styleId === 'Modern') {
    return (
      <div
        aria-hidden="true"
        className={`w-full ${heightClass} rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs select-none`}
      >
        <div
          className={`${compact ? 'px-1.5 py-1.5' : 'px-3.5 py-3'} flex items-center justify-between gap-2`}
          style={{ backgroundColor: accentHex }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`${compact ? 'w-2.5 h-2.5' : 'w-4 h-4'} rounded bg-white/25 shrink-0`} />
            <div className={`${compact ? 'w-9 h-1.5' : 'w-16 h-2.5'} rounded-xs bg-white/95`} />
          </div>
          <div className={`${compact ? 'w-5 h-1' : 'w-10 h-2'} rounded-xs bg-white/80 shrink-0`} />
        </div>
        <div className={`${paperPad} flex-1 flex flex-col justify-between`}>
          <div className={compact ? 'space-y-1' : 'space-y-2'}>
            {!compact && (
              <div
                className="pb-1 flex justify-between"
                style={{ borderBottom: `2px solid ${accentHex}` }}
              >
                <div className="w-14 h-1 rounded-xs" style={{ backgroundColor: accentHex }} />
                <div className="w-8 h-1 rounded-xs" style={{ backgroundColor: accentHex }} />
              </div>
            )}
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-10 h-1' : 'w-24 h-1.5'} rounded-xs bg-slate-300`} />
              <div className={`${compact ? 'w-5 h-1' : 'w-10 h-1.5'} rounded-xs bg-slate-700`} />
            </div>
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-8 h-1' : 'w-20 h-1.5'} rounded-xs bg-slate-200`} />
              <div className={`${compact ? 'w-4 h-1' : 'w-8 h-1.5'} rounded-xs bg-slate-500`} />
            </div>
          </div>
          <div className="flex justify-end items-center gap-1.5 pt-1 border-t border-slate-100">
            {!compact && <div className="w-10 h-1.5 rounded-xs bg-slate-300" />}
            <div
              className={`${compact ? 'w-6 h-1.5' : 'w-12 h-2.5'} rounded-xs`}
              style={{ backgroundColor: accentHex }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (styleId === 'Classic') {
    return (
      <div
        aria-hidden="true"
        className={`w-full ${heightClass} rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs select-none`}
      >
        <div
          className={`${compact ? 'px-1.5 py-1.5' : 'px-3.5 pt-3.5 pb-2.5'} flex items-center justify-between gap-2`}
          style={{ borderBottom: `${compact ? 2 : 2.5}px solid ${accentHex}` }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`${compact ? 'w-2.5 h-2.5' : 'w-4 h-4'} rounded shrink-0`}
              style={{ backgroundColor: accentHex }}
            />
            <div className={`${compact ? 'w-9 h-1.5' : 'w-18 h-2.5'} rounded-xs bg-slate-900`} />
          </div>
          <div className={`${compact ? 'w-5 h-1' : 'w-10 h-2'} rounded-xs bg-slate-400 shrink-0`} />
        </div>
        <div className={`${paperPad} flex-1 flex flex-col justify-between`}>
          <div className={compact ? 'space-y-1' : 'space-y-2'}>
            {!compact && (
              <div className="border-b border-slate-200 pb-1 flex justify-between">
                <div className="w-16 h-1 rounded-xs bg-slate-500" />
                <div className="w-8 h-1 rounded-xs bg-slate-500" />
              </div>
            )}
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-10 h-1' : 'w-24 h-1.5'} rounded-xs bg-slate-300`} />
              <div className={`${compact ? 'w-5 h-1' : 'w-10 h-1.5'} rounded-xs bg-slate-700`} />
            </div>
            <div className="flex justify-between items-center">
              <div className={`${compact ? 'w-8 h-1' : 'w-20 h-1.5'} rounded-xs bg-slate-200`} />
              <div className={`${compact ? 'w-4 h-1' : 'w-8 h-1.5'} rounded-xs bg-slate-500`} />
            </div>
          </div>
          <div className="flex justify-end items-center gap-1.5 pt-1 border-t border-slate-200">
            {!compact && <div className="w-10 h-1.5 rounded-xs bg-slate-400" />}
            <div
              className={`${compact ? 'w-6 h-1.5' : 'w-12 h-2.5'} rounded-xs`}
              style={{ backgroundColor: accentHex }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Minimal
  return (
    <div
      aria-hidden="true"
      className={`w-full ${heightClass} rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs select-none`}
    >
      <div
        className={`${compact ? 'px-1.5 py-1.5' : 'px-3.5 pt-3.5 pb-2.5'} border-b border-slate-200 flex items-center justify-between gap-2`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} rounded-full shrink-0`}
            style={{ backgroundColor: accentHex }}
          />
          <div className={`${compact ? 'w-9 h-1.5' : 'w-16 h-2'} rounded-xs bg-slate-900`} />
        </div>
        <div className={`${compact ? 'w-5 h-1' : 'w-9 h-1.5'} rounded-xs bg-slate-300 shrink-0`} />
      </div>
      <div className={`${paperPad} flex-1 flex flex-col justify-between`}>
        <div className={compact ? 'space-y-1' : 'space-y-2.5'}>
          <div className="flex justify-between items-center border-b border-slate-100 pb-1">
            <div className={`${compact ? 'w-10 h-1' : 'w-24 h-1.5'} rounded-xs bg-slate-200`} />
            <div className={`${compact ? 'w-5 h-1' : 'w-9 h-1.5'} rounded-xs bg-slate-600`} />
          </div>
          <div className="flex justify-between items-center border-b border-slate-100 pb-1">
            <div className={`${compact ? 'w-8 h-1' : 'w-18 h-1.5'} rounded-xs bg-slate-200`} />
            <div className={`${compact ? 'w-4 h-1' : 'w-8 h-1.5'} rounded-xs bg-slate-500`} />
          </div>
        </div>
        <div className="flex justify-end items-center gap-1.5 pt-1 border-t border-slate-200">
          {!compact && <div className="w-8 h-1 rounded-xs bg-slate-400" />}
          <div className={`${compact ? 'w-6 h-1.5' : 'w-11 h-2'} rounded-xs bg-slate-900`} />
        </div>
      </div>
    </div>
  );
};
