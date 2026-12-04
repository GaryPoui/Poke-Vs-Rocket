# 2026-12-03 · Pausa y regreso al briefing

Se agregó una salida confirmada desde la pausa. Al cancelar, la partida permanece pausada y se puede continuar. Confirmar descarta solamente el intento activo, vuelve a la misma misión y no graba un resultado. El diálogo explica si la batería ya se consumió al lanzar la partida. El foco vuelve al título del briefing.

La prueba en Chromium desbloqueó el puente, compró y equipó una batería, canceló con Escape, continuó y salió. Al recargar se conservó la victoria anterior, el saldo de 20 monedas y el inventario de batería ya consumido. El siguiente intento comenzó sin esa reserva.

[Especificación](../specs/017-pause-exit/spec.md).
