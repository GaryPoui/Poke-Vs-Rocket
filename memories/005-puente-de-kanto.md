# 005 · Puente de Kanto y bitácora

**Fecha** 2026-12-03.

Se creó [BITACORA.md](../BITACORA.md) como registro acumulativo. Incluye los bloques anteriores, decisiones, verificaciones, pendientes y enlaces para encontrar el detalle técnico. Las instrucciones de trabajo exigen actualizarla con cada bloque.

La misión 02 agrega una pasarela central y 12 casillas de agua no desplegables. Los carriles 1, 3 y 5 reciben incursiones, con corredores en ambos flancos. La lista de misiones se define en `src/game/core/missions.ts` y los datos del puente en `content/levels/kanto-02.json`. La UI expone disponibilidad, bloqueos y victorias. El motor, fases y guardado comparten la infraestructura anterior.

El desbloqueo deriva de `wonLevels` y usa el progreso existente de IndexedDB. La primera victoria del puente da 80 monedas. Con ambos primeros triunfos suma 140. La defensa de referencia ganó en el tick 1578 con las cinco compuertas activas. La prueba de Chromium a 640 × 320 confirmó bloqueo tras derrota, recuperación tras abortar una escritura, desbloqueo tras victoria, rechazo de agua sin gasto, victoria del puente y saldo tras recarga.

La recompensa de especie propuesta para el puente queda pendiente de catálogo y recursos autorizados. El siguiente contenido planeado es «Vivero en alerta». Hay que medir juego y rendimiento en teléfonos físicos.

## Origen de la portada

Herramienta ImageGen integrada. La salida se exportó a JPEG para el navegador, en `src/assets/kanto-bridge.jpg`.

> Original landscape 3:2 pixel art key art for a browser lane defense level called Puente a contraluz. Hand-placed sophisticated pixel clusters in the atmosphere of vintage handheld RPG environment painting, matching a forest outpost at sunset palette. Scene: three-quarter aerial view of a low timber footbridge over rippling teal river among wooded hills, with golden sunset reflected in water and small stone embankments, wet shore, quite moody. Bridge is strong center-right focal point, seen obliquely from lower right approaching upper middle, with bank paths among small pines. Keep left third dark with shadowed foliage for typography overlay. Distinct green and dark blue river tones and golden rim light. Landscape fully filled. No lettering, UI, logos, recognizable characters, flora or terrain from existing games.

Commit asociado por asunto `feat: desbloquear el puente de Kanto y registrar el desarrollo`.
