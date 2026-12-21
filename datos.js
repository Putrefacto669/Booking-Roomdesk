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

  const HOTEL = { name: 'Hotel Ejemplo', place: 'Lanquín, Alta Verapaz', checkin: '14:00', checkout: '11:00', freeCancelHours: 48 };

  // Mismas habitaciones que la demo (mismos id y números).
  const ROOMS = [
    { id: 'r1', number: '101', type: 'Doble', price: 250, status: 'Disponible' },
    { id: 'r2', number: '102', type: 'Doble', price: 250, status: 'Disponible' },
    { id: 'r3', number: '103', type: 'Doble', price: 250, status: 'Disponible' },
    { id: 'r4', number: '201', type: 'Triple', price: 340, status: 'Disponible' },
    { id: 'r5', number: '202', type: 'Triple', price: 340, status: 'Mantenimiento' },
    { id: 'r6', number: '301', type: 'Cuádruple', price: 420, status: 'Disponible' },
    { id: 'r7', number: '302', type: 'Cuádruple', price: 420, status: 'Disponible' },
    { id: 'r8', number: 'S1', type: 'Suite', price: 580, status: 'Disponible' },
    { id: 'r9', number: 'Q1', type: 'Quíntuple', price: 500, status: 'Disponible' },
    { id: 'r10', number: 'D1', type: 'Dorm', price: 95, status: 'Disponible' },
    { id: 'r11', number: 'D2', type: 'Dorm', price: 95, status: 'Disponible' },
    { id: 'r12', number: 'SM1', type: 'Semi', price: 160, status: 'Disponible' },
  ];

  // Cómo se vende cada tipo. Los dormitorios se cobran por cama.
  const TYPES = {
    Doble: { name: 'Habitación Doble', cap: 2, beds: 'Una cama matrimonial', size: '18 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Vista al jardín'], blurb: 'Para una pareja o dos amigos que quieren descansar después del río.' },
    Triple: { name: 'Habitación Triple', cap: 3, beds: 'Una matrimonial y una individual', size: '24 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Ventilador'], blurb: 'Espacio para tres, con una cama extra para el que llega más cansado.' },
    'Cuádruple': { name: 'Habitación Cuádruple', cap: 4, beds: 'Dos camas matrimoniales', size: '30 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Terraza'], blurb: 'Ideal para familias: dos camas grandes y una terraza para el café.' },
    'Quíntuple': { name: 'Habitación Quíntuple', cap: 5, beds: 'Dos matrimoniales y una individual', size: '34 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Hamaca'], blurb: 'Para grupos pequeños que viajan juntos y no quieren separarse.' },
    Suite: { name: 'Suite del Río', cap: 3, beds: 'Una cama king y un sofá cama', size: '40 m²', perks: ['Baño con tina', 'Vista al río', 'Desayuno incluido', 'Wifi'], blurb: 'La mejor vista del hotel, con desayuno chapín incluido cada mañana.' },
    Semi: { name: 'Semiprivada', cap: 2, beds: 'Una cama matrimonial', size: '14 m²', perks: ['Baño compartido', 'Agua caliente', 'Wifi', 'Casillero'], blurb: 'Privacidad para dormir y baño compartido a buen precio.' },
    Dorm: { name: 'Dormitorio compartido', cap: 6, perBed: true, bedsPerRoom: 6, beds: 'Literas con cortina y lámpara', size: '6 camas', perks: ['Precio por cama', 'Casillero', 'Baño compartido', 'Wifi'], blurb: 'Para mochileros: conocés gente y gastás menos. El precio es por persona.' },
  };
  const ORDER = ['Doble', 'Semi', 'Triple', 'Cuádruple', 'Quíntuple', 'Suite', 'Dorm'];

  // Ocupación de la demo (mismas fechas relativas a hoy). En dormitorios, 1 cama por reserva.
  const BASE = [
    { roomId: 'r1', checkin: iso(0), checkout: iso(3), status: 'confirmed', beds: 1 },
    { roomId: 'r4', checkin: iso(-2), checkout: iso(0), status: 'confirmed', beds: 1 },
    { roomId: 'r7', checkin: iso(-1), checkout: iso(2), status: 'confirmed', beds: 1 },
    { roomId: 'r10', checkin: iso(0), checkout: iso(1), status: 'confirmed', beds: 1 },
    { roomId: 'r3', checkin: iso(4), checkout: iso(6), status: 'pending', beds: 1 },
    { roomId: 'r8', checkin: iso(7), checkout: iso(10), status: 'confirmed', beds: 1 },
  ];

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
  const stays = (exceptCode) => [...BASE, ...load().filter(b => b.status !== 'cancelled' && b.code !== exceptCode)];
  // Camas o habitación libres para todas las noches del rango.
  function roomFree(room, checkin, checkout, guests, exceptCode) {
    if (room.status === 'Mantenimiento') return false;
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
    return ORDER.map(type => {
      const t = TYPES[type], rooms = ROOMS.filter(r => r.type === type), price = rooms[0].price;
      const free = rooms.filter(r => roomFree(r, checkin, checkout, guests));
      const units = t.perBed ? guests : 1;
      let reason = '';
      if (!t.perBed && guests > t.cap) reason = `Es para ${t.cap} ${t.cap === 1 ? 'persona' : 'personas'} como máximo.`;
      else if (!free.length) reason = 'No queda disponibilidad en esas fechas.';
      return { type, ...t, price, nights: n, units, total: price * units * n, free: reason ? [] : free, left: reason ? 0 : free.length, reason };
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

  window.RD = { HOTEL, ROOMS, TYPES, KEY, iso, addDays, daysBetween, fmtDate, fmtLong, money, usd, RATE, load, save, find, update, newCode, search, roomFree, validDates, canCancelFree };
})();
