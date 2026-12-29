import { FOODS } from '@/data/foods';

const imageCache = new Map<string, string | null>();
const inflightRequests = new Map<string, Promise<string | null>>();

export function googleImagesUrl(query: string): string {
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
}

export function cleanSearchTerm(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, '')
    .replace(/\s*\/\s*.*/g, '')
    .trim();
}

export function findLocalDishMatch(name: string): { slug: string; image: string } | null {
  const normalized = cleanSearchTerm(name).toLowerCase();
  const match = FOODS.find(
    (f) =>
      f.name.toLowerCase() === normalized ||
      f.altNames?.some((a) => a.toLowerCase() === normalized)
  );
  return match ? { slug: match.slug, image: match.image } : null;
}

const INGREDIENT_WIKI_HINTS: Record<string, string> = {
  'shahi jeera': 'Caraway',
  'aged basmati rice': 'Basmati',
  'fried onions': 'Fried onion',
  'birista': 'Fried onion',
  'parboiled rice': 'Parboiled rice',
  'idli rice': 'Idli',
  'raw rice': 'Rice',
  'raw rice flour': 'Rice flour',
  'coarse rice flour': 'Rice flour',
  'urad dal': 'Vigna mungo',
  'toor dal': 'Pigeon pea',
  'chana dal': 'Chana dal',
  'yellow moong dal': 'Mung bean',
  'besan': 'Gram flour',
  'curry leaves': 'Curry tree',
  'stone flower': 'Parmotrema perlatum',
  'almond gum': 'Badam pisin',
  'nannari syrup': 'Hemidesmus indicus',
  'layered parotta': 'Parotta',
  'salna gravy': 'Salna',
  'sprouted moth beans': 'Moth bean',
  'god masala': 'Garam masala',
  'kara boondi': 'Boondi',
  'bisi bele bath masala': 'Bisi Bele Bath',
  'seer fish': 'Indo-Pacific king mackerel',
  'anardana': 'Pomegranate',
  'full-cream milk': 'Milk',
  'fresh mint': 'Mint',
  'fresh coriander': 'Coriander',
  'fresh curry leaves': 'Curry tree',
  'dried red chillies': 'Chili pepper',
  'green chillies': 'Green chili pepper',
  'pearl onions': 'Shallot',
  'dark jaggery': 'Jaggery',
  'pure ghee': 'Ghee',
  'sesame oil': 'Sesame oil',
  'kacchi gosht biryani': 'Hyderabadi biryani',
  'pakki biryani': 'Biryani',
  'subz dum biryani': 'Biryani',
};

async function fetchWikiSummaryThumb(title: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { thumbnail?: { source?: string }; originalimage?: { source?: string } };
    return data.thumbnail?.source ?? data.originalimage?.source ?? null;
  } catch {
    return null;
  }
}

async function fetchWikiSearchThumb(query: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=1&prop=pageimages&pithumbsize=480&format=json&origin=*`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
    };
    const pages = data.query?.pages ? Object.values(data.query.pages) : [];
    return pages[0]?.thumbnail?.source ?? null;
  } catch {
    return null;
  }
}

/**
 * Resolves a real image URL for an ingredient or dish variety.
 * Prefers local FoodUnfold photos, then cached Wikipedia thumbnails.
 */
export async function lookupFoodImage(name: string, kind: 'ingredient' | 'variety' = 'ingredient'): Promise<string | null> {
  const local = findLocalDishMatch(name);
  if (local) return local.image;

  const cleaned = cleanSearchTerm(name);
  const key = `${kind}:${cleaned.toLowerCase()}`;
  if (imageCache.has(key)) return imageCache.get(key) ?? null;

  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const promise = (async () => {
    const hinted = INGREDIENT_WIKI_HINTS[cleaned.toLowerCase()];
    let url = hinted ? await fetchWikiSummaryThumb(hinted) : null;
    if (!url) url = await fetchWikiSummaryThumb(cleaned);
    if (!url) {
      const searchQuery = kind === 'variety' ? `${cleaned} Indian dish` : `${cleaned} food`;
      url = await fetchWikiSearchThumb(searchQuery);
    }
    imageCache.set(key, url);
    inflightRequests.delete(key);
    return url;
  })();

  inflightRequests.set(key, promise);
  return promise;
}
