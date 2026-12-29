import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#E8F0EC] text-[#1F4D3A]',
        neutral: 'bg-[#EFE9DC] text-[#2B2A27]',
        outline: 'border border-[#DED5C2] bg-[#FFFDF8] text-[#6B675E]',
        accent: 'bg-[#F7EAE5] text-[#B5573B]',
        solid: 'bg-[#1F4D3A] text-[#FFFDF8]',
        warning: 'bg-[#FBF3DC] text-[#7A5912] border border-[#E6D19A]',
        veg: 'bg-[#E9F3EA] text-[#1E5B2D]',
        nonveg: 'bg-[#F9E7E5] text-[#9B2C22]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
