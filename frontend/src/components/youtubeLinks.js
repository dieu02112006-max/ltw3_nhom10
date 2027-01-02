const storageKey = 'vs-media-youtube-links';

export function readYoutubeLinks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const previous = localStorage.getItem('vs-lofi-youtube-url');
    return [...new Set([...saved, ...(previous ? [previous] : [])])].filter(isYoutubeLink);
  } catch {
    return [];
  }
}

function isYoutubeLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    const host = url.hostname.toLowerCase();
    const parts = url.pathname.split('/').filter(Boolean);
    const validId = (id) => /^[A-Za-z0-9_-]{11}$/.test(id || '');
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
      return (url.pathname === '/watch' && validId(url.searchParams.get('v')))
        || (parts[0] === 'shorts' && validId(parts[1]));
    }
    return host === 'youtu.be' && validId(parts[0]);
  } catch {
    return false;
  }
}

export function saveYoutubeLinks(links) {
  localStorage.setItem(storageKey, JSON.stringify(links));
  localStorage.removeItem('vs-lofi-youtube-url');
}

export function normalizeYoutubeLink(value) {
  if (!isYoutubeLink(value)) throw new Error('Liên kết YouTube không hợp lệ.');
  return new URL(value).href;
}
