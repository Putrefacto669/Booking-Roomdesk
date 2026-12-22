/* RoomDesk Booking — widget para la página de un hotel.
   Uso:
     <div data-roomdesk-booking></div>
     <script src="https://putrefacto669.github.io/Booking-Roomdesk/widget.js" defer></script>
   Opciones en el div:
     data-hotel="posada-ejemplo"   qué hotel abre (hotel-ejemplo, posada-ejemplo, casa-lago-ejemplo, lodge-selva-ejemplo)
     data-lang="en"   idioma del widget (si no se pone, usa el de RoomDesk o el de la página)
     data-target="_blank"   abre el motor en otra pestaña
     data-compact           versión en una sola fila más baja
   Va dentro de un Shadow DOM, así los estilos del hotel no lo desarman. */
(function () {
  const script = document.currentScript;
  const BASE = script ? new URL('./', script.src).href : 'https://putrefacto669.github.io/Booking-Roomdesk/';

  if (!document.querySelector('link[data-roomdesk-fonts]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Gluten:wght@800;900&family=Inter:wght@400;500;600;700&display=swap';
    l.dataset.roomdeskFonts = '';
    document.head.append(l);
  }

  const pad = n => String(n).padStart(2, '0');
  const iso = off => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const next = (s, n) => { const d = new Date(`${s}T12:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

  const CSS = `
    :host { all: initial; display: block; font-family: Inter, system-ui, sans-serif; color: #24384a; }
    * { box-sizing: border-box; }
    form { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 10px; align-items: end; padding: 14px; border-radius: 22px; background: #fdf9ef; border: 1px solid rgba(36,56,74,.14); box-shadow: 0 24px 50px -30px rgba(36,56,74,.55); }
    .brand { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .brand b { font: 900 1.25rem/1 Gluten, Inter, sans-serif; color: #86b3cf; }
    .brand span { font-size: .78rem; font-weight: 600; color: #576470; }
    label { display: grid; gap: 6px; font-size: .72rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #576470; }
    input, select { min-height: 48px; width: 100%; border-radius: 14px; border: 1px solid rgba(36,56,74,.18); background: #F5EEDD; color: #24384a; font: 500 1rem Inter, sans-serif; padding: 0 12px; }
    input:focus-visible, select:focus-visible, button:focus-visible { outline: 3px solid #2b6488; outline-offset: 2px; }
    button { min-height: 48px; padding: 0 22px; border: 0; border-radius: 14px; background: #2b6488; color: #fff; font: 600 1rem Inter, sans-serif; cursor: pointer; white-space: nowrap; transition: background-color .2s, transform .2s; }
    button:hover { background: #235473; transform: translateY(-2px); }
    .err { grid-column: 1 / -1; margin: 0; color: #a63f37; font-size: .85rem; font-weight: 600; }
    .err:empty { display: none; }
    :host([data-compact]) .brand { display: none; }
    :host([data-compact]) form { padding: 8px; border-radius: 16px; }
    @media (max-width: 640px) { form { grid-template-columns: 1fr 1fr; } label.people, button { grid-column: 1 / -1; } }
  `;

  // Textos en español e inglés (el widget vive en su propio Shadow DOM).
  const T = {
    es: { aria: 'Buscar disponibilidad', brand: 'Reservá directo', by: 'con RoomDesk', in: 'Llegada', out: 'Salida', people: 'Huéspedes (+18)', one: 'adulto', many: 'adultos', go: 'Ver disponibilidad',
      e1: 'Elegí la llegada y la salida.', e2: 'La llegada no puede ser antes de hoy.', e3: 'La salida tiene que ser después de la llegada.' },
    en: { aria: 'Check availability', brand: 'Book direct', by: 'by RoomDesk', in: 'Check-in', out: 'Check-out', people: 'Guests (18+)', one: 'adult', many: 'adults', go: 'Check availability',
      e1: 'Choose check-in and check-out.', e2: 'Check-in can’t be before today.', e3: 'Check-out must be after check-in.' },
  };
  const langOf = host => {
    if (host.dataset.lang) return host.dataset.lang === 'en' ? 'en' : 'es';
    if (window.RD_I18N) return RD_I18N.lang;
    try { if (localStorage.getItem('roomdesk_lang') === 'en') return 'en'; } catch (e) { }
    return (document.documentElement.lang || '').startsWith('en') ? 'en' : 'es';
  };

  function mount(host) {
    if (host.shadowRoot) return paint(host);
    const root = host.attachShadow({ mode: 'open' });
    const inDay = iso(1);
    root.innerHTML = `<style>${CSS}</style>
      <form novalidate>
        <div class="brand"><b data-t="brand"></b><span data-t="by"></span></div>
        <label><span data-t="in"></span><input type="date" name="in" min="${iso(0)}" value="${inDay}" required></label>
        <label><span data-t="out"></span><input type="date" name="out" min="${next(inDay, 1)}" value="${next(inDay, 2)}" required></label>
        <label class="people"><span data-t="people"></span><select name="ad">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}"${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <button type="submit" data-t="go"></button>
        <p class="err" role="alert"></p>
      </form>`;
    paint(host);
    const form = root.querySelector('form'), fin = form.elements.in, fout = form.elements.out, err = root.querySelector('.err');
    fin.addEventListener('change', () => {
      fout.min = fin.value ? next(fin.value, 1) : iso(1);
      if (fin.value && fout.value <= fin.value) fout.value = next(fin.value, 1);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const t = T[langOf(host)];
      if (!fin.value || !fout.value) { err.textContent = t.e1; return; }
      if (fin.value < iso(0)) { err.textContent = t.e2; return; }
      if (fout.value <= fin.value) { err.textContent = t.e3; return; }
      err.textContent = '';
      const hotel = /^[a-z0-9-]{3,40}$/.test(host.dataset.hotel || '') ? `hotel=${host.dataset.hotel}&` : '';
      const url = `${BASE}?${hotel}in=${fin.value}&out=${fout.value}&ad=${form.elements.ad.value}`;
      if (host.dataset.target === '_blank') window.open(url, '_blank', 'noopener');
      else window.location.href = url;
    });
  }

  // Pone los textos en el idioma que corresponde (y los cambia si cambia el idioma).
  function paint(host) {
    const t = T[langOf(host)], root = host.shadowRoot;
    root.querySelector('form').setAttribute('aria-label', t.aria);
    root.querySelectorAll('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; });
    root.querySelectorAll('option').forEach(o => { o.textContent = `${o.value} ${o.value === '1' ? t.one : t.many}`; });
    root.querySelector('.err').textContent = '';
  }
  const run = () => document.querySelectorAll('[data-roomdesk-booking]').forEach(mount);
  document.addEventListener('rd:lang', run);
  addEventListener('storage', e => { if (e.key === 'roomdesk_lang') setTimeout(run); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.RoomDeskBooking = { mount: run };
})();
