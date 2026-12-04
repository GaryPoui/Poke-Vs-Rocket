# Registro de activos

| ID | Elemento | Estado | Licencia y ruta |
| --- | --- | --- | --- |
| wireframe-ui | Formas de compuerta, cuadrícula y fichas | Referencia interna de preproducción | Arte geométrico propio integrado en [wireframe](wireframes/index.html) |
| handoff-diagrams | Ocho bocetos de traspaso y su galería | Contexto consultado, fuera del repositorio | Mantener en el directorio padre |
| kanto-defenders | Primer lote de sprites y animaciones | Integración parcial | Lapras incorporado. Las demás especies conservan emblemas. |
| lapras-spectrumstars-idle | PNG transparente de 192 × 448, 13,39 kB. Hoja Idle de Lapras Alternate. La Pokédex muestra el fotograma 8 de 48 × 56 px. El tablero anima los fotogramas 8 a 11. | Integrado | SpectrumStars, CC BY-NC 4.0. `src/assets/pokemon/lapras-spectrumstars-idle.png`. PNG original, recortado y escalado en pantalla. [Fuente y permiso](../ASSET_LICENSES.md) |
| kanto-environments | Terrenos, compuertas y fondos originales | Planificado para corte vertical | Registrar atlas y animaciones conforme se produzcan |
| kanto-outpost-v1 | Portada de Señal de auxilio, JPEG de 1536 × 1024, 457 kB | Archivo de la primera versión | Ilustración generada con ImageGen para el proyecto. `src/assets/kanto-outpost.jpg`. [Prompt y origen](../memories/004-arte-de-kanto.md) |
| kanto-field-lab-v2 | Estación de campo en pixel art, WebP de 1536 × 1024, 308 kB | Integrado | ImageGen para el proyecto, con exportación a WebP. `src/assets/kanto-field-lab.webp`. [Prompt y origen](../memories/010-identidad-visual-kanto.md) |
| kanto-bridge-v1 | Portada de Puente a contraluz, JPEG | Primera versión | ImageGen, `src/assets/kanto-bridge.jpg`. [Prompt](../memories/005-puente-de-kanto.md) |
| kanto-nursery-v1 | Portada de Vivero en alerta, JPEG | Primera versión | ImageGen, `src/assets/kanto-nursery.jpg`. [Prompt](../memories/006-primer-tramo-kanto.md) |
| kanto-relay-v1 | Portada de El repetidor, JPEG | Primera versión | ImageGen, `src/assets/kanto-relay.jpg`. [Prompt](../memories/006-primer-tramo-kanto.md) |
| kanto-bridge-v2 | Pasarela al anochecer, WebP de 1536 × 1024, 292 kB | Integrado | ImageGen para el proyecto, `src/assets/kanto-bridge-v2.webp`. [Prompt](../memories/011-escenarios-kanto.md) |
| kanto-nursery-v2 | Invernadero y bancales, WebP de 1536 × 1024, 300 kB | Integrado | ImageGen para el proyecto, `src/assets/kanto-nursery-v2.webp`. [Prompt](../memories/011-escenarios-kanto.md) |
| kanto-relay-v2 | Repetidor de montaña, WebP de 1536 × 1024, 213 kB | Integrado | ImageGen para el proyecto, `src/assets/kanto-relay-v2.webp`. [Prompt](../memories/011-escenarios-kanto.md) |
| field-equipment-v1 | Marcadores del Team Rocket de 14 × 13 con fondo transparente y terreno de 400 × 125 | Integrado | Arte propio integrado en `src/game/rendering/sprites.ts` y `field-art.ts`. |
| kanto-field-emblems-v1 | Nueve emblemas de 14 × 13 con fondo transparente. Brote, botón floral, flor, caparazón, segmentos, rayo, cuello de pelaje, cristal de hielo y alas eléctricas | Integrado | Arte geométrico propio, dibujado como matrices de píxeles en `src/game/rendering/sprites.ts`. Uso, modificación y redistribución bajo la licencia del código. Sin archivos externos ni animación en el emblema. |
| kanto-shell-emblems-v1 | Dos emblemas de 14 × 13 con fondo transparente. Caparazón con corrientes y caparazón con dos cañones | Integrado | Diseños geométricos propios para Wartortle y Blastoise en `src/game/rendering/sprites.ts`, bajo la licencia del código. |
| field-badge-v2 | Icono de navegador y PWA de 192 y 512 px | Integrado | Emblema geométrico propio rasterizado. `public/pvr-192.png` y `public/pvr-512.png`. |
| battle-audio-v1 | Motivos de eventos de batalla sintetizados | Integrado | Secuencias propias en `src/game/rendering/battle-audio.ts` bajo la licencia del repositorio. |

Para incorporar un archivo, registrar ID, versión, autor, procedencia, tamaño, transparencia, formato, animaciones, ruta y permisos. Los archivos sin permiso público se mantienen en la ubicación local prevista. [Política de licencias](../ASSET_LICENSES.md)

Los archivos listos para publicación se importan explícitamente con `?no-inline` en `src/game/rendering/pokemon-art.ts`, por ID de etapa del motor. Para una hoja, indicar ancho, alto e índice de fotograma contando desde cero. El build empaqueta la imagen con nombre versionado para el precache ya existente. Verificar retrato, textura en el tablero, atribución y modo sin conexión antes de publicar. [Manejo de recursos en Vite](https://vite.dev/guide/assets)
