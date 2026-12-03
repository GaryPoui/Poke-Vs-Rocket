# Verificación de la primera partida

Desde el repositorio, ejecutar `npm ci` y `npm run dev`. Abrir la dirección local indicada por Vite. Para revisar los replays, ejecutar `npm run simulate`. Para comprobar las rutas automatizadas, ejecutar `npm test` y `npm run test:e2e` con Chromium instalado.

1. Abrir Señal de auxilio en invitado con viewport horizontal 640 × 320 CSS.
2. Desplegar generador, atacante y tanque. Verificar costos, recarga y aviso de error al tocar una casilla ocupada.
3. Evolucionar la unidad de distancia y confirmar su casilla. Retirar otra unidad con cancelación y después confirmación.
4. Dejar pasar una incursión y revisar el cambio de compuerta. Dejar pasar otra por el mismo carril, esperar la derrota y recargar.
5. Volver a intentar hasta ganar. Confirmar que el primer triunfo se guarda una vez tras recargar. Repetir con teclado y gesto de arrastre.
6. Revisar cada paso en pausa, pantalla pequeña y rotación. Ejecutar el replay dos veces con la misma semilla y comandos.
