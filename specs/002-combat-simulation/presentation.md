# Presentación de Señal de auxilio

## Historia

Como jugador, quiero reconocer dónde estoy, qué hace cada pieza y cuándo atacar o reforzar un carril, desde el menú hasta el resultado.

## Requisitos

- La pantalla de inicio presenta Kanto, el objetivo, la duración aproximada y tres roles.
- El tablero distingue terreno, compuertas, enemigos y roles mediante forma y color. La energía, la próxima oleada y la recarga siguen visibles.
- Los carriles amenazados se indican de forma visual y textual. Cada ataque, evolución e incursión produce una señal breve.
- En 640 × 320 CSS, las acciones principales quedan dentro del viewport. Se conservan toque, teclado, arrastre y guardado.

## Plan

Ilustración original para la portada, terreno y piezas pixeladas propias para el combate, HUD React y efectos Phaser derivados de eventos de simulación. Hacer capturas de escritorio y móvil y recorrer la misma prueba de victoria con guardado.

## Tareas

- [x] Preparar portada, equipo y registro de origen de activos.
- [x] Integrar terreno, sprites, señales y HUD.
- [x] Revisar capturas en Chromium a 390 × 844, 640 × 320 y 1440 × 900. Verificar selección, evolución y resultado con recarga.
