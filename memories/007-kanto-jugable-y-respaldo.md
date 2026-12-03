# 2026-12-03 · Kanto jugable y respaldo

Los bloques siguen los diseños de Spec Kit 005–010. La identidad Pokémon queda en el catálogo, los roles, las evoluciones, la tienda del Profesor Oak y la historia de Team Rocket. Las unidades usan las fichas geométricas temporales que ya tenía el proyecto.

| Bloque | Archivos y verificación | Commit |
| --- | --- | --- |
| Equipo y Pokédex | Catálogo y selector de atacante. Chromium verificó victoria, desbloqueo y despliegue de Pikachu. [Spec](../specs/005-kanto-team/spec.md) | `9f86bdb` |
| Tienda e inventario | IndexedDB v2 amplía el guardado. Se probaron compra y equipamiento en pestañas concurrentes, recarga y migración. [Spec](../specs/006-oak-inventory/spec.md) | `4307c36` |
| Ruta de Kanto | Once misiones nuevas completan la ruta. Simulación sin sorteo ni compras y prueba móvil del desbloqueo de la final. [Spec](../specs/007-kanto-campaign/spec.md) | `ac0f1da` |
| PWA | Caché de recursos Kanto ligada al build. Chromium recargó, jugó y guardó sin red. [Spec](../specs/008-kanto-offline/spec.md) | `9c36086` |
| Operativos y fichas | Tres encuentros, Eevee garantizado y duplicados en monedas. Semillas, probabilidades y doble gasto verificados. [Spec](../specs/009-kanto-rewards/spec.md) | `c13128f` |
| Cuenta y respaldo | Firebase web, pantalla de comparación, reglas y prueba con dos navegadores. La prueba de reglas rechazó lectura y escritura ajenas, esquemas inválidos y revisión obsoleta. [Spec](../specs/010-cloud-backup/spec.md) | Commit que incorpora esta memoria |

Para el emulador se usó un JRE 21 de Temurin fuera del proyecto. La cuenta funciona como opción al configurar Firebase y no se precarga offline. La vista previa anónima de Vercel se construyó sin entorno Firebase. Provisión de Firebase, autenticación con Google real, despliegue estable, pruebas en teléfonos físicos y assets Pokémon autorizados quedan abiertos. [Guía de despliegue](../docs/DEPLOYMENT.md).

Se fijó `@grpc/grpc-js` en 1.14.7 para sustituir la dependencia transitiva de Firestore. [CVE-2026-101916](https://github.com/advisories/GHSA-m9gg-hp2v-232j) · [CVE-2026-101915](https://github.com/advisories/GHSA-f596-whhp-79r4).
