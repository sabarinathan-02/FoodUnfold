import { useState } from 'react';
import { Check, MessageSquareWarning, ShieldCheck, X } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { cn } from '@/lib/utils';
import type { SubmissionStatus } from '@/types';

export function AdminModerationPage() {
  const { submissions, updateSubmissionStatus } = useAppState();
  const [filter, setFilter] = useState<'all' | SubmissionStatus>('pending');
  const [selectedId, setSelectedId] = useState<string>(submissions[0]?.id ?? '');
  const [note, setNote] = useState('');

  const filtered = filter === 'all' ? submissions : submissions.filter((s) => s.status === filter);
  const selected = filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null;

  const act = (status: SubmissionStatus) => {
    if (!selected) return;
    updateSubmissionStatus(selected.id, status, note.trim() || undefined);
    setNote('');
  };

  const counts = {
    all: submissions.length,
    pending: submissions.filter((s) => s.status === 'pending').length,
    approved: submissions.filter((s) => s.status === 'approved').length,
    'changes-requested': submissions.filter((s) => s.status === 'changes-requested').length,
    rejected: submissions.filter((s) => s.status === 'rejected').length,
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1F4D3A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Moderation Queue
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27] mt-0.5">
            Review community submissions
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['pending', 'all', 'approved', 'changes-requested', 'rejected'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium capitalize cursor-pointer transition-colors',
                filter === status
                  ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                  : 'border-[#DED5C2] bg-[#FFFDF8] text-[#6B675E] hover:text-[#2B2A27]'
              )}
            >
              {status.replace('-', ' ')} ({counts[status]})
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Queue list */}
        <div className="lg:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C9BFA8] bg-[#FFFDF8] p-8 text-center text-sm text-[#6B675E]">
              No submissions in this queue.
            </div>
          ) : (
            filtered.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedId(sub.id)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-2xl border bg-[#FFFDF8] p-3 text-left transition-colors cursor-pointer',
                  selected?.id === sub.id
                    ? 'border-[#1F4D3A] ring-2 ring-[#1F4D3A]/15'
                    : 'border-[#DED5C2] hover:border-[#1F4D3A]/45'
                )}
              >
                <img
                  src={sub.imageUrl}
                  alt={sub.dishName}
                  className="h-14 w-16 rounded-lg object-cover bg-[#EFE9DC] shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#2B2A27] truncate">{sub.dishName}</h2>
                    <Badge
                      variant={
                        sub.status === 'approved'
                          ? 'veg'
                          : sub.status === 'rejected'
                            ? 'nonveg'
                            : 'warning'
                      }
                      className="capitalize shrink-0"
                    >
                      {sub.status.replace('-', ' ')}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#6B675E] truncate">{sub.region} · {sub.type}</p>
                  <p className="text-[11px] text-[#6B675E]">By {sub.contributorName} · {sub.submittedAt}</p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Selected submission details */}
        <div className="lg:col-span-7">
          {selected ? (
            <div className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="sm:w-44 shrink-0 overflow-hidden rounded-xl">
                  <SafeFoodImage src={selected.imageUrl} alt={selected.dishName} aspectClass="aspect-[4/3]" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <Badge variant="outline" className="capitalize">{selected.type.replace('-', ' ')}</Badge>
                  <h2 className="font-serif text-2xl font-semibold text-[#2B2A27]">{selected.dishName}</h2>
                  <p className="text-sm text-[#6B675E]">{selected.region} · {selected.cuisine}</p>
                  <p className="text-xs text-[#6B675E]">
                    Contributor: <strong>{selected.contributorName}</strong> ({selected.contributorEmail})
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-[#2B2A27]/90 border-t border-[#EFE9DC] pt-4">
                <DetailRow label="Description" value={selected.description} />
                <DetailRow label="Ingredients" value={selected.ingredients} />
                <DetailRow label="Preparation" value={selected.preparationInfo} />
                {selected.foodStory && <DetailRow label="Origin story" value={selected.foodStory} />}
                {selected.reviewerNote && <DetailRow label="Last reviewer note" value={selected.reviewerNote} />}
              </div>

              <div className="space-y-3 border-t border-[#EFE9DC] pt-4">
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional reviewer note..."
                  className="min-h-[72px]"
                />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => act('approved')}>
                    <Check className="h-4 w-4" />
                    Approve
                  </Button>
                  <Button variant="outline" onClick={() => act('changes-requested')}>
                    <MessageSquareWarning className="h-4 w-4" />
                    Request changes
                  </Button>
                  <Button variant="destructive" onClick={() => act('rejected')}>
                    <X className="h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-10 text-center text-sm text-[#6B675E]">
              Select a submission from the left to inspect and moderate.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B675E]">{label}</p>
      <p className="mt-0.5 leading-relaxed">{value}</p>
    </div>
  );
}
