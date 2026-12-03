# 004 · Arte y claridad de la primera misión

**Fecha** 2026-12-03.

La devolución del usuario identificó que el prototipo anterior seguía pareciendo una prueba del motor. Se preparó una portada original, una selección de roles ilustrada, un tablero de grava, sprites para equipo y adversarios, señales por carril y efectos de impactos, evolución y pulso. Las reglas y los tiempos de oleadas siguen el nivel existente. El evento de impacto identifica al atacante para dibujar el recorrido.

Se integró `src/assets/kanto-outpost.jpg`, generado con ImageGen integrado y exportado a JPEG para web. Se añadieron piezas pixeladas propias en código. Baliza, Vigía y Bastión son equipo de campo temporal mientras se completa el registro de sprites autorizados de Pokémon.

## Prompt de la portada

> Original environment key art for a browser lane-defense game. Landscape 3:2 composition, masterful hand-placed pixel art inspired by handheld 32-bit RPG terrain, exquisitely legible pixel clusters and a controlled palette. Depict a quiet, remote forest research outpost at late afternoon: a compact pale stone research building with warm amber windows and a little red-brown hip roof, a compact teal-topped radio tower, peach gravel service tracks, layered pine forest and rounded hills, low warm golden haze in the distance. High three-quarter aerial isometric view, winding path coming in from lower left, buildings and primary focal point in right-middle half. Deep forest green foreground, moss, ochre and golden sun. Realistic architecture in pixel-art language. Art fills entire frame across edges. No text, labels, glyphs, UI, logos, recognizable game characters, creatures, or references to specific existing game assets. Designed as an immersive illustration behind interface with the left third darker than the right.

## Verificación

Se revisaron capturas reales de Chromium de la portada a 1440 × 900 y 390 × 844 y del juego a 640 × 320. La captura inicial de combate mostró un aviso cortado en el borde inferior. Se ajustó el alto del tablero y se agregó una aserción para el aviso y la acción de evolución. Se verificaron diseño, motor, compilación y los seis escenarios de navegador. Sigue pendiente la validación en teléfonos físicos y el contenido del segundo nivel.

El Vite de pruebas usa su puerto propio y permite coexistencia con el servidor local de desarrollo ya abierto. El trabajo se versionó bajo el asunto `feat: dar identidad visual a la primera misión de Kanto`.
