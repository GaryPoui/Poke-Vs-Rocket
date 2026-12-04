# Integración de sprites de Pokémon

Como jugador, quiero ver el mismo sprite de cuerpo completo en la Pokédex, la selección de equipo y el tablero cuando esté disponible.

- FR-001 Cada especie o etapa puede asociarse con un sprite transparente mediante un registro compartido por React y Phaser. Al evolucionar se usa el arte de la nueva etapa.
- FR-002 Un sprite ausente o cuya carga falla se sustituye por el emblema propio de esa etapa. La partida puede iniciarse y continuar.
- FR-003 Cada alta documenta titular o autor, origen, autorización de redistribución y atribución. La Pokédex muestra el crédito del recurso cuando corresponde.
- NFR-001 Los sprites registrados se incluyen con la compilación y el contenido offline. Las imágenes conservan sus proporciones y se ajustan a una casilla.

## Aceptación

Verificar que el sprite comunitario de Lapras aparece en la Pokédex con sus créditos, en la selección y en el tablero. Simular un recurso indisponible y verificar el emblema y los controles. Verificar que el sprite publicado se abre sin conexión.
