/* Strike Thai Itaí — interações (3D leve, sem bibliotecas) */

const SITE_CONFIG = Object.freeze({
  WHATSAPP_NUMBER: '5514997113372',
  MESSAGES: Object.freeze({
    default: 'Olá! Vi o site da Strike Thai Itaí e quero saber mais sobre as aulas',
    aula: 'Olá! Vi o site da Strike Thai Itaí e quero agendar minha aula experimental grátis',
  }),
  TIME_ZONE: 'America/Sao_Paulo',
});

// Horário de funcionamento (Google), em minutos desde 00h. 0 = domingo.
const OPENING_HOURS = Object.freeze({ 0: [], 1: [[420, 1290]], 2: [[420, 1290]], 3: [[420, 1290]], 4: [[420, 1290]], 5: [[420, 1290]], 6: [[780, 900]] });

const LOADER_MAX_MS = 1100;
const COUNTER_MS = 1400;
const COIN_EDGE_LAYERS = 12;
const TILT_MAX_DEG = 10;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* ---------- WhatsApp ---------- */
function applyWhatsAppLinks() {
  $$('.js-wa').forEach((link) => {
    const text = SITE_CONFIG.MESSAGES[link.dataset.msg] ?? SITE_CONFIG.MESSAGES.default;
    link.href = `https://wa.me/${SITE_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  });
}

/* ---------- Abertura ---------- */
function runLoader() {
  const loader = $('.loader');
  if (!loader) return;
  const done = () => loader.classList.add('is-done');
  let seen = false;
  try { seen = sessionStorage.getItem('st-intro') === '1'; sessionStorage.setItem('st-intro', '1'); } catch (error) { console.warn('sessionStorage indisponível', error); }
  if (reduceMotion || seen) { done(); return; }
  const count = $('.js-loader-count');
  const start = performance.now();
  window.setTimeout(done, LOADER_MAX_MS + 400); // garante a saída mesmo se a aba estiver em segundo plano
  const tick = (now) => {
    const p = clamp((now - start) / LOADER_MAX_MS, 0, 1);
    if (count) count.textContent = String(Math.round(p * 100));
    if (p < 1) requestAnimationFrame(tick); else done();
  };
  requestAnimationFrame(tick);
}

/* ---------- Hora local ---------- */
function getLocalTime() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: SITE_CONFIG.TIME_ZONE, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value;
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
  } catch (error) {
    console.warn('Falha ao ler fuso horário; usando relógio do aparelho.', error);
    const now = new Date();
    return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
  }
}

/* ---------- Moeda 3D ---------- */
function buildCoinEdge() {
  const edge = $('.coin__edge');
  if (!edge) return;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < COIN_EDGE_LAYERS; i += 1) {
    const layer = document.createElement('span');
    const offset = (i / (COIN_EDGE_LAYERS - 1) - 0.5) * 0.07;
    layer.style.transform = `translateZ(calc(var(--coin) * ${offset.toFixed(3)}))`;
    fragment.appendChild(layer);
  }
  edge.appendChild(fragment);
}

function setupTiltStage() {
  const coin = $('.js-coin');
  if (!coin || reduceMotion || !finePointer) return;
  window.addEventListener('pointermove', (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    coin.style.setProperty('--ry', `${(x * 30).toFixed(1)}deg`);
    coin.style.setProperty('--rx', `${(-y * 24).toFixed(1)}deg`);
  }, { passive: true });
}

/* ---------- Cards com inclinação 3D ---------- */
function setupTiltCards() {
  if (reduceMotion || !finePointer) return;
  $$('.js-tilt').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--ry', `${((px - 0.5) * TILT_MAX_DEG * 2).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${((0.5 - py) * TILT_MAX_DEG * 2).toFixed(2)}deg`);
      card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------- Manifesto palavra por palavra ---------- */
const KEY_WORDS = new Set(['respeito,', 'disciplina,', 'união', 'valores.', 'evolução,', 'família.']);

function setupWordReveal() {
  const el = $('.js-words');
  if (!el) return null;
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  const spans = words.map((word) => {
    const span = document.createElement('span');
    span.className = KEY_WORDS.has(word.toLowerCase()) ? 'w is-key' : 'w';
    span.textContent = word;
    el.append(span, ' ');
    return span;
  });
  if (reduceMotion) { spans.forEach((s) => s.classList.add('is-lit')); return null; }
  return () => {
    const rect = el.getBoundingClientRect();
    const progress = clamp((window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.35), 0, 1);
    const lit = Math.round(progress * spans.length);
    spans.forEach((s, i) => s.classList.toggle('is-lit', i < lit));
  };
}

/* ---------- Contadores ---------- */
function animateCounter(el) {
  const to = Number(el.dataset.to);
  const from = Number(el.dataset.from ?? 0);
  const decimals = Number(el.dataset.decimals ?? 0);
  const format = (v) => v.toFixed(decimals).replace('.', ',');
  if (!Number.isFinite(to)) { el.textContent = format(to); return; }
  const start = performance.now();
  const step = (now) => {
    const p = clamp((now - start) / COUNTER_MS, 0, 1);
    el.textContent = format(from + (to - from) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Entrada ao rolar ---------- */
function setupReveal() {
  const items = $$('.reveal, .js-count');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const isPast = entry.boundingClientRect.bottom < 0;
      if (!entry.isIntersecting && !isPast) return;
      const el = entry.target;
      if (el.classList.contains('js-count')) animateCounter(el); else el.classList.add('is-visible');
      observer.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach((el) => observer.observe(el));
}

/* ---------- Cards que viram ---------- */
function setupFlips() {
  $$('.flip__btn').forEach((btn) => {
    const back = $('.flip__face--back', btn);
    const front = $('.flip__face--front', btn);
    const sync = (isFlipped) => {
      btn.setAttribute('aria-pressed', String(isFlipped));
      back.setAttribute('aria-hidden', String(!isFlipped));
      front.setAttribute('aria-hidden', String(isFlipped));
    };
    sync(false);
    btn.addEventListener('click', () => sync(btn.getAttribute('aria-pressed') !== 'true'));
  });
}

/* ---------- Grade de aulas ---------- */
function setupSchedule() {
  const tabs = $$('.schedule__tabs [role="tab"]');
  const chips = $$('.schedule .chip');
  const empty = $('.js-empty');
  if (!tabs.length) return;
  const { day, minutes } = getLocalTime();
  let filter = 'all';

  const activePanel = () => $(`#${tabs.find((t) => t.getAttribute('aria-selected') === 'true').getAttribute('aria-controls')}`);
  const applyFilter = () => {
    const panel = activePanel();
    let visible = 0;
    $$('.class', panel).forEach((item) => {
      const show = filter === 'all' || item.dataset.tags.split(' ').includes(filter);
      item.hidden = !show;
      if (show) visible += 1;
    });
    empty.hidden = visible > 0;
  };
  const selectTab = (tab, focus = false) => {
    tabs.forEach((t) => {
      const isOn = t === tab;
      t.setAttribute('aria-selected', String(isOn));
      t.tabIndex = isOn ? 0 : -1;
      const panel = $(`#${t.getAttribute('aria-controls')}`);
      panel.hidden = !isOn;
      if (isOn) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
    });
    if (focus) tab.focus();
    applyFilter();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!dir) return;
      event.preventDefault();
      selectTab(tabs[(index + dir + tabs.length) % tabs.length], true);
    });
  });
  chips.forEach((chip) => chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
    applyFilter();
  }));

  const todayTab = tabs.find((t) => t.dataset.days.split(',').map(Number).includes(day));
  if (todayTab) {
    if (day !== 0) todayTab.classList.add('is-today');
    selectTab(todayTab);
  }
  $$('.panel').forEach((panel) => {
    if (!panel.dataset.days.split(',').map(Number).includes(day)) return;
    $$('.class', panel).forEach((item) => {
      item.classList.toggle('is-live', minutes >= Number(item.dataset.start) && minutes < Number(item.dataset.end));
    });
  });

  const status = $('.js-status');
  const isOpen = (OPENING_HOURS[day] ?? []).some(([open, close]) => minutes >= open && minutes < close);
  status.textContent = isOpen ? 'Aberto agora' : 'Fechado agora';
  status.classList.add(isOpen ? 'is-open' : 'is-closed');
}

