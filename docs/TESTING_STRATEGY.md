# Estrategia de pruebas

| Capa | Evidencia esperada |
| --- | --- |
| Diseño | Comprobación de rangos de niveles, alcance, pesos de recompensas y cobertura de requisitos |
| Dominio · Vitest | Replay determinista, validación de casilla, energía y recarga, retirada, evolución, simultaneidad de brechas y condición final |
| Persistencia | Actualización atómica, duplicado de recibo, segunda pestaña, apertura y migración de IndexedDB, vuelta a revisión anterior cuando falle |
| UI · Playwright | Móvil horizontal con toque y en escritorio con teclado. Arranque, pausa, acción inválida, evolución, defensa, fin de partida y recarga |
| QA manual | Visibilidad de señales, fatiga al repetir, tiempos de espera, explicación de costos y autonomía para defender |
| Rendimiento | Registrar navegador, modelo, resolución, entidades pico y percentiles. Objetivo 60 FPS y piso inicial 30 FPS en equipos moderados |
| Nube | Pruebas del emulador con sesión, UID ajeno, esquema, revisiones y migración invitado |

Playtest del prototipo con cinco personas cuando esté disponible. Objetivo inicial: al menos cuatro completan la secuencia de despliegue y evolución sin ayuda externa al tutorial. Registrar tiempo hasta la primera acción y causas de derrota. El resultado automatizado cubre reglas y persistencia. La evaluación manual documenta claridad y diversión individualmente.

Probar 640 × 320, 740 × 360 y 844 × 390 CSS en horizontal, y menú/reorientación a 360 y 390 CSS en vertical. Perfil sugerido de QA: Android medio real, Safari en iOS real y Chrome en PC. Usar una emulación para verificar entrada táctil y tamaños mientras se consiguen teléfonos.

## Sesión en teléfono físico

1. Abrí el juego en Chrome de Android o Safari de iOS. Revisá la ruta y la Pokédex en vertical. Iniciá «Señal de auxilio» en horizontal y comprobá que se pueda tocar cada carril sin desplazamiento accidental.
2. Desplegá, inspeccioná y evolucioná una unidad. Pausá, volvé al menú de inicio del teléfono, regresá al juego y retomá el intento. Registrá cualquier toque perdido, textura ausente o control tapado.
3. Ganá la primera misión y confirmá que se guardó el resultado. Esperá el aviso de disponibilidad sin conexión, agregá el juego a la pantalla de inicio y abrilo una vez con conexión. Activá el modo avión, volvé a abrirlo desde el icono y comprobá que el progreso y el combate estén disponibles.
4. Si hay una publicación nueva durante la sesión, dejá una partida abierta y recargá una segunda pestaña con conexión. Comprobá que esa pestaña reciba la nueva edición, que la primera conserve el intento y que el progreso siga disponible al volver al menú.
5. Anotá modelo, versión del sistema y navegador, orientación, dimensiones CSS, resultado y pasos para reproducir cada fallo. Si medís fotogramas, registrá también el tramo de la misión y la cantidad de entidades activas.
