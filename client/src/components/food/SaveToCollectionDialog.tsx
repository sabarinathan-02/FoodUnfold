import { useState } from 'react';
import { Check, FolderPlus, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppState } from '@/context/AppStateContext';
import type { Food } from '@/types';

interface SaveToCollectionDialogProps {
  food: Food;
  trigger?: React.ReactNode;
}

export function SaveToCollectionDialog({ food, trigger }: SaveToCollectionDialogProps) {
  const { collections, toggleFoodInCollection, createCollection } = useAppState();
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const col = createCollection(newName, `Personal list starting with ${food.name}.`, food.image);
    toggleFoodInCollection(col.id, food.id);
    setNewName('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            <FolderPlus className="h-4 w-4" />
            Add to collection
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        title="Save to collection"
        description={`Organise ${food.name} in one or more collections.`}
      >
        <div className="space-y-2 mt-2">
          {collections.map((col) => {
            const included = col.foodIds.includes(food.id);
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => toggleFoodInCollection(col.id, food.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#DED5C2] bg-[#FFFDF8] p-2.5 text-left transition-colors hover:border-[#1F4D3A]/40 hover:bg-[#EFE9DC]/50 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={col.coverImage}
                    alt={col.name}
                    className="h-10 w-10 rounded-lg object-cover bg-[#EFE9DC] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#2B2A27] truncate">{col.name}</p>
                    <p className="text-xs text-[#6B675E]">{col.foodIds.length} dishes</p>
                  </div>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    included
                      ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#FFFDF8]'
                      : 'border-[#C9BFA8] text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCreate} className="mt-4 pt-4 border-t border-[#DED5C2] flex gap-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New collection name..."
            aria-label="New collection name"
          />
          <Button type="submit" disabled={!newName.trim()} className="shrink-0">
            <Plus className="h-4 w-4" />
            Create
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
