# Interfaz y accesibilidad

El [wireframe navegable](wireframes/index.html) recorre los estados del prototipo y los principales menús. Las referencias de traspaso guiaron la jerarquía de tablero y HUD. Este artefacto usa datos de muestra para validar distribución y lectura.

| Pantalla | Acción primaria | Estados clave |
| --- | --- | --- |
| Inicio y mapa | Jugar como invitado y volver al último nivel | Disponible, completado, bloqueado |
| Preparación | Elegir equipo, objetos y empezar | Lugar libre, rol, incompatibilidad y falta de objetos |
| Combate | Seleccionar rol y tocar casilla | Energía, recarga, oleada, compuerta, amenaza y evolución |
| Pausa y resultados | Continuar, reintentar o seguir la campaña | Victoria, derrota, guardado pendiente y error reintentable |
| Tienda, inventario y Pokédex | Consultar tipos, roles, propiedad y compras | Filtros, saldo, equipamiento, disponibles y planificados |
| Recompensas | Consultar probabilidades vigentes y reclamar con ficha | Garantía, duplicado, saldo, historial y animación omitible |
| Cuenta y ajustes | Acceder, ajustar audio, exportar o vincular | Invitado, registrado, conflicto y modo offline |
| Perfil, logros y estadísticas | Revisar registro de batallas y completar objetivos | Primer triunfo, mejor marca y progreso de colección |

En horizontal, las cartas de despliegue se ubican debajo del tablero y los recursos críticos arriba. La alerta de carril marca el borde de entrada. Mantener pausa accesible junto al avance de oleadas. En vertical, menú flexible y aviso de giro en combate.

Probar botones de 44 × 44 CSS cuando haya espacio. En el tablero, verificar cada zona de toque y separación práctica en 640 × 320, y que el toque alcance la misma acción que teclado o arrastre. Feedback por icono y texto, sonido opcional, orientación sin bloqueo, foco visible y soporte de reducción de movimiento. [Criterios de tamaño objetivo de WCAG](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
