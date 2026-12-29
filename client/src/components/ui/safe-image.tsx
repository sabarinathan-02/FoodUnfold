import { useState } from 'react';
import { Utensils } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeFoodImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function SafeFoodImage({
  src,
  alt,
  className,
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: SafeFoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          aspectClass,
          'flex flex-col items-center justify-center bg-[#EFE9DC] text-[#6B675E] p-4 text-center',
          className
        )}
      >
        <Utensils className="h-7 w-7 mb-2 text-[#1F4D3A]/60" />
        <span className="text-xs font-medium line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={cn(aspectClass, 'relative overflow-hidden bg-[#EFE9DC]', className)}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover img-fade"
      />
    </div>
  );
}
