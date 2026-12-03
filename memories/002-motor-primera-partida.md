# 002 · Motor de la primera partida

**Fecha** 2026-12-03.

Se inició la fase 2 dentro de la rama feature/002-combat-simulation. Se fijó TypeScript 5.9.3 desde la caché de npm y se configuró revisión estricta. Se añadieron los datos de Señal de auxilio y tres roles, el motor de 20 ticks por segundo, validación de contenido, comando de retirada, evolución y replays reproducibles. El motor aplica la generación de energía después de los comandos de cada tick. La semilla forma parte del contrato, aunque Kanto 01 usa oleadas fijas.

Los archivos nuevos son content/first-battle.json, content/levels/kanto-01.json, src/game/core/, src/persistence/result-store.ts, scripts/simulate.ts, tests/unit/battle.test.mjs, package.json, package-lock.json y tsconfig.json. Se actualizaron workflow, README, alcance, tareas y registro de herramientas.

`npm run typecheck` y `npm test` pasaron. El total fue de 12 casos. `npm run simulate` completó la defensa en el tick 2058 y reprodujo una derrota en el 869 con el tablero vacío. La defensa incluye evolución y secuencia de gasto sin azar. No se midió rendimiento ni jugabilidad móvil. El adaptador IndexedDB de resultados se agregó y superó TypeScript. Quedan pendientes la integración y la prueba de transacciones con dos pestañas.

La terminal rechaza las solicitudes externas y React, Phaser, Vite y los runners previstos todavía requieren instalación comprobable. Chrome estaba minimizado y el host de navegador integrado no estuvo disponible. El conector de GitHub verificó GaryPoui, devolvió 404 para el repo esperado y carece de operación de creación. No se publicó el repositorio.

Próximo bloque: completar T001, conectar la interfaz táctil y realizar T008–T015. Los datos de diseño y las tareas de aquellas historias están en la spec 002. Código versionado en el commit con asunto `feat: simular la primera defensa de Kanto`.
