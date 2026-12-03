# Kanto sin conexión

## Historia

Como jugador quiero abrir Kanto y continuar con mi guardado local después de perder internet.

## Aceptación

La versión compilada incluye manifiesto e iconos. Después de que el navegador confirma la descarga del bloque de Kanto, una recarga sin red abre la portada, permite cargar Phaser e iniciar y guardar una partida. Las actualizaciones conservan IndexedDB. El cacheado se limita a archivos del juego en el origen actual.

## Plan y tareas

- [x] T001 Añadir manifiesto, iconos, caché versionada y señal de disponibilidad.
- [x] T002 Probar arranque y guardado sin internet en Chromium con el build de producción.
- [x] T003 Documentar el flujo y las limitaciones en la bitácora.
