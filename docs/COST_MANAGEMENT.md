# Costos y capacidad

Presupuesto inicial de USD 0. Antes de crear proyectos, revisar [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), [cuotas de Firestore](https://firebase.google.com/docs/firestore/quotas), [Vercel Hobby](https://vercel.com/docs/plans/hobby) y los [límites de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Validar los términos aplicables al uso personal, al proyecto y a las cuentas de publicación.

Firestore publica una cuota gratuita de 50.000 lecturas y 20.000 escrituras por día, 20.000 eliminaciones diarias, 1 GiB de almacenamiento y 10 GiB de transferencia saliente al mes. Se aplica a una base de datos gratuita por proyecto. La documentación de cuota se consultó el 03/12/2026. Revalidarla antes del despliegue.

Para 100 sesiones diarias con 2 lecturas de inicio y 5 escrituras agrupadas por hitos, el escenario base consume 200 lecturas y 500 escrituras al día. Tráfico repetido, conflictos, reglas con lecturas dependientes y diagnósticos elevan ese valor. Medir cada categoría en el emulador y luego en la consola. Al acercarse al límite operativo, aumentar el agrupamiento y mantener el guardado local disponible.

Los recursos de Kanto se cargan bajo demanda. La caché regional versionada permite reutilizarlos entre partidas. Las revisiones de CI cancelan ejecuciones previas de la misma referencia. Las estadísticas económicas no se envían por fotograma.
