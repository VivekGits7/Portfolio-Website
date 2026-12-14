// Book covers from Open Library, looked up by title and author, cached per page load
type Search = { docs?: { cover_i?: number }[] };

const cache = new Map<string, Promise<string | null>>();

export function fetchCover(title: string, author: string): Promise<string | null> {
  const key = `${title}|${author}`;
  let hit = cache.get(key);
  if (!hit) {
    const q = new URLSearchParams({ title, author, limit: '1', fields: 'cover_i' });
    hit = fetch(`https://openlibrary.org/search.json?${q}`)
      .then((r) => (r.ok ? (r.json() as Promise<Search>) : null))
      .then((j) => {
        const id = j?.docs?.[0]?.cover_i;
        return id ? `https://covers.openlibrary.org/b/id/${id}-M.jpg` : null;
      })
      .catch(() => null);
    cache.set(key, hit);
  }
  return hit;
}
