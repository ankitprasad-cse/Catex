import { useState } from 'react';
import { CheckCircle2, Info, Smartphone, Wallet, X } from 'lucide-react';
import type { CartItem, PaymentMethod, PickupSlot } from '../types/canteen';
import { formatINR } from '../utils/formatters';

interface DemoCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  pickupSlot: PickupSlot;
  cookingInstructions: string;
  studentName: string;
  studentSin: string;
  onConfirmPayment: (paymentMethod: PaymentMethod) => void;
}

export function DemoCheckoutModal({
  isOpen,
  onClose,
  items,
  pickupSlot,
  cookingInstructions,
  studentName,
  studentSin,
  onConfirmPayment,
}: DemoCheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Demo UPI');

  if (!isOpen) return null;

  const totalAmount = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Demo Payment Checkout"
    >
      <div
        className="fixed inset-0 bg-[#1C1917]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-white border border-[#E7E5E4] rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E7E5E4] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1917]">
              Demo Payment Checkout
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              {studentName} · <span className="font-mono">{studentSin}</span> · Pickup: {pickupSlot}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout modal"
            className="w-9 h-9 rounded-lg border border-[#E7E5E4] flex items-center justify-center text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Prototype Notice */}
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
            <div>
              <span className="font-semibold">Prototype Demo Checkout:</span> No
              real bank account or payment gateway is connected. Confirming
              generates an instant verifiable QR E-Receipt and dispatches your
              order to the kitchen board.
            </div>
          </div>

          {/* Payment Method Selection */}
          <div>
            <p className="text-sm font-semibold text-[#1C1917] mb-2.5">
              Select Demo Payment Mode
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('Demo UPI')}
                className={`p-4 rounded-lg border text-left transition-all cursor-pointer ${
                  paymentMethod === 'Demo UPI'
                    ? 'bg-[#FFF7ED] border-[#EA580C]'
                    : 'bg-white border-[#E7E5E4] hover:border-[#D6D3D1]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Smartphone
                    className={`w-5 h-5 ${
                      paymentMethod === 'Demo UPI'
                        ? 'text-[#EA580C]'
                        : 'text-[#57534E]'
                    }`}
                  />
                  {paymentMethod === 'Demo UPI' && (
                    <CheckCircle2 className="w-4 h-4 text-[#EA580C]" />
                  )}
                </div>
                <p className="text-sm font-semibold text-[#1C1917]">Demo UPI</p>
                <p className="text-xs text-[#57534E] mt-0.5 font-mono">
                  canteenx@demoupi
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Campus Wallet')}
                className={`p-4 rounded-lg border text-left transition-all cursor-pointer ${
                  paymentMethod === 'Campus Wallet'
                    ? 'bg-[#FFF7ED] border-[#EA580C]'
                    : 'bg-white border-[#E7E5E4] hover:border-[#D6D3D1]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Wallet
                    className={`w-5 h-5 ${
                      paymentMethod === 'Campus Wallet'
                        ? 'text-[#EA580C]'
                        : 'text-[#57534E]'
                    }`}
                  />
                  {paymentMethod === 'Campus Wallet' && (
                    <CheckCircle2 className="w-4 h-4 text-[#EA580C]" />
                  )}
                </div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  Campus Wallet
                </p>
                <p className="text-xs text-[#57534E] mt-0.5 font-mono tabular-nums">
                  Demo Balance: ₹1,250
                </p>
              </button>
            </div>
          </div>

          {/* Compact Order Summary */}
          <div className="pt-4 border-t border-[#E7E5E4]">
            <p className="text-sm font-semibold text-[#1C1917] mb-2.5">
              Order Summary
            </p>
            <div className="space-y-2 text-sm">
              {items.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 text-[#57534E]"
                >
                  <span className="truncate">
                    {quantity} × {item.name}
                  </span>
                  <span className="font-mono tabular-nums text-[#1C1917] shrink-0">
                    {formatINR(item.price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            {cookingInstructions.trim() && (
              <p className="mt-3 text-xs text-[#57534E] pt-2.5 border-t border-dashed border-[#E7E5E4]">
                Note: <span className="text-[#1C1917]">{cookingInstructions.trim()}</span>
              </p>
            )}

            <div className="mt-4 pt-3 border-t border-[#E7E5E4] flex items-center justify-between text-base font-bold text-[#1C1917]">
              <span>Total Demo Amount</span>
              <span className="font-mono text-lg tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-6 py-4 bg-[#FAF9F6] border-t border-[#E7E5E4] flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-lg border border-[#D6D3D1] bg-white text-sm font-medium text-[#1C1917] hover:bg-[#F5F2EC] transition-colors cursor-pointer whitespace-nowrap"
          >
            Back to Tray
          </button>
          <button
            type="button"
            onClick={() => onConfirmPayment(paymentMethod)}
            className="h-11 px-6 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Confirm Demo Payment · {formatINR(totalAmount)}
          </button>
        </div>
      </div>
    </div>
  );
}
