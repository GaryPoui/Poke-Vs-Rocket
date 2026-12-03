# Plan · Primera partida de defensa

**Rama de implementación** feature/002-combat-simulation · **Spec** [primera partida](spec.md)

## Resumen

Implementar un núcleo TypeScript puro para el nivel Kanto 01. Agregar un adaptador de entrada y render para Phaser y una interfaz React que publica comandos. Guardar el resultado en IndexedDB sin autenticar.

## Contexto técnico

TypeScript estricto, Phaser y React/Vite, Vitest, Playwright e IndexedDB. TypeScript 5.9.3 quedó fijo en el lockfile. Las dependencias visuales y los runners previstos requieren instalación comprobable. Las primeras pruebas del motor usan Node 22. El motor corre con 20 ticks/s, unidades y distancias enteras y avance explícito. La configuración de nivel se valida antes de cargar. El ancho objetivo es 640 × 320 CSS.

## Constitución

El motor recibe parámetros, nivel y semilla. La escena evita mutar el dominio y los comandos tienen orden estable. La presencia de recursos provisionales está indicada. Acciones con toque, alternativa de teclado y estados visuales accesibles. El historial vincula cada resultado con un intento y evita reaplicar la recompensa. La campaña sigue su ruta garantizada.

## Estructura propuesta

- `src/game/core` contiene reloj, tablero, comandos, niveles, resolución y snapshots.
- `src/game/rendering` contiene la escena adaptadora, sprites neutrales y traducción de coordenadas.
- `src/ui` contiene HUD, menú, resultados y entradas DOM.
- `src/persistence` contiene validación, IndexedDB, migraciones y recibos.
- `content/levels` contiene configuraciones versionadas.
- `tests` contiene pruebas de dominio, integración, E2E y fixtures.

## Fases

1. Preparar toolchain y esquemas. Implementar el motor por historias y simular victoria/derrota sin render.
2. Integrar HUD y entrada. Verificar equivalencia de toque, arrastre y teclado, rotación, pausa y ausencia de eventos atrasados.
3. Añadir el guardado idempotente y probar dos pestañas. Conectar resultados y recuperación.
4. Ejecutar E2E, medir rendimiento y hacer playtesting con el nivel. Ajustar costos, columnas y ritmo solo con evidencia.

## Artefactos

[Contrato de combate](contracts/combat.md), [inicio rápido y verificación](quickstart.md), [pruebas y tareas](tasks.md). Las decisiones técnicas se fundan en [investigación](../../docs/RESEARCH.md) y [arquitectura](../../docs/ARCHITECTURE.md).
