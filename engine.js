// RoomDesk Booking — el recorrido del huésped:
// buscar fechas → elegir habitación → datos → pago (simulado) → confirmación,
// y "Mi reserva" para consultarla o cancelarla con el código y el correo.
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const COUNTRIES = [
    ['GT', 'Guatemala', '+502'], ['SV', 'El Salvador', '+503'], ['HN', 'Honduras', '+504'], ['NI', 'Nicaragua', '+505'],
    ['CR', 'Costa Rica', '+506'], ['PA', 'Panamá', '+507'], ['BZ', 'Belice', '+501'], ['MX', 'México', '+52'],
    ['US', 'Estados Unidos', '+1'], ['CA', 'Canadá', '+1'], ['CU', 'Cuba', '+53'], ['DO', 'República Dominicana', '+1'],
    ['PR', 'Puerto Rico', '+1'], ['CO', 'Colombia', '+57'], ['VE', 'Venezuela', '+58'], ['EC', 'Ecuador', '+593'],
    ['PE', 'Perú', '+51'], ['BO', 'Bolivia', '+591'], ['CL', 'Chile', '+56'], ['AR', 'Argentina', '+54'],
    ['UY', 'Uruguay', '+598'], ['PY', 'Paraguay', '+595'], ['BR', 'Brasil', '+55'], ['ES', 'España', '+34'],
    ['FR', 'Francia', '+33'], ['DE', 'Alemania', '+49'], ['IT', 'Italia', '+39'], ['GB', 'Reino Unido', '+44'],
    ['NL', 'Países Bajos', '+31'], ['CH', 'Suiza', '+41'], ['BE', 'Bélgica', '+32'], ['PT', 'Portugal', '+351'],
    ['SE', 'Suecia', '+46'], ['IL', 'Israel', '+972'], ['IN', 'India', '+91'], ['CN', 'China', '+86'],
    ['JP', 'Japón', '+81'], ['KR', 'Corea del Sur', '+82'], ['AU', 'Australia', '+61'], ['NZ', 'Nueva Zelanda', '+64'],
  ];
  const dialOf = c => (COUNTRIES.find(x => x[0] === c) || COUNTRIES[0])[2];
  $('g-country').innerHTML = COUNTRIES.map(([c, n, d]) => `<option value="${c}">${n} (${d})</option>`).join('');

  const state = { checkin: '', checkout: '', ad: 2, ni: 0, type: null, guest: null, last: null };

  // ---------- Hotel de ejemplo ----------
  // La foto grande de arriba se pide primero (se ve al abrir); el resto, cuando aparece en pantalla.
  const img = (key, w, cls = '', alt = '', eager = false) => { const p = RD.photo(key, w); return p ? `<img class="${cls}" src="${esc(p.src)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ''; };
  function paintHotel() {
    const h = RD.HOTEL;
    document.querySelectorAll('.hotel-name').forEach(n => { n.textContent = h.name; });
    $('hotel-kicker').textContent = `${h.place} · ${h.tagline.charAt(0).toLowerCase()}${h.tagline.slice(1)}`;
    document.title = `Reservar · ${h.name} · RoomDesk`;
    $('hotel-photos').innerHTML = h.gallery.map((k, i) => img(k, i ? 500 : 960, i ? 'ph-s' : 'ph-big', '', !i)).join('');
    $('hotel-pick').innerHTML = RD.HOTELS.map(x => `
      <button type="button" class="hp" data-hotel="${x.id}" aria-pressed="${x.id === h.id}">
        ${img(x.hero, 250, 'hp-img')}<span class="hp-t"><b>${esc(x.name)}</b><small>${esc(x.short)}</small></span>
      </button>`).join('');
    // Créditos: cada foto con su autor y licencia, como piden las licencias de Commons.
    const used = new Set(RD.HOTELS.flatMap(x => [x.hero, ...x.gallery, ...Object.values(x.types).map(t => t.photo)]));
    $('credits').innerHTML = [...used].map(k => RD.photo(k)).filter(Boolean)
      .map(p => `<li><a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.title)}</a> · ${esc(p.author)} · ${esc(p.license)}</li>`).join('');
  }
  $('hotel-pick').addEventListener('click', e => {
    const b = e.target.closest('[data-hotel]');
    if (!b || b.dataset.hotel === RD.HOTEL.id) return;
    RD.useHotel(b.dataset.hotel);
    state.type = null;
    paintHotel();
    history.replaceState(null, '', `?hotel=${RD.HOTEL.id}&in=${fIn.value}&out=${fOut.value}&ad=${state.ad}`);
    go('rooms', false);
    renderRooms();
    toast(`Ahora ves ${RD.HOTEL.name}.`);
  });
  const STATUS = { pending: ['Pendiente de confirmar', 'st-pending'], confirmed: ['Confirmada', 'st-ok'], cancelled: ['Cancelada', 'st-off'] };

  // ---------- Avisos ----------
  let toastT;
  const toast = (msg) => { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };

  // ---------- Pasos ----------
  const panes = ['rooms', 'guest', 'pay', 'done', 'lookup'];
  function go(step, focus = true) {
    panes.forEach(p => { $('p-' + p).hidden = p !== step; });
    const order = ['rooms', 'guest', 'pay', 'done'], at = order.indexOf(step);
    document.querySelectorAll('.steps li').forEach((li, i) => {
      li.classList.toggle('on', i === at);
      li.classList.toggle('past', at > -1 && i < at);
      if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    document.querySelector('.steps').hidden = step === 'lookup';
    $('summary').hidden = !(state.type && ['guest', 'pay'].includes(step));
    if (focus) {
      const title = $('p-' + step).querySelector('.pane-title');
      title.setAttribute('tabindex', '-1');
      title.focus({ preventScroll: true });
      $('p-' + step).closest('.flow').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    e.preventDefault();
    const to = b.dataset.go;
    if (to === 'new') { state.type = null; state.last = null; go('rooms'); renderRooms(); return; }
    go(to);
  });

  // ---------- Buscador ----------
  const fIn = $('f-in'), fOut = $('f-out');
  fIn.min = RD.iso(0); fOut.min = RD.iso(1);
  const params = new URLSearchParams(location.search);
  const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  state.checkin = okDate(params.get('in')) ? params.get('in') : RD.iso(1);
  state.checkout = okDate(params.get('out')) ? params.get('out') : RD.addDays(state.checkin, 2);
  state.ad = Math.min(8, Math.max(1, parseInt(params.get('ad'), 10) || 2));
  state.ni = 0; // por ahora solo adultos: la mayoría de los hostales es para mayores de 18
  fIn.value = state.checkin; fOut.value = state.checkout;
  const showPeople = () => { $('f-ad').textContent = state.ad; };
  showPeople();
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.step, d = +b.dataset.d, lim = [1, 8];
    state[k] = Math.min(lim[1], Math.max(lim[0], state[k] + d));
    showPeople();
  }));
  // Si cambian la llegada, la salida se corre para no quedar antes.
  fIn.addEventListener('change', () => {
    fOut.min = fIn.value ? RD.addDays(fIn.value, 1) : RD.iso(1);
    if (fIn.value && (!fOut.value || fOut.value <= fIn.value)) fOut.value = RD.addDays(fIn.value, 1);
  });
  $('search-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = RD.validDates(fIn.value, fOut.value);
    $('search-error').textContent = err;
    if (err) return;
    state.checkin = fIn.value; state.checkout = fOut.value; state.type = null;
    history.replaceState(null, '', `?hotel=${RD.HOTEL.id}&in=${state.checkin}&out=${state.checkout}&ad=${state.ad}`);
    go('rooms');
    renderRooms();
  });

  // ---------- Habitaciones ----------
  const bedIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 15h18M3 18v2M21 18v2M7 10V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3"/></svg>';
  const personIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c.6-3.6 3.4-5.6 7-5.6s6.4 2 7 5.6"/></svg>';
  function art(r) {
    const p = r.photo && RD.photo(r.photo, 500);
    if (p) return `<div class="r-art r-photo">${img(r.photo, 500, '', `Foto de referencia: ${r.name}`)}<span class="r-cap">${r.perBed ? 'Por cama' : `Hasta ${r.cap} ${r.cap === 1 ? 'persona' : 'personas'}`}</span></div>`;
    // Ilustración simple: ventana con el paisaje y tantas camas como personas caben.
    const n = r.perBed ? 3 : Math.min(r.cap, 5);
    return `<div class="r-art t-${r.type === 'Cuádruple' ? 'cuad' : r.type === 'Quíntuple' ? 'quin' : r.type.toLowerCase()}" aria-hidden="true">
      <span class="r-sun"></span><span class="r-hill h1"></span><span class="r-hill h2"></span><span class="r-river"></span>
      <span class="r-beds">${bedIcon.repeat(n)}</span></div>`;
  }
  function renderRooms() {
    const list = RD.search(state.checkin, state.checkout, state.ad, state.ni);
    const n = RD.daysBetween(state.checkin, state.checkout), people = state.ad + state.ni;
    $('rooms-sub').textContent = `${RD.fmtDate(state.checkin)} → ${RD.fmtDate(state.checkout)} · ${n} ${n === 1 ? 'noche' : 'noches'} · ${people} ${people === 1 ? 'persona' : 'personas'}`;
    const sorted = [...list].sort((a, b) => (!!b.left - !!a.left));
    $('rooms').innerHTML = sorted.map(r => `
      <article class="room${r.left ? '' : ' off'}">
        ${art(r)}
        <div class="r-body">
          <h3>${esc(r.name)}</h3>
          <p class="r-blurb">${esc(r.blurb)}</p>
          <p class="r-meta"><span>${personIcon}${r.perBed ? 'Por cama' : `Hasta ${r.cap}`}</span><span>${bedIcon}${esc(r.beds)}</span><span>${esc(r.size)}</span></p>
          <ul class="r-perks">${r.perks.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>
        <div class="r-buy">
          ${r.left ? `<p class="r-price"><b>${RD.money(r.price)}</b> ${r.perBed ? 'por cama, por noche' : 'por noche'}${r.adjusted ? `<small class="r-avg">promedio · base ${RD.money(r.base)}</small>` : ''}</p>
          ${r.adjusted ? `<p class="r-season">${[...new Set(r.quote.nights.flatMap(x => x.rules))].map(x => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
          <p class="r-total">${r.perBed && people > 1 ? `${people} camas · ` : ''}${n} ${n === 1 ? 'noche' : 'noches'}: <strong>${RD.money(r.total)}</strong><small>${RD.usd(r.total)}</small></p>
          ${r.perBed ? '' : r.left <= 2 ? `<p class="r-left">${r.left === 1 ? 'Queda 1 habitación' : `Quedan ${r.left} habitaciones`}</p>` : ''}
          <button class="btn" type="button" data-pick="${esc(r.type)}">Elegir</button>`
          : `<p class="r-reason">${esc(r.reason)}</p>`}
        </div>
      </article>`).join('');
    const free = list.filter(r => r.left).length;
    if (!free) $('rooms').insertAdjacentHTML('afterbegin', '<p class="no-rooms">No quedan habitaciones para esas fechas y esa cantidad de personas. Probá con otras fechas o con menos personas por habitación.</p>');
  }
  $('rooms').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    state.type = b.dataset.pick;
    renderSummary();
    go('guest');
  });

  // ---------- Resumen ----------
  const quote = () => RD.search(state.checkin, state.checkout, state.ad, state.ni).find(r => r.type === state.type);
  function renderSummary() {
    const r = quote();
    if (!r) return;
    const people = state.ad + state.ni;
    $('sum-body').innerHTML = `
      <p class="s-room">${esc(r.name)}</p>
      <dl class="s-list">
        <div><dt>Llegada</dt><dd>${RD.fmtDate(state.checkin)}<small>desde las ${RD.HOTEL.checkin}</small></dd></div>
        <div><dt>Salida</dt><dd>${RD.fmtDate(state.checkout)}<small>hasta las ${RD.HOTEL.checkout}</small></dd></div>
        <div><dt>Huéspedes</dt><dd>${state.ad} ${state.ad === 1 ? 'adulto' : 'adultos'}</dd></div>
      </dl>
      ${r.groups.map(g => `<p class="s-line"><span>${RD.money(g.price)} × ${r.perBed ? `${people} ${people === 1 ? 'cama' : 'camas'} × ` : ''}${g.count} ${g.count === 1 ? 'noche' : 'noches'}${g.rules.length ? `<small>${esc(g.rules.join(' · '))}</small>` : ''}</span><span>${RD.money(g.price * g.count * r.units)}</span></p>`).join('')}
      <p class="s-total"><span>Total</span><span>${RD.money(r.total)}<small>${RD.usd(r.total)} (Q${RD.RATE} por dólar)</small></span></p>
      <p class="s-note">Cancelación gratis hasta 48 horas antes de llegar.</p>`;
  }

  // ---------- Datos del huésped ----------
  const fieldErr = (input, msg) => {
    const wrap = input.closest('.g-field');
    let p = wrap.querySelector('.g-err');
    if (!p) { p = document.createElement('p'); p.className = 'g-err'; p.id = input.id + '-err'; wrap.append(p); }
    p.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) input.setAttribute('aria-describedby', p.id); else input.removeAttribute('aria-describedby');
    return !msg;
  };
  // El yeti elegido salta para saludar.
  $('g-gender').addEventListener('change', e => {
    $('g-gender').classList.remove('bad'); $('g-gender-err').textContent = '';
    const card = e.target.closest('.gy')?.querySelector('.gy-pic');
    if (card && !still.matches) { card.classList.remove('hop'); void card.offsetWidth; card.classList.add('hop'); }
  });
  // El error de un campo se borra apenas lo corrigen.
  $('guest-form').addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') fieldErr(e.target, ''); });
  $('guest-form').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    const phone = v('g-phone').replace(/\s+/g, ' '), digits = phone.replace(/\D/g, '').length, doc = v('g-doc');
    const checks = [
      fieldErr($('g-name'), v('g-name').length < 3 ? 'Escribí tu nombre completo.' : ''),
      fieldErr($('g-email'), !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('g-email')) ? 'Revisá el correo: así te mandamos la confirmación.' : ''),
      fieldErr($('g-phone'), phone.startsWith('+') ? 'Escribí solo el número: el código ya lo pone el país.' : (!/^[\d\s()-]+$/.test(phone) || digits < 6 || digits > 12) ? 'Escribí un teléfono de 6 a 12 dígitos.' : ''),
      fieldErr($('g-doc'), doc && !/^[A-Za-z0-9][A-Za-z0-9 -]{3,19}$/.test(doc) ? 'Usá de 4 a 20 letras o números.' : ''),
    ];
    const gender = document.querySelector('input[name="g-gender"]:checked');
    $('g-gender-err').textContent = gender ? '' : 'Elegí una opción (podés elegir "Prefiero no decirlo").';
    $('g-gender').classList.toggle('bad', !gender);
    if (checks.includes(false)) { document.querySelector('#guest-form [aria-invalid="true"]').focus(); return; }
    if (!gender) { document.querySelector('input[name="g-gender"]').focus(); return; }
    state.guest = { name: v('g-name'), gender: gender.value, email: v('g-email').toLowerCase(), country: $('g-country').value, phone, docType: $('g-doctype').value, doc, eta: $('g-eta').value, notes: v('g-notes') };
    go('pay');
  });

  // ---------- Pago simulado ----------
  $('pay-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('pay-terms').checked) { $('pay-error').textContent = 'Para reservar tenés que aceptar la política del hotel.'; $('pay-terms').focus(); return; }
    $('pay-error').textContent = '';
    const mode = document.querySelector('input[name="pay"]:checked').value;
    const btn = $('pay-btn');
    btn.disabled = true;
    btn.classList.add('busy');
    btn.firstElementChild.textContent = mode === 'card' ? 'Procesando el pago de prueba…' : 'Guardando tu reserva…';
    setTimeout(() => {
      btn.disabled = false; btn.classList.remove('busy'); btn.firstElementChild.textContent = 'Confirmar reserva';
      // Se vuelve a revisar: otra pestaña pudo tomar la habitación mientras tanto.
      const r = quote();
      const room = r && r.free.find(x => RD.roomFree(x, state.checkin, state.checkout, state.ad + state.ni));
      if (!room) { toast('Esa habitación se acaba de ocupar. Elegí otra, por favor.'); state.type = null; renderRooms(); go('rooms'); return; }
      const people = state.ad + state.ni;
      const b = {
        code: RD.newCode(), hotel: RD.HOTEL.id, hotelName: RD.HOTEL.name, roomId: room.id, roomNumber: room.number, type: r.type, typeName: r.name,
        checkin: state.checkin, checkout: state.checkout, adults: state.ad, children: state.ni, beds: r.perBed ? people : 1,
        price: r.price, total: r.total, guest: { ...state.guest, dial: dialOf(state.guest.country) },
        payment: mode, paid: mode === 'card', status: mode === 'card' ? 'confirmed' : 'pending',
        channel: 'RoomBooking', createdAt: new Date().toISOString(),
      };
      const list = RD.load(); list.push(b);
      if (!RD.save(list)) { toast('Tu navegador no deja guardar datos. Probá sin modo incógnito.'); return; }
      state.last = b;
      showDone(b);
    }, still.matches ? 200 : 1600);
  });

  // ---------- Confirmación ----------
  function ticket(b) {
    const [label, cls] = STATUS[b.status];
    const n = RD.daysBetween(b.checkin, b.checkout);
    return `
      <div class="t-head"><span class="logo-word">RoomDesk</span><span class="badge ${cls}">${label}</span></div>
      <p class="t-hotel">${esc(b.hotelName || 'Hotel Ejemplo')}</p>
      <dl class="t-grid">
        <div><dt>Huésped</dt><dd>${esc(b.guest.name)}</dd></div>
        <div><dt>Habitación</dt><dd>${esc(b.typeName)} · ${esc(b.roomNumber)}</dd></div>
        <div><dt>Llegada</dt><dd>${RD.fmtLong(b.checkin)}<small>desde las ${RD.HOTEL.checkin}</small></dd></div>
        <div><dt>Salida</dt><dd>${RD.fmtLong(b.checkout)}<small>hasta las ${RD.HOTEL.checkout}</small></dd></div>
        <div><dt>Personas</dt><dd>${b.adults + b.children} · ${n} ${n === 1 ? 'noche' : 'noches'}</dd></div>
        <div><dt>Pago</dt><dd>${b.paid ? 'Pagado (prueba)' : 'Al llegar al hotel'}</dd></div>
      </dl>
      <p class="t-total"><span>Total</span><span>${RD.money(b.total)}<small>${RD.usd(b.total)}</small></span></p>`;
  }
  function showDone(b) {
    $('done-code').textContent = b.code;
    $('done-sub').textContent = b.status === 'confirmed'
      ? `Te esperamos el ${RD.fmtLong(b.checkin)}. Guardá tu código para consultar o cancelar.`
      : `Quedó pendiente: el hotel la confirma en cuanto la revise. Guardá tu código para ver cuándo cambia.`;
    $('done-ticket').innerHTML = ticket(b);
    const acc = RD.HOTEL.login;
    $('done-login').innerHTML = acc ? `usuario <b>${esc(acc.user)}</b>, clave <b>${esc(acc.pass)}</b>` : 'la del hotel';
    go('done');
    document.dispatchEvent(new CustomEvent('rd:cheer'));
  }
  $('copy-code').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('done-code').textContent); toast('Código copiado.'); }
    catch (e) { toast('No se pudo copiar: anotalo a mano.'); }
  });
  $('see-mine').addEventListener('click', () => { if (!state.last) return; $('l-code').value = state.last.code; $('l-email').value = state.last.guest.email; go('lookup'); lookup(); });

  // Archivo de calendario (.ics) con la estadía.
  $('ics-btn').addEventListener('click', () => {
    const b = state.last;
    if (!b) return;
    const d = s => s.replace(/-/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RoomDesk//Booking//ES', 'BEGIN:VEVENT',
      `UID:${b.code}@roomdesk`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${d(b.checkin)}`, `DTEND;VALUE=DATE:${d(b.checkout)}`,
      `SUMMARY:${b.hotelName || RD.HOTEL.name} · ${b.typeName}`, `LOCATION:${RD.HOTEL.place}`,
      `DESCRIPTION:Código ${b.code}. Entrada desde las ${RD.HOTEL.checkin}\\, salida hasta las ${RD.HOTEL.checkout}.`,
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `reserva-${b.code}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // ---------- Mi reserva ----------
  let current = null;
  function lookup() {
    const code = $('l-code').value.trim().toUpperCase(), mail = $('l-email').value.trim().toLowerCase();
    $('lookup-error').textContent = '';
    if (!/^RD-[A-Z0-9]{6}$/.test(code)) { $('lookup-error').textContent = 'El código tiene este formato: RD-ABC234.'; $('lookup-result').innerHTML = ''; return; }
    const b = RD.find(code);
    if (!b || b.guest.email !== mail) { $('lookup-error').textContent = 'No encontramos una reserva con ese código y ese correo en este navegador.'; $('lookup-result').innerHTML = ''; return; }
    current = b.code;
    if ((b.hotel || 'hotel-ejemplo') !== RD.HOTEL.id) { RD.useHotel(b.hotel || 'hotel-ejemplo'); paintHotel(); renderRooms(); }
    showMine(b);
  }
  function showMine(b) {
    const ended = b.checkout <= RD.iso(0), off = b.status === 'cancelled';
    const free = RD.canCancelFree(b);
    $('lookup-result').innerHTML = `
      <div class="ticket mine">${ticket(b)}</div>
      ${off ? '<p class="mine-note">Esta reserva está cancelada.</p>'
        : ended ? '<p class="mine-note">Esta estadía ya terminó. ¡Gracias por visitarnos!</p>'
        : free ? `<div class="cancel-box"><p>Podés cancelar sin costo hasta 48 horas antes de llegar.</p><button class="btn btn-line" type="button" id="cancel-btn">Cancelar reserva</button></div>`
        : '<p class="mine-note">Faltan menos de 48 horas para tu llegada: para cancelar escribile al hotel.</p>'}`;
    const c = $('cancel-btn');
    if (c) c.addEventListener('click', () => {
      if (!c.classList.contains('sure')) { c.classList.add('sure'); c.textContent = 'Sí, cancelar mi reserva'; toast('Tocá otra vez para confirmar la cancelación.'); return; }
      const upd = RD.update(b.code, { status: 'cancelled', cancelledBy: 'huésped' });
      toast('Reserva cancelada. La habitación vuelve a quedar libre.');
      showMine(upd);
      renderSamples();
    });
  }
  $('lookup-form').addEventListener('submit', e => { e.preventDefault(); lookup(); });

  // Reservas de ejemplo: una lista para probar "Mi reserva" sin reservar primero.
  function renderSamples() {
    const list = RD.load().filter(b => b.sample).sort((a, b) => a.checkin.localeCompare(b.checkin));
    $('samples').innerHTML = list.map(b => {
      const [label, cls] = STATUS[b.status];
      const ended = b.status !== 'cancelled' && b.checkout <= RD.iso(0);
      return `<li>
        <span class="sm-who"><b>${esc(b.guest.name)}</b><small>${esc(b.hotelName)} · ${esc(b.typeName)} · ${RD.fmtDate(b.checkin)} → ${RD.fmtDate(b.checkout)}</small></span>
        <code>${esc(b.code)}</code>
        <span class="badge ${ended ? 'st-past' : cls}">${ended ? 'Terminada' : label}</span>
        <button class="btn btn-small btn-line" type="button" data-sample="${esc(b.code)}">Ver</button>
      </li>`;
    }).join('');
  }
  $('samples').addEventListener('click', e => {
    const b = e.target.closest('[data-sample]');
    if (!b) return;
    const r = RD.find(b.dataset.sample);
    $('l-code').value = r.code; $('l-email').value = r.guest.email;
    lookup();
    $('lookup-result').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
  });
  renderSamples();
  // Si el panel de la demo confirma o cancela la reserva, se ve acá sin recargar.
  addEventListener('storage', e => {
    // Si en el panel cambian una habitación (precio, mantenimiento…), se ve acá al instante.
    if (e.key === RD.KEY_ROOMS || e.key === RD.KEY_RATES) { RD.useHotel(RD.HOTEL.id); if (!$('p-rooms').hidden) renderRooms(); if (state.type) renderSummary(); return; }
    if (e.key !== RD.KEY) return;
    renderSamples();
    if (current && !$('p-lookup').hidden) { const b = RD.find(current); if (b) { showMine(b); toast('Tu reserva se actualizó.'); } }
    if (!$('p-rooms').hidden) renderRooms();
  });

  // ---------- Inicio ----------
  paintHotel();
  if (location.hash === '#mi-reserva' || params.get('codigo')) {
    if (params.get('codigo')) $('l-code').value = params.get('codigo');
    go('lookup', false);
  } else {
    go('rooms', false);
  }
  renderRooms();
  if (params.get('in')) $('p-rooms').closest('.flow').scrollIntoView();
});
