// Asks Unsplash for a smaller file (same 9:11 crop). Other hosts are returned unchanged.
export function sized(url, width) {
  if (!url?.startsWith('https://images.unsplash.com/')) return url;
  const next = new URL(url);
  next.searchParams.set('w', width);
  next.searchParams.set('h', Math.round((width * 11) / 9));
  return next.toString();
}
