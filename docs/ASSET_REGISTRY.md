# Registro de activos

| ID | Elemento | Estado | Licencia y ruta |
| --- | --- | --- | --- |
| wireframe-ui | Formas de compuerta, cuadrícula y fichas | Referencia interna de preproducción | Arte geométrico propio integrado en [wireframe](wireframes/index.html) |
| handoff-diagrams | Ocho bocetos de traspaso y su galería | Contexto consultado, fuera del repositorio | Mantener en el directorio padre |
| kanto-defenders | Sprites de las siete especies y cuatro evoluciones | Integrado | [Sprites oficiales de Kanto](#sprites-oficiales-de-kanto) |
| lapras-spectrumstars-idle | Hoja Idle de Lapras Alternate | Histórico | SpectrumStars, CC BY-NC 4.0. [Fuente y permiso](../ASSET_LICENSES.md) |
| kanto-environments | Terrenos, compuertas y fondos originales | Planificado para corte vertical | Registrar atlas y animaciones conforme se produzcan |
| kanto-outpost-v1 | Portada de Señal de auxilio, JPEG de 1536 × 1024, 457 kB | Archivo de la primera versión | Ilustración generada con ImageGen para el proyecto. `src/assets/kanto-outpost.jpg`. [Prompt y origen](../memories/004-arte-de-kanto.md) |
| kanto-field-lab-v2 | Estación de campo en pixel art, WebP de 1536 × 1024, 308 kB | Integrado | ImageGen para el proyecto, con exportación a WebP. `src/assets/kanto-field-lab.webp`. [Prompt y origen](../memories/010-identidad-visual-kanto.md) |
| kanto-bridge-v1 | Portada de Puente a contraluz, JPEG | Primera versión | ImageGen, `src/assets/kanto-bridge.jpg`. [Prompt](../memories/005-puente-de-kanto.md) |
| kanto-nursery-v1 | Portada de Vivero en alerta, JPEG | Primera versión | ImageGen, `src/assets/kanto-nursery.jpg`. [Prompt](../memories/006-primer-tramo-kanto.md) |
| kanto-relay-v1 | Portada de El repetidor, JPEG | Primera versión | ImageGen, `src/assets/kanto-relay.jpg`. [Prompt](../memories/006-primer-tramo-kanto.md) |
| kanto-bridge-v2 | Pasarela al anochecer, WebP de 1536 × 1024, 292 kB | Integrado | ImageGen para el proyecto, `src/assets/kanto-bridge-v2.webp`. [Prompt](../memories/011-escenarios-kanto.md) |
| kanto-nursery-v2 | Invernadero y bancales, WebP de 1536 × 1024, 300 kB | Integrado | ImageGen para el proyecto, `src/assets/kanto-nursery-v2.webp`. [Prompt](../memories/011-escenarios-kanto.md) |
| kanto-relay-v2 | Repetidor de montaña, WebP de 1536 × 1024, 213 kB | Integrado | ImageGen para el proyecto, `src/assets/kanto-relay-v2.webp`. [Prompt](../memories/011-escenarios-kanto.md) |
| field-equipment-v1 | Marcadores del Team Rocket de 14 × 13 y terreno de 400 × 125 | Terreno integrado, marcadores históricos | Arte propio. El terreno se dibuja en `src/game/rendering/field-art.ts`. |
| rocket-operatives-v2 | Nueve sprites originales del Equipo Rocket. Recluta, corredor, guardia, saboteador, mensajero, correo, interferidor y dos vehículos de mando | Integrado | Arte pixel art propio bajo la licencia del código. `src/game/rendering/rocket-art.ts` genera una hoja de 96 × 24 px transparente por arquetipo, con cuatro poses de 24 × 24. |
| kanto-field-emblems-v1 | Nueve emblemas de 14 × 13 con fondo transparente. Brote, botón floral, flor, caparazón, segmentos, rayo, cuello de pelaje, cristal de hielo y alas eléctricas | Integrado | Arte geométrico propio, dibujado como matrices de píxeles en `src/game/rendering/sprites.ts`. Uso, modificación y redistribución bajo la licencia del código. Sin archivos externos ni animación en el emblema. |
| kanto-shell-emblems-v1 | Dos emblemas de 14 × 13 con fondo transparente. Caparazón con corrientes y caparazón con dos cañones | Integrado | Diseños geométricos propios para Wartortle y Blastoise en `src/game/rendering/sprites.ts`, bajo la licencia del código. |
| kanto-role-emblems-v1 | Tres emblemas pixel art de Raichu, Metapod y Butterfree de 14 × 13 px con fondo transparente | Integrado | Arte geométrico propio en `src/game/rendering/sprites.ts`, bajo la licencia del código. |
| kanto-jolteon-emblem-v1 | Emblema de Jolteon de 14 × 13 px con fondo transparente | Integrado | Arte geométrico propio en `src/game/rendering/sprites.ts`, bajo la licencia del código. |
| field-badge-v2 | Icono de navegador y PWA de 192 y 512 px | Integrado | Emblema geométrico propio rasterizado. `public/pvr-192.png` y `public/pvr-512.png`. |
| battle-audio-v1 | Motivos de eventos de batalla sintetizados | Integrado | Secuencias propias en `src/game/rendering/battle-audio.ts` bajo la licencia del repositorio. |

Para incorporar un archivo, registrar ID, versión, autor, procedencia, tamaño, transparencia, formato, animaciones, ruta y permisos. Los archivos sin permiso público se mantienen en la ubicación local prevista. [Política de licencias](../ASSET_LICENSES.md)

Los archivos listos para publicación se importan explícitamente con `?no-inline` en `src/game/rendering/pokemon-art.ts`, por ID de etapa del motor. Para una hoja, indicar ancho, alto e índice de fotograma contando desde cero. El build empaqueta la imagen con nombre versionado para el precache ya existente. Verificar retrato, textura en el tablero, atribución y modo sin conexión antes de publicar. [Manejo de recursos en Vite](https://vite.dev/guide/assets)

## Sprites oficiales de Kanto

El titular acreditado por la fuente es Nintendo / Game Freak. El responsable confirmó el permiso para redistribuir este lote con el juego y el repositorio públicos. Cada ID de la tabla corresponde a un PNG transparente en `src/assets/pokemon/`. Los PNG de Rojo Fuego y Verde Hoja se recortaron al quitar el margen transparente. Para Lapras se conservaron los fotogramas y tiempos del GIF en una hoja de 544 × 213 px. Las poses se reflejan horizontalmente en el tablero para que miren hacia los rivales. [Licencias y alcance](../ASSET_LICENSES.md)

| ID | Sprite | Edición | Archivo de origen |
| --- | --- | --- | --- |
| bulbasaur-firered-leafgreen | Bulbasaur · 34 × 33 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/bulbasaur.png) |
| ivysaur-firered-leafgreen | Ivysaur · 43 × 42 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/ivysaur.png) |
| venusaur-firered-leafgreen | Venusaur · 59 × 54 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/venusaur.png) |
| squirtle-firered-leafgreen | Squirtle · 38 × 36 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/squirtle.png) |
| wartortle-firered-leafgreen | Wartortle · 49 × 46 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/wartortle.png) |
| blastoise-firered-leafgreen | Blastoise · 59 × 53 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/blastoise.png) |
| caterpie-firered-leafgreen | Caterpie · 30 × 32 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/caterpie.png) |
| pikachu-firered-leafgreen | Pikachu · 41 × 49 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/pikachu.png) |
| eevee-firered-leafgreen | Eevee · 39 × 40 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/eevee.png) |
| zapdos-firered-leafgreen | Zapdos · 64 × 57 px | Rojo Fuego y Verde Hoja | [PNG de origen](https://img.pokemondb.net/sprites/firered-leafgreen/normal/zapdos.png) |
| lapras-black-white | Lapras · 21 fotogramas distintos de 68 × 71 px | Blanco y Negro | [GIF de origen](https://img.pokemondb.net/sprites/black-white/anim/normal/lapras.gif) |
