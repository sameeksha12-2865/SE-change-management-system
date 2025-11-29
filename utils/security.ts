export function enforceHttps(): void {
  if (typeof window === 'undefined') return;
  try {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || /\.local$/.test(host);
    if (window.location.protocol === 'http:' && !isLocal) {
      const httpsURL = 'https://' + window.location.host + window.location.pathname + window.location.search + window.location.hash;
      window.location.replace(httpsURL);
    }
  } catch (_e) {
    // no-op: never block the app if detection fails
  }
}

export function ensureSecureWebSocketUrl(url: string): string {
  try {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || /\.local$/.test(host);
    if (!isLocal && url.startsWith('ws:')) {
      return url.replace(/^ws:/, 'wss:');
    }
  } catch (_e) {
    // fall through
  }
  return url;
}
