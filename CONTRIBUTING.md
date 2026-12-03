# Contribuir

1. Leé la constitución y el estado de la fase en el roadmap.
2. Seleccioná la feature mediante .specify/feature.json o SPECIFY_FEATURE_DIRECTORY y seguí las skills de Spec Kit.
3. Vinculá cada tarea con los criterios que verifica. Registrá resultados de comandos y playtesting.
4. Revisá el diff, la procedencia de assets y los datos sensibles antes de publicar.
5. Actualizá el índice de memorias y abrí una revisión contra development.

La integración de Spec Kit instalada es 1.2.3 con scripts PowerShell. Ejecutá `specify version` y revisá el registro de skills para reproducir el entorno. Con Node 22.17 o superior, ejecutá los comandos del README. Para conservar versiones de Chromium que usan otros proyectos, habilitá `PLAYWRIGHT_SKIP_BROWSER_GC=1` al instalar el navegador.
