# Puente a contraluz

## Historias

- Como invitado, quiero ver qué misión puedo jugar y desbloquear la siguiente al vencer en Señal de auxilio.
- Como jugador, quiero un segundo tablero con presión por el centro y por los flancos, para cambiar mi despliegue.

## Requisitos y aceptación

- **FR-001**. Señal de auxilio está disponible en un perfil nuevo. Puente a contraluz muestra la condición de desbloqueo y no se inicia con una derrota.
- **FR-002**. Una victoria guardada en Señal de auxilio desbloquea la segunda misión. Recargar o perder después conserva ese avance.
- **FR-003**. El puente usa cruces de madera, casillas de agua no desplegables y corredores de flanco. Tanto el toque como el teclado informan qué casillas son agua. Un intento inválido conserva la energía.
- **FR-004**. El jugador puede reintentar la misión actual y volver a la selección. La primera victoria en cada nivel conserva su premio propio y los reintentos siguen la regla existente.
- **NFR-001**. Los perfiles existentes conservan sus victorias, recibos y saldo sin migrar el esquema. El flujo completo cabe en 640 × 320 horizontal.

## Alcance

Dos misiones jugables con los tres roles actuales. La recompensa de especie propuesta para la segunda misión se incorpora con el catálogo de especies y sus activos. El jefe y el tercer nivel tienen su propio bloque.
