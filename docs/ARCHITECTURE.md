# Arquitectura

```mermaid
flowchart LR
    Input["Toque, puntero, teclado"] --> Commands["Comandos validados"]
    Commands --> Core["Simulación TypeScript"]
    Content["Contenido versionado"] --> Core
    Core --> View["Snapshots y eventos"]
    View --> Phaser["Phaser / escena"]
    View --> HUD["React / HUD y menús"]
    View --> Result["Transacción de resultado"]
    Result --> Local["IndexedDB"]
    Local --> Sync["Sincronización por revisión"]
    Sync --> Cloud["Firestore"]
    Auth["Firebase Auth"] --> Sync
```

## Simulación

Reloj fijo inicial de 20 Hz. Al entrar en pausa u ocultar la pestaña se congela el reloj de juego. Los comandos incluyen tick, secuencia y payload. Los IDs de entidad son monotónicos en la partida. El núcleo recibe semilla y versión del contenido, excluye reloj de pared y APIs del navegador. Distancias en enteros; concurrencia resuelta por orden documentado de sistemas e IDs de eventos.

Orden de resolución propuesto por tick: comandos, energía, apariciones, ataque y daño, movimiento y colisiones, compuerta, condición final. Una brecha con defensa agotada prevalece si coincide con el último ataque en ese tick. En un solo carril la primera brecha agrupa sus cruces del mismo tick, consume una defensa y registra un evento. Una brecha en otro carril se resuelve con el estado de ese carril.

React muestra datos discretos de HUD. Phaser interpola posiciones y reproduce señales sin mutar el estado de partida. El contenido referencia recursos por claves de manifiesto. Una versión de catálogo fija el significado de cada replay.

## Guardado

IndexedDB mantiene versión de esquema, revisión, progreso y recibos de operaciones. El resultado y su recompensa comparten una transacción local. Un identificador de partida estable permite reintentar una escritura después de recargar o recuperar una pestaña. Registrar también derrotas. Las migraciones validan y conservan un respaldo hasta que la nueva revisión se relee. Importaciones validan tamaño, versión, estructura y rango antes de ofrecer reemplazo.

La sincronización compara la revisión base con la remota. Si divergen, conserva ambos guardados y pide elegir una partida completa. Un UID autenticado accede solo a sus documentos y valida límites, estructura y escritura esperada de revisión. El modo individual offline ofrece consistencia frente a interrupciones y doble envío dentro del modelo de cliente confiable. Las pruebas de reglas se ejecutan con el emulador. La futura autoridad de un servidor requiere otra especificación.
