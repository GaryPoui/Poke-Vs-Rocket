# Tareas · Primera partida

## Preparación

- [ ] T001 Fijar dependencias compatibles con Node, navegador y Phaser en package.json y el lockfile (FR-001, NFR-002).
- [ ] T002 Definir configuración validada de Señal de auxilio en content/levels/kanto-01.json (FR-001, FR-007).
- [ ] T003 Probar determinismo con la misma semilla, versión y comandos en tests/unit/replay.test.ts (NFR-001).

## US1, P1 · Desplegar y defender

- [ ] T004 [US1] Definir tablero, ocupación, energía, recarga y validación en src/game/core/battle.ts (FR-001, FR-002, FR-003).
- [ ] T005 [US1] Implementar apariciones, ataques, movimiento y tres avisos de oleada en src/game/core/battle.ts (FR-003, FR-007).
- [ ] T006 [US1] Resolver compuertas y fin de partida, incluidos cruces simultáneos y empate en tests/unit/breach.test.ts (FR-004, FR-007).

## US2, P1 · Reorganizar

- [ ] T007 [US2] Implementar evolución, vida proporcional y estados preservados en src/game/core/evolution.ts (FR-006).
- [ ] T008 [US2] Implementar confirmación de retirada y casos inválidos en src/ui/BattleHud.tsx y tests/unit/commands.test.ts (FR-005).

## US3, P1 · Recuperar el resultado

- [ ] T009 [US3] Guardar victoria y derrota con recibo por intento en src/persistence/result-store.ts (FR-008, NFR-004).
- [ ] T010 [US3] Probar interrupción, doble escritura y segunda pestaña en tests/integration/result-store.test.ts (FR-008).

## US4, P2 · Entrada equivalente

- [ ] T011 [US4] Integrar escena consumidora de snapshots, HUD y controles en src/game/rendering/BattleScene.ts y src/ui/BattleHud.tsx (FR-002, FR-007, FR-009).
- [ ] T012 [US4] Verificar toque, arrastre, teclado, pausa y rotación en tests/e2e/first-battle.spec.ts (FR-009, NFR-002).

## Validación

- [ ] T013 Recorrer victoria, derrota y recarga en tests/e2e/first-battle.spec.ts (SC-001, SC-002).
- [ ] T014 Registrar 640 × 320 y FPS en navegador y dispositivo objetivo en docs/TESTING_STRATEGY.md (NFR-002, NFR-003, SC-003).
- [ ] T015 Completar playtesting y corregir fricción observada en docs/GAME_DESIGN_DOCUMENT.md (SC-004).

Orden: T001 → T002–T008 → T009–T012 → T013–T015. Los casos exactos se contrastan contra la spec antes de cerrar cada tarea.
