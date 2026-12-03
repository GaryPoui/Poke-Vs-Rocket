# Dirección artística

## Kanto · estaciones de campo

El juego se ve como un puesto de investigación al borde de caminos naturales. El tablero usa senderos delimitados por bandas de grava, postes de luz y vegetación baja. A la izquierda, cada compuerta tiene una luz segmentada e icono propio. El daño y las alertas se leen sobre el tablero sin tapar unidades ni casillas.

| Elemento | Guía |
| --- | --- |
| Paleta | Pino #244D45, musgo #4E7960, arena #DBCBA5, tinta #17292E. Energía #F6C769, alerta #E47D65 |
| Perspectiva | Cenital oblicua. Entidades ancladas al suelo con sombra oval de baja opacidad |
| Base lógica | 640 × 360. Probar 800 × 360 y 640 × 320 CSS, incluidas zonas seguras |
| Arte | Tiles de 16 px. Unidades de 32 a 48 px y jefes desde 64 px, sujeto a legibilidad |
| Escalado | Nearest-neighbor para sprites, texto DOM con escala responsiva. Separar zonas táctiles de tamaño de sprite |
| Movimiento | Anticipación breve en ataques, mayor pausa al impactar y destello localizado en evolución. Alternativa con movimiento reducido |
| Audio | Señal corta por incursión, campana por oleada y compás ambiental propio. Control de volumen y señales equivalentes en pantalla |

La portada de Señal de auxilio muestra una estación de investigación rural con cubierta coral, observatorio, antenas y sendero de arena. La composición deja espacio para la misión a la izquierda en horizontal y franja de paisaje por encima del briefing en vertical. Las tarjetas de ruta llevan marco crema y color por terreno. La Pokédex usa una carcasa coral con luz turquesa y tipos escritos en etiquetas.

En combate, los senderos de arena contrastan con la vegetación y los corredores Rocket usan acero azulado. Las compuertas numeradas y los accesos rojos separan defensa y amenaza. Las unidades usan fichas de campo provisionales. Los impactos, evolución y pulso de compuerta usan efectos breves dibujados a partir de los eventos del motor. [Memoria y prompt del panorama](../memories/010-identidad-visual-kanto.md).

El puente combina agua azul con una pasarela de madera iluminada. El vivero usa bordes de terracota y follaje claro. El repetidor tiene chapa gris azulada, balizas y acentos violetas. La portada, el tablero y el HUD comparten estas paletas. Ondas, plantas en hileras y franjas de barrera distinguen las casillas que impiden desplegar. [Prompts y verificación](../memories/011-escenarios-kanto.md).

Animaciones a completar por activo según corresponda: espera, ataque, impacto, derrota y evolución. Los atlas se agrupan por región y se validan por dimensión, transparencia, celdas, nombres, peso, licencia y referencias. Usar un identificador estable para cambiar arte sin tocar contenido.
