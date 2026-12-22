// RoomDesk Booking — datos del hotel, disponibilidad y reservas web.
// El inventario y la ocupación son los mismos de la demo de RoomDesk, para que
// lo que está libre acá también esté libre en el panel.
// Las reservas que hace el huésped se guardan en el navegador (localStorage) con
// la clave RD.KEY: la demo, que vive en el mismo sitio, las lee y las muestra.
(function () {
  const pad = n => String(n).padStart(2, '0');
  const toIso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const iso = offset => { const d = new Date(); d.setDate(d.getDate() + offset); return toIso(d); };
  const dayNumber = s => Date.parse(`${s}T00:00:00Z`) / 86400000;
  const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);
  const addDays = (s, n) => new Date((dayNumber(s) + n) * 86400000).toISOString().slice(0, 10);
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const fmtDate = s => { const d = new Date(`${s}T12:00:00`); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  const fmtLong = s => { const d = new Date(`${s}T12:00:00`); return `${d.getDate()} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]} de ${d.getFullYear()}`; };
  const money = n => `Q${Number(n).toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const RATE = 7.75; // quetzales por dólar, como el voucher de la demo
  const usd = n => `US$${(n / RATE).toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Hotel elegido: viene de hoteles.js (el mismo archivo que lee la demo).
  const H = window.RD_HOTELS;
  const ORDER = ['Doble', 'Semi', 'Triple', 'Cuádruple', 'Quíntuple', 'Suite', 'Dorm'];
  let HOTEL, ROOMS, TYPES, BASE;
  function useHotel(id) {
    const h = H.pick(id);
    HOTEL = { ...h, freeCancelHours: 48 };
    ROOMS = H.roomsOf(h); // las mismas habitaciones que muestra el panel de la demo
    TYPES = {};
    [...new Set(ROOMS.map(r => r.type))].forEach(t => { TYPES[t] = H.typeOf(h, t); });
    // Ocupación de la demo para ese hotel (mismas fechas relativas a hoy). En dormitorios, 1 cama por reserva.
    BASE = h.reservations.map(([, , roomId, , a, b, , status]) => ({ roomId, checkin: iso(a), checkout: iso(b), status, beds: 1 }));
    try { localStorage.setItem(H.KEY_HOTEL, h.id); } catch (e) { }
    return HOTEL;
  }
  const savedHotel = () => { try { return localStorage.getItem(H.KEY_HOTEL); } catch (e) { return null; } };

  // ---------- Reservas web guardadas en el navegador ----------
  const KEY = 'roomdesk_reservas_web';
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };
  const find = code => load().find(b => b.code === String(code).trim().toUpperCase());
  const update = (code, changes) => {
    const list = load(), i = list.findIndex(b => b.code === code);
    if (i < 0) return null;
    list[i] = { ...list[i], ...changes, updatedAt: new Date().toISOString() };
    save(list);
    return list[i];
  };
  // Código corto y fácil de dictar por teléfono: sin 0/O ni 1/I.
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newCode = () => {
    const taken = new Set(load().map(b => b.code));
    let c;
    do { c = 'RD-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => ALPHA[n % ALPHA.length]).join(''); } while (taken.has(c));
    return c;
  };

  // ---------- Disponibilidad ----------
  const overlaps = (a, b) => a.checkin < b.checkout && b.checkin < a.checkout;
  const mine = b => (b.hotel || 'hotel-ejemplo') === HOTEL.id;
  const stays = (exceptCode) => [...BASE, ...load().filter(b => mine(b) && b.status !== 'cancelled' && b.code !== exceptCode)];
  // Camas o habitación libres para todas las noches del rango.
  function roomFree(room, checkin, checkout, guests, exceptCode) {
    if (room.status === 'Mantenimiento') return false;
    if (H.blockOn(room, checkin, checkout)) return false; // bloqueada desde el panel (mantenimiento, uso propio…)
    const t = TYPES[room.type];
    const busy = stays(exceptCode).filter(s => s.roomId === room.id && s.status !== 'cancelled' && overlaps(s, { checkin, checkout }));
    if (!t.perBed) return busy.length === 0;
    // Dormitorio: revisar noche por noche cuántas camas quedan.
    for (let d = checkin; d < checkout; d = addDays(d, 1)) {
      const used = busy.filter(s => s.checkin <= d && d < s.checkout).reduce((n, s) => n + (s.beds || 1), 0);
      if (t.bedsPerRoom - used < guests) return false;
    }
    return true;
  }
  function search(checkin, checkout, adults, children) {
    const guests = adults + children, n = daysBetween(checkin, checkout);
    return ORDER.filter(type => TYPES[type]).map(type => {
      const t = TYPES[type], rooms = ROOMS.filter(r => r.type === type);
      const units = t.perBed ? guests : 1;
      // Precio con las tarifas por temporada del hotel (las mismas que edita el panel).
      // Se ofrece primero la habitación libre que sale más barata.
      const quoted = rooms.map(r => ({ room: r, q: H.stayQuote(HOTEL, r, checkin, checkout, units) }));
      const freeQ = quoted.filter(x => roomFree(x.room, checkin, checkout, guests)).sort((a, b) => a.q.total - b.q.total);
      const best = freeQ[0] || [...quoted].sort((a, b) => a.q.total - b.q.total)[0];
      let reason = '';
      if (!t.perBed && guests > t.cap) reason = `Es para ${t.cap} ${t.cap === 1 ? 'persona' : 'personas'} como máximo.`;
      else if (!freeQ.length) reason = 'No queda disponibilidad en esas fechas.';
      return { type, ...t, base: best.room.price, price: best.q.avg, quote: best.q, groups: H.groupNights(best.q), adjusted: best.q.adjusted, nights: n, units, total: best.q.total,
        free: reason ? [] : freeQ.map(x => x.room), left: reason ? 0 : freeQ.length, reason };
    });
  }
  function validDates(checkin, checkout) {
    if (!checkin || !checkout) return 'Elegí la llegada y la salida.';
    if (checkin < iso(0)) return 'La llegada no puede ser antes de hoy.';
    if (checkout <= checkin) return 'La salida tiene que ser después de la llegada.';
    if (daysBetween(checkin, checkout) > 30) return 'Se puede reservar hasta 30 noches seguidas.';
    if (checkin > iso(365)) return 'Se puede reservar hasta con un año de anticipación.';
    return '';
  }
  const canCancelFree = b => daysBetween(iso(0), b.checkin) * 24 >= HOTEL.freeCancelHours;

  H.seedSamples(); // reservas web de ejemplo para probar "Mi reserva"
  useHotel(new URLSearchParams(location.search).get('hotel') || savedHotel());
  window.RD = { get HOTEL() { return HOTEL; }, get ROOMS() { return ROOMS; }, get TYPES() { return TYPES; }, HOTELS: H.HOTELS, SAMPLE_CODES: H.SAMPLE_CODES, KEY_ROOMS: H.KEY_ROOMS, KEY_RATES: H.KEY_RATES, useHotel, photo: H.photo, KEY, iso, addDays, daysBetween, fmtDate, fmtLong, money, usd, RATE, load, save, find, update, newCode, search, roomFree, validDates, canCancelFree };
})();
