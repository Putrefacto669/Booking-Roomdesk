# Booking RoomDesk

Motor de reservas de RoomDesk para **Hotel Ejemplo** (demo): el huésped elige fechas, ve las habitaciones libres, deja sus datos, paga (simulado) y recibe un código para consultar o cancelar su reserva.

- **Motor de reservas:** `index.html` (https://putrefacto669.github.io/Booking-Roomdesk/)
- **Widget para la página de un hotel:** `widget.html` y `widget.js`

## Cómo funciona

- Las habitaciones y la ocupación son las mismas de la [demo de RoomDesk](https://putrefacto669.github.io/RoomDesk-Demo/) (`datos.js`).
- Las reservas se guardan en el navegador (`localStorage`, clave `roomdesk_reservas_web`). Como la demo vive en el mismo sitio (`putrefacto669.github.io`), el panel las muestra en el calendario como **Directo Web**: si se confirman o cancelan en el panel, el huésped lo ve en **Mi reserva**, y si el huésped cancela, el panel avisa.
- **Pagar ahora** confirma la reserva al instante; **Pagar al llegar** la deja pendiente hasta que el hotel la confirme.
- El pago es una simulación: no se cobra nada y no se piden datos de tarjeta.
- Cancelación gratis hasta 48 horas antes de la llegada.

## Widget

```html
<div data-roomdesk-booking></div>
<script src="https://putrefacto669.github.io/Booking-Roomdesk/widget.js" defer></script>
```

Opciones: `data-target="_blank"` (abre el motor en otra pestaña) y `data-compact` (versión más baja, sin título).

## Límite de la demo

No hay servidor: las reservas existen solo en el navegador donde se hicieron. Para un hotel real hace falta una base de datos y un pago de verdad.
