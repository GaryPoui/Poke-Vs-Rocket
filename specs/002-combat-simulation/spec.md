# Primera partida de defensa

Estado: especificación de preproducción. Fecha: 2026-12-03.

## Clarificaciones

- El formato estándar tiene cinco carriles. Se proponen ocho columnas para el nivel de prueba y se verificará su ergonomía.
- La compuerta de pulso consume una carga y detiene los cruces simultáneos de su carril. La siguiente incursión causa derrota.
- Retirar exige confirmar y libera una casilla sin energía de vuelta. Evolucionar conserva la proporción de vida y mantiene estados activos.
- Una derrota se guarda como resultado, sin premio de victoria. Un fallo de guardado deja visible el error, los datos de resultado y la opción de reintentar.

## Escenarios y pruebas

### US1 · P1 · Defender una estación

Como invitado puedo empezar Señal de auxilio, desplegar y responder a oleadas desde el celular. Prueba independiente: abrir el nivel, elegir un rol y tocar una casilla libre. Debe aparecer el defensor, el saldo debe disminuir solo una vez y el enemigo debe recibir ataques automáticos al entrar en alcance.

1. Dada una casilla libre y energía suficiente, al elegir un defensor disponible y tocar la casilla se despliega con su recarga correspondiente.
2. Si la casilla está ocupada o es inválida, el saldo y el tablero conservan sus valores y aparece un motivo.
3. Al aparecer la primera oleada se indica el carril y avanza el indicador general.
4. Al llegar enemigos al extremo izquierdo, la compuerta cargada detiene la incursión y queda agotada. Una segunda incursión en ese carril causa derrota.

### US2 · P1 · Cambiar la defensa durante la partida

Como jugador puedo retirar o evolucionar un defensor para cambiar mi estrategia. Prueba independiente: seleccionar una unidad, elegir evolución disponible y comparar casilla, vida y recarga. Luego seleccionar retirada y confirmar.

1. Evolucionar cuando se cumplen las condiciones consume energía, conserva casilla y proporción de vida y cambia las capacidades según la ruta.
2. Rechazar la retirada conserva la unidad. Confirmar libera la casilla.
3. Al iniciar un nuevo intento, las unidades desplegadas comienzan en la etapa inicial.

### US3 · P1 · Recuperar el resultado

Como invitado puedo consultar el resultado tras recargar. Prueba independiente: completar o perder, esperar confirmación y recargar. La partida conserva exactamente un registro final. Si se vuelve a intentar la misma escritura por una interrupción, se conserva el mismo resultado y premio.

### US4 · P2 · Control equivalente

Como jugador puedo operar con toque sin arrastrar, arrastre o teclado. Prueba independiente: ejecutar un despliegue con cada entrada, confirmar el foco visible y pausar en pantalla pequeña.

## Requisitos

- **FR-001**. El nivel estándar muestra cinco carriles, accesos enemigos a la derecha y objetivo a la izquierda.
- **FR-002**. La energía tiene saldo visible, generación pasiva y por apoyo, costo de despliegue y evolución. Se reinicia entre intentos.
- **FR-003**. Validar energía, casilla, terreno, disponibilidad y recarga antes de desplegar. Defender automáticamente según posición y rol. Ofrecer atacante, tanque y generador.
- **FR-004**. Activar automáticamente una compuerta de pulso de un uso por carril y mostrar su estado. Los cruces simultáneos activan la defensa una sola vez en ese carril.
- **FR-005**. Retirar con confirmación y liberar la casilla. Cancelar conserva el estado.
- **FR-006**. Evolucionar al menos una línea en su casilla. Conservar porcentaje de vida, recarga y estados. Empezar en etapa base al redesplegar.
- **FR-007**. Ejecutar tres oleadas con avisos, pausa, HUD y resultado. Ganar al limpiar las amenazas después del último spawn. Una incursión sin defensa prevalece si coincide con la condición de victoria.
- **FR-008**. Guardar resultados localmente por intento. Aplicar una sola vez el premio de primera victoria por nivel. Ante un error mostrarlo y permitir reintento.
- **FR-009**. Ofrecer selección y toque como flujo principal, con arrastre y teclado. Ante orientación vertical, ofrecer un aviso de rotación. Pausar si la pestaña queda oculta.
- **NFR-001**. Una misma semilla y secuencia de acciones bajo la misma versión producen el mismo resultado.
- **NFR-002**. El HUD y estados son legibles en 640 × 320 CSS horizontal, con foco visible y señales más allá del color y del audio.
- **NFR-003**. Registrar al menos 30 FPS sostenidos en el escenario de carga objetivo del primer dispositivo moderado probado. Objetivo preferido de 60 FPS en dispositivos compatibles.
- **NFR-004**. La partida de invitado y su guardado se ejecutan sin iniciar sesión.

## Casos límite

Cruces en varios carriles durante el mismo turno, pausa con un gesto en curso, toque repetido, carga retardada, estado agotado, energía exacta, reintento de guardado y cambio de orientación con unidad seleccionada.

## Entidades

Nivel, tablero, carril, casilla, unidad, enemigo, oleada, compuerta, intento y resultado. Los primeros tres roles se representan con fichas geométricas en ausencia de sprites autorizados.

## Criterios de éxito

- **SC-001**. Verificar los cuatro escenarios con una partida original de cinco carriles y tres oleadas.
- **SC-002**. Dos ejecuciones de un combate con entradas iguales coinciden. Ganar, perder y recargar conserva exactamente un resultado por intento.
- **SC-003**. A 640 × 320 CSS se accede a despliegue, evolución, retirada, pausa y estado de las compuertas.
- **SC-004**. Cuatro de cinco participantes completan despliegue y evolución con las indicaciones del primer nivel. Documentar qué comprendieron y qué les resultó divertido o repetitivo.

## Dependencias y alcance

Depende del repositorio y la constitución. Incluye una partida, datos declarativos y guardado de resultado. El despliegue público, servicios de cuenta, economía completa y catálogo ampliado se tratan en fases posteriores.
