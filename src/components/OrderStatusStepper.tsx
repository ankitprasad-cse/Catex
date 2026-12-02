import { Check } from 'lucide-react';
import { ORDER_STATUS_FLOW, type OrderStatus } from '../types/canteen';

interface OrderStatusStepperProps {
  status: OrderStatus;
  compact?: boolean;
}

export function OrderStatusStepper({
  status,
  compact = false,
}: OrderStatusStepperProps) {
  const activeIdx = ORDER_STATUS_FLOW.indexOf(status);

  return (
    <div className="w-full" aria-label={`Order status: ${status}`}>
      <div className="flex items-start justify-between gap-1">
        {ORDER_STATUS_FLOW.map((step, idx) => {
          const isCompleted = idx < activeIdx || status === 'Completed';
          const isCurrent = idx === activeIdx && status !== 'Completed';

          return (
            <div
              key={step}
              className="flex-1 flex flex-col items-center text-center relative"
            >
              {/* Connector line */}
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-3 right-1/2 w-full h-[2px] -z-0 transition-colors duration-200 ${
                    idx <= activeIdx ? 'bg-[#16A34A]' : 'bg-[#E7E5E4]'
                  }`}
                />
              )}

              {/* Step circle */}
              <div
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold border transition-colors duration-200 ${
                  isCompleted
                    ? 'bg-[#16A34A] border-[#16A34A] text-white'
                    : isCurrent
                      ? 'bg-[#EA580C] border-[#EA580C] text-white'
                      : 'bg-white border-[#D6D3D1] text-[#78716C]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : idx + 1}
              </div>

              {/* Label */}
              <span
                className={`mt-2 leading-tight px-0.5 ${
                  compact ? 'text-[10px]' : 'text-[11px] sm:text-xs'
                } ${
                  isCurrent
                    ? 'font-semibold text-[#EA580C]'
                    : isCompleted
                      ? 'font-medium text-[#1C1917]'
                      : 'text-[#78716C]'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
