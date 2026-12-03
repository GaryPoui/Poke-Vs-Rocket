# Cuenta y respaldo de campaña

Un invitado mantiene IndexedDB. Con la configuración de Firebase disponible puede entrar por correo o Google, consultar una copia privada y elegir respaldar su campaña o restaurar la nube en este dispositivo. Reemplazar una copia requiere confirmación propia en la UI.

El respaldo contiene victorias, monedas, fichas, baterías, garantía y colección desbloqueada. Las partidas y recibos individuales quedan en el dispositivo. Guardar compara la revisión remota observada para evitar reemplazar cambios concurrentes. Restaurar compara el progreso local observado y utiliza una transacción de IndexedDB. El usuario controla el sentido de la operación y no se mezclan saldos.

Las reglas permiten solo el documento del UID autenticado, el esquema definido de tamaño acotado y una revisión creciente. Validar autenticación, aislamiento, esquema, conflicto y restauración con emuladores antes de la provisión real.
