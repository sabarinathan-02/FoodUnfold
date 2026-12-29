import type { LucideIcon } from 'lucide-react';
import { Button } from './button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9BFA8] bg-[#FFFDF8] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0EC] text-[#1F4D3A]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-[#2B2A27]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#6B675E]">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
