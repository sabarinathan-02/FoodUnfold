import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Utensils } from 'lucide-react';
import { findLocalDishMatch, googleImagesUrl, lookupFoodImage } from '@/services/imageLookupService';
import type { FoodVariation } from '@/types';

interface VarietyCardProps {
  variation: FoodVariation;
  fallbackImage: string;
}

export function VarietyCard({ variation, fallbackImage }: VarietyCardProps) {
  const localMatch = findLocalDishMatch(variation.name);
  const [imgUrl, setImgUrl] = useState<string | null>(localMatch?.image ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (localMatch) {
      setImgUrl(localMatch.image);
      return;
    }
    let active = true;
    void lookupFoodImage(variation.name, 'variety').then((url) => {
      if (active) setImgUrl(url ?? fallbackImage);
    });
    return () => {
      active = false;
    };
  }, [variation.name, localMatch, fallbackImage]);

  const content = (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#DED5C2] bg-[#F6F1E7]/60 transition-all hover:border-[#1F4D3A]/45 hover:bg-[#FFFDF8] hover:shadow-sm h-full">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE9DC]">
        {imgUrl && !failed ? (
          <img
            src={imgUrl}
            alt={variation.name}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#6B675E]">
            <Utensils className="h-6 w-6 text-[#1F4D3A]/50" />
          </div>
        )}
        {!localMatch && (
          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#FFFDF8]/90 text-[#6B675E] opacity-0 group-hover:opacity-100 transition-opacity">
            <ExternalLink className="h-3 w-3" />
          </span>
        )}
      </div>
      <div className="p-2.5 space-y-0.5">
        <h3 className="text-xs sm:text-sm font-semibold text-[#2B2A27] group-hover:text-[#1F4D3A] transition-colors line-clamp-1">
          {variation.name}
        </h3>
        {variation.tasteHint && (
          <p className="text-[11px] font-medium text-[#1F4D3A]/85 line-clamp-1">{variation.tasteHint}</p>
        )}
      </div>
    </div>
  );

  if (localMatch) {
    return <Link to={`/food/${localMatch.slug}`}>{content}</Link>;
  }

  return (
    <a
      href={googleImagesUrl(`${variation.name} dish`)}
      target="_blank"
      rel="noopener noreferrer"
      title={`View images of ${variation.name}`}
    >
      {content}
    </a>
  );
}
