# Roadmap

| Fase | Entrega | Puerta de calidad |
| --- | --- | --- |
| 0 · Preparación | Repositorio, Spec Kit, herramientas, skills y constitución | CLI, skill de Phaser y repositorio público comprobados |
| 1 · Preproducción | Investigación, diseño, arquitectura, wireframes y specs iniciales | Trazabilidad del prototipo, hipótesis medibles y balance de campaña planificado |
| 2 · Prototipo | Una batalla de cinco carriles con resultado guardado | Flujo, entrada y guardado verificados en Chromium. Medición en dispositivos y playtesting humano pendientes |
| 3 · Vertical slice | Cuatro niveles de Kanto, jefe inicial, equipo, evolución, objetos y monedas | Progreso sin azar, recursos autorizados o propios, playtesting en pantallas objetivo |
| 4 · Economía | Oak, inventario, encuentros, gacha, Pokédex y obtención de legendarios | Simulaciones de probabilidad, transacciones idempotentes y campaña viable con cero fichas |
| 5 · Identidad | Firebase, migración, sincronización y PWA | Pruebas de seguridad con emulador y conflictos entre dispositivos |
| 6 · MVP público | 15 niveles de Kanto | Pruebas móviles, publicación en Vercel, recursos con permisos, rollback |
| 7 · Expansión | Johto, Hoenn y Sinnoh | 60 niveles acumulados |
| 8 · Beta | Teselia, Kalos y Alola | 105 niveles acumulados |
| 9 · Campaña completa | Galar, Paldea y desenlace | 135 niveles originales |
| 10 · Versión 1.0 | Pulido, documentación y release | Evidencia de seguridad, balance, accesibilidad y rendimiento |
| 11 · Expansiones | Catálogo pendiente, regiones, modos y cooperativo | Specs y presupuesto separados según alcance |

## Orden de especificación

Fundación (001) → combate, tablero, emergencia y entrada de batalla (002) → catálogo, enemigos y afinidades (003–006) → evolución y objetos (007–008) → progreso local, equipo y contenido Kanto → economía y colección → cuentas, nube y PWA → expansión, modos y release. El primer corte de combate incluye reglas mínimas de evolución y guardado para demostrar la partida de principio a fin.

## Estado de Kanto

Kanto cubre los quince niveles, tienda, inventario, fichas, Pokédex, una Piedra Trueno como recompensa permanente, Zapdos como premio del jefe final, respaldo de cuenta y PWA. Once formas tienen sprites autorizados. Raichu, Metapod, Butterfree y Jolteon usan emblemas propios. Quedan las pruebas en dispositivos físicos, el vínculo entre Vercel y GitHub y las ampliaciones previstas del catálogo y los objetos. [Bitácora](../BITACORA.md) · [Juego web](https://poke-vs-rocket.vercel.app/).
