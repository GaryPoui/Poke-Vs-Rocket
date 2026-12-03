# Poke Vs Rocket

Defensa por carriles para web. La campaña empieza en Kanto y propone 135 niveles originales repartidos en nueve regiones. El juego se diseña para jugar gratis en español, desde el celular en horizontal o desde una computadora, con opción de invitado.

Las primeras cuatro misiones de Kanto son jugables, desde «Señal de auxilio» hasta el jefe de «El repetidor». Cada misión se desbloquea al ganar y guardar la anterior. La [bitácora](BITACORA.md) reúne el trabajo realizado y el [roadmap](docs/ROADMAP.md) describe las siguientes entregas.

Con Node 22.17 o superior, ejecutá `npm ci` y `npm run dev`. Abrí la dirección local que muestra Vite. La partida funciona en horizontal con toque, teclado y arrastre.

Ejecutá `npm run typecheck`, `npm test` y `npm run build` para revisar el proyecto. Para las pruebas en Chromium, ejecutá `npx playwright install chromium` y `npm run test:e2e`. `npm run simulate` ejecuta una defensa programada y una partida con el tablero vacío.

- [Diseño del juego](docs/GAME_DESIGN_DOCUMENT.md)
- [Alcance y puertas de entrega](docs/PROJECT_SCOPE.md)
- [Investigación](docs/RESEARCH.md)
- [Wireframes](docs/wireframes/index.html)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Guía para contribuir](CONTRIBUTING.md)
- [Bitácora del proyecto](BITACORA.md)
- [Registro de sesiones de Codex](CODEX_MEMORY_INDEX.md)

La licencia MIT se aplica al trabajo propio incluido bajo esa licencia. Los activos y marcas de terceros se rigen por sus autorizaciones correspondientes. [Registro de licencias](ASSET_LICENSES.md)
