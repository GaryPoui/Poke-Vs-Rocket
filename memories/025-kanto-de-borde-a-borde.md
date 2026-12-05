# 2026-12-04 · Menú y partida de borde a borde

La primera versión de pantalla completa activaba el navegador solo desde el combate y conservaba una portada centrada y un tablero de proporción fija. La portada ahora llega a los bordes y reparte la ruta y el equipo en una fila a partir de 1280 px. Un contenedor persistente conserva la pantalla completa o la vista ampliada entre la portada y el combate. El menú admite desplazamiento vertical cuando los controles superan el alto visible.

Phaser sigue usando 800 unidades lógicas de ancho y ajusta el alto a la superficie real del tablero. El terreno y las coordenadas de carril se ajustan al alto. Los cuerpos de los actores conservan su proporción. Se añadieron rayos dentados, gotas, cristales y pequeñas partículas de avance para el Equipo Rocket. El motor sigue siendo la fuente de los ticks y los impactos. [Especificación](../specs/026-full-viewport/spec.md).

Se comprobó el ancho de 1920 px del menú y del canvas, más de 800 px útiles de tablero a 1920 × 998 y el ajuste a 640 × 320. Chromium conservó la vista entre menú y partida en modo nativo y ampliado, al cambiar el tamaño y al salir de la misión. Se verificaron TypeScript, simulación, navegador y los dos casos offline. Sigue pendiente la prueba en teléfonos físicos.
