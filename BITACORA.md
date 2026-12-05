# Bitácora de Poke Vs Rocket

Registro acumulativo del proyecto. Cada bloque agrega el alcance, las decisiones, los archivos y la evidencia disponible. El [índice de memorias](CODEX_MEMORY_INDEX.md) enlaza el detalle técnico y los commits históricos.

## 2026-12-03 · Fundación y preproducción

- Lectura del traspaso y de las referencias. Inicialización del repositorio local independiente, GitHub Spec Kit 1.2.3 y la constitución.
- Investigación de defensa por carriles, tecnología, economía y referencias regionales. Diseño de 135 niveles en nueve regiones, con 15 fichas de Kanto y cuatro misiones para el corte vertical.
- Primera especificación, arquitectura, wireframes, plan de arte, control de licencias y validaciones de diseño.
- [Memoria de preparación](memories/000-preparacion.md) · [Memoria de preproducción](memories/001-preproduccion.md).

## 2026-12-03 · Motor y primer prototipo

- Motor determinista con cinco carriles, energía, despliegue, ataques, defensas de emergencia, evolución y retirada. Resultado del invitado en IndexedDB.
- Tras recuperar el acceso a red se creó el repositorio público, se instalaron Phaser, React, Vite, Vitest y Playwright, y se publicó la primera misión web.
- Verificación de victoria, derrota, controles, recarga, reintento de guardado y premio único entre pestañas. CI del prototipo aprobado.
- [Memoria del motor](memories/002-motor-primera-partida.md) · [Memoria del prototipo web](memories/003-prototipo-web.md).

## 2026-12-03 · Arte de la primera misión

