// Anime data comes from the free Jikan API (unofficial MyAnimeList API). No key needed.
const BASE = 'https://api.jikan.moe/v4';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path, attempt = 0) {
  const res = await fetch(BASE + path);
  // Jikan rate limits to ~3 requests/second; back off and retry.
  if (res.status === 429 && attempt < 3) {
    await sleep(1000 * (attempt + 1));
    return get(path, attempt + 1);
  }
  if (!res.ok) {
    throw new Error('Request failed (' + res.status + ')');
  }
  return res.json();
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((a) => {
    if (seen.has(a.mal_id)) return false;
    seen.add(a.mal_id);
    return true;
  });
}

function toPage(json) {
  return {
    items: dedupe(json.data || []),
    hasNext: !!(json.pagination && json.pagination.has_next_page),
  };
}

const SEASONS = ['winter', 'spring', 'summer', 'fall'];

export function previousSeason(date = new Date()) {
  const idx = Math.floor(date.getMonth() / 3);
  if (idx === 0) return { year: date.getFullYear() - 1, season: 'fall' };
  return { year: date.getFullYear(), season: SEASONS[idx - 1] };
}

// mode: 'airing' | 'upcoming' | 'past'
export async function fetchList(mode, page = 1) {
  let path;
  if (mode === 'airing') {
    path = '/seasons/now?page=' + page + '&sfw=true';
  } else if (mode === 'upcoming') {
    path = '/seasons/upcoming?page=' + page + '&sfw=true';
  } else {
    const { year, season } = previousSeason();
    path = '/seasons/' + year + '/' + season + '?page=' + page + '&sfw=true';
  }
  return toPage(await get(path));
}

export async function searchAnime(query, page = 1) {
  const path = '/anime?q=' + encodeURIComponent(query) + '&page=' + page + '&sfw=true&order_by=popularity';
  return toPage(await get(path));
}

export async function fetchAnime(id) {
  const json = await get('/anime/' + id + '/full');
  return json.data;
}
