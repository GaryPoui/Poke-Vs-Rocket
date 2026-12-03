# Investigación de preproducción

Fuentes consultadas el 03/12/2026. Las adaptaciones de la última columna son hipótesis del proyecto. Evaluar después con una partida propia.

| Referente | Principio observado | Aplicación |
| --- | --- | --- |
| [Plants vs. Zombies · EA](https://akamai.cdn.ea.com/eadownloads/u/f/manuals/GAME-PVZ/en_US_readme.html) y [estudio de EA sobre control estratégico](https://media.contentapi.ea.com/content/dam/ea/seed/presentations/seed-cog2024-rl-strategic-control-tower-defense-paper.pdf) | La posición y la secuencia de gastos condicionan la defensa. El rendimiento de una estrategia varía por nivel | Tablero de carriles, lectura anticipada de amenazas y varias respuestas viables. Configuraciones de nivel y defensa de emergencia nuevas |
| [Bloons TD 6 · ficha de Ninja Kiwi](https://store.steampowered.com/app/960090/Bloons_TD_6/) | Distintas rutas de mejora, jefes y variedad de mapas amplían el espacio táctico | Evoluciones con mejoras situacionales y jefes que cambian prioridades de carril |
| [Kingdom Rush · Ironhide](https://www.ironhidegames.com/Games/kingdom-rush) | Diferentes torres, héroes y acciones activas complementan la defensa automática | Pocas acciones directas con alto impacto. Enseñar primero el posicionamiento y después ventanas de intervención |
| [The Battle Cats · PONOS](https://www.ponos.jp/en/games/thebattlecats/) | Entrada simple y distinción entre despliegue y progresión | Selección y toque, recarga visible, y tutorial con una decisión por vez |
| [Taller de sistemas de juego · Monica Fan, GDC](https://media.gdcvault.com/gdc2025/Slides/Fan_Monica_Gameplay%2BSystem%2BDesign.pdf) y [modelos de economía de Machinations](https://machinations.io/selected-models/game-economy) | Modelar fuentes, gastos y ciclos permite detectar incentivos no previstos | Monedas sin conversión a fichas. Simulación de desbloqueos a partir de recompensas garantizadas |

## Pokémon y dirección visual

El recorrido de nueve regiones parte de las [referencias regionales oficiales](https://www.pokemon.com/us/news/adventure-from-kanto-to-paldea-with-the-pokemon-center-s-region-map-posters). Los papeles de las organizaciones se documentan a partir del [repaso oficial de los equipos](https://www.pokemon.com/us/news/from-worst-to-best-each-pokemon-villainous-team-ranked). Las relaciones con Rocket en este juego son ficción propia. Para los primeros roles se consultaron las fichas de [Bulbasaur](https://www.pokemon.com/us/pokedex/bulbasaur), [Squirtle](https://www.pokemon.com/us/pokedex/squirtle), [Pikachu](https://www.pokemon.com/us/pokedex/pikachu) y [Eevee](https://www.pokemon.com/us/pokedex/eevee). Los tipos y las cadenas de referencia se mantienen separados de las estadísticas de combate del proyecto.

Los ocho bocetos locales aportaron flujo visual, jerarquía de HUD y una propuesta inicial de terreno. Sus cifras de rareza, recompensas y dimensiones siguen abiertas a balance. La dirección propia propone senderos de servicio, puertas de contención y señalización de oleadas. Los dibujos de especies se incorporarán desde los archivos autorizados del propietario. [Biblia de arte](ART_BIBLE.md)

## Comparativa técnica

| Alternativa | Ventaja y costo de adopción | Decisión |
| --- | --- | --- |
| [Phaser](https://github.com/phaserjs/phaser/releases) | Escenas, sprites, entrada y escalado web. Verificar versión mayor y rendimiento en dispositivo | Primera opción. Validar viewport, entrada y pérdida de contexto con una escena |
| [PixiJS](https://pixijs.com/8.x/guides/getting-started/intro) | Renderizado 2D flexible. Requiere resolver entrada, cola de escena y coordinación por separado | Alternativa si el adaptador de Phaser bloquea compatibilidad |
| [Godot Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) | Buen editor de juego. Exportación WebAssembly/WebGL con restricciones de navegadores y despliegue | Reconsiderar si el proyecto necesita editor gráfico integrado |
| [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) | Acceso directo y pocas dependencias. Exige gestionar cámara, sprites y eventos | Viable para pruebas aisladas de dibujo |
| [React](https://react.dev/learn) y [Vite](https://vite.dev/guide/) | UI DOM y compilación web. El Node 22.17.1 local supera el mínimo general 22.12 citado por Vite | Menús, HUD y build. Confirmar dependencias de plantilla, navegador y lockfile juntos |
| [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) y [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) | Persistencia transaccional y caché bajo control del sitio en contextos seguros | Guardado versionado desde el prototipo. Instalación y paquetes regionales desde fase 5 |
| [Firestore](https://firebase.google.com/docs/firestore/quotas) y [Vercel](https://vercel.com/docs/plans/hobby) | Hosting y restauración gestionados, con cuotas | Backend de identidad y progreso. [Presupuesto](COST_MANAGEMENT.md) |
| [WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) | Mensajería bidireccional con servidor y reconexión propios | Evaluar con una spec de cooperativo y autoridad de partida |

La documentación de Phaser consultada mostraba la línea 4.2. La instalación local de Phaser quedó bloqueada por la red y la caché de npm. Las decisiones de integración requieren pruebas locales y móviles. Las páginas y reseñas de referencia describen diseños publicados, mientras que los datos de diversión y dificultad deberán obtenerse en playtesting propio.
