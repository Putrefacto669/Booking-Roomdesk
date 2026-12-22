# Booking RoomDesk

Motor de reservas de RoomDesk para **cuatro hoteles de ejemplo** (ficticios, en Lanquín, Antigua, Atitlán y Petén): el huésped elige el hotel, las fechas y cuántos adultos van (por ahora solo mayores de 18), ve las habitaciones libres, deja sus datos, paga (simulado) y recibe un código para consultar o cancelar su reserva.

- **Motor de reservas:** `index.html` (https://putrefacto669.github.io/Booking-Roomdesk/)
- **Widget para la página de un hotel:** `widget.html` y `widget.js`

## Cómo funciona

- Los hoteles, sus habitaciones, fotos y reservas están en `hoteles.js`. La [demo de RoomDesk](https://putrefacto669.github.io/RoomDesk-Demo/) lee **ese mismo archivo**: el selector de hotel del panel muestra las mismas habitaciones y la misma ocupación que ve el huésped.
- Las reservas se guardan en el navegador (`localStorage`, clave `roomdesk_reservas_web`). Como la demo vive en el mismo sitio (`putrefacto669.github.io`), el panel las muestra en el calendario como **RoomBooking**: si se confirman o cancelan en el panel, el huésped lo ve en **Mi reserva**, y si el huésped cancela, el panel avisa.
- En la demo cada hotel tiene su cuenta: `admin`/`1234` (Hotel Ejemplo), `posada`/`2345`, `lago`/`3456` y `selva`/`4567`. Según la cuenta, el panel abre ese hotel.
- **Pagar ahora** confirma la reserva al instante; **Pagar al llegar** la deja pendiente hasta que el hotel la confirme.
- El pago es una simulación: no se cobra nada y no se piden datos de tarjeta.
- Cancelación gratis hasta 48 horas antes de la llegada.

## Tarifas por temporada

Cada hotel tiene reglas que se repiten cada año (fechas, porcentaje, tipos de habitación y si aplica todas las noches o solo viernes y sábado). Vienen de ejemplo en `hoteles.js`, se editan en el panel de la demo (Habitaciones) y se guardan en `localStorage` (`roomdesk_tarifas`). El motor cobra cada noche con su temporada y lo muestra en el resumen.

## Idiomas

Español e inglés con el botón ES | EN. El idioma se comparte con la landing y la demo (`localStorage`, clave `roomdesk_lang`). Los textos se escriben en español y `i18n.js` los traduce con los diccionarios `i18n-booking.js` e `i18n-hoteles.js`; el widget usa su propio idioma con `data-lang="en"` o el de la página.

## Fotos

Las fotos son de [Wikimedia Commons](https://commons.wikimedia.org/) y se cargan desde ahí. Son fotos de referencia: los hoteles no existen. Cada foto tiene su autor y licencia en `hoteles.js` y en **Créditos de las fotos**, al pie del motor.

## Widget

```html
<div data-roomdesk-booking data-hotel="hotel-ejemplo"></div>
<script src="https://putrefacto669.github.io/Booking-Roomdesk/widget.js" defer></script>
```

Opciones: `data-hotel` (`hotel-ejemplo`, `posada-ejemplo`, `casa-lago-ejemplo` o `lodge-selva-ejemplo`), `data-target="_blank"` (abre el motor en otra pestaña) y `data-compact` (versión más baja, sin título).

## Límite de la demo

No hay servidor: las reservas existen solo en el navegador donde se hicieron. Para un hotel real hace falta una base de datos y un pago de verdad.
