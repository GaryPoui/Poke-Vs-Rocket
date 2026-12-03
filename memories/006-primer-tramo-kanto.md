# 006 · Vivero y jefe de El repetidor

**Fecha** 2026-12-03.

Se agregaron dos misiones de Kanto y su desbloqueo consecutivo. `content/levels/kanto-03.json` define el vivero y `kanto-04.json` define el repetidor. El jefe tiene 300 PS de ensayo, cambia de carril cada cinco segundos, anuncia su destino 1,75 segundos antes y se blinda durante dos segundos de cada ciclo. El blindaje reduce a una cuarta parte el daño, con mínimo de uno. La primera compuerta lo repele tres casillas o hasta el borde si el escenario de prueba es menor. La reserva de energía suma 60 una vez por intento del repetidor.

El equipo y las fases se verificaron en el motor y en Chromium con 640 × 320. El replay del vivero se ajustó cuando una colocación se adelantaba al ingreso pasivo. El test del jefe pasa por reserva, advertencia, victoria y recarga con 370 monedas.

## Portadas

Las dos ilustraciones se generaron con la herramienta integrada ImageGen y se exportaron a JPEG.

**`src/assets/kanto-nursery.jpg`**

> Original landscape 3:2 hand-placed pixel art game environment key art. Forest research nursery hidden among pines, a moss-green wooden greenhouse with large amber windows and propagation trays, tan gravel paths, wooden fences and patches of flowers; late afternoon golden side light and deep forest greens. Upper three-quarter view, main greenhouse and warm highlights in center-right, left third dark foliage for text overlay. Elaborate realistic environmental pixel clusters, nostalgic handheld 32-bit RPG feel. No words, text, branded references, existing game assets, UI, recognizable creatures or characters.

**`src/assets/kanto-relay.jpg`**

> Original landscape 3:2 pixel art environment key art for a forest telecom relay infiltration, three-quarter aerial view. A tall radio lattice tower rising above a rugged cliff-side research relay at blue hour, red warning lights, cables to a small industrial platform, dark green forest below and golden violet horizon. Rich finely hand-placed pixel clusters, nostalgic portable 32-bit RPG visual language, atmospheric palette of pine green, ink blue, golden highlights. Main tower and industrial focal point at center-right, dark foliage and night haze on left for typography. No text, UI, logos, creatures, recognizable characters or existing game assets.

Siguientes bloques: equipo Pokémon y catálogo, economía, resto de Kanto, guardado remoto y publicación. La reserva actual es un recurso de misión y el inventario persistente requiere su propia especificación.
