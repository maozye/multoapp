const API_KEY = import.meta.env.VITE_GIPHY_API_KEY as string;
const BASE = 'https://api.giphy.com/v1/gifs/search';

const QUERIES = {
  success: 'kids celebration funny happy dance',
  fail: 'funny oops silly fail kids',
};

export async function fetchGifPool(group: 'success' | 'fail'): Promise<string[]> {
  if (!API_KEY || API_KEY === 'your_giphy_api_key_here') return [];

  const url = `${BASE}?api_key=${API_KEY}&q=${encodeURIComponent(QUERIES[group])}&rating=g&limit=10&lang=en`;
  try {
    const res = await fetch(url);
    const json = await res.json();
    return (json.data ?? []).map((g: any) => g.images.fixed_height.url as string);
  } catch {
    return [];
  }
}
