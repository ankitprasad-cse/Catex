import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { Order } from '../types/canteen';
import {
  buildVerifyReceiptUrl,
  formatDateTime,
  formatINR,
} from '../utils/formatters';
import { OrderStatusStepper } from './OrderStatusStepper';
import { VegIndicator } from './VegIndicator';

interface VerifyReceiptPageProps {
  orderId: string;
  order: Order | null;
  isLiveSynced: boolean;
  onBackToApp: () => void;
}

export function VerifyReceiptPage({
  orderId,
  order,
  isLiveSynced,
  onBackToApp,
}: VerifyReceiptPageProps) {
  if (!order) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-white border border-[#E7E5E4] rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#1C1917]">
            Receipt Not Found
          </h1>
          <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
            No verifiable canteen receipt was found for Order ID{' '}
            <span className="font-mono font-semibold text-[#1C1917]">
              {orderId}
            </span>
            . Please re-scan the student&apos;s QR code from their E-Receipt.
          </p>
          <button
            type="button"
            onClick={onBackToApp}
            className="mt-6 h-11 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to CanteenX</span>
          </button>
        </div>
      </div>
    );
  }

  const verifyUrl = buildVerifyReceiptUrl(order);

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
          <button
            type="button"
            onClick={onBackToApp}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Open Canteen Portal</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 px-4 rounded-lg border border-[#D6D3D1] bg-white hover:bg-[#F5F2EC] text-sm font-medium text-[#1C1917] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>

        {/* Official Receipt Card */}
        <article className="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden shadow-xs">
          {/* Verified Green Banner */}
          <div className="px-6 sm:px-8 py-7 bg-[#F0FDF4] border-b border-[#BBF7D0] text-center">
            <div className="w-14 h-14 rounded-full bg-[#16A34A] text-white flex items-center justify-center mx-auto mb-3.5 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#15803D]">
              DEMO PAYMENT SUCCESSFUL
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1.5 text-balance">
              Official Order Verification Receipt
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              <span className="font-display font-extrabold tracking-tight text-[#1C1917]">
                Canteen<span className="text-[#EA580C]">X</span>
              </span>{' '}
              · Central Academic Block
            </p>
          </div>

          {/* Core Verification Grid */}
          <div className="px-6 sm:px-8 py-6 space-y-7">
            {/* Live Kitchen Status Bar */}
            <div className="p-5 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                  <span>
                    {isLiveSynced
                      ? 'Live Kitchen Progress'
                      : 'Verified QR Receipt Status'}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#EA580C]">
                  {isLiveSynced ? 'Current Stage' : 'Status at Issue'}:{' '}
                  {order.status}
                </span>
              </div>
              <OrderStatusStepper status={order.status} />
            </div>

            {/* Metadata Details + Compact QR */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <dl className="sm:col-span-8 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="text-xs text-[#78716C]">Order ID</dt>
                  <dd className="font-mono font-semibold text-[#1C1917] mt-0.5">
                    {order.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">Date &amp; Time</dt>
                  <dd className="font-mono text-xs sm:text-sm font-medium text-[#1C1917] mt-0.5 tabular-nums">
                    {formatDateTime(order.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">Student Name</dt>
                  <dd className="font-semibold text-[#1C1917] mt-0.5">
                    {order.studentName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">SIN Number</dt>
                  <dd className="font-mono font-semibold text-[#1C1917] mt-0.5">
                    {order.studentSin}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">Pickup Slot</dt>
                  <dd className="font-medium text-[#1C1917] mt-0.5">
                    {order.pickupSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#78716C]">Payment Method</dt>
                  <dd className="font-medium text-[#1C1917] mt-0.5">
                    {order.paymentMethod} (Demo)
                  </dd>
                </div>
              </dl>

              <div className="sm:col-span-4 flex flex-col items-center justify-center p-3 bg-white border border-[#E7E5E4] rounded-xl">
                <QRCodeSVG
                  value={verifyUrl}
                  size={120}
                  bgColor="#FFFFFF"
                  fgColor="#1C1917"
                  level="L"
                  includeMargin={true}
                />
                <span className="mt-1.5 font-mono text-[10px] text-[#78716C]">
                  {order.id}
                </span>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="pt-5 border-t border-[#E7E5E4]">
              <h2 className="font-display text-sm font-bold text-[#1C1917] mb-3">
                Itemized Order Details
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E7E5E4] text-left text-xs text-[#78716C]">
                      <th className="py-2 font-medium">Item</th>
                      <th className="py-2 font-medium text-right">Qty</th>
                      <th className="py-2 font-medium text-right">Unit</th>
                      <th className="py-2 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F2EC]">
                    {order.items.map((line) => (
                      <tr key={line.itemId}>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2">
                            <VegIndicator isVeg={line.isVeg} />
                            <span className="font-medium text-[#1C1917]">
                              {line.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-mono tabular-nums text-[#57534E]">
                          {line.quantity}
                        </td>
                        <td className="py-3 text-right font-mono tabular-nums text-[#57534E]">
                          {formatINR(line.price)}
                        </td>
                        <td className="py-3 text-right font-mono tabular-nums font-semibold text-[#1C1917]">
                          {formatINR(line.price * line.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {order.cookingInstructions && (
                <div className="mt-4 pt-3 border-t border-dashed border-[#E7E5E4] text-xs text-[#57534E]">
                  <span className="font-semibold text-[#1C1917]">
                    Cooking Instructions:
                  </span>{' '}
                  {order.cookingInstructions}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-[#E7E5E4] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#1C1917]">Total Paid</p>
                  <p className="text-xs text-[#15803D]">
                    Verified Prototype Demo Transaction
                  </p>
                </div>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#15803D]">
                  {formatINR(order.totalAmount)}
                </p>
              </div>
            </div>
          </div>

          {/* Receipt Footer */}
          <div className="px-6 sm:px-8 py-4 bg-[#FAF9F6] border-t border-[#E7E5E4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
            <span>Verified via CanteenX Digital Token System</span>
            <span className="font-mono">Last updated: {formatDateTime(order.updatedAt)}</span>
          </div>
        </article>
      </div>
    </div>
  );
}
