# 003 · GitHub y primera partida web

**Fecha** 2026-12-03.

El entorno recuperó acceso a red. `gh api user --jq .login` verificó GaryPoui. Se creó el repositorio público [Poke-Vs-Rocket](https://github.com/GaryPoui/Poke-Vs-Rocket) y se verificaron por API y Git las referencias de main, development, docs/preproduccion y feature/002-combat-simulation.

Se instalaron Phaser 4.2.1, React 19.3.1, Vite 8.4.1, Vitest 5.1.2, Playwright 1.65.2 y Phaser Game Setup and Config. El navegador ejecuta «Señal de auxilio» mediante el motor TypeScript. La escena Phaser se carga al entrar en batalla y dibuja fichas originales. La UI React incorpora toque, teclado, arrastre, elección de unidades, evolución, retirada confirmada, pausa y aviso de orientación. El IndexedDB guarda resultados y aplica el premio de primera victoria una vez.

Se añadieron la entrada Vite, HUD y estilos, adaptador Phaser y pruebas Playwright. Se modificaron el adaptador de guardado, lockfile, configuración, workflow, tareas y guías. El aborto simulado en IndexedDB detectó un rechazo sin manejar que se corrigió antes de publicar. La instalación de Playwright retiró versiones previas sin referencias activas de su caché compartida. Se restauraron los binarios v1161 y FFmpeg 1011 con el recolector desactivado.

Pasaron typecheck, build, cinco verificaciones de diseño, siete unitarias Vitest y cinco escenarios Playwright. El primer paquete JavaScript pesa alrededor de 76 kB gzip, y el paquete del renderizador cargado bajo demanda, 358 kB gzip. Se mantiene TypeScript estricto en código propio. Se activó skipLibCheck por errores de las declaraciones de Phaser 4.2.1.

Quedan pendientes pruebas en Android y iOS reales, medición de FPS y playtesting humano antes de ampliar el corte vertical. Las fichas geométricas permiten probar el combate hasta disponer de sprites con permisos de redistribución documentados. El prototipo se publica como rama de trabajo, previo a la fase de Vercel/Firebase.

Commit asociado por asunto `feat: integrar la primera batalla web`.
