# Actualización de Kanto en pestañas abiertas

Como jugador, quiero que al volver a abrir o recargar Kanto con conexión se muestre la edición publicada.

- FR-001 Activar una edición tras completar la descarga, aunque quede abierta una pestaña controlada por la edición anterior.
- FR-002 Consultar la edición publicada al navegar con conexión y usar la última portada disponible en caché cuando falle la red.
- FR-003 Conservar hasta dos cachés anteriores para las pestañas que sigan abiertas y para cubrir una edición anterior activa y otra en espera. La actualización no recarga partidas en curso ni accede a IndexedDB.

## Aceptación

Simular una edición anterior con dos pestañas abiertas. Publicar la nueva, comprobar que toma control, que la otra pestaña sigue abierta y que una recarga obtiene los sprites oficiales. Comprobar el arranque sin red y el guardado local.
