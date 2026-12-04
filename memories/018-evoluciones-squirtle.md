# 2026-12-04 · Evoluciones de Squirtle

El bloque introduce una inversión táctica para el defensor inicial. Wartortle gana capacidad de aguante y Blastoise combina bloqueo y ataque de corto alcance. Se conserva el despliegue base. La línea confirma las etapas del catálogo oficial. [Pokédex oficial](https://www.pokemon.com/uk/pokedex/squirtle)

Se actualizaron `content/first-battle.json`, `kanto-roster.ts`, el renderizador, `sprites.ts`, `BattleApp.tsx` y `FieldBriefing.tsx`. Los dos emblemas de evolución se dibujaron en matrices de 14 × 13. La Pokédex recorre los destinos de evolución del catálogo de combate y presenta requisitos y PS máximos de cada etapa. El HUD reutiliza el contador que calcula con los ticks del juego.

Pasaron TypeScript, 26 verificaciones de motor y preproducción, los 20 escenarios E2E y el arranque offline. El nuevo escenario determinista distingue los impactos al cruzar el límite del alcance, comprueba que el tanque sostiene la posición y que los rivales de otro carril conservan sus PS. El caso táctil obtiene Blastoise en la primera misión. Se mantienen los emblemas mientras esté pendiente el lote de sprites autorizados.

Rama asociada `feature/020-squirtle-evolutions`. [Especificación](../specs/020-squirtle-evolutions/spec.md)
