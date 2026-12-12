# ML-KEM: acordar un secreto con alguien que nunca has visto

**Estándar:** FIPS 203, publicado por el NIST el 13 de agosto de 2024. Antes se llamaba *Kyber*.
**Variante que usa la página:** ML-KEM-768.

## Qué problema resuelve

Cuando tu navegador abre una página con candado, tu equipo y el servidor necesitan una clave secreta que solo conozcan ellos dos. Con esa clave cifran todo lo que se dicen después. El problema es que nunca se han visto y solo pueden hablar por internet, donde cualquiera puede escuchar.

ML-KEM resuelve justo eso: permite que los dos lados terminen con **el mismo secreto** sin que ese secreto viaje nunca por la red.

## Cómo funciona, en tres pasos

Piensa en una caja fuerte con un candado que se cierra sin llave pero solo se abre con llave.

1. **Generas tus claves.** Obtienes dos: una **clave pública**, que es como repartir copias del candado abierto, y una **clave secreta**, que es la única llave. La pública puedes enseñarla a cualquiera; la secreta nunca sale de tu equipo.
2. **La otra parte prepara una cápsula.** Elige un secreto al azar, lo mete en la caja y la cierra con tu candado. Esa caja cerrada es la **cápsula**, y te la envía.
3. **Abres la cápsula con tu clave secreta.** Ahora los dos tienen el mismo secreto. Lo que viajó por internet fue la clave pública y la cápsula, nunca el secreto.

Quien escuche la conversación ve el candado y la caja cerrada, pero no puede abrirla.

## Tamaños en ML-KEM-768

| Pieza | Tamaño | ¿Viaja por internet? |
|---|---|---|
| Clave pública | 1184 bytes | Sí |
| Clave secreta | 2400 bytes | No, se queda en tu equipo |
| Cápsula | 1088 bytes | Sí |
| Secreto compartido | 32 bytes | No, cada lado lo calcula |

Son bastante más grandes que las claves que se usan hoy con curvas elípticas (unas decenas de bytes), pero siguen siendo pequeñas para una conexión normal.

## Por qué resiste a las computadoras cuánticas

Los métodos actuales (RSA y curvas elípticas) se apoyan en problemas que una computadora cuántica grande podría resolver rápido con el algoritmo de Shor, conocido desde 1994.

ML-KEM se apoya en otro tipo de problema: encontrar un punto escondido en una **red de puntos** (en inglés, *lattice*) cuando a los datos se les ha sumado un poco de ruido al azar. En dos dimensiones es fácil, como muestra la figura de la página. En ML-KEM-768 la red tiene 768 dimensiones, y no se conoce ningún método, ni clásico ni cuántico, que lo resuelva en un tiempo razonable.

El "768" del nombre viene de ahí, y marca el nivel de seguridad: el NIST lo sitúa en su categoría 3, comparable a romper un cifrado AES de 192 bits.

## Qué pasa si alguien intercepta la cápsula

Si otra persona intenta abrir la cápsula con una clave secreta que no es la tuya, ML-KEM **no da error**: devuelve un secreto distinto, que parece azar y no sirve para nada. Así el intruso ni siquiera recibe una pista de que se equivocó. A esto se le llama *rechazo implícito*, y la demo lo muestra en el paso del intruso.

## Por qué el riesgo ya empezó

Las computadoras cuánticas capaces de romper el cifrado actual todavía no existen. Pero alguien puede **guardar hoy** el tráfico cifrado y descifrarlo dentro de unos años, cuando la tenga. Por eso conviene cambiar el intercambio de claves ahora, antes de que esas máquinas lleguen.

## Dónde se usa ya

ML-KEM ya se está incorporando a las conexiones seguras de internet. Lo habitual es combinarlo con el método clásico de curvas elípticas: esa combinación (llamada *híbrida*) protege aunque uno de los dos métodos fallara algún día.

## Qué no hace ML-KEM

- **No cifra los mensajes.** Solo acuerda el secreto; el cifrado de la conversación lo hace después otro algoritmo con ese secreto.
- **No dice quién eres.** Para comprobar que la clave pública es de quien dice ser se necesitan firmas digitales, como [ML-DSA](ml-dsa.md).

## Para saber más

- FIPS 203, texto oficial: <https://csrc.nist.gov/pubs/fips/203/final>
- Cómo lo usa la demo de la página: [demos.md](demos.md)
