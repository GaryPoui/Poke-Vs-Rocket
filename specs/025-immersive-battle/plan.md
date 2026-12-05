# Plan de presentación del combate

- Dimensionar HUD, tablero y cartas a partir del espacio visible y los márgenes seguros. Usar la API estándar de pantalla completa tras un toque o una pulsación, y una vista ampliada cuando el navegador la rechace o no la implemente. Mantener el canvas interno de 800 × 250 para respetar la alineación de la cuadrícula.
- Dibujar los arquetipos Rocket como hojas de cuatro poses de 24 × 24. Diferenciar los operativos por equipamiento y color. Aplicar el paso cuando cambia la posición horizontal y conservar un fotograma fijo con movimiento reducido.
- Emitir un evento de producción desde el tick que acredita al generador y reutilizar los eventos de golpe, despliegue, evolución y compuerta. Phaser presenta los efectos y React muestra el total de carga. Conservar los valores, ritmo y orden de la simulación.
- Validar escalado, toque, pausa, navegador sin pantalla completa, movimiento reducido, partidas sin conexión y avance de campaña. Registrar el arte propio y la evidencia en la bitácora.