- Portada ilustrada del puesto de investigación, sprites y terreno originales, panel de equipo y HUD. Señales por carril y efectos de ataque, evolución y compuerta.
- Capturas revisadas a 1440 × 900, 390 × 844 y 640 × 320. Pasaron 18 pruebas y CI. Integrado en `development` con el commit `93e9364`.
- [Memoria de arte](memories/004-arte-de-kanto.md) · [CI](https://github.com/GaryPoui/Poke-Vs-Rocket/actions/runs/47152960760).

## 2026-12-03 · Progresión y segundo nivel

- Se incorporó esta bitácora. Las instrucciones del repositorio ahora piden actualizarla en el mismo commit de cada bloque.
- Se agregó «Puente a contraluz», con portada propia, pasarela central, casillas de agua bloqueadas y corredores por los flancos. El selector de Kanto indica si cada misión está disponible, bloqueada o completada.
- Ganar «Señal de auxilio» y guardar desbloquea el puente. La segunda victoria aporta 80 monedas y el saldo de ambos primeros triunfos es 140. El guardado anterior conserva su esquema y determina el desbloqueo a partir de las victorias registradas.
- Se revisó el tablero a 640 × 320 y se comprobó en Chromium la derrota inicial, el reintento de guardado, ambas victorias, la recarga y el rechazo de despliegue sobre agua. Pendientes de alcance posterior: premio de especie, misión 03 y playtesting en teléfonos físicos.
- [Especificación de progreso](specs/003-kanto-bridge/spec.md) · [Memoria del puente](memories/005-puente-de-kanto.md).

## 2026-12-03 · Primer tramo de Kanto

- Incorporados «Vivero en alerta» y «El repetidor», con portadas originales, bancales, obstáculos del repetidor y desbloqueos persistentes. La tercera misión otorga el acceso a una reserva de 60 de energía para la cuarta, de un uso por intento.
- El jefe Armazón Rocket anticipa su siguiente carril, alterna blindaje y exposición, y retrocede si lo repele una compuerta cargada. El motor valida la derrota tras otra incursión sin defensa.
- Se verificaron estrategias de victoria sin azar en las cuatro misiones. Chromium completó el vivero y el repetidor, usó la reserva, comprobó el indicador del jefe a 640 × 320 y conservó 370 monedas al recargar.
- Quedan pendientes la colección jugable, la economía, las misiones 05–15, la cuenta, la PWA y el despliegue. [Especificación](specs/004-kanto-vertical-slice/spec.md) · [Memoria](memories/006-primer-tramo-kanto.md).

## 2026-12-03 · Equipo Pokémon y Pokédex

- El jugador empieza con Caterpie, Bulbasaur y Squirtle. El guardado de la victoria de «Puente a contraluz» desbloquea a Pikachu, un atacante que se puede elegir en lugar de Bulbasaur.
- La Pokédex muestra números y tipos, especies bloqueadas y el equipo activo. Bulbasaur evoluciona a Ivysaur en su casilla. La selección del atacante se mantiene durante la sesión.
- Se verificó desde el navegador el desbloqueo, la selección de Pikachu y su despliegue. Las fichas de campo propias siguen como representación visual provisional. [Especificación](specs/005-kanto-team/spec.md).

## 2026-12-03 · Tienda de Oak e inventario

- Se agregaron la tienda, el contador de monedas y la Batería de campo. Cuesta 40 monedas y se consume al iniciar una misión si el jugador marca que quiere equiparla. Da una reserva de 60 de energía de un solo uso.
- Se amplió IndexedDB a la versión 2. La actualización conserva los resultados y victorias anteriores. Compras y equipamientos usan transacciones y recibos para evitar gastos duplicados incluso entre pestañas.
- Chromium verificó compra, fondos insuficientes, recarga, equipamiento, consumo y migración de un guardado previo. [Especificación y tareas](specs/006-oak-inventory/spec.md).

## 2026-12-03 · Ruta completa de Kanto

- Se añadieron las misiones 05–15 con secuencias de oleadas propias, armaduras, saboteadores y un jefe final con una patrulla distinta. La ruta de quince niveles muestra el avance y el cierre de Kanto.
- Las once misiones reutilizan los cuatro temas gráficos de Kanto para este pase. Los encuentros especiales y los desbloqueos de especies posteriores a Pikachu siguen planificados.
- La simulación completó las 15 misiones en orden con el equipo inicial y las reservas concedidas por la campaña. La prueba a 640 × 320 verificó el bloqueo y acceso a la misión 15 y el desplazamiento del selector.
- [Especificación y tareas](specs/007-kanto-campaign/spec.md).

## 2026-12-03 · Kanto sin conexión

- Se agregó un manifiesto, iconos y un service worker asociado al build. El navegador indica cuándo puede abrir Kanto sin conexión.
- El build precarga solo el código, las cuatro portadas y los recursos de Kanto incluidos en esta versión. Las actualizaciones cambian la caché de recursos y conservan IndexedDB.
- Chromium verificó recarga sin red, inicio de Phaser y guardado del resultado sin conexión. Se corrigió la diferencia de cabeceras entre la descarga previa y las peticiones del módulo y su hoja de estilos.
- [Especificación](specs/008-kanto-offline/spec.md) · [Pruebas](tests/offline/kanto.spec.ts).

## 2026-12-03 · Encuentros especiales y fichas

- Cruce nocturno, Canal de carga y Señales falsas tienen operativos opcionales con 8% de aparición por intento. Huye sin gastar compuertas y da una ficha si lo derrotás. La primera victoria del Cruce aporta una ficha de introducción.
- El sorteo gratuito muestra 70% de probabilidad de monedas, 23% de batería y 7% de Eevee. El décimo sorteo garantiza Eevee tras nueve sin obtenerlo. El duplicado se convierte en 90 monedas. Completar Kanto también desbloquea a Eevee.
- Se verificaron las 10.000 posiciones del sorteo, una muestra de 10.000 semillas de encuentros, fuga sin pérdida de compuerta, premio guardado, selección de Eevee y canje simultáneo entre pestañas. El recorrido completo sigue siendo ganable sin usar fichas.
- [Especificación](specs/009-kanto-rewards/spec.md) · [Validación de navegador](tests/e2e/field-rewards.spec.ts).

## 2026-12-03 · Cuenta, respaldo y vista previa web

- Se agregó la opción de cuenta al configurar Firebase. Podés comparar el progreso local con la nube y elegir cuál se reemplaza. Firestore guarda un respaldo privado por jugador y verifica revisiones. Los recibos individuales quedan en el navegador.
- Se verificaron alta e ingreso por correo, respaldo y restauración entre dos perfiles de Chromium, cancelación, rechazo de una revisión obsoleta y persistencia tras recarga. Las reglas rechazaron lecturas y escrituras entre usuarios, campos extra y datos fuera de rango.
- Pasaron 20 pruebas de diseño y simulación, 12 de navegador invitado, una offline y dos de cuenta y reglas con emuladores. La vista previa anónima de Vercel es temporal y se compiló en modo invitado. Quedan pendientes la cuenta en producción, Google real, publicación estable y pruebas en equipos físicos.
- [Especificación](specs/010-cloud-backup/spec.md) · [Memoria](memories/007-kanto-jugable-y-respaldo.md) · [Guía de despliegue](docs/DEPLOYMENT.md).

## 2026-12-03 · Infraestructura de lanzamiento

- Se creó el proyecto Vercel `poke-vs-rocket` y se fijaron Vite, los comandos de instalación y build, la carpeta `dist` y la revalidación del service worker. Chromium confirmó que la vista previa temporal abre el combate a 640 × 320.
- Se registró la aplicación web del proyecto Firebase `poke-vs-rocket-garypoui` y se habilitó la autenticación por correo. El primer despliegue creó la base en `nam5` al activar la API. Se borró esa base vacía con autorización y el archivo de Firebase ahora exige `southamerica-east1` al aprovisionar.
- El envío a Vercel por CLI usa la cuenta Hobby autenticada. Queda pendiente autorizar el vínculo automático entre Vercel y GitHub. La pantalla de acceso muestra Google cuando el proveedor y la variable correspondiente estén configurados.
- [Guía de despliegue](docs/DEPLOYMENT.md) · [Configuración de Firebase](docs/FIREBASE_SETUP.md).

## 2026-12-03 · Lanzamiento web y recompensa final de Kanto

- Se verificó Firestore Standard en `southamerica-east1`, se desplegaron las reglas y se habilitaron correo y Google. Vercel Hobby publicó la dirección permanente. Chromium confirmó victoria, respaldo y restauración desde dos perfiles, recarga sin conexión y apertura de OAuth en Google. WebKit abrió el tablero en un perfil de iPhone horizontal simulado.
- Zapdos se desbloquea al guardar la victoria final. Puede reemplazar a Bulbasaur, cuesta 110 de energía y solo puede haber uno activo. La regla del motor y el flujo de Pokédex tienen pruebas propias. El desbloqueo se deriva del progreso y funciona con guardados anteriores.
- Quedan pendientes el playtesting en dispositivos físicos, los sprites Pokémon autorizados y la vinculación automática de Vercel con GitHub.
- [Juego web](https://poke-vs-rocket.vercel.app/) · [Memoria](memories/009-lanzamiento-kanto.md).

## 2026-12-03 · Identidad visual de Kanto

- Nueva estación de campo en pixel art, panel de ruta con progreso y estados, fichas de equipo con tipos y Pokédex numerada. Se actualizaron la tienda, los premios, los iconos instalables y el contraste del HUD.
- El tablero combina senderos de arena y vegetación con superficies de acero en instalaciones Rocket. Agua, huerta y obstáculos conservan sus señales propias. La portada en WebP pesa 308 kB frente a 457 kB de la imagen anterior.
- Se revisaron capturas a 1440 × 900, 390 × 844 y 640 × 320. El caso de navegador ahora verifica el orden de la Pokédex, las etiquetas de tipo, el progreso y el retorno de foco. Pendientes los archivos autorizados de las especies.
- Pasaron 21 verificaciones de diseño y motor, 13 casos de navegador, la prueba offline y las dos de cuenta y reglas. También se verificó el despliegue táctil en Chromium y WebKit con perfil móvil simulado.
- [Especificación](specs/012-kanto-visual-identity/spec.md) · [Memoria y prompt](memories/010-identidad-visual-kanto.md).

## 2026-12-03 · Puente, vivero y repetidor de Kanto

- Tres portadas originales de pixel art y paletas para carriles, obstáculos y HUD. El render del puente usa las casillas de terreno del nivel para dibujar agua y madera.
- Al elegir una misión, el foco pasa a su título y vuelve a verse el briefing. Se revisaron los tres encuadres a 640 × 320 y se verificó que las cuatro portadas carguen sin conexión.
- Las portadas empaquetadas bajaron de 1,60 MB a 1,11 MB. Los sprites Pokémon autorizados siguen pendientes de entrega.
- Pasaron 21 verificaciones de diseño y motor, 14 pruebas de Chromium y una de caché offline. La auditoría de dependencias no reportó vulnerabilidades.
- [Especificación](specs/013-kanto-terrain-art/spec.md) · [Memoria y prompts](memories/011-escenarios-kanto.md).

### Verificación de la patrulla en GitHub Actions

- La prueba del repetidor observó dos fases distintas de la patrulla entre el entorno local y CI. El caso de navegador verifica el aviso visible de cambio de carril. El caso determinista del motor verifica el carril esperado y el estado de blindaje. [Memoria](memories/011-escenarios-kanto.md).

## 2026-12-03 · Señales de combate

- Se añadió sonido opcional para oleadas, compuertas, operativos, reserva, evolución y resultado. El ajuste del briefing y la pausa persiste en el navegador. Los avisos visuales se mantienen disponibles.
- El movimiento reducido usa efectos localizados. Chromium verificó el silencio inicial, la recarga de la preferencia y el silencio tras desactivar el audio en pausa. También pasaron compilación, motor, navegador y offline.
- [Diseño de audio](docs/AUDIO_DESIGN.md) · [Memoria](memories/012-senales-de-combate.md).

## 2026-12-03 · Bulbasaur, Ivysaur y Venusaur

- La línea completa se puede evolucionar durante el combate. Venusaur requiere 95 de energía y 22 segundos como Ivysaur. El HUD muestra la espera y la Pokédex presenta las etapas.
- Se verificaron las dos etapas por toque, el reinicio de la línea, la conservación de vida, el rechazo de saltos y ciclos, y la ruta de quince niveles con las estrategias existentes.
- [Sistema de evolución](docs/EVOLUTION_SYSTEM.md) · [Memoria](memories/013-linea-bulbasaur.md).

## 2026-12-03 · Inspección táctica

- Tocar un Pokémon desplegado muestra su especie, PS y alcance. La guía usa el alcance real, cambia con las evoluciones y deja libre la interacción con las casillas.
- Chromium comprobó que el alcance se amplía en Venusaur y que la indicación se oculta al pausar o cambiar de carta. Pasaron también simulación, compilación y offline.
- [Especificación](specs/016-tactical-range/spec.md) · [Memoria](memories/014-inspeccion-tactica.md).

## 2026-12-03 · Pausa y salida de misión

- Desde la pausa se puede confirmar la salida y volver al briefing de la misma misión. El intento se descarta y se informa si la batería se consumió al iniciar.
- Chromium verificó cancelación por teclado, continuación, salida por toque, recarga y una nueva partida con el progreso anterior intacto.
- [Especificación](specs/017-pause-exit/spec.md) · [Memoria](memories/015-pausa-y-salida.md).

## 2026-12-03 · Lapras y control de carril

- La victoria en Tramo inundado habilita a Lapras en la Pokédex. Cuesta 80 de energía y sus impactos frenan temporalmente al rival. El tablero marca el frío con un anillo celeste.
- El motor comprobó adquisición, costo, duración y bloqueo por blindaje. Chromium verificó la selección desde una partida guardada y el despliegue. El catálogo cuenta con siete unidades base y la progresión sigue usando las mismas marcas de victoria.
- Se aisló la prueba de notas de combate del dispositivo de audio de CI después de un timeout en Linux. La comprobación abarca activación, recarga, la primera oleada y silencio desde pausa.
- [Especificación](specs/018-kanto-lapras/spec.md) · [Memoria](memories/016-lapras.md).

### Compatibilidad de audio

- El control de sonido se muestra cuando el navegador ofrece Web Audio. La versión WebKit del entorno abrió el combate y mostró los avisos visuales sin esa capacidad.
- La prueba de eventos y notas se ejecuta contra el sintetizador de forma aislada. Playwright comprueba consentimiento, recarga, pausa y experiencia sin Web Audio sin avanzar un combate completo con el reloj simulado. [Memoria](memories/012-senales-de-combate.md).
- Una reproducción local mostró que Phaser también inicializaba audio al abrir el campo. El renderizador usa su modo sin audio y el sintetizador gestiona el único contexto de audio del combate. La prueba de preferencias verifica el control por teclado y usa un contexto simulado.

## 2026-12-04 · Emblemas y guía de campo de Kanto

- Dibujé nueve emblemas pixel art propios para las siete especies jugables y las etapas de Ivysaur y Venusaur. Comparten el mismo arte el briefing, la Pokédex, las cartas y el tablero.
- La Pokédex muestra PS, costo, recarga, alcance y generación según el catálogo de combate. Tiene filtro de disponibilidad y una guía desplegable con el costo y la espera de cada evolución.
- Pasaron TypeScript, 25 verificaciones de motor y preproducción, 19 casos de Chromium y la prueba offline con los siete retratos. Revisé la guía también en WebKit con un iPhone emulado y corregí el contraste del selector. Queda pendiente el lote de sprites de personajes con su permiso de publicación.
- [Especificación](specs/019-kanto-pokedex-field-guide/spec.md) · [Memoria](memories/017-guia-de-campo.md).

## 2026-12-04 · Evoluciones de Squirtle

- Squirtle puede llegar a Wartortle y Blastoise en batalla. Wartortle refuerza la posición y Blastoise suma un ataque de corto alcance. Las etapas conservan la proporción de PS, la casilla y el desbloqueo de la línea inicial.
- Incorporé dos emblemas geométricos. La guía de la Pokédex lee las rutas del catálogo y el HUD muestra un solo contador de evolución.
- Pasaron TypeScript, 26 verificaciones de motor y preproducción, 20 casos de Chromium y el escenario sin conexión. La prueba táctil de la primera misión comprobó las dos evoluciones y la indicación de alcance final. [Spec](specs/020-squirtle-evolutions/spec.md) · [Memoria](memories/018-evoluciones-squirtle.md).

## 2026-12-04 · Primer sprite de cuerpo completo

- Integré el Lapras alternativo de SpectrumStars. Su fotograma de perfil se muestra en la Pokédex, el equipo y el tablero, con su crédito y licencia en la Pokédex.
- Revisé WikiDex, Bulbagarden, Smogon y SpriteCollab para distinguir las hojas oficiales de los aportes comunitarios con permiso individual. SpriteCollab documenta la licencia CC BY-NC 4.0 de esta hoja.
- El sprite queda empaquetado para funcionar offline. Una prueba de respuesta 404 verificó que el juego puede continuar con el emblema si faltan los píxeles del recurso. [Spec](specs/021-pokemon-art-pipeline/spec.md) · [Memoria](memories/019-sprite-lapras.md).

## 2026-12-04 · Lapras animado en combate

- Lapras usa los cuatro fotogramas laterales de reposo de su hoja existente. El ciclo sigue los ticks del combate, se congela en pausa y usa la pose de referencia con movimiento reducido.
- Revisé los créditos de las otras diez formas jugables. Las hojas base de reposo identifican a CHUNSOFT con licencia sin especificar. La revisión de variantes queda en la memoria.
- Pasaron TypeScript, 26 verificaciones de motor y preproducción, y el build con el PNG en el precache. Chromium verificó el despliegue táctil, la animación, la pausa, el movimiento reducido y el emblema si falla la hoja. También pasó el escenario offline. [Especificación](specs/022-lapras-idle-animation/spec.md) · [Memoria](memories/020-lapras-animacion.md).
- En Linux, la comprobación del cambio de pose agotó el plazo de espera. La prueba ahora avanza el reloj simulado entre lecturas del tablero. [Primera ejecución en GitHub Actions](https://github.com/GaryPoui/Poke-Vs-Rocket/actions/runs/47389977681).

## 2026-12-04 · Sprites oficiales de Kanto

- Las siete especies jugables y sus cuatro evoluciones muestran los sprites oficiales en la Pokédex, el equipo y el tablero. Diez son de Rojo Fuego y Verde Hoja. Lapras usa la animación oficial de Blanco y Negro.
- El registro acredita a Nintendo / Game Freak, enlaza los archivos de Pokémon Database y documenta el permiso confirmado por el responsable del proyecto.
- Pasaron TypeScript, 26 verificaciones de motor y preproducción, 21 casos de navegador y una prueba offline que abre los once retratos. Revisé el tablero y la Pokédex a 640 × 320. [Especificación](specs/023-official-kanto-sprites/spec.md) · [Memoria](memories/021-sprites-oficiales-kanto.md).

## 2026-12-04 · Actualización con pestañas abiertas

- El service worker activa la edición actual cuando termina la descarga. La portada se revalida con conexión y se abre desde caché cuando no hay red. La actualización deja abierta la partida en curso.
- Reproduje la edición en espera en Chromium y verifiqué la corrección con dos pestañas, un recurso de la edición anterior, el sprite de Bulbasaur y una victoria guardada. Pasaron los dos escenarios offline. [Especificación](specs/024-pwa-refresh/spec.md) · [Memoria](memories/022-actualizacion-kanto.md).

## 2026-12-04 · Verificación de la publicación de Kanto

- Verifiqué la PWA publicada, el guardado de una victoria, la recarga sin conexión y la apertura del acceso de Google en Chromium. Pasaron TypeScript, 26 verificaciones de motor y diseño y los dos escenarios offline locales. [CI de la corrección](https://github.com/GaryPoui/Poke-Vs-Rocket/actions/runs/47395817054).
- El nuevo modo `--webkit` completó la primera misión por toque en un iPhone 13 emulado, guardó la victoria y reabrió el combate en modo sin conexión.
- La CLI rechazó el vínculo con GitHub. ADB no encontró un teléfono conectado. Dejé documentados el vínculo y la sesión de prueba en teléfonos físicos. [Publicación](docs/DEPLOYMENT.md) · [Pruebas](docs/TESTING_STRATEGY.md) · [Memoria](memories/023-validacion-publicacion-kanto.md).

## 2026-12-04 · Pantalla completa y animación del combate

- El tablero aprovecha el ancho disponible. El HUD reordena controles y lectura de energía, y el botón ⛶ activa pantalla completa o la vista ampliada del navegador.
- Los Pokémon reaccionan al atacar y el tablero muestra proyectiles, impactos, despliegues y energía producida. Nueve sprites originales distinguen a los agentes, operativos y vehículos del Equipo Rocket.
- Revisé los encuadres de escritorio y de 640 × 320. Chromium verificó pantalla completa nativa, vista ampliada, un proyectil salido de Bulbasaur frente al recluta y el aviso de +12 por Caterpie. [Especificación](specs/025-immersive-battle/spec.md) · [Memoria](memories/024-combate-pantalla-completa.md).

## 2026-12-04 · Kanto de borde a borde

- La portada llena el ancho y el alto disponibles. En escritorio amplio, la ruta y el equipo comparten la franja inferior. El control de pantalla completa está disponible antes de iniciar una misión y se conserva al volver a Kanto.
- El tablero ocupa la superficie entre el HUD y los controles. Al redimensionar, los sprites conservan su proporción y los carriles siguen alineados con las casillas.
- Los disparos eléctricos, el agua y el hielo tienen siluetas distintas. El avance del Equipo Rocket deja polvo en los carriles. Revisé capturas a 1920 × 998 y 640 × 320, las transiciones de vista y la apertura offline. [Especificación](specs/026-full-viewport/spec.md) · [Memoria](memories/025-kanto-de-borde-a-borde.md).

## 2026-12-04 · Roles eléctricos, tanques y combate cercano

- Pikachu se suma desde la primera misión como generador. Pasa de 12 de energía cada 7 segundos a 24 cada 6 al evolucionar a Raichu. Zapdos también genera energía y conserva su ataque.
- Caterpie y Metapod defienden el carril. Butterfree duerme al rival que lo golpea durante 3 segundos cuando tiene lista la habilidad, con 8 segundos de recarga. Squirtle y su línea golpean de cerca con un giro de caparazón.
- La Pokédex muestra costos, producción y sueño. Las tres etapas nuevas usan emblemas propios. Se verificaron la campaña de 15 misiones y las evoluciones con toque. [Especificación](specs/027-kanto-field-roles/spec.md) · [Memoria](memories/026-roles-de-campo.md).

## 2026-12-04 · Ajuste del sueño de Butterfree

- El sueño dura 2 segundos y la recarga, 10 segundos desde la activación. Al seleccionar a Butterfree, el HUD muestra la cuenta regresiva y la mantiene fija durante la pausa.
- La prueba de simulación comprobó el primer ataque después de despertar y la siguiente activación en el límite de recarga. Un jefe dormido retrasa su patrulla y anuncia su próximo cambio de carril una sola vez. Pasaron la campaña, 24 pruebas de navegador y las dos pruebas offline. [Especificación](specs/028-butterfree-sleep/spec.md) · [Memoria](memories/027-sueno-butterfree.md).
- La revisión móvil detectó 16 px de desbordamiento horizontal en WebKit a 844 × 390. El HUD ajusta el ancho de sus columnas y mantiene visible el botón de pausa. Verificado por toque a 640 × 320 y 740 × 360 en Chromium y a 844 × 390 en WebKit.

## 2026-12-05 · Piedra Trueno y Jolteon

- La victoria guardada en Túnel de servicio habilita la Piedra Trueno de forma permanente. El inventario de Oak y la Pokédex muestran su disponibilidad, incluso para victorias guardadas antes de este bloque.
- Eevee puede usarla tras 18 segundos en el tablero y por 90 de energía. Jolteon ataca con electricidad y genera 16 de energía cada 7 segundos. Usa un emblema propio.
- Se verificaron el bloqueo sin piedra, la reutilización en el mismo intento, la producción y la evolución offline desde un guardado anterior. La simulación completó las 15 misiones con el equipo inicial. [Especificación](specs/029-thunder-stone/spec.md) · [Memoria](memories/028-piedra-trueno.md).
