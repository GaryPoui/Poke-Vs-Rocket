# Plan de actualización

- Cambiar el service worker para completar la precarga antes de activar. Conservar la caché activa y hasta dos cachés anteriores.
- Priorizar la red para el documento al navegar. Seguir sirviendo los recursos versionados desde la caché activa o anterior.
- Agregar una prueba de actualización con una caché anterior y volver a ejecutar el escenario de desconexión con el build de producción.
