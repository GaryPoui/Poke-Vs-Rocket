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

Animaciones mínimas a registrar por activo: espera, ataque, impacto, derrota y evolución cuando corresponda. Los atlas se agrupan por región y se validan por dimensión, transparencia, celdas, nombres, peso, licencia y referencias. Usar un identificador estable para cambiar arte sin tocar contenido. El prototipo usa fichas temporales geométricas con letra o icono de rol.
