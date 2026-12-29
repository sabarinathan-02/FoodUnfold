import { useState } from 'react';
import { ExternalLink, Utensils } from 'lucide-react';
import { cleanSearchTerm, googleImagesUrl, lookupFoodImage } from '@/services/imageLookupService';

interface IngredientChipProps {
  name: string;
}

export function IngredientChip({ name }: IngredientChipProps) {
  const [hovered, setHovered] = useState(false);
  const [imgUrl, setImgUrl] = useState<string | null | undefined>(undefined);
  const [imgFailed, setImgFailed] = useState(false);

  const searchTerm = cleanSearchTerm(name);
  const href = googleImagesUrl(`${searchTerm} ingredient`);

  const handleEnter = () => {
    setHovered(true);
    if (imgUrl === undefined) {
      void lookupFoodImage(name, 'ingredient').then((url) => setImgUrl(url));
    }
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleEnter}
      onMouseLeave={() => setHovered(false)}
      onFocus={handleEnter}
      onBlur={() => setHovered(false)}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DED5C2] bg-[#F6F1E7] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#2B2A27] transition-all hover:border-[#1F4D3A] hover:bg-[#E8F0EC] hover:text-[#1F4D3A]"
      >
        <span>{name}</span>
        <ExternalLink className="h-3 w-3 opacity-45 shrink-0" />
      </a>

      {/* Hover Image Preview Card */}
      {hovered && (
        <div
          role="tooltip"
          className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-40 w-44 overflow-hidden rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] shadow-[0_12px_28px_-10px_rgba(43,42,39,0.28)]"
        >
          <div className="aspect-[4/3] w-full bg-[#EFE9DC] flex items-center justify-center overflow-hidden">
            {imgUrl && !imgFailed ? (
              <img
                src={imgUrl}
                alt={searchTerm}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : imgUrl === undefined ? (
              <div className="h-full w-full animate-pulse bg-[#EFE9DC]" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-[#6B675E] px-2 text-center">
                <Utensils className="h-5 w-5 text-[#1F4D3A]/60" />
                <span className="text-[10px]">Tap to search image</span>
              </div>
            )}
          </div>
          <div className="px-2.5 py-2 space-y-0.5">
            <p className="text-xs font-semibold text-[#2B2A27] truncate">{searchTerm}</p>
            <p className="text-[10px] font-medium text-[#1F4D3A]">Click for Google Images ↗</p>
          </div>
        </div>
      )}
    </div>
  );
}
