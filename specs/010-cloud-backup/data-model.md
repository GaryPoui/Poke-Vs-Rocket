# Modelo del respaldo

El documento `playerSaves/{uid}` guarda un formato 1, una máscara de 15 victorias, saldo de monedas, stock de baterías, fichas, contador de garantía y el permiso de colección de Eevee. Los demás desbloqueos se derivan de victorias y del catálogo inicial. Firestore agrega una revisión positiva y las fechas de creación y actualización. El límite y el tipo de cada campo están en [las reglas](../../firestore.rules).

La comparación local no incluye recibos. Una importación reemplaza el saldo y las victorias en una transacción de IndexedDB. En Firestore, una escritura incrementa la versión solo si el documento coincide con la revisión que se comparó en el dispositivo.
