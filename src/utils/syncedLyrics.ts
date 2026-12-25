export interface SyncedLyricLine {
  time: number; // seconds
  text: string;
}

const lyricsCache = new Map<string, SyncedLyricLine[]>();

function cleanSongTitle(raw: string): string {
  return raw
    .replace(/\(.*?from.*?\)/gi, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\(.*?(official|lyric|video|audio|hd|4k).*?\)/gi, '')
    .replace(/\s+-\s+(single|remix|acoustic|live|version).*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanArtistName(raw: string): string {
  // Use the primary lead artist for much higher lookup accuracy
  return raw
    .split(/,|&|\bfeat\.?\b|\bft\.?\b/i)[0]
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parses standard LRC timestamps like `[01:23.45] Line text` into sorted entries.
 */
export function parseLrc(lrc: string): SyncedLyricLine[] {
  const lines: SyncedLyricLine[] = [];
  const timeTag = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const rawLine of lrc.split(/\r?\n/)) {
    const timestamps: number[] = [];
    let match: RegExpExecArray | null;
    timeTag.lastIndex = 0;

    while ((match = timeTag.exec(rawLine)) !== null) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const fracStr = match[3] || '0';
      const frac = parseInt(fracStr, 10) / Math.pow(10, fracStr.length);
      timestamps.push(mins * 60 + secs + frac);
    }

    const text = rawLine.replace(timeTag, '').trim();
    if (!text || timestamps.length === 0) continue;

    for (const time of timestamps) {
      lines.push({ time, text });
    }
  }

  lines.sort((a, b) => a.time - b.time);
  return lines;
}

/**
 * Finds the active lyric line index for a given playback time via binary search.
 */
export function findActiveLyricIndex(lines: SyncedLyricLine[], currentTimeSec: number): number {
  if (lines.length === 0 || currentTimeSec + 0.5 < lines[0].time) return -1;
  let lo = 0;
  let hi = lines.length - 1;
  let ans = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= currentTimeSec + 0.5) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}

/**
 * Fetches time-synced lyrics from LRCLIB (free, no API key).
 * Silently returns [] when unavailable or aborted.
 */
export async function fetchSyncedLyrics(
  title: string,
  artist: string,
  signal?: AbortSignal
): Promise<SyncedLyricLine[]> {
  const cleanTitle = cleanSongTitle(title);
  const cleanArtist = cleanArtistName(artist);
  if (!cleanTitle) return [];

  const cacheKey = `${cleanTitle.toLowerCase()}::${cleanArtist.toLowerCase()}`;
  const cached = lyricsCache.get(cacheKey);
  if (cached !== undefined) return cached;

  try {
    // 1. Exact track lookup
    const exactUrl = `https://lrclib.net/api/get?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(cleanArtist)}`;
    const exactRes = await fetch(exactUrl, { signal });
    if (exactRes.ok) {
      const data = await exactRes.json();
      if (data?.syncedLyrics) {
        const parsed = parseLrc(data.syncedLyrics);
        if (parsed.length > 0) {
          lyricsCache.set(cacheKey, parsed);
          return parsed;
        }
      }
    }

    // 2. Fallback search lookup
    const q = `${cleanTitle} ${cleanArtist}`.trim();
    const searchRes = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, { signal });
    if (searchRes.ok) {
      const results = await searchRes.json();
      if (Array.isArray(results)) {
        const hit = results.find(item => typeof item?.syncedLyrics === 'string' && item.syncedLyrics.trim().length > 0);
        if (hit) {
          const parsed = parseLrc(hit.syncedLyrics);
          if (parsed.length > 0) {
            lyricsCache.set(cacheKey, parsed);
            return parsed;
          }
        }
      }
    }

    lyricsCache.set(cacheKey, []);
    return [];
  } catch {
    return [];
  }
}

