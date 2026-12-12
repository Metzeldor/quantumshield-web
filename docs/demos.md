# Cómo usan las demos ML-KEM y ML-DSA

Las dos demos de la página ejecutan los algoritmos de verdad, en tu navegador, con la librería [`@noble/post-quantum`](librerias.md) versión 0.8.0. No hay simulaciones ni resultados preparados de antemano: cada clave, cápsula y firma se calcula en el momento en que pulsas el botón.

## Lo que vale para las dos demos

- **Todo ocurre en tu equipo.** La página no envía nada a ningún servidor. Una vez cargada, funciona sin conexión.
- **El "servidor" de la demo también eres tú.** En la demo de ML-KEM, los dos lados de la conversación se calculan en la misma página para que puedas verlos juntos.
- **Las claves son de usar y tirar.** Se guardan solo en la memoria de la pestaña y desaparecen al recargar o cerrar la página. No uses estas claves para proteger información real.
- **La clave secreta nunca se muestra.** La página solo indica su tamaño.
- **Los cuadros grises son los bytes.** Cada cuadro representa un byte de la clave, cápsula o firma: más claro cuanto mayor es su valor. Están en gris neutro a propósito, para que cualquier cambio se note. Debajo de cada uno puedes ver los mismos bytes en hexadecimal.

## Demo de ML-KEM: acordar un secreto con el servidor

Usa ML-KEM-768. Cada botón llama a una función de la librería:

| Botón | Qué hace la librería | Qué ves |
|---|---|---|
| **Generar mis claves** | `ml_kem768.keygen()` crea tu clave pública y tu clave secreta | La clave pública (1184 bytes) en cuadros y en hexadecimal, y el tamaño de la secreta (2400 bytes) |
| **Preparar la cápsula** | `ml_kem768.encapsulate(clavePública)`: el "servidor" elige un secreto al azar y lo encierra en una cápsula | La cápsula (1088 bytes) que viajaría por internet |
| **Abrir la cápsula** | `ml_kem768.decapsulate(cápsula, claveSecreta)` recupera el secreto | Los dos secretos de 32 bytes, uno encima del otro: coinciden byte a byte |
| **Abrir la cápsula con otra clave** | Se genera un par de claves de un intruso y se usa su clave secreta para abrir la misma cápsula | Un secreto completamente distinto: normalmente los 32 bytes son diferentes |

Si vuelves a generar las claves, los pasos siguientes se reinician, porque una cápsula solo se puede abrir con la clave secreta que corresponde a la clave pública con que se cerró.

El paso del intruso muestra el *rechazo implícito* de ML-KEM: abrir la cápsula con la clave equivocada no da error, sino un secreto inútil. Más detalles en [ml-kem.md](ml-kem.md).

## Demo de ML-DSA: firmar un mensaje y cambiar una letra

Usa ML-DSA-65. El mensaje de ejemplo es *"Transfiere 100 dólares a la cuenta de Ana el lunes."*, pero puedes escribir el que quieras.

| Botón | Qué hace la librería | Qué ves |
|---|---|---|
| **Firmar mensaje** | La primera vez, `ml_dsa65.keygen()` crea tu par de claves. Después, `ml_dsa65.sign(mensaje, claveSecreta)` firma el texto | La firma (3309 bytes) y el tamaño de tu clave pública (1952 bytes) |
| **Verificar firma** | `ml_dsa65.verify(firma, mensaje, clavePública)` responde sí o no | El mensaje firmado y el actual, uno sobre otro, y el resultado: firma válida |
| **Cambiar una letra** | Cambia al azar una letra del mensaje por otra y vuelve a verificar | La letra cambiada, resaltada, su posición, y el resultado: firma no válida |
| **Restaurar el mensaje** | Devuelve el texto firmado y vuelve a verificar | De nuevo, firma válida |

Después de verificar, cualquier cambio que escribas a mano en el mensaje se verifica al momento. Así puedes comprobar que hasta un espacio o una tilde rompen la firma.

Las claves se generan una sola vez por visita: si pulsas **Firmar de nuevo**, se usa la misma clave secreta. Aun así, la firma nueva es distinta de la anterior, porque ML-DSA añade azar en cada firma. Más detalles en [ml-dsa.md](ml-dsa.md).

## La red de puntos de fondo

La red que reacciona al cursor es decoración: no forma parte de la criptografía y no influye en ningún resultado. En pantallas de escritorio, las demos le envían avisos para hacer visible lo que pasa:

- **Al generar las claves de ML-KEM**, la red se reacomoda. Su inclinación y separación salen de los tres primeros bytes de tu clave pública, así que cada clave dibuja una red distinta.
- **Al verificar una firma de ML-DSA**, aparece una cadena de líneas junto a la explicación de la firma. Si el mensaje cambia, la cadena se rompe y sus extremos se marcan en un tono rojizo; al restaurarlo, se vuelve a unir.

En el celular, o con la opción del sistema "reducir movimiento" activada, las demos funcionan exactamente igual, sin modificar la red.

## La animación interactiva

Es una escena opcional al final de la página. Su código solo se descarga al pulsar el botón **Animación interactiva**. Los personajes son de este proyecto y están dibujados con código, píxel a píxel, con una paleta de tres tonos por material. Tienen cuadros de animación para caminar y para lanzar su poder, que solo se usan durante la transición de cada paso; con la opción "reducir movimiento", cada paso se dibuja directamente en su estado final. Cada vez que pulsas **Siguiente paso**, se ejecuta de verdad la parte de la librería que corresponde:

| Paso | Qué se ve | Qué se ejecuta |
|---|---|---|
| 1 | Kyber recibe una llave dorada y una plateada | `ml_kem768.keygen()`: clave pública de 1184 bytes y secreta de 2400 |
| 2 | Una gema baja al cofre y la llave dorada lo cierra | `ml_kem768.encapsulate(clavePública)`: secreto de 32 bytes y cápsula de 1088 |
| 3 | Dilithium sella un pergamino | `ml_dsa65.keygen()`, `ml_dsa65.sign(…)` y `ml_dsa65.verify(…)`: firma de 3309 bytes, válida |
| 4 | El villano cambia una letra y el sello se rompe; su rayo no abre el cofre | `ml_dsa65.verify(…)` con el mensaje alterado: no válida. `ml_kem768.decapsulate(…)` con la clave secreta del villano: secreto distinto |
| 5 | Kyber camina hasta el cofre, la llave plateada lo abre y la gema sube | `ml_kem768.decapsulate(cápsula, claveSecreta)`: el secreto coincide |

En internet, quien encapsula es la otra parte de la conexión. En la escena, Kyber hace los dos papeles para que la historia quepa en una pantalla.

## Dónde está el código

- `js/demo-kem.js`: demo de ML-KEM
- `js/demo-dsa.js`: demo de ML-DSA
- `js/bytes.js`: cómo se dibujan los bytes y se comparan los secretos
- `js/animacion.js` y `js/escena/`: la animación interactiva
- `js/vendor/`: copia local de la librería, con su licencia
