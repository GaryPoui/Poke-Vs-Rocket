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
