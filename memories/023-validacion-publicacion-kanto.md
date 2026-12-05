# 2026-12-04 · Verificación de la publicación de Kanto

El dominio estable respondió con el service worker `9fdcb5c6f5fb`, activación inmediata, sprites en la precarga y `Cache-Control: public, max-age=0, must-revalidate`. Chromium reprodujo la primera victoria, guardó 60 monedas y volvió al combate después de recargar sin conexión. El botón de Google abrió la página de acceso de Google.

Pasaron TypeScript, cinco comprobaciones de preproducción, 21 casos de Vitest y dos pruebas offline en Chromium. GitHub Actions también aprobó la corrección en `main`. [Especificación de la actualización](../specs/024-pwa-refresh/spec.md) · [CI](https://github.com/GaryPoui/Poke-Vs-Rocket/actions/runs/47395817054).

El modo `--webkit` de la prueba de publicación usa el perfil horizontal del iPhone 13. En WebKit para Windows, el reloj simulado se detuvo al avanzar la partida. El modo WebKit usa el reloj real y completó la victoria por toque, el guardado y la apertura del combate tras recargar sin conexión.

Vercel rechazó `git connect` y `project inspect` confirmó que el proyecto sigue desvinculado. ADB no enumeró dispositivos conectados. Las guías registran el acceso de la aplicación de Vercel que queda por revisar en GitHub y los pasos reproducibles para probar instalación, actualización y guardado en Android e iOS. [Publicación](../docs/DEPLOYMENT.md) · [Pruebas](../docs/TESTING_STRATEGY.md).
