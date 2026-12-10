// Conta visitas (uma por aparelho por dia) e cliques no WhatsApp. Não guarda dado pessoal.
(() => {
  const ENDPOINT = '/api/contar.php';
  const STORAGE_KEY = 'strike-visita';

  // De onde a pessoa veio: link marcado (?origem=instagram), navegador do app ou site anterior.
  const source = () => {
    const tag = new URLSearchParams(location.search).get('origem') ||
      new URLSearchParams(location.search).get('utm_source') || '';
    const hints = `${tag} ${document.referrer} ${navigator.userAgent}`.toLowerCase();
    if (/instagram|(^|\s)ig(\s|$)/.test(hints)) return 'instagram';
    if (/whatsapp|wa\.me/.test(hints)) return 'whatsapp';
    if (/facebook|fban|fbav|fbclid/.test(hints + location.search)) return 'facebook';
    if (/google\./.test(document.referrer) || tag === 'google') return 'google';
    return 'outros';
  };

  const send = (tipo) => {
    const body = new URLSearchParams({ tipo, origem: source() });
    if (!navigator.sendBeacon || !navigator.sendBeacon(ENDPOINT, body)) {
      fetch(ENDPOINT, { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  };

  const today = new Date().toDateString();
  let seen = false;
  try {
    seen = localStorage.getItem(STORAGE_KEY) === today;
    localStorage.setItem(STORAGE_KEY, today);
  } catch (_) { /* navegação privada: conta a visita */ }
  if (!seen && !navigator.webdriver) send('visita');

  document.addEventListener('click', (event) => {
    if (event.target.closest('a[href*="wa.me"]')) send('whatsapp');
  }, true);
})();
