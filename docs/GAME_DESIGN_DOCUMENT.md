# Diseño del juego

El jugador protege estaciones de campo que mantienen abiertas las rutas entre regiones. El Team Rocket intenta tomar la red de estaciones para desviar suministros. Oak guía la preparación y ofrece recursos por monedas. La primera misión, Señal de auxilio, enseña a defender el acceso a un puesto de investigación.

## Partida

1. Elegir nivel, leer objetivos y anticipos de amenazas.
2. Elegir un equipo de tres a cinco líneas y, cuando corresponda, objetos.
3. Obtener energía con ingreso pasivo y unidades de apoyo.
4. Seleccionar un defensor y desplegarlo en una casilla válida. Los defensores atacan automáticamente.
5. Reaccionar a la amenaza visible con refuerzos, retirada y evolución.
6. Resolver el nivel y guardar el resultado. La recompensa de primer triunfo se aplica una vez por nivel.

Cinco carriles conectan la estación a la izquierda con accesos enemigos a la derecha. La hipótesis de ocho columnas reserva dos zonas de decisión, defensa temprana cerca de la estación y contención adelantada. Cada carril tiene una **compuerta de pulso** que repele la primera incursión y retira del tablero al grupo que cruzó la entrada en ese tick. Las amenazas que sigan avanzando pueden agotar el nivel. El estado se distingue mediante icono y texto.

## Decisiones durante las oleadas

- Seleccionar y tocar despliega. Arrastrar usa la misma validación. Mantener un foco de teclado permite elegir casilla y confirmar.
- Una casilla ocupada, energía insuficiente, recarga o terreno incompatible impiden el despliegue y dejan el saldo intacto.
- Retirar requiere seleccionar la herramienta y confirmar sobre una unidad. La hipótesis inicial asigna cero reembolso para medir el costo de liberar espacio.
- Evolucionar conserva la casilla y el porcentaje de vida con redondeo hacia abajo y mínimo de uno para unidades vivas. Conserva estados y recarga activa. Las etapas se reinician entre batallas.
- Las oleadas se anticipan con carril, icono, señal sonora opcional y barra de avance. Un enemigo especial puede escapar sin impedir el objetivo principal.

## Hipótesis del prototipo

| Variable | Valor para probar | Observación a registrar |
| --- | --- | --- |
| Energía inicial | 120 | Dos decisiones posibles antes de la primera aparición |
| Generación pasiva | 15 cada 5 s | Tiempo sin una acción útil |
| Generador | 12 cada 7 s, costo 45 | Ventana de recuperación de la inversión |
| Atacante | Costo 60, alcance 4 casillas, ataque cada 1,2 s | Uso de posiciones delanteras y defensivas |
| Tanque | Costo 45, sin ataque en el prototipo | Valor táctico y percepción de utilidad |
| Evolución | 55 de energía y 20 s desplegado | Comparar con redeplegar otro atacante |
| Oleadas | Avisos a 10, 48 y 88 s | Evitar que un tutorial encierre al jugador en una espera larga |

Los números son un punto de partida para comparar rutas de gasto y reaccionar a oleadas. Antes de ampliar Kanto, registrar si alguien puede explicar costos, recarga, evolución y defensa gastada después de jugar.
