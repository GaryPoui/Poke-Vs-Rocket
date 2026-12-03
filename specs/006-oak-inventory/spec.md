# Tienda de Oak e inventario inicial

## Historia

Como jugador quiero usar las monedas que gané para comprar un objeto opcional, ver cuántos tengo y elegir si llevo uno a la próxima misión.

## Requisitos

- La tienda de Oak vende una Batería de campo por 40 monedas. El saldo y el inventario se guardan de forma atómica y un reintento del mismo pedido se procesa una sola vez.
- Equipar una batería es opcional. Se descuenta al iniciar la misión y da una reserva de 60 de energía de un solo uso. Las misiones con reserva propia no ofrecen equipar la batería para evitar acumular ambas. El anuncio explica el consumo.
- Una compra con fondos insuficientes y un equipamiento sin existencias dejan los datos anteriores intactos. Dos pestañas que actúan al mismo tiempo no pueden gastar el mismo saldo o unidad de inventario.
- La actualización de almacenamiento agrega un registro de operaciones y conserva moneda, victorias y resultados de la versión anterior.

## Verificación

En Chromium, comprar, recargar, equipar y usar la batería. Probar compras simultáneas y migración de un perfil previo. El itinerario base conserva su balance para quienes usan solo recompensas y equipo inicial.
