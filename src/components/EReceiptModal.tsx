import { CheckCircle2, ExternalLink, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { Order } from '../types/canteen';
import {
  buildVerifyReceiptUrl,
  formatDateTime,
  formatINR,
} from '../utils/formatters';
import { OrderStatusStepper } from './OrderStatusStepper';
import { VegIndicator } from './VegIndicator';

interface EReceiptModalProps {
  order: Order | null;
  onClose: () => void;
  onOpenVerifyPage: (orderId: string) => void;
}

export function EReceiptModal({
  order,
  onClose,
  onOpenVerifyPage,
}: EReceiptModalProps) {
  if (!order) return null;

  const verifyUrl = buildVerifyReceiptUrl(order);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Digital E-Receipt for Order ${order.id}`}
    >
      <div
        className="fixed inset-0 bg-[#1C1917]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl bg-white border border-[#E7E5E4] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Verified Header */}
        <div className="px-6 py-5 bg-[#F0FDF4] border-b border-[#BBF7D0] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-mono font-semibold text-[#15803D] tracking-wide">
                DEMO PAYMENT SUCCESSFUL
              </p>
              <h2 className="font-display text-lg font-bold text-[#1C1917] mt-0.5">
                <span className="font-extrabold tracking-tight">
                  Canteen<span className="text-[#EA580C]">X</span>
                </span>{' '}
                Digital E-Receipt
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5 font-mono tabular-nums">
                {order.id} · {formatDateTime(order.createdAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close E-Receipt"
            className="w-9 h-9 rounded-lg border border-[#BBF7D0] bg-white/80 flex items-center justify-center text-[#1C1917] hover:bg-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-6 py-6 space-y-6">
          {/* Live Kitchen Status */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#57534E]">
                Live Kitchen Status
              </span>
              <span className="text-xs font-semibold text-[#EA580C]">
                {order.status}
              </span>
            </div>
            <OrderStatusStepper status={order.status} compact />
          </div>

          {/* Scannable QR Code Section */}
          <div className="pt-5 border-t border-[#E7E5E4] grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 bg-white border border-[#E7E5E4] rounded-xl">
              <QRCodeSVG
                value={verifyUrl}
                size={168}
                bgColor="#FFFFFF"
                fgColor="#1C1917"
                level="L"
                includeMargin={true}
              />
              <span className="mt-2 text-[11px] font-mono text-[#57534E] flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5 text-[#EA580C]" />
                Scan on Any Phone
              </span>
            </div>

            <div className="sm:col-span-7 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#57534E]">Student</span>
                <span className="font-semibold text-[#1C1917] text-right">
                  {order.studentName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#57534E]">SIN Number</span>
                <span className="font-mono font-medium text-[#1C1917]">
                  {order.studentSin}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#57534E]">Pickup Slot</span>
                <span className="font-medium text-[#1C1917]">
                  {order.pickupSlot}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#57534E]">Payment Mode</span>
                <span className="font-medium text-[#1C1917]">
                  {order.paymentMethod} (Demo)
                </span>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => onOpenVerifyPage(order.id)}
                  className="w-full h-10 px-4 rounded-lg bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>Preview / Scan Receipt Page</span>
                </button>
              </div>
            </div>
          </div>

          {/* Itemized Ledger */}
          <div className="pt-5 border-t border-[#E7E5E4]">
            <h3 className="text-xs font-semibold text-[#57534E] mb-3">
              Itemized Bill
            </h3>
            <div className="space-y-2.5 text-sm">
              {order.items.map((line) => (
                <div
                  key={line.itemId}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <VegIndicator isVeg={line.isVeg} />
                    <span className="text-[#1C1917] truncate">
                      {line.name}
                    </span>
                    <span className="font-mono text-xs text-[#78716C] shrink-0">
                      ×{line.quantity}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-[#1C1917] shrink-0">
                    {formatINR(line.price * line.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {order.cookingInstructions && (
              <p className="mt-3 pt-3 border-t border-dashed border-[#E7E5E4] text-xs text-[#57534E]">
                Kitchen Note:{' '}
                <span className="text-[#1C1917]">{order.cookingInstructions}</span>
              </p>
            )}

            <div className="mt-4 pt-3 border-t border-[#E7E5E4] flex items-center justify-between text-base font-bold text-[#1C1917]">
              <span>Total Paid</span>
              <span className="font-mono text-lg tabular-nums text-[#15803D]">
                {formatINR(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF9F6] border-t border-[#E7E5E4] flex items-center justify-between gap-4">
          <p className="text-xs text-[#57534E]">
            Show this QR code when status reads <strong className="text-[#1C1917]">Placed for Collection</strong>.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-[#D6D3D1] bg-white text-sm font-medium text-[#1C1917] hover:bg-[#F5F2EC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
