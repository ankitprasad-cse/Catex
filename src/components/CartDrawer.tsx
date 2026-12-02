import { Clock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { PICKUP_SLOTS, type CartItem, type PickupSlot } from '../types/canteen';
import { formatINR } from '../utils/formatters';
import { VegIndicator } from './VegIndicator';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  pickupSlot: PickupSlot;
  onPickupSlotChange: (slot: PickupSlot) => void;
  cookingInstructions: string;
  onCookingInstructionsChange: (value: string) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  pickupSlot,
  onPickupSlotChange,
  cookingInstructions,
  onCookingInstructionsChange,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Canteen Cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1917]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E7E5E4] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E7E5E4] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1917]">
              Your Canteen Tray
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5 tabular-nums">
              {totalCount === 0
                ? 'No items selected yet'
                : `${totalCount} ${totalCount === 1 ? 'item' : 'items'} · Pickup at Main Counter`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="w-10 h-10 rounded-lg border border-[#E7E5E4] flex items-center justify-center text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-14 h-14 rounded-full bg-[#FAF9F6] border border-[#E7E5E4] flex items-center justify-center text-[#78716C] mb-4">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#1C1917]">
              Your tray is empty
            </h3>
            <p className="text-sm text-[#57534E] mt-1.5 max-w-xs">
              Add freshly prepared breakfast, rolls, meals, or chai from the
              canteen menu to start an order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-5 py-2.5 rounded-lg bg-[#1C1917] text-white text-sm font-medium hover:bg-[#292524] transition-colors cursor-pointer whitespace-nowrap"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Cart Items List */}
              <div className="divide-y divide-[#E7E5E4]">
                {items.map(({ item, quantity }) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <VegIndicator isVeg={item.isVeg} />
                        <h3 className="text-sm font-semibold text-[#1C1917] truncate">
                          {item.name}
                        </h3>
                      </div>
                      <p className="font-mono text-xs text-[#57534E] mt-1 tabular-nums">
                        {formatINR(item.price)} each
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center border border-[#E7E5E4] rounded-lg overflow-hidden bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#1C1917] hover:bg-[#F5F2EC] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums text-[#1C1917]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#EA580C] hover:bg-[#F5F2EC] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                          {formatINR(item.price * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#78716C] hover:text-[#DC2626] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pickup Time Selector */}
              <div className="pt-4 border-t border-[#E7E5E4]">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917] mb-3">
                  <Clock className="w-4 h-4 text-[#D97706]" />
                  <span>Pickup Time Slot</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PICKUP_SLOTS.map((slot) => {
                    const selected = pickupSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => onPickupSlotChange(slot)}
                        className={`py-2.5 px-3 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-[#FFF7ED] border-[#EA580C] text-[#9A3412]'
                            : 'bg-white border-[#E7E5E4] text-[#57534E] hover:border-[#D6D3D1] hover:text-[#1C1917]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cooking Instructions */}
              <div>
                <label
                  htmlFor="cart-cooking-notes"
                  className="block text-sm font-semibold text-[#1C1917] mb-2"
                >
                  Cooking Instructions
                </label>
                <textarea
                  id="cart-cooking-notes"
                  rows={2}
                  maxLength={140}
                  value={cookingInstructions}
                  onChange={(e) => onCookingInstructionsChange(e.target.value)}
                  placeholder="e.g., Less spicy, extra green chutney, no onions..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6D3D1] bg-[#FAF9F6] text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:bg-white focus:border-[#EA580C] transition-colors resize-none"
                />
                <p className="text-[11px] text-[#78716C] mt-1 text-right tabular-nums">
                  {cookingInstructions.length}/140
                </p>
              </div>
            </div>

            {/* Footer Totals & Checkout CTA */}
            <div className="px-6 py-5 border-t border-[#E7E5E4] bg-[#FAF9F6]">
              <div className="space-y-1.5 mb-4 text-sm">
                <div className="flex items-center justify-between text-[#57534E]">
                  <span>Item Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#57534E]">
                  <span>Campus Counter Packaging</span>
                  <span className="font-mono tabular-nums text-[#15803D]">Free</span>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-[#E7E5E4] text-base font-bold text-[#1C1917]">
                  <span>To Pay</span>
                  <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full h-11 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Proceed to Demo Checkout · {formatINR(subtotal)}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
