/* Strike Thai Itaí — interações leves */

// Dados editáveis pelo cliente. Deixe INSTAGRAM_URL vazio para esconder o link.
const SITE_CONFIG = Object.freeze({
  WHATSAPP_NUMBER: '5514997113372',
  WHATSAPP_MESSAGE: 'Olá! Vi o site da Strike Thai Itaí e quero saber mais sobre as aulas',
  INSTAGRAM_URL: 'https://www.instagram.com/rodrigobiazonbjj/',
  TIME_ZONE: 'America/Sao_Paulo',
});

// Horário de funcionamento (Google). Dia: 0 = domingo ... 6 = sábado. Minutos desde 00h.
const OPENING_HOURS = Object.freeze({
  0: null,
  1: [420, 1290], 2: [420, 1290], 3: [420, 1290], 4: [420, 1290], 5: [420, 1290],
  6: [780, 900],
});

const COUNTER_DURATION_MS = 1200;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function buildWhatsAppUrl({ WHATSAPP_NUMBER, WHATSAPP_MESSAGE }) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
}

function applyWhatsAppLinks() {
  const url = buildWhatsAppUrl(SITE_CONFIG);
  document.querySelectorAll('.js-wa').forEach((link) => { link.href = url; });
}

function applyInstagram() {
  const url = SITE_CONFIG.INSTAGRAM_URL.trim();
  if (!/^https:\/\/(www\.)?instagram\.com\//.test(url)) return;
  document.querySelectorAll('.js-instagram').forEach((link) => { link.href = url; });
  document.querySelectorAll('[data-instagram]').forEach((item) => { item.hidden = false; });
}

function getLocalTime(timeZone) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value;
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return { day: weekdays.indexOf(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
  } catch (error) {
    console.warn('Falha ao ler horário local; usando relógio do aparelho.', error);
    const now = new Date();
    return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
  }
}

function applyOpeningStatus() {
  const { day, minutes } = getLocalTime(SITE_CONFIG.TIME_ZONE);
  if (day < 0) return;

  document.querySelectorAll('.hours tr[data-days]').forEach((row) => {
    const days = row.dataset.days.split(',').map(Number);
    row.classList.toggle('is-today', days.includes(day));
  });

  const status = document.querySelector('.js-status');
  if (!status) return;
  const range = OPENING_HOURS[day];
  const isOpen = Boolean(range) && minutes >= range[0] && minutes < range[1];
  status.textContent = isOpen ? 'Aberto agora' : 'Fechado agora';
  status.classList.add(isOpen ? 'is-open' : 'is-closed');
}

function animateCounter(element) {
  const target = Number(element.dataset.to);
  if (!Number.isFinite(target) || prefersReducedMotion) return;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / COUNTER_DURATION_MS, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = (target * eased).toFixed(1).replace('.', ',');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function setupReveal() {
  const items = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  items.forEach((el) => observer.observe(el));
}

function init() {
  applyWhatsAppLinks();
  applyInstagram();
  applyOpeningStatus();
  setupReveal();
  document.querySelectorAll('.js-count').forEach(animateCounter);
  const year = document.querySelector('.js-year');
  if (year) year.textContent = String(new Date().getFullYear());
}

init();
