/** Endereço de incorporação sem cookies para links youtube.com e youtu.be; null para qualquer outro. */
export function youTubeEmbedUrl(value?: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    let id = '';

    if (host === 'youtu.be') {
      id = url.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') ?? '';
      else if (/^\/(embed|shorts)\/[^/]+/.test(url.pathname)) id = url.pathname.split('/')[2] ?? '';
    }

    return /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
  } catch {
    return null;
  }
}
