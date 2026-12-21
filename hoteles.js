// Hoteles de ejemplo de RoomDesk — una sola fuente para el motor de reservas y la demo.
// Todos son ficticios, en lugares reales de Guatemala. Las fechas de las reservas
// se cuentan desde hoy (día 0), así la demo siempre tiene movimiento.
// Fotos: Wikimedia Commons, con su autor y licencia en "fotos".
(function () {

  // Tipos de habitación que entiende el panel. Cada hotel puede renombrarlos y darles foto.
  const BASE_TYPES = {
    Doble: { cap: 2, beds: 'Una cama matrimonial', perks: ['Baño privado', 'Agua caliente', 'Wifi'] },
    Triple: { cap: 3, beds: 'Una matrimonial y una individual', perks: ['Baño privado', 'Agua caliente', 'Wifi'] },
    'Cuádruple': { cap: 4, beds: 'Dos camas matrimoniales', perks: ['Baño privado', 'Agua caliente', 'Wifi'] },
    'Quíntuple': { cap: 5, beds: 'Dos matrimoniales y una individual', perks: ['Baño privado', 'Agua caliente', 'Wifi'] },
    Suite: { cap: 3, beds: 'Una cama king y un sofá cama', perks: ['Baño privado', 'Vista', 'Wifi'] },
    Semi: { cap: 2, beds: 'Una cama matrimonial', perks: ['Baño compartido', 'Casillero', 'Wifi'] },
    Dorm: { cap: 6, perBed: true, bedsPerRoom: 6, beds: 'Literas con cortina y lámpara', perks: ['Precio por cama', 'Casillero', 'Baño compartido'] },
  };

  const HOTELS = [
    {
      id: 'hotel-ejemplo', login: { user: 'admin', pass: '1234' }, name: 'Hotel Ejemplo', short: 'Lanquín', place: 'Lanquín, Alta Verapaz', tagline: 'A 10 km de las pozas de Semuc Champey',
      checkin: '14:00', checkout: '11:00', hero: 'semuc', gallery: ['semuc', 'cahabon', 'lanquin'],
      types: {
        Doble: { name: 'Habitación Doble', size: '18 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Vista al jardín'], blurb: 'Para una pareja o dos amigos que quieren descansar después del río.', photo: 'doble' },
        Semi: { name: 'Semiprivada', size: '14 m²', blurb: 'Privacidad para dormir y baño compartido a buen precio.', photo: 'semi' },
        Triple: { name: 'Habitación Triple', size: '24 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Ventilador'], blurb: 'Espacio para tres, con una cama extra para el que llega más cansado.', photo: 'triple' },
        'Cuádruple': { name: 'Habitación Cuádruple', size: '30 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Terraza'], blurb: 'Ideal para familias: dos camas grandes y una terraza para el café.', photo: 'familiar' },
        'Quíntuple': { name: 'Habitación Quíntuple', size: '34 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Hamaca'], blurb: 'Para grupos pequeños que viajan juntos y no quieren separarse.', photo: 'familiar2' },
        Suite: { name: 'Suite del Río', size: '40 m²', perks: ['Baño con tina', 'Vista al río', 'Desayuno incluido', 'Wifi'], blurb: 'La mejor vista del hotel, con desayuno chapín incluido cada mañana.', photo: 'suite' },
        Dorm: { name: 'Dormitorio compartido', size: '6 camas', perks: ['Precio por cama', 'Casillero', 'Baño compartido', 'Wifi'], blurb: 'Para mochileros: conocés gente y gastás menos. El precio es por persona.', photo: 'dorm' },
      },
      rooms: [
        { id: 'r1', number: '101', type: 'Doble', price: 250, status: 'Disponible', clean: true },
        { id: 'r2', number: '102', type: 'Doble', price: 250, status: 'Disponible', clean: false },
        { id: 'r3', number: '103', type: 'Doble', price: 250, status: 'Disponible', clean: true },
        { id: 'r4', number: '201', type: 'Triple', price: 340, status: 'Disponible', clean: false },
        { id: 'r5', number: '202', type: 'Triple', price: 340, status: 'Mantenimiento', clean: false },
        { id: 'r6', number: '301', type: 'Cuádruple', price: 420, status: 'Disponible', clean: true },
        { id: 'r7', number: '302', type: 'Cuádruple', price: 420, status: 'Disponible', clean: true },
        { id: 'r8', number: 'S1', type: 'Suite', price: 580, status: 'Disponible', clean: true },
        { id: 'r9', number: 'Q1', type: 'Quíntuple', price: 500, status: 'Disponible', clean: true },
        { id: 'r10', number: 'D1', type: 'Dorm', price: 95, status: 'Disponible', clean: false },
        { id: 'r11', number: 'D2', type: 'Dorm', price: 95, status: 'Disponible', clean: true },
        { id: 'r12', number: 'SM1', type: 'Semi', price: 160, status: 'Disponible', clean: true },
      ],
      guests: [
        { id: 'g1', name: 'Edgar Josue López Urbina', email: 'josue.lopez@example.com', country: 'GT', phone: '5555 1234', docType: 'DPI', doc: '2456 78123 0101' },
        { id: 'g2', name: 'María Fernanda Castillo', email: 'maria.castillo@example.com', country: 'GT', phone: '5555 5678', docType: 'DPI', doc: '3012 45678 0101' },
        { id: 'g3', name: 'Carlos Ramírez', email: 'carlos.ramirez@example.com', country: 'MX', phone: '55 1234 9012', docType: 'Pasaporte', doc: 'G12345678' },
        { id: 'g4', name: 'Ana Sofía Morales', email: 'ana.morales@example.com', country: 'SV', phone: '7555 3456', docType: 'Pasaporte', doc: 'A0987654' },
        { id: 'g5', name: 'Luis Fernando Gómez', email: 'luis.gomez@example.com', country: 'GT', phone: '5555 7890', docType: 'DPI', doc: '1987 65432 1601' },
        { id: 'g6', name: 'Paola Hernández', email: 'paola.hernandez@example.com', country: 'US', phone: '305 555 0199', docType: 'Pasaporte', doc: '567812349' },
      ],
      // [id, huésped, habitación, precio, entra, sale (días desde hoy), canal, estado]
      reservations: [
        ['res1', 'g1', 'r1', 250, 0, 3, 'Directo Web', 'confirmed'],
        ['res2', 'g2', 'r4', 340, -2, 0, 'Booking.com', 'confirmed'],
        ['res3', 'g3', 'r7', 420, -1, 2, 'Airbnb', 'confirmed'],
        ['res4', 'g4', 'r10', 95, 0, 1, 'Directo Web', 'confirmed'],
        ['res5', 'g5', 'r3', 250, 4, 6, 'Booking.com', 'pending'],
        ['res6', 'g6', 'r8', 580, 7, 10, 'Directo Web', 'confirmed'],
      ],
      // [id, reserva, concepto, categoría, monto, día]
      consumptions: [
        ['c1', 'res1', 'Cerveza Gallo x4', 'Minibar', 80, 0],
        ['c2', 'res2', 'Desayuno Continental', 'Restaurante', 150, -1],
        ['c3', 'res3', 'Tour Volcán Pacaya', 'Actividades', 320, -1],
        ['c4', 'res4', 'Lavandería', 'Servicios', 60, 0],
      ],
    },
    {
      id: 'posada-ejemplo', login: { user: 'posada', pass: '2345' }, name: 'Posada Ejemplo', short: 'Antigua', place: 'Antigua Guatemala, Sacatepéquez', tagline: 'Casa colonial a dos cuadras del Arco de Santa Catalina',
      checkin: '15:00', checkout: '12:00', hero: 'antigua', gallery: ['antigua', 'antigua2', 'agua'],
      types: {
        Doble: { name: 'Habitación Colonial', size: '20 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Patio interior'], blurb: 'Techos altos, piso de barro y la fuente del patio de fondo.', photo: 'colonial' },
        Triple: { name: 'Habitación Triple Colonial', size: '26 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Chimenea'], blurb: 'Para tres, con chimenea para las noches frías de Antigua.', photo: 'triple' },
        'Cuádruple': { name: 'Habitación Familiar', size: '32 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Escritorio'], blurb: 'Dos camas grandes para la familia, cerca del comedor.', photo: 'familiar' },
        Suite: { name: 'Suite Volcán de Agua', size: '42 m²', perks: ['Terraza con vista al volcán', 'Baño con tina', 'Desayuno incluido', 'Wifi'], blurb: 'La terraza mira al volcán de Agua: el café sabe mejor ahí.', photo: 'suite-colonial' },
      },
      rooms: [
        { id: 'r1', number: 'C1', type: 'Doble', price: 420, status: 'Disponible', clean: true },
        { id: 'r2', number: 'C2', type: 'Doble', price: 420, status: 'Disponible', clean: true },
        { id: 'r3', number: 'C3', type: 'Doble', price: 420, status: 'Disponible', clean: false },
        { id: 'r4', number: 'T1', type: 'Triple', price: 520, status: 'Disponible', clean: true },
        { id: 'r5', number: 'T2', type: 'Triple', price: 520, status: 'Disponible', clean: true },
        { id: 'r6', number: 'F1', type: 'Cuádruple', price: 640, status: 'Mantenimiento', clean: false },
        { id: 'r7', number: 'SV1', type: 'Suite', price: 780, status: 'Disponible', clean: true },
        { id: 'r8', number: 'SV2', type: 'Suite', price: 780, status: 'Disponible', clean: true },
      ],
      guests: [
        { id: 'g1', name: 'Lucía Fernández', email: 'lucia.fernandez@example.com', country: 'ES', phone: '612 34 56 78', docType: 'Pasaporte', doc: 'PAA123456' },
        { id: 'g2', name: 'Mark Johnson', email: 'mark.johnson@example.com', country: 'US', phone: '212 555 0134', docType: 'Pasaporte', doc: '548812390' },
        { id: 'g3', name: 'Andrea Solís', email: 'andrea.solis@example.com', country: 'GT', phone: '4123 5566', docType: 'DPI', doc: '2789 11223 0301' },
        { id: 'g4', name: 'Familia Pérez Ortiz', email: 'perez.ortiz@example.com', country: 'SV', phone: '7012 3456', docType: 'Pasaporte', doc: 'B7766554' },
      ],
      reservations: [
        ['res1', 'g1', 'r7', 780, -1, 2, 'Directo Web', 'confirmed'],
        ['res2', 'g2', 'r1', 420, 0, 4, 'Booking.com', 'confirmed'],
        ['res3', 'g3', 'r4', 520, 2, 3, 'Directo Web', 'pending'],
        ['res4', 'g4', 'r5', 520, 5, 8, 'Airbnb', 'confirmed'],
      ],
      consumptions: [
        ['c1', 'res1', 'Desayuno chapín x2', 'Restaurante', 130, 0],
        ['c2', 'res2', 'Tour de café en finca', 'Actividades', 350, 1],
      ],
    },
    {
      id: 'casa-lago-ejemplo', login: { user: 'lago', pass: '3456' }, name: 'Casa del Lago Ejemplo', short: 'Atitlán', place: 'San Marcos La Laguna, Sololá', tagline: 'A la orilla del lago de Atitlán, frente a tres volcanes',
      checkin: '14:00', checkout: '11:00', hero: 'atitlan', gallery: ['atitlan', 'atitlan2', 'atitlan3'],
      types: {
        Doble: { name: 'Habitación Vista al Lago', size: '18 m²', perks: ['Baño privado', 'Agua caliente', 'Wifi', 'Vista al lago'], blurb: 'Despertás con el lago y los volcanes en la ventana.', photo: 'lago' },
        Semi: { name: 'Habitación Jardín', size: '14 m²', blurb: 'Rodeada del jardín, con baño compartido muy limpio.', photo: 'semi' },
        Suite: { name: 'Cabaña del Muelle', size: '36 m²', perks: ['Terraza al lago', 'Hamaca', 'Desayuno incluido', 'Wifi'], blurb: 'Una cabaña de madera junto al muelle, con hamaca y atardeceres.', photo: 'cabana' },
        Dorm: { name: 'Dormitorio Mochilero', size: '6 camas', perks: ['Precio por cama', 'Casillero', 'Cocina compartida', 'Wifi'], blurb: 'Camas con cortina, cocina compartida y la terraza para conocer gente.', photo: 'dorm2' },
      },
      rooms: [
        { id: 'r1', number: 'L1', type: 'Doble', price: 300, status: 'Disponible', clean: true },
        { id: 'r2', number: 'L2', type: 'Doble', price: 300, status: 'Disponible', clean: false },
        { id: 'r3', number: 'J1', type: 'Semi', price: 180, status: 'Disponible', clean: true },
        { id: 'r4', number: 'M1', type: 'Suite', price: 650, status: 'Disponible', clean: true },
        { id: 'r5', number: 'M2', type: 'Suite', price: 650, status: 'Disponible', clean: true },
        { id: 'r6', number: 'DM', type: 'Dorm', price: 110, status: 'Disponible', clean: true },
      ],
      guests: [
        { id: 'g1', name: 'Sophie Martin', email: 'sophie.martin@example.com', country: 'FR', phone: '6 12 34 56 78', docType: 'Pasaporte', doc: '19AB12345' },
        { id: 'g2', name: 'Diego Paz', email: 'diego.paz@example.com', country: 'HN', phone: '9876 5432', docType: 'Pasaporte', doc: 'E1234567' },
        { id: 'g3', name: 'Kenji Watanabe', email: 'kenji.watanabe@example.com', country: 'JP', phone: '90 1234 5678', docType: 'Pasaporte', doc: 'TK1234567' },
      ],
      reservations: [
        ['res1', 'g1', 'r4', 650, 0, 3, 'Airbnb', 'confirmed'],
        ['res2', 'g2', 'r1', 300, -2, 1, 'Directo Web', 'confirmed'],
        ['res3', 'g3', 'r6', 110, 1, 4, 'Booking.com', 'confirmed'],
      ],
      consumptions: [
        ['c1', 'res1', 'Kayak por el lago', 'Actividades', 120, 0],
        ['c2', 'res2', 'Clase de yoga', 'Actividades', 90, -1],
      ],
    },
    {
      id: 'lodge-selva-ejemplo', login: { user: 'selva', pass: '4567' }, name: 'Lodge Selva Ejemplo', short: 'Petén', place: 'Flores, Petén', tagline: 'En la isla de Flores, a una hora de Tikal',
      checkin: '13:00', checkout: '10:00', hero: 'tikal', gallery: ['tikal', 'flores', 'tikal2'],
      types: {
        Doble: { name: 'Habitación Isla', size: '18 m²', perks: ['Baño privado', 'Aire acondicionado', 'Wifi', 'Vista al lago Petén Itzá'], blurb: 'Fresca y cómoda para descansar del calor después de Tikal.', photo: 'isla' },
        Triple: { name: 'Habitación Triple', size: '24 m²', perks: ['Baño privado', 'Aire acondicionado', 'Wifi', 'Balcón'], blurb: 'Para tres, con balcón a la calle de colores de Flores.', photo: 'triple' },
        'Quíntuple': { name: 'Bungalow Familiar', size: '38 m²', perks: ['Baño privado', 'Aire acondicionado', 'Hamacas', 'Wifi'], blurb: 'Un bungalow para la familia entera, con hamacas en el porche.', photo: 'bungalow' },
        Dorm: { name: 'Dormitorio Explorador', size: '6 camas', perks: ['Precio por cama', 'Aire acondicionado', 'Casillero', 'Wifi'], blurb: 'Para los que salen a Tikal de madrugada: camas cómodas y aire acondicionado.', photo: 'dorm' },
      },
      rooms: [
        { id: 'r1', number: 'I1', type: 'Doble', price: 280, status: 'Disponible', clean: true },
        { id: 'r2', number: 'I2', type: 'Doble', price: 280, status: 'Disponible', clean: true },
        { id: 'r3', number: 'I3', type: 'Doble', price: 280, status: 'Disponible', clean: false },
        { id: 'r4', number: 'T1', type: 'Triple', price: 360, status: 'Disponible', clean: true },
        { id: 'r5', number: 'T2', type: 'Triple', price: 360, status: 'Disponible', clean: true },
        { id: 'r6', number: 'B1', type: 'Quíntuple', price: 560, status: 'Disponible', clean: true },
        { id: 'r7', number: 'DX', type: 'Dorm', price: 100, status: 'Disponible', clean: false },
      ],
      guests: [
        { id: 'g1', name: 'Hans Müller', email: 'hans.mueller@example.com', country: 'DE', phone: '151 2345 6789', docType: 'Pasaporte', doc: 'C01X00T47' },
        { id: 'g2', name: 'Valeria Gómez', email: 'valeria.gomez@example.com', country: 'MX', phone: '55 9876 5432', docType: 'Pasaporte', doc: 'G87654321' },
        { id: 'g3', name: 'Grupo Escolar Cobán', email: 'grupo.coban@example.com', country: 'GT', phone: '7951 2233', docType: 'DPI', doc: '2211 33445 1601' },
      ],
      reservations: [
        ['res1', 'g1', 'r1', 280, -1, 1, 'Booking.com', 'confirmed'],
        ['res2', 'g2', 'r4', 360, 0, 2, 'Directo Web', 'confirmed'],
        ['res3', 'g3', 'r6', 560, 3, 5, 'Directo Web', 'pending'],
      ],
      consumptions: [
        ['c1', 'res1', 'Tour al amanecer en Tikal', 'Actividades', 450, 0],
        ['c2', 'res2', 'Lancha por el lago', 'Actividades', 150, 0],
      ],
    },
  ];

  // Fotos de Wikimedia Commons: título, autor, licencia y página de cada una.
  // Se muestran como "foto de referencia" y con sus créditos, como piden las licencias.
  const PHOTOS = {
    "semuc": {
      "title": "Semuc Champey, Guatemala",
      "author": "Christopher Crouzet",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Semuc_Champey,_Guatemala.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Semuc_Champey%2C_Guatemala.jpg/500px-Semuc_Champey%2C_Guatemala.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "cahabon": {
      "title": "Semuc Champey, AV Guatemala",
      "author": "Mario Bollini",
      "license": "CC BY 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Semuc_Champey,_AV_Guatemala.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Semuc_Champey%2C_AV_Guatemala.jpg/500px-Semuc_Champey%2C_AV_Guatemala.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "lanquin": {
      "title": "View of Lanquín, Guatemala",
      "author": "Salix Oculus",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:View_of_Lanqu%C3%ADn,_Guatemala.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/View_of_Lanqu%C3%ADn%2C_Guatemala.jpg/500px-View_of_Lanqu%C3%ADn%2C_Guatemala.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "antigua": {
      "title": "Brooding - Arco de Santa Catalina, Antigua Guatemala 2022",
      "author": "Not So Dusty",
      "license": "CC BY 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Brooding_-_Arco_de_Santa_Catalina,_Antigua_Guatemala_2022.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Brooding_-_Arco_de_Santa_Catalina%2C_Antigua_Guatemala_2022.jpg/500px-Brooding_-_Arco_de_Santa_Catalina%2C_Antigua_Guatemala_2022.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "antigua2": {
      "title": "Calle del Chajón, Antigua Guatemala",
      "author": "Simon Burchell",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Calle_del_Chaj%C3%B3n,_Antigua_Guatemala.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Calle_del_Chaj%C3%B3n%2C_Antigua_Guatemala.jpg/500px-Calle_del_Chaj%C3%B3n%2C_Antigua_Guatemala.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "agua": {
      "title": "La calle - Antigua Guatemala Enero 2014",
      "author": "Christopher Crouzet",
      "license": "CC BY 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:La_calle_-_Antigua_Guatemala_Enero_2014.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/La_calle_-_Antigua_Guatemala_Enero_2014.jpg/500px-La_calle_-_Antigua_Guatemala_Enero_2014.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "atitlan": {
      "title": "Lake Atitlan, Volcan Tolimán and Volcan Atitlán",
      "author": "Arian Zwegers from Brussels, Belgium",
      "license": "CC BY 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Lake_Atitlan,_Volcan_Tolim%C3%A1n_and_Volcan_Atitl%C3%A1n.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Lake_Atitlan%2C_Volcan_Tolim%C3%A1n_and_Volcan_Atitl%C3%A1n.jpg/500px-Lake_Atitlan%2C_Volcan_Tolim%C3%A1n_and_Volcan_Atitl%C3%A1n.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "atitlan2": {
      "title": "Mirador del Lago de Atitlan (24543425987)",
      "author": "Hans Birger Nilsen",
      "license": "CC BY-SA 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Mirador_del_Lago_de_Atitlan_(24543425987).jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Mirador_del_Lago_de_Atitlan_%2824543425987%29.jpg/500px-Mirador_del_Lago_de_Atitlan_%2824543425987%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "atitlan3": {
      "title": "Lago de Atitlan (5) (38532347625)",
      "author": "Hans Birger Nilsen",
      "license": "CC BY-SA 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Lago_de_Atitlan_(5)_(38532347625).jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Lago_de_Atitlan_%285%29_%2838532347625%29.jpg/500px-Lago_de_Atitlan_%285%29_%2838532347625%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "tikal": {
      "title": "Tikal Guatemala 5",
      "author": "MongeNajera",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Tikal_Guatemala_5.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Tikal_Guatemala_5.jpg/500px-Tikal_Guatemala_5.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "tikal2": {
      "title": "Tikal Guatemala 12",
      "author": "MongeNajera",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Tikal_Guatemala_12.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Tikal_Guatemala_12.jpg/500px-Tikal_Guatemala_12.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "flores": {
      "title": "Isla de Flores desde el Lago Petén Itzá",
      "author": "Edgouno",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Isla_de_Flores_desde_el_Lago_Pet%C3%A9n_Itz%C3%A1.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Isla_de_Flores_desde_el_Lago_Pet%C3%A9n_Itz%C3%A1.jpg/500px-Isla_de_Flores_desde_el_Lago_Pet%C3%A9n_Itz%C3%A1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "doble": {
      "title": "DSC 6622 Cozy modern hotel room with a large king bed colorful wall art and a minimalist seating area",
      "author": "PattayaPatrol",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:DSC_6622_Cozy_modern_hotel_room_with_a_large_king_bed_colorful_wall_art_and_a_minimalist_seating_area.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/DSC_6622_Cozy_modern_hotel_room_with_a_large_king_bed_colorful_wall_art_and_a_minimalist_seating_area.jpg/500px-DSC_6622_Cozy_modern_hotel_room_with_a_large_king_bed_colorful_wall_art_and_a_minimalist_seating_area.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "semi": {
      "title": "Hotel room Hotel Burgenland in Eisenstadt",
      "author": "Usien",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Hotel_room_Hotel_Burgenland_in_Eisenstadt.JPG",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Hotel_room_Hotel_Burgenland_in_Eisenstadt.JPG/500px-Hotel_room_Hotel_Burgenland_in_Eisenstadt.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "triple": {
      "title": "Comfort Twin Room in Triple Configuration (21917602991)",
      "author": "Nishimuraya Kinosaki Onsen",
      "license": "CC BY 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Comfort_Twin_Room_in_Triple_Configuration_(21917602991).jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Comfort_Twin_Room_in_Triple_Configuration_%2821917602991%29.jpg/500px-Comfort_Twin_Room_in_Triple_Configuration_%2821917602991%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "familiar": {
      "title": "Deluxe Room - Twin beds",
      "author": "Holidayinnklg",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Deluxe_Room_-_Twin_beds.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Deluxe_Room_-_Twin_beds.jpg/500px-Deluxe_Room_-_Twin_beds.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "familiar2": {
      "title": "N1 Hotel Bulawayo Twin",
      "author": "Rufouslark",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:N1_Hotel_Bulawayo_Twin.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/N1_Hotel_Bulawayo_Twin.jpg/500px-N1_Hotel_Bulawayo_Twin.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "suite": {
      "title": "MC 澳門 Macau 喜來登酒店 Sheraton Grand Macao 客房 hotel room midnight November 2023 R12S",
      "author": "Bita RmJohnson Liuosa",
      "license": "CC0",
      "page": "https://commons.wikimedia.org/wiki/File:MC_%E6%BE%B3%E9%96%80_Macau_%E5%96%9C%E4%BE%86%E7%99%BB%E9%85%92%E5%BA%97_Sheraton_Grand_Macao_%E5%AE%A2%E6%88%BF_hotel_room_midnight_November_2023_R12S.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/MC_%E6%BE%B3%E9%96%80_Macau_%E5%96%9C%E4%BE%86%E7%99%BB%E9%85%92%E5%BA%97_Sheraton_Grand_Macao_%E5%AE%A2%E6%88%BF_hotel_room_midnight_November_2023_R12S.jpg/500px-MC_%E6%BE%B3%E9%96%80_Macau_%E5%96%9C%E4%BE%86%E7%99%BB%E9%85%92%E5%BA%97_Sheraton_Grand_Macao_%E5%AE%A2%E6%88%BF_hotel_room_midnight_November_2023_R12S.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "dorm": {
      "title": "Dormatory in Mama's House Hostel",
      "author": "TravellertofheWorld69",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Dormatory_in_Mama%27s_House_Hostel.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Dormatory_in_Mama%27s_House_Hostel.jpg/500px-Dormatory_in_Mama%27s_House_Hostel.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "colonial": {
      "title": "Hotel Kasererbräu, Salzburg - Zimmer 323 (05)",
      "author": "© 1971markus",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Hotel_Kasererbr%C3%A4u,_Salzburg_-_Zimmer_323_(05).jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Hotel_Kasererbr%C3%A4u%2C_Salzburg_-_Zimmer_323_%2805%29.jpg/500px-Hotel_Kasererbr%C3%A4u%2C_Salzburg_-_Zimmer_323_%2805%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "suite-colonial": {
      "title": "Lobby lounge of Amantaka Suite Amantaka luxury Resort & Hotel Luang Prabang Laos",
      "author": "Basile Morin",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Lobby_lounge_of_Amantaka_Suite_Amantaka_luxury_Resort_%26_Hotel_Luang_Prabang_Laos.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Lobby_lounge_of_Amantaka_Suite_Amantaka_luxury_Resort_%26_Hotel_Luang_Prabang_Laos.jpg/500px-Lobby_lounge_of_Amantaka_Suite_Amantaka_luxury_Resort_%26_Hotel_Luang_Prabang_Laos.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "lago": {
      "title": "Room pic",
      "author": "Samreddy350",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Room_pic.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Room_pic.jpg/500px-Room_pic.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "cabana": {
      "title": "Adams Corner - Blockhaus 5",
      "author": "Wolfgang Sauber",
      "license": "CC BY-SA 3.0",
      "page": "https://commons.wikimedia.org/wiki/File:Adams_Corner_-_Blockhaus_5.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Adams_Corner_-_Blockhaus_5.jpg/500px-Adams_Corner_-_Blockhaus_5.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "dorm2": {
      "title": "Hostel 6-bed dorm room, Kuching, Malaysia",
      "author": "Sgroey",
      "license": "CC BY 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Hostel_6-bed_dorm_room,_Kuching,_Malaysia.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Hostel_6-bed_dorm_room%2C_Kuching%2C_Malaysia.jpg/500px-Hostel_6-bed_dorm_room%2C_Kuching%2C_Malaysia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "isla": {
      "title": "Accessible room at Hotel Spenerhaus (3227740249)",
      "author": "Martin Kliehm from Frankfurt am Main, Ge",
      "license": "CC BY-SA 2.0",
      "page": "https://commons.wikimedia.org/wiki/File:Accessible_room_at_Hotel_Spenerhaus_(3227740249).jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Accessible_room_at_Hotel_Spenerhaus_%283227740249%29.jpg/500px-Accessible_room_at_Hotel_Spenerhaus_%283227740249%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    },
    "bungalow": {
      "title": "Schronisko Rownica A 324",
      "author": "Ciacho5",
      "license": "CC BY-SA 4.0",
      "page": "https://commons.wikimedia.org/wiki/File:Schronisko_Rownica_A_324.jpg",
      "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Schronisko_Rownica_A_324.jpg/500px-Schronisko_Rownica_A_324.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
    }
  };

  const pick = id => HOTELS.find(h => h.id === id) || HOTELS[0];
  const typeOf = (hotel, type) => ({ ...BASE_TYPES[type], ...(hotel.types[type] || {}), type });
  // Miniatura de Commons al ancho pedido (Commons las genera en 330, 500, 960, 1280…).
  const photo = (key, w = 960) => {
    const p = PHOTOS[key];
    return p ? { ...p, src: p.thumb.replace(/\/\d+px-/, `/${w}px-`) } : null;
  };

  window.RD_HOTELS = { HOTELS, PHOTOS, BASE_TYPES, pick, typeOf, photo, KEY_HOTEL: 'roomdesk_hotel' };
})();