/* ---------- Galeria 3D ---------- */
function setupGallery(openLightbox) {
  const section = $('#galeria');
  const ring = $('.js-ring');
  if (!section || !ring) return null;
  const items = $$('.ring__item', ring);
  const total = items.length;
  const step = 360 / total;
  const indexEl = $('.js-gal-index');
  const captionEl = $('.js-gal-caption');
  const pad = (n) => String(n).padStart(2, '0');
  $('.js-gal-total').textContent = pad(total);
  items.forEach((item, i) => item.style.setProperty('--i', i));
  ring.style.setProperty('--step', `${step}deg`);

  const layout = () => {
    const w = $('.ring__item', ring).getBoundingClientRect().width || 240;
    ring.style.setProperty('--r', `${Math.round((w / 2) / Math.tan(Math.PI / total) * 1.08)}px`);
  };
  layout();
  window.addEventListener('resize', layout, { passive: true });

  let current = -1;
  const setActive = (index) => {
    if (index === current) return;
    current = index;
    items.forEach((item, i) => item.classList.toggle('is-active', i === index));
    indexEl.textContent = pad(index + 1);
    captionEl.textContent = $('img', items[index]).alt;
  };

  const progressToScroll = (index) => {
    const top = section.offsetTop;
    const span = section.offsetHeight - window.innerHeight;
    return top + (index / (total - 1)) * span;
  };
  // Modo calmo: o anel gira por toque (setas, deslizar ou tocar na foto do lado).
  let turn = 0;
  const rotateTo = (nextTurn) => {
    turn = nextTurn;
    ring.style.setProperty('--angle', `${(-turn * step).toFixed(2)}deg`);
    setActive(((turn % total) + total) % total);
  };
  const go = (delta) => {
    if (reduceMotion) { rotateTo(turn + delta); return; }
    const next = (current + delta + total) % total;
    window.scrollTo({ top: progressToScroll(next), behavior: 'smooth' });
  };
  $('.js-gal-prev').addEventListener('click', () => go(-1));
  $('.js-gal-next').addEventListener('click', () => go(1));
  setActive(0);

  const photos = items.map((item) => $('img', item));
  items.forEach((item, i) => $('.ring__btn', item).addEventListener('click', () => openLightbox(photos, i, setActive)));
  if (reduceMotion) {
    const hint = $('.gallery__hint');
    if (hint) hint.textContent = 'Deslize ou use as setas';
    setupRingTouch(ring, items, () => current, total, (delta) => go(delta));
    return null;
  }

  return () => {
    const rect = section.getBoundingClientRect();
    const span = section.offsetHeight - window.innerHeight;
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const p = clamp(-rect.top / span, 0, 1);
    const position = p * (total - 1);
    const base = Math.floor(position);
    // Pausa em cada foto: o giro acontece no meio do trecho entre duas fotos.
    const t = clamp((position - base - 0.3) / 0.4, 0, 1);
    const eased = base + t * t * (3 - 2 * t);
    ring.style.setProperty('--angle', `${(-eased * step).toFixed(2)}deg`);
    setActive(Math.round(eased));
  };
}

