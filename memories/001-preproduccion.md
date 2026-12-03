# 001 · Preproducción de Kanto

**Fecha** 2026-12-03.

El alcance de la fase fue definir el núcleo jugable y ordenar la campaña. Se crearon el diseño, comparativa técnica, catálogo de Kanto, quincena de niveles, mapa de nueve regiones, economía provisional, arquitectura con reloj de 20 Hz, wireframes navegables y estrategia de pruebas. Las specs 001 y 002 incluyen planes, checklists y tareas trazadas. Los scripts de Specify resolvieron ambas rutas y copiaron los planes.

Decisiones nuevas registradas en [DECISIONS.md](../docs/DECISIONS.md). En particular, cuatro niveles en el corte vertical, tablero de ensayo 5 × 8, retirada sin reembolso, compuerta de pulso por carril y evolución con vida proporcional. Los números deben ajustarse con simulaciones y playtesting. Los adjuntos se mantienen en el directorio padre.

Pasaron cinco pruebas con `node --experimental-test-isolation=none --test`. Cubren la estructura de campaña, cobertura de requisitos, wireframe y coherencia de probabilidades. La ejecución con aislamiento predeterminado dio EPERM al crear procesos hijo. La apertura de Edge headless falló por permisos del entorno y la herramienta de navegador informó que su host no estaba disponible. La inspección del wireframe a tamaño real queda pendiente.

El análisis detectó tres ambigüedades y las resolvió en spec y contratos. Los cruces simultáneos se agrupan por carril, la derrota prevalece frente a un cierre simultáneo, y se conserva el resultado visible ante fallo de guardado. Ambas specs pasaron `check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks`.

Pendientes de entorno en [SKILLS_REGISTRY.md](../SKILLS_REGISTRY.md). Continuar desde [tasks.md](../specs/002-combat-simulation/tasks.md), con integración progresiva de motor, UI y guardado. Gestionar acceso GitHub antes de publicar y registrar cada recurso de terceros con su alcance de uso.

Commit asociado por asunto `docs: definir preproduccion y primera partida de Kanto`.
