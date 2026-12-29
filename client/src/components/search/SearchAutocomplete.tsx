import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowUpLeft,
  Clock,
  Search,
  Sparkles,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react';
import { getSearchSuggestions, type SearchSuggestionItem } from '@/services/searchService';
import { useAppState } from '@/context/AppStateContext';
import { cn } from '@/lib/utils';

interface SearchAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSubmitQuery: (query: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  variant?: 'hero' | 'page' | 'navbar';
  autoFocus?: boolean;
  showSubmitButton?: boolean;
  submitLabel?: string;
  className?: string;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-semibold text-[#1F4D3A]">{text.slice(idx, idx + q.length)}</strong>
      {text.slice(idx + q.length)}
    </>
  );
}

export function SearchAutocomplete({
  value,
  onChange,
  onSubmitQuery,
  placeholder = 'Search dishes, ingredients, cuisines or regions...',
  ariaLabel = 'Search dishes, ingredients, cuisines or regions',
  variant = 'hero',
  autoFocus = false,
  showSubmitButton = true,
  submitLabel = 'Search',
  className,
}: SearchAutocompleteProps) {
  const { recentSearches, removeRecentSearch } = useAppState();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const suggestions = useMemo(
    () => getSearchSuggestions(value, recentSearches, variant === 'navbar' ? 7 : 8),
    [value, recentSearches, variant]
  );

  // Convert all suggestions to clean text-only rows (Google/YouTube style);
  // matching dishes are displayed as full cards directly below on Discover.
  const textSuggestions = useMemo(() => {
    const seen = new Set<string>();
    return suggestions.filter((item) => {
      const key = item.label.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [suggestions]);

  // Close on outside click
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Reset highlighted index whenever query changes
  useEffect(() => {
    setActiveIndex(-1);
  }, [value]);

  const handleSelectItem = (item: SearchSuggestionItem) => {
    setOpen(false);
    setActiveIndex(-1);
    onChange(item.query);
    onSubmitQuery(item.query);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (open && activeIndex >= 0 && textSuggestions[activeIndex]) {
      handleSelectItem(textSuggestions[activeIndex]);
      return;
    }
    setOpen(false);
    setActiveIndex(-1);
    onSubmitQuery(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (textSuggestions.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % textSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (textSuggestions.length === 0) return;
      setActiveIndex((prev) => (prev <= 0 ? textSuggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  };

  const handleFillQuery = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    e.preventDefault();
    onChange(text);
    setOpen(true);
    inputRef.current?.focus();
  };

  const handleRemoveRecent = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    e.preventDefault();
    removeRecentSearch(text);
    inputRef.current?.focus();
  };

  const isNavbar = variant === 'navbar';
  const showDropdown = open && (textSuggestions.length > 0 || value.trim().length > 0);

  return (
    <div ref={containerRef} className={cn('relative', isNavbar ? 'w-56 xl:w-64' : 'flex-1 w-full', className)}>
      <form onSubmit={handleFormSubmit} className="relative">
        <Search
          className={cn(
            'pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#6B675E]',
            isNavbar ? 'left-3 h-4 w-4' : 'left-4 h-4.5 w-4.5'
          )}
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
          aria-label={ariaLabel}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            'w-full border border-[#DED5C2] bg-[#FFFDF8] text-[#2B2A27] placeholder:text-[#6B675E]/85 transition-all focus:border-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A]/15',
            isNavbar
              ? cn('h-9 rounded-full pl-9 text-sm', value ? 'pr-8' : 'pr-3')
              : cn(
                  'h-12 text-sm sm:text-[15px] pl-11 shadow-[0_2px_10px_-6px_rgba(43,42,39,0.12)]',
                  showSubmitButton ? (value ? 'pr-32' : 'pr-24') : value ? 'pr-10' : 'pr-4',
                  showDropdown ? 'rounded-t-2xl rounded-b-none border-b-[#EFE9DC] shadow-md' : 'rounded-2xl'
                )
          )}
        />

        {/* Clear button */}
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(true);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className={cn(
              'absolute top-1/2 -translate-y-1/2 flex items-center justify-center rounded-full text-[#6B675E] hover:bg-[#EFE9DC] hover:text-[#2B2A27] transition-colors cursor-pointer',
              isNavbar
                ? 'right-2 h-5.5 w-5.5'
                : showSubmitButton
                  ? 'right-[82px] h-7 w-7'
                  : 'right-2.5 h-7 w-7'
            )}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {showSubmitButton && !isNavbar && (
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-xl bg-[#1F4D3A] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#FFFDF8] hover:bg-[#173C2D] transition-colors cursor-pointer"
          >
            {submitLabel}
          </button>
        )}
      </form>

      {/* Autocomplete Suggestions Dropdown */}
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          className={cn(
            'absolute z-50 border border-[#DED5C2] bg-[#FFFDF8] shadow-[0_14px_34px_-12px_rgba(43,42,39,0.22)] overflow-hidden',
            isNavbar
              ? 'right-0 top-[calc(100%+6px)] w-[340px] max-w-[92vw] rounded-2xl'
              : 'left-0 right-0 top-full rounded-b-2xl border-t-0'
          )}
        >
          <div className="max-h-[380px] overflow-y-auto py-1.5">
            {textSuggestions.length > 0 && (
              <div>
                {textSuggestions.map((item, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={item.id}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectItem(item);
                      }}
                      className={cn(
                        'flex items-center justify-between gap-2 px-3.5 py-2 text-sm cursor-pointer transition-colors',
                        isActive ? 'bg-[#E8F0EC] text-[#1F4D3A]' : 'text-[#2B2A27] hover:bg-[#F6F1E7]'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.kind === 'recent' ? (
                          <Clock className="h-4 w-4 shrink-0 text-[#6B675E]" />
                        ) : item.kind === 'tag' ? (
                          <Tag className="h-4 w-4 shrink-0 text-[#B5573B]" />
                        ) : item.kind === 'query' && item.badge === 'Popular' ? (
                          <TrendingUp className="h-4 w-4 shrink-0 text-[#1F4D3A]" />
                        ) : (
                          <Search className="h-4 w-4 shrink-0 text-[#6B675E]" />
                        )}

                        <span className="truncate">
                          <HighlightMatch text={item.label} query={value} />
                          {item.kind === 'tag' && (
                            <span className="ml-2 text-[11px] font-medium text-[#6B675E]">
                              · {item.category}
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.kind === 'recent' ? (
                          <button
                            type="button"
                            onMouseDown={(e) => handleRemoveRecent(e, item.label)}
                            aria-label={`Remove "${item.label}" from recent searches`}
                            className="rounded-full p-1 text-[#6B675E] hover:bg-[#DED5C2]/60 hover:text-[#2B2A27] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onMouseDown={(e) => handleFillQuery(e, item.query)}
                            aria-label={`Fill search with "${item.query}"`}
                            title="Insert into search box"
                            className="rounded-full p-1 text-[#6B675E] hover:bg-[#DED5C2]/60 hover:text-[#1F4D3A] cursor-pointer"
                          >
                            <ArrowUpLeft className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick "Search for exact query" footer row */}
            {value.trim().length > 0 && (
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  onSubmitQuery(value);
                }}
                className={cn(
                  'px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[#1F4D3A] hover:bg-[#E8F0EC]/70 cursor-pointer',
                  textSuggestions.length > 0 && 'mt-1 border-t border-[#EFE9DC]'
                )}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  Search all results for <strong>“{value.trim()}”</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
