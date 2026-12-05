# 2026-12-04 · Pantalla completa y animación del combate

La interfaz ajusta el ancho de la misión a la altura disponible y a los márgenes seguros. La cuadrícula y el canvas conservan la proporción 800 × 250. El botón del HUD usa la pantalla completa nativa y ofrece una vista ampliada si el navegador no da acceso. [Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen) · [Especificación](../specs/025-immersive-battle/spec.md).

Las nueve hojas de Rocket se dibujan en el navegador y pesan solo lo que agregan al JavaScript. Los Pokémon aprovechan el arte del equipo que ya estaba autorizado. Lapras conserva los fotogramas de su hoja. El resto de las especies usa reposo y poses de ataque sobre sus retratos existentes. Las señales siguen los ticks y tienen variantes localizadas para movimiento reducido. La producción por Pokémon emite el evento `income` en el mismo tick que actualiza el saldo. [Registro de activos](../docs/ASSET_REGISTRY.md).

Revisé capturas a 1440 × 900 y 640 × 320. Pasaron TypeScript, 26 verificaciones de simulación y diseño, 23 pruebas de navegador y los dos casos offline. Las pruebas nuevas ejercitan la pantalla completa con controles táctiles, la persistencia del defensor durante el cambio de vista y la visualización del proyectil y de la recarga. Sigue pendiente la validación en teléfonos físicos.
