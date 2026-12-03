# Verificación de la primera partida

Para verificar datos y trazabilidad desde la terminal administrada, ejecutar `node --experimental-test-isolation=none --test` desde el repositorio. La app se agrega en la fase 2 y se valida con sus propios scripts.

1. Abrir Señal de auxilio en invitado con viewport horizontal 640 × 320 CSS.
2. Desplegar generador, atacante y tanque. Verificar costos, recarga y aviso de error al tocar una casilla ocupada.
3. Evolucionar la unidad de distancia y confirmar su casilla. Retirar otra unidad con cancelación y después confirmación.
4. Dejar pasar una incursión y revisar el cambio de compuerta. Dejar pasar otra por el mismo carril, esperar la derrota y recargar.
5. Volver a intentar hasta ganar. Confirmar que el primer triunfo se guarda una vez tras recargar. Repetir con teclado y gesto de arrastre.
6. Revisar cada paso en pausa, pantalla pequeña y rotación. Ejecutar el replay dos veces con la misma semilla y comandos.
