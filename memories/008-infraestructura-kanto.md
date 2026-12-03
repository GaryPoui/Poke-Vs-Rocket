# 2026-12-03 · Infraestructura de Kanto

Se añadió `vercel.json` con comandos reproducibles y la revalidación del service worker. La vista previa temporal devolvió HTTP 200 y Chromium montó el tablero a 640 × 320. El usuario inició sesión en su equipo Vercel y se enlazó el proyecto dedicado `poke-vs-rocket`. Se cargaron las variables de identificación de la aplicación web únicamente para producción. La conexión automática del repositorio requiere permiso adicional en Vercel/GitHub.

Firebase usa el proyecto aislado `poke-vs-rocket-garypoui`. Se habilitó correo y contraseña. La activación inicial de Firestore creó una base sin partidas en la ubicación por defecto del CLI. En este bloque se corrigió el archivo de configuración y, con autorización del propietario, se borró esa base para recrearla en São Paulo. El error y su solución se registran en [la bitácora](../BITACORA.md). Google requiere un correo público de soporte y la activación correspondiente en el frontend.

Los commits de publicación y pruebas quedan en el historial de la rama de lanzamiento. [Guía de despliegue](../docs/DEPLOYMENT.md).
