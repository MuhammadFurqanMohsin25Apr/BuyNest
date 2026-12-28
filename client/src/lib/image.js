// Asks the image host for a smaller file with the same 9:11 crop. Other hosts are returned unchanged.
export function sized(url, width) {
  const height = Math.round((width * 11) / 9);
  if (url?.startsWith('https://images.unsplash.com/')) {
    const next = new URL(url);
    next.searchParams.set('w', width);
    next.searchParams.set('h', height);
    return next.toString();
  }
  // admin uploads: Cloudinary takes the size as a path segment
  if (url?.startsWith('https://res.cloudinary.com/')) {
    return url.replace('/image/upload/', `/image/upload/c_fill,w_${width},h_${height},q_auto,f_auto/`);
  }
  return url;
}

// lets the browser pick the smallest file that is still sharp on its screen
export const srcSet = (url, widths) => widths.map((w) => `${sized(url, w)} ${w}w`).join(', ');
