import { useState } from 'react';
import { Bookmark, FolderPlus, Plus, Trash2 } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { foodService } from '@/services/foodService';
import { FoodCard } from '@/components/food/FoodCard';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';

export function CollectionsPage() {
  const { collections, savedFoodIds, createCollection, deleteCollection } = useAppState();
  const [selectedId, setSelectedId] = useState<string>('saved');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const activeCollection =
    selectedId === 'saved' ? null : collections.find((c) => c.id === selectedId) ?? collections[0] ?? null;

  const displayedFoods = (
    selectedId === 'saved' ? savedFoodIds : activeCollection?.foodIds ?? []
  )
    .map((id) => foodService.getFoodById(id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const col = createCollection(name, description);
    setSelectedId(col.id);
    setName('');
    setDescription('');
    setCreateOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27]">
            Collections & Saved
          </h1>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="self-start sm:self-auto">
              <Plus className="h-4 w-4" />
              New collection
            </Button>
          </DialogTrigger>
          <DialogContent
            title="Create a collection"
            description="Group dishes for a trip, festival menu, or weekend cooking list."
          >
            <form onSubmit={handleCreate} className="space-y-3 mt-1">
              <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
                <span>Collection name</span>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Madurai Food Trip"
                  required
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
                <span>Short description</span>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What brings these dishes together?"
                  className="min-h-[80px]"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!name.trim()}>
                  Create collection
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Collection Card Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {/* Saved dishes virtual card */}
        <button
          type="button"
          onClick={() => setSelectedId('saved')}
          className={cn(
            'flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-all cursor-pointer bg-[#FFFDF8]',
            selectedId === 'saved'
              ? 'border-[#1F4D3A] ring-2 ring-[#1F4D3A]/15'
              : 'border-[#DED5C2] hover:border-[#1F4D3A]/45'
          )}
        >
          <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-[#E8F0EC] text-[#1F4D3A]">
            <Bookmark className="h-7 w-7 fill-[#1F4D3A]/15" />
          </div>
          <div className="min-w-0 space-y-1">
            <Badge variant="default">Saved</Badge>
            <h2 className="text-sm font-semibold text-[#2B2A27] truncate">All saved dishes</h2>
            <p className="text-xs text-[#6B675E]">{savedFoodIds.length} dishes</p>
          </div>
        </button>

        {collections.map((col) => {
          const active = selectedId === col.id;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => setSelectedId(col.id)}
              className={cn(
                'flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-all cursor-pointer bg-[#FFFDF8]',
                active
                  ? 'border-[#1F4D3A] ring-2 ring-[#1F4D3A]/15'
                  : 'border-[#DED5C2] hover:border-[#1F4D3A]/45'
              )}
            >
              <div className="w-24 shrink-0 overflow-hidden rounded-xl">
                <SafeFoodImage src={col.coverImage} alt={col.name} aspectClass="aspect-[4/3]" />
              </div>
              <div className="min-w-0 space-y-1">
                <Badge variant={col.isCustom ? 'accent' : 'outline'}>{col.tag}</Badge>
                <h2 className="text-sm font-semibold text-[#2B2A27] truncate">{col.name}</h2>
                <p className="text-xs text-[#6B675E]">{col.foodIds.length} dishes</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Collection Dishes */}
      <section className="space-y-3.5 pt-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B2A27]">
              {selectedId === 'saved' ? 'Your saved dishes' : activeCollection?.name}
            </h2>
            <p className="text-sm text-[#6B675E] mt-0.5">
              {selectedId === 'saved'
                ? 'Tap the bookmark icon on any dish across FoodUnfold to save it here.'
                : activeCollection?.description}
            </p>
          </div>
          {activeCollection?.isCustom && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                deleteCollection(activeCollection.id);
                setSelectedId('saved');
              }}
              className="text-[#9E2F2F] hover:bg-[#F9E7E5]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete collection
            </Button>
          )}
        </div>

        {displayedFoods.length === 0 ? (
          <EmptyState
            icon={FolderPlus}
            title="No dishes in this collection yet"
            description="Open any dish detail page and choose 'Add to collection' or tap Save."
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {displayedFoods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
