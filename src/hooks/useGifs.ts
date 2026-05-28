const COUNTS = { success: 146, fail: 113 };

function buildPool(category: 'success' | 'fail'): string[] {
  const count = COUNTS[category];
  return Array.from({ length: count }, (_, i) =>
    `/gifs/${category}/${String(i + 1).padStart(3, '0')}.gif`
  );
}

const POOLS = {
  success: buildPool('success'),
  fail: buildPool('fail'),
};

function pick(pool: string[]): string | null {
  return pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : null;
}

export function useGifs() {
  return {
    successGif: () => pick(POOLS.success),
    failGif: () => pick(POOLS.fail),
  };
}
