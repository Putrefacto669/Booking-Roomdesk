/* RoomDesk Booking — widget para la página de un hotel.
   Uso:
     <div data-roomdesk-booking></div>
     <script src="https://putrefacto669.github.io/Booking-Roomdesk/widget.js" defer></script>
   Opciones en el div:
     data-hotel="posada-ejemplo"   qué hotel abre (hotel-ejemplo, posada-ejemplo, casa-lago-ejemplo, lodge-selva-ejemplo)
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

  function mount(host) {
    if (host.shadowRoot) return;
    const root = host.attachShadow({ mode: 'open' });
    const inDay = iso(1);
    root.innerHTML = `<style>${CSS}</style>
      <form novalidate aria-label="Buscar disponibilidad">
        <div class="brand"><b>Reservá directo</b><span>con RoomDesk</span></div>
        <label>Llegada<input type="date" name="in" min="${iso(0)}" value="${inDay}" required></label>
        <label>Salida<input type="date" name="out" min="${next(inDay, 1)}" value="${next(inDay, 2)}" required></label>
        <label class="people">Huéspedes (+18)<select name="ad">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}"${n === 2 ? ' selected' : ''}>${n} ${n === 1 ? 'adulto' : 'adultos'}</option>`).join('')}</select></label>
        <button type="submit">Ver disponibilidad</button>
        <p class="err" role="alert"></p>
      </form>`;
    const form = root.querySelector('form'), fin = form.elements.in, fout = form.elements.out, err = root.querySelector('.err');
    fin.addEventListener('change', () => {
      fout.min = fin.value ? next(fin.value, 1) : iso(1);
      if (fin.value && fout.value <= fin.value) fout.value = next(fin.value, 1);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!fin.value || !fout.value) { err.textContent = 'Elegí la llegada y la salida.'; return; }
      if (fin.value < iso(0)) { err.textContent = 'La llegada no puede ser antes de hoy.'; return; }
      if (fout.value <= fin.value) { err.textContent = 'La salida tiene que ser después de la llegada.'; return; }
      err.textContent = '';
      const hotel = /^[a-z0-9-]{3,40}$/.test(host.dataset.hotel || '') ? `hotel=${host.dataset.hotel}&` : '';
      const url = `${BASE}?${hotel}in=${fin.value}&out=${fout.value}&ad=${form.elements.ad.value}`;
      if (host.dataset.target === '_blank') window.open(url, '_blank', 'noopener');
      else window.location.href = url;
    });
  }

  const run = () => document.querySelectorAll('[data-roomdesk-booking]').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.RoomDeskBooking = { mount: run };
})();
