# 2026-12-04 · Emblemas y guía de campo de Kanto

El propietario pidió continuar e incorporar el diseño de los Pokémon si era posible. El material de traspaso contiene referencias y diagramas. El registro de activos mantiene pendiente el lote de sprites autorizados. Consulté como referencias de especie las entradas oficiales de [Bulbasaur](https://www.pokemon.com/us/pokedex/bulbasaur), [Squirtle](https://www.pokemon.com/us/pokedex/squirtle) y [Caterpie](https://www.pokemon.com/us/pokedex/caterpie).

Se dibujaron emblemas geométricos originales para nueve etapas y especies. Se modificaron `sprites.ts`, `FieldBriefing.tsx` y `styles.css`. React y Phaser consumen la misma fuente de píxeles. La disponibilidad se deriva del progreso actual, los PS y costos se leen del catálogo, y la guía de Bulbasaur presenta el requisito de cada evolución.

Verifiqué 25 casos de motor y preproducción, 19 pruebas de Chromium, TypeScript y una prueba offline actualizada. La prueba offline comprueba los siete emblemas de las entradas base con la red deshabilitada. Inspeccioné la Pokédex en WebKit con iPhone vertical emulado y en Chromium de 640 × 320. La inspección mostró contraste bajo en el selector nativo de WebKit. Se corrigió con una gama clara para ese control. El tablero probó despliegue y lectura con los emblemas en horizontal.

La rama asociada es `feature/019-kanto-pokedex-field-guide`. El registro mantiene pendiente la recepción de sprites de personajes y sus permisos de publicación por archivo. [Spec](../specs/019-kanto-pokedex-field-guide/spec.md) · [Activos](../docs/ASSET_REGISTRY.md).
