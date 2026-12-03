# Primer equipo Pokémon

## Historia

Como jugador quiero elegir Pokémon por sus funciones y conseguir un atacante alternativo después de ganar el puente.

## Requisitos

- El equipo inicial muestra nombre, tipos y número de Pokédex de Caterpie, Bulbasaur y Squirtle. El rol técnico se distingue del nombre de la especie.
- Al ganar Puente a contraluz, Pikachu se habilita mediante la victoria persistida. El jugador puede cambiar el atacante del equipo antes de iniciar otra misión.
- Bulbasaur conserva su evolución hacia Ivysaur en combate. Pikachu tiene ataques más frecuentes y alcance menor.
- La Pokédex inicial distingue especies disponibles y bloqueadas. Los marcadores visuales en esta etapa siguen siendo las fichas propias de campo.

## Verificación

El atacante bloqueado se rechaza al procesar su despliegue. Las pruebas en Chromium vuelven al menú después de ganar el puente, entran en la Pokédex y colocan a Pikachu en la misión siguiente.