const SWIPE_MIN_PX = 40;

function setupRingTouch(ring, items, getCurrent, total, go) {
  const stage = ring.parentElement;
  let startX = null;
  let swiped = false;
  stage.addEventListener('pointerdown', (event) => { startX = event.clientX; swiped = false; });
  stage.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) < SWIPE_MIN_PX) return;
    swiped = true;
    go(dx < 0 ? 1 : -1);
  });
  // Toque numa foto do lado gira até ela; só a foto da frente abre ampliada.
  ring.addEventListener('click', (event) => {
    const item = event.target.closest('.ring__item');
    if (!item) return;
    if (swiped) { event.stopPropagation(); swiped = false; return; }
    const index = items.indexOf(item);
    const current = getCurrent();
    if (index === current) return;
    event.stopPropagation();
    let delta = index - current;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    go(delta);
  }, true);
}

/* ---------- Foto ampliada (galeria, mural e polaroid usam a mesma) ---------- */
function setupLightbox() {
  const dialog = $('.js-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return () => {};
  const img = $('.js-lb-img');
  const caption = $('.js-lb-caption');
  const arrows = [$('.js-lb-prev'), $('.js-lb-next')];
  let photos = [];
  let index = 0;
  let onChange = null;
  const show = (i) => {
    index = (i + photos.length) % photos.length;
    const source = photos[index];
    img.src = source.currentSrc || source.src;
    img.alt = source.alt;
    caption.textContent = source.alt;
    if (onChange) onChange(index);
  };
  $('.js-lb-close').addEventListener('click', () => dialog.close());
  arrows[0].addEventListener('click', () => show(index - 1));
  arrows[1].addEventListener('click', () => show(index + 1));
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (event) => {
    if (photos.length < 2) return;
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
  });
  return (list, start, change = null) => {
    photos = list;
    onChange = change;
    arrows.forEach((arrow) => { arrow.hidden = list.length < 2; });
    show(start);
    dialog.showModal();
  };
}

// Fotos soltas (polaroid e mural): cada seção vira um álbum no ampliador.
function setupZoomPhotos(openLightbox) {
  const groups = new Map();
  $$('.js-zoom').forEach((btn) => {
    const section = btn.closest('section') || document.body;
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push(btn);
  });
  groups.forEach((buttons) => {
    const photos = buttons.map((btn) => $('img', btn));
    buttons.forEach((btn, i) => btn.addEventListener('click', () => openLightbox(photos, i)));
  });
}

/* ---------- Linha do tempo que preenche ao rolar ---------- */
const TIMELINE_ANCHOR = 0.6;

function setupTimeline() {
  const timeline = $('.js-timeline');
  if (!timeline || reduceMotion) return null;
  return () => {
    const rect = timeline.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const progress = clamp((window.innerHeight * TIMELINE_ANCHOR - rect.top) / rect.height, 0, 1);
    timeline.style.setProperty('--p', progress.toFixed(3));
  };
}

/* ---------- Loop de rolagem ---------- */
function setupScrollLoop(handlers) {
  const active = handlers.filter(Boolean);
  if (!active.length) return;
  let queued = false;
  const run = () => { queued = false; active.forEach((fn) => fn()); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  run();
}

function init() {
  runLoader();
  applyWhatsAppLinks();
  buildCoinEdge();
  setupTiltStage();
  setupTiltCards();
  setupFlips();
  setupSchedule();
  setupReveal();
  const openLightbox = setupLightbox();
  setupZoomPhotos(openLightbox);
  setupScrollLoop([setupWordReveal(), setupGallery(openLightbox), setupTimeline()]);
  const year = $('.js-year');
  if (year) year.textContent = String(new Date().getFullYear());
}

init();
