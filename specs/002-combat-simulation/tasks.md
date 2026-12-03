# Tareas · Primera partida

## Preparación

- [ ] T001 Fijar dependencias compatibles con Node, navegador y Phaser en package.json y el lockfile (FR-001, NFR-002). TypeScript 5.9.3 instalado y verificado.
- [x] T002 Definir configuración validada de Señal de auxilio en content/levels/kanto-01.json (FR-001, FR-007).
- [x] T003 Probar determinismo con la misma semilla, versión y comandos en tests/unit/battle.test.mjs (NFR-001).

## US1, P1 · Desplegar y defender

- [x] T004 [US1] Definir tablero, ocupación, energía, recarga y validación en src/game/core/battle.ts (FR-001, FR-002, FR-003).
- [x] T005 [US1] Implementar apariciones, ataques, movimiento y tres avisos de oleada en src/game/core/battle.ts (FR-003, FR-007).
- [x] T006 [US1] Resolver compuertas y fin de partida, incluidos cruces simultáneos y empate en tests/unit/battle.test.mjs (FR-004, FR-007).

## US2, P1 · Reorganizar

- [x] T007 [US2] Implementar evolución y vida proporcional preservando la recarga activa en src/game/core/evolution.ts (FR-006). Los estados de combate adicionales se incorporarán con sus propias reglas.
- [ ] T008 [US2] Implementar confirmación de retirada en src/ui/BattleHud.tsx (FR-005). El comando de retirada pasó pruebas en tests/unit/battle.test.mjs.

## US3, P1 · Recuperar el resultado

- [ ] T009 [US3] Guardar victoria y derrota con recibo por intento en src/persistence/result-store.ts (FR-008, NFR-004). Adaptador añadido y comprobado por TypeScript, pendiente integrar y probar en navegador.
- [ ] T010 [US3] Probar interrupción, doble escritura y segunda pestaña en tests/integration/result-store.test.ts (FR-008).

## US4, P2 · Entrada equivalente

- [ ] T011 [US4] Integrar escena consumidora de snapshots, HUD y controles en src/game/rendering/BattleScene.ts y src/ui/BattleHud.tsx (FR-002, FR-007, FR-009).
- [ ] T012 [US4] Verificar toque, arrastre, teclado, pausa y rotación en tests/e2e/first-battle.spec.ts (FR-009, NFR-002).

## Validación

- [ ] T013 Recorrer victoria, derrota y recarga en tests/e2e/first-battle.spec.ts (SC-001, SC-002).
- [ ] T014 Registrar 640 × 320 y FPS en navegador y dispositivo objetivo en docs/TESTING_STRATEGY.md (NFR-002, NFR-003, SC-003).
- [ ] T015 Completar playtesting y corregir fricción observada en docs/GAME_DESIGN_DOCUMENT.md (SC-004).

El motor y los datos se pueden implementar con TypeScript instalado. La parte de T001 pendiente bloquea la integración del HUD y sus pruebas. Los casos exactos se contrastan contra la spec antes de cerrar cada tarea.
