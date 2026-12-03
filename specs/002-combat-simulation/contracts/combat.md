# Contrato de la primera partida

## Entradas del dominio

| Entrada | Datos mínimos | Control |
| --- | --- | --- |
| start | levelId, contentVersion, attemptId, seed | Configuración válida y versión compatible. El intento se genera fuera de la simulación |
| deploy | seq, tick, archetypeId, lane, col | Suficiente energía, recarga cumplida, casilla válida y libre |
| remove | seq, tick, unitId | Confirmación de UI. Existencia y estado vivo al aplicar |
| evolve | seq, tick, unitId, routeId | Ruta disponible, unidad activa, energía y requisito temporal |

La pausa congela el reloj del adaptador. La reproducción identifica la secuencia por tick y número de comando. Los comandos rechazados generan código de error y conservan los valores del dominio. Los eventos incluyen IDs definidos por intento, tick y orden.

## Salidas

Snapshot de tick, energía, ocupación, unidades, amenazas, recargas, oleada y compuertas. Eventos de inicio de oleada, rechazo de acción, despliegue, daño, retirada, evolución, compuerta activada y resultado. El resultado incluye levelId, attemptId, contentVersion, outcome, tick y datos derivados de recompensas. La capa de guardado comprueba en una transacción el ID de intento y la primera victoria por nivel.
