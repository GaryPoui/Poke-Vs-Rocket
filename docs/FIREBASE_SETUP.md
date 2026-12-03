# Configuración de Firebase

## Validación local

Con Java 21, Node 24.12 o superior y las dependencias del repositorio instaladas, ejecutá `npx firebase-tools@15.38.1 emulators:exec --only auth,firestore --project demo-pvr "npm run test:cloud"`. Authentication escucha en 9098 y Firestore en 8088. La suite crea cuentas del emulador, comprueba que los documentos pertenezcan a sus titulares y verifica una restauración tras detectar una revisión obsoleta.

## Entorno público

Usá un proyecto separado en Spark con Firestore Standard. Al crear la base de datos se fija de forma permanente su región. São Paulo (`southamerica-east1`) es la propuesta para este proyecto. Habilitá correo y contraseña y Google en Authentication, agregá el dominio HTTPS de producción a dominios autorizados y registrá la aplicación web. Configurá sus valores de cliente a través de las variables `VITE_FIREBASE_*` de [.env.example](../.env.example). Su función es identificar la aplicación web, con acceso restringido por las reglas y la sesión del jugador.

Desplegá las reglas revisadas en el proyecto aislado con `firebase deploy --only firestore:rules --project <id-confirmado>`. Dejá `VITE_FIREBASE_EMULATORS` desactivada. Verificá con una cuenta de prueba la creación, subida y restauración de un respaldo. Comprobá en la consola que la cuota corresponde a Spark. El respaldo requiere una lectura al comparar, una lectura adicional para confirmar una restauración y una transacción al subir. Las batallas guardan en IndexedDB.

Cada cuenta puede leer y versionar un solo documento propio. La nube replica el saldo y los desbloqueos del juego individual. Los recibos y el detalle de intentos quedan en el navegador de origen. La eliminación de cuenta y la resolución entre versiones futuras del formato requieren su funcionalidad y sus pruebas propias.

[Emulador de Authentication](https://firebase.google.com/docs/emulator-suite/connect_auth) · [Emulador de Firestore](https://firebase.google.com/docs/emulator-suite/connect_firestore) · [Ubicación de Firestore](https://firebase.google.com/docs/firestore/locations) · [Acceso con Google](https://firebase.google.com/docs/auth/web/google-signin).
