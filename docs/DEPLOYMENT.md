# Publicación web

El frontend compila con Node 24.12 o superior y `npm ci` seguido de `npm run build`. En Vercel se importa `GaryPoui/Poke-Vs-Rocket` con Vite, producción desde `main` y directorio de salida `dist`. `development` integra las ramas de trabajo. El proyecto debe quedar dentro de una cuenta Hobby para uso no comercial. [Vercel CLI](https://vercel.com/docs/cli/deploy) · [Vercel Hobby](https://vercel.com/legal/terms).

La vista previa anónima se hizo con `vercel deploy ./dist --temporary --yes`. Recibe solo el artefacto web y vence una hora después del despliegue. La publicación permanente necesita una sesión en la cuenta Vercel responsable del proyecto. Cuando quede enlazada, verificá HTTPS, partida de invitado, teclado, toque, recarga offline y que una cuenta creada en producción pueda restaurar su respaldo en otro navegador. Para revertir el frontend, promové un despliegue conocido en Vercel y revisá que la versión del service worker permita volver a abrir el juego con los datos de IndexedDB.

El proyecto autenticado se llama `poke-vs-rocket`. Si falta autorización de la integración GitHub, el despliegue desde la rama aprobada se puede publicar por CLI con `vercel deploy --prod`. Revisá el commit y el directorio de trabajo antes de enviarlo. La integración GitHub necesita acceso explícito a `GaryPoui/Poke-Vs-Rocket`. [Despliegue desde la CLI](https://vercel.com/docs/cli/deploying-from-cli).

El sitio estable responde en [poke-vs-rocket.vercel.app](https://poke-vs-rocket.vercel.app/). Con Chromium instalado, `node tests/release/kanto-smoke.mjs https://poke-vs-rocket.vercel.app/` comprueba la primera victoria y la recarga offline. `--webkit` usa un iPhone 13 horizontal emulado y ejecuta el combate en tiempo real. `--cloud` crea una cuenta sintética y verifica la restauración en otro navegador. `--google` comprueba que el enlace llegue a la página de acceso de Google.

Para habilitar la cuenta y el respaldo en producción, usá el proceso de [Firebase](FIREBASE_SETUP.md). El mismo build funciona como invitado cuando los parámetros Firebase están ausentes.

La CLI confirmó el 4 de diciembre de 2026 que el proyecto sigue sin repositorio conectado y rechazó `vercel git connect`. Para completar el vínculo, revisá que la aplicación GitHub de Vercel tenga acceso a `GaryPoui/Poke-Vs-Rocket` y conectá ese repositorio en **Settings → Git** del proyecto existente. Verificá que `main` sea la rama de producción y que Vercel cree un despliegue para el siguiente commit aprobado. [Integración oficial](https://vercel.com/docs/git/vercel-for-github).
