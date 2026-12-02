interface VegIndicatorProps {
  isVeg: boolean;
  showLabel?: boolean;
}

export function VegIndicator({ isVeg, showLabel = false }: VegIndicatorProps) {
  return (
    <span
      className="inline-flex items-center gap-1.5 shrink-0"
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={`w-4 h-4 rounded-[3px] border-[1.5px] flex items-center justify-center shrink-0 bg-white ${
          isVeg ? 'border-[#16A34A]' : 'border-[#DC2626]'
        }`}
      >
        {isVeg ? (
          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
        ) : (
          <svg
            viewBox="0 0 10 10"
            className="w-2.5 h-2.5 fill-[#DC2626]"
            aria-hidden="true"
          >
            <polygon points="5,1.2 9,8.5 1,8.5" />
          </svg>
        )}
      </span>
      {showLabel && (
        <span
          className={`text-xs font-medium ${
            isVeg ? 'text-[#15803D]' : 'text-[#B91C1C]'
          }`}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
}
