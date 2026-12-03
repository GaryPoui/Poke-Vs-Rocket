# 2026-12-03 · Puente, vivero y repetidor

Se extendió el lenguaje visual de la estación de campo a tres entornos. El puente usa agua azul, luces ámbar y madera. El vivero usa terracota, cristal y hileras de plantas. El repetidor usa acero azulado, violeta y balizas rojas. Cada entorno se reconoce también en el borde del HUD y en el patrón de obstáculos. La madera del puente se pinta solamente en casillas libres de columnas con agua.

En la revisión a 640 × 320 se vio que seleccionar una misión podía dejar la portada fuera de pantalla. Se ajustó el foco al título actualizado y el desplazamiento vertical al principio del menú. El selector conserva el desplazamiento horizontal hasta la misión elegida.

Los archivos se generaron con la herramienta integrada de ImageGen y se convirtieron a WebP a 1536 × 1024. Las tres portadas suman 805.638 bytes. El peso de las cuatro portadas compiladas bajó de 1.602.995 a 1.113.440 bytes, un 31 %. Las versiones previas quedan registradas y los WebP están comprobados en la caché offline.

## Prompts

### Puente

> Original landscape background for a Kanto-inspired tactical web game, wide landscape 3:2. Crisp hand-designed early-2000s handheld 16-bit pixel art. Carefully clustered chunky pixels with clearly stepped edges, top-down 45 degree three-quarter game perspective, single coherent image. Put the key recognizable feature at center-right, fully readable even if the picture is cropped to a wide banner. The left third is calm and shaded for real web text to be overlaid later. No humans, no creatures, no characters, no titles, no letterforms, no logos, no frame, no existing game maps or assets. Blue-hour woodland river crossing in Kanto. A single original wooden trestle walkway with ochre railing spans a wide flowing turquoise river horizontally through the bright central band. Reeds, tiny foamy runs, stone embankments and low field lights. At the far side, bright teal willows and ochre rocks catch the final warm light, with mountains above them in the distance. Twilight uses deep petrol-blue shadow, lapis water and rose-gold lamps. Make the timber span and the water recognizable at a glance, with luminous sunset highlights. No large buildings.

### Vivero

> Original landscape background for a Kanto-inspired tactical web game, wide landscape 3:2. Crisp hand-designed early-2000s handheld 16-bit pixel art. Carefully clustered chunky pixels with clearly stepped edges, top-down 45 degree three-quarter game perspective, single coherent image. Put the key recognizable feature at center-right, fully readable even if the picture is cropped to a wide banner. The left third is calm and shaded for real web text to be overlaid later. No humans, no creatures, no characters, no titles, no letterforms, no logos, no frame, no existing game maps or assets. Sunlit Kanto outdoor research nursery. A compact barn-red and cream greenhouse with glazed seafoam roof on the center-right, four raised terracotta planting beds visible in front beside a curved ochre path, bright rows of seedlings, wood signs without text, delicate cream blooms and bright foliage. Shaded tall hedges occupy left thirds, soft leafy hills and a gentle pale sky in distance. Spring chartreuse, yellow straw, turquoise glass, coral highlights and forest green. Make the visually ordered raised beds a central focal point.

### Repetidor

> Original landscape background for a Kanto-inspired tactical web game, wide landscape 3:2. Crisp hand-designed early-2000s handheld 16-bit pixel art. Carefully clustered chunky pixels with clearly stepped edges, top-down 45 degree three-quarter game perspective, single coherent image. Put the key recognizable feature at center-right, fully readable even if the picture is cropped to a wide banner. The left third is calm and shaded for real web text to be overlaid later. No humans, no creatures, no characters, no titles, no letterforms, no logos, no frame, no existing game maps or assets. Kanto mountain radio relay secretly occupied by an antagonist organization. At center-right a large pale indigo parabolic signal dish on a low stepped steel research building, with small warm-red perimeter beacons, one gated metal ramp, angular dark roofing and young mountain grasses. A pale winding cliffside track leads past the outpost. Violet dusk, spruce greens, blue-gray steel, subdued pink and red warnings. Far ridges away in lavender haze. Left background dark brush and blue stone, coherent retro tiles. No franchise insignias.

## Continuidad

CI mostró que el reloj de navegador puede avanzar durante los pasos de interacción y capturar otro aviso de la patrulla. Se ajustó la expectativa de la prueba visual para cubrir el aviso de cualquier carril válido. La comprobación exacta se mantiene en la prueba del motor.

Los sprites de las especies están pendientes de entrega con autorización de publicación. Este bloque está versionado en `feature/kanto-terrain-art`. [Especificación](../specs/013-kanto-terrain-art/spec.md) · [Registro de activos](../docs/ASSET_REGISTRY.md).
