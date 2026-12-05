# 2026-12-04 · Ajuste del sueño de Butterfree

El catálogo usa 40 ticks de sueño y 200 de recarga a 20 ticks por segundo. La recarga se cuenta desde la activación. La Pokédex lee ambos valores del catálogo. El contador visible al inspeccionar a Butterfree usa los ticks de la partida y se conserva al pausar.

La simulación verificó un golpe en el tick 700, el regreso del ataque en el 740 y la siguiente activación en el 900. Un Armazón Rocket dormido retrasó la patrulla hasta el tick 839 y emitió un solo aviso. Pasaron TypeScript, 30 comprobaciones de motor y preproducción, 24 pruebas de navegador y dos offline. Se comprobó por toque que la recarga se detiene en pausa y vuelve a avanzar al continuar. [Especificación](../specs/028-butterfree-sleep/spec.md).

La revisión de lanzamiento encontró el proyecto Vercel todavía desvinculado y ningún teléfono conectado por ADB. [Publicación](../docs/DEPLOYMENT.md) · [Protocolo móvil](../docs/TESTING_STRATEGY.md).

En WebKit a 844 × 390, la fila de estadísticas excedía el ancho del documento en 16 px y movía el botón de pausa fuera del borde. La fila usa columnas con ancho intrínseco y un ancho estable para el indicador de oleada. Chromium a 640 × 320 y 740 × 360 y WebKit a 844 × 390 completaron el despliegue por toque y la pausa con el HUD dentro de la superficie visible.
