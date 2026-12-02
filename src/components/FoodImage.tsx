import { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  categoryLabel?: string;
}

export function FoodImage({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  categoryLabel,
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5F2EC] text-[#78716C] select-none px-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-11 h-11 rounded-full bg-white border border-[#E7E5E4] flex items-center justify-center mb-2.5 text-[#D97706]">
          <UtensilsCrossed className="w-5 h-5" />
        </div>
        <span className="font-display text-sm font-semibold text-[#1C1917] line-clamp-1">
          {alt}
        </span>
        {categoryLabel && (
          <span className="text-xs text-[#78716C] mt-0.5">{categoryLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      style={{ objectPosition }}
      className={`object-cover ${className}`}
    />
  );
}
