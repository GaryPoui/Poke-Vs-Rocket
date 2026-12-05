# Economía, tienda y recompensas

La energía se genera y consume en batalla. Las monedas persisten y se gastan en la tienda de Oak. Las fichas persisten y sirven para recompensas opcionales. Las victorias, desafíos y jefes dan los desbloqueos requeridos sin depender de fichas.

La primera versión de la tienda ofrece una Batería de campo por 40 monedas. El jugador puede equiparla antes de entrar para recibir 60 de energía en reserva. El objeto se consume al iniciar y la reserva se activa una vez. Las misiones con reserva incorporada usan su propio recurso.

La victoria en Túnel de servicio otorga la Piedra Trueno permanente. La tienda indica si está disponible. Su disponibilidad se deriva de la victoria guardada y se conserva al restaurar las victorias de un respaldo.

La versión jugable incluye tres encuentros de 8% por intento, una ficha de introducción en Kanto 07 y un grupo de tres premios. Eevee se obtiene en el sorteo o al ganar Kanto 15. La protección de racha para encuentros sigue como diseño pendiente.

## Valores de ensayo

| Operación | Hipótesis |
| --- | ---: |
| Monedas por primer triunfo en niveles 01–04 | 60 / 70 / 80 / 120 |
| Monedas por triunfo repetido | 10 |
| Objeto táctico en tienda | 40 |
| Línea básica en tienda | 180 |
| Objeto evolutivo permanente | 250 |
| Tirada y premio típico de encuentro | 1 ficha |

La tienda verifica progreso, propiedad y fondos en una transacción. Separa líneas Pokémon, consumibles y objetos permanentes. Los consumibles tienen cantidad y límite por batalla. Los permanentes se identifican por ID y su reutilización sigue las reglas de la ruta. Mostrar precio y saldo antes de confirmar. Los equipos incluyen objetos elegibles y su disponibilidad.

## Encuentros en Kanto

- **Mensajero de señales**. Aparece en rutas nocturnas. Anuncia una huida que puede frenarse con control. Una ficha.
- **Transportista de baterías**. Aparece en canal y depósito. Tiene una ventana para dañarlo tras perder el escudo. Una ficha.
- **Operativo de interferencia**. Aparece cerca de repetidores. Cambia de carril tras un aviso. Hasta dos fichas.

Hipótesis inicial de una oportunidad por sesión de un nivel compatible, con 8% de aparición base. Aumenta 4 puntos por victoria elegible sin aparición a partir de la quinta, con tope de 28%. Un encuentro puede escapar y la misión sigue. El intento elegible se identifica antes de iniciar. Se recupera si se recarga y mantiene su resultado aleatorio. Al vencer al enemigo, la ficha y su recibo se guardan juntos al concluir la partida, incluso en derrota. Abandonar descarta el premio; cargar de nuevo el mismo intento conserva su semilla. Los reintentos del guardado usan el mismo ID. Revisión pendiente mediante simulación de frecuencia y prueba de recuperación tras cierre.

## Sorteo gratuito

Primer pool experimental con pesos enteros sobre 10.000. 7000 para recompensas comunes, 2300 poco comunes y 700 raras. La décima tirada consecutiva sin resultado raro usa exclusivamente pesos del conjunto raro. El contador se reinicia al obtener un resultado de esa rareza, incluso si se convierte. Publicar la probabilidad efectiva de cada resultado y la conversión antes de confirmar. El registro guarda pool, versión, contador previo, premio original, conversión, saldo final e ID.

Las entradas Pokémon comprueban propiedad por ID de línea y variante. Una etapa evolutiva de una línea poseída cuenta como duplicado. Una forma regional puede tener un ID de variante propio si es coleccionable. Compensaciones de ensayo de 20, 45 y 90 monedas según rareza frente a un precio inicial de línea de 180. El flujo conserva un historial transaccional y anima el resultado después de confirmarlo. La animación se puede omitir.

## Comprobaciones de balance

Simular un jugador que nunca repite ni usa fichas, otro que repite niveles y otro que prioriza cada evento. Medir compras alcanzables, turnos hasta la primera ficha, proporción de duplicados y suministro de monedas. El progreso requerido debe funcionar con adquisiciones garantizadas. Verificar legalidad de las compras, garantía al décimo intento, suma de probabilidades y que una petición repetida mantenga exactamente un débito y un premio.
