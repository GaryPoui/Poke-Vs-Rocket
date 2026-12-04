# 2026-12-04 · Actualización de Kanto con pestañas abiertas

El sitio público ya incluía los once sprites, pero el service worker anterior esperaba a que se cerraran las pestañas y servía la portada en caché incluso con conexión. La prueba de actualización reprodujo que la nueva edición quedaba en espera.

El service worker activa la edición al completar la precarga. La navegación con conexión revalida la portada y recurre a la caché si falla la red. Se guardan hasta dos cachés previas para cubrir una edición activa en otra pestaña y una descarga que hubiera quedado en espera. El cambio no fuerza la recarga ni modifica IndexedDB.

Pasaron TypeScript, las 26 comprobaciones de motor y preproducción, y los dos casos offline. El escenario nuevo verificó que una segunda pestaña conserva su documento y puede usar recursos anteriores, que la página recargada muestra a Bulbasaur y que el progreso sigue disponible sin red. [Especificación](../specs/024-pwa-refresh/spec.md)
