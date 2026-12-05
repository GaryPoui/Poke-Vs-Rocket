# 2026-12-05 · Piedra Trueno y Jolteon

Kanto 10 desbloquea la Piedra Trueno a partir de la victoria guardada. El objeto se deriva tanto de partidas antiguas como del respaldo de victorias. El motor copia los objetos disponibles al empezar el intento y valida el requisito antes de cobrar energía. La interfaz lee las opciones de ese mismo intento.

Eevee evoluciona por 90 de energía tras 18 segundos de despliegue. Jolteon tiene 86 PS, causa 14 de daño eléctrico cada 0,8 segundos con alcance de 2,8 casillas y produce 16 de energía cada 7 segundos. Sus píxeles son un emblema original. Cada intento vuelve a empezar con Eevee, y la piedra se puede usar en más de una unidad. [Especificación](../specs/029-thunder-stone/spec.md).

Pasaron las comprobaciones de TypeScript y simulación de las quince misiones. La prueba de navegador registró una victoria con versión anterior, recargó la aplicación y verificó el desbloqueo y la generación de energía por toque. La prueba PWA evolucionó a Eevee sin conexión después de actualizar una pestaña y conservar el progreso anterior.
