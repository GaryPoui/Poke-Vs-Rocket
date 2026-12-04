# 2026-12-03 · Señales de combate

Se añadió un bus de Web Audio que produce motivos propios de oleadas, compuertas, reservas, encuentros, evolución y resultado. La opción «Sonido» está en el briefing y en pausa, se guarda en el navegador y comienza desactivada. El contexto se abre o retoma tras la interacción. Los efectos del campo consultan la preferencia de movimiento reducido para dibujar señales más localizadas.

Se verificaron el sonido apagado, el guardado de la preferencia después de recargar, las tres notas de la primera oleada y el silencio desde la pausa. Pasaron el análisis TypeScript, las 21 verificaciones de motor y contenido, los 15 casos de Chromium y la recarga offline. Los sprites de las especies siguen pendientes de entrega autorizada.

[Especificación](../specs/014-battle-cues/spec.md) · [Diseño de audio](../docs/AUDIO_DESIGN.md).

El pase de compatibilidad ocultó el ajuste en la compilación WebKit local sin Web Audio. Se separó la comprobación de notas y prioridad en Vitest de la comprobación de consentimiento, persistencia y pausa en Playwright. La suite de navegador evita avanzar el reloj simulado de una partida para comprobar el audio.

El caso de preferencias permitió reproducir una dependencia del audio de Phaser al abrir el campo. Se desactivó el audio de Phaser para que el sintetizador gestione el contexto. La prueba Playwright usa un contexto simulado y verifica el control por teclado. La comprobación pública con Chromium detectó tres notas programadas en un contexto nativo activo. WebKit emulado comprobó la Pokédex, el alcance y la salida de misión con Web Audio inhabilitado.
