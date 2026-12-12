# ML-DSA: demostrar que un mensaje es tuyo y que nadie lo cambió

**Estándar:** FIPS 204, publicado por el NIST el 13 de agosto de 2024. Antes se llamaba *Dilithium*.
**Variante que usa la página:** ML-DSA-65.

## Qué problema resuelve

Una firma digital cumple el papel de una firma en papel, pero es mucho más estricta. Responde dos preguntas a la vez:

- **¿Quién lo escribió?** Solo quien tiene la clave secreta pudo producir esa firma.
- **¿Alguien lo cambió?** Si se altera una sola letra del mensaje, la firma deja de ser válida.

## Cómo funciona, en tres pasos

1. **Firmas el mensaje con tu clave secreta.** El resultado es una firma, un bloque de datos que depende de cada carácter del mensaje y de tu clave secreta.
2. **Cualquiera la verifica con tu clave pública.** Quien recibe el mensaje, la firma y tu clave pública puede comprobar que encajan. No necesita tu clave secreta.
3. **Si alguien cambia el mensaje, la firma deja de ser válida.** Y no hay forma de fabricar una firma nueva que encaje sin tener tu clave secreta.

## Tamaños en ML-DSA-65

| Pieza | Tamaño | ¿Se comparte? |
|---|---|---|
| Clave pública | 1952 bytes | Sí |
| Clave secreta | 4032 bytes | No, nunca |
| Firma | 3309 bytes | Sí, junto al mensaje |

Como en ML-KEM, son tamaños mayores que los de las firmas actuales con curvas elípticas (unos 64 bytes), pero manejables.

## Por qué cambiar una sola letra lo arruina todo

La firma no protege "más o menos" el mensaje: protege exactamente esa secuencia de bytes. Antes de firmar, el mensaje pasa por una función de resumen de la familia SHA-3 que produce una huella; cambiar una letra cambia la huella por completo, y la firma ya no coincide.

La demo de la página lo muestra: firmas *"Transfiere 100 dólares a la cuenta de Ana el lunes."*, cambias una letra, y la verificación falla. Al restaurar el texto original, vuelve a ser válida.

## Firmar dos veces da firmas distintas

ML-DSA añade un poco de azar en cada firma. Si firmas el mismo mensaje dos veces, obtienes dos firmas diferentes, y las dos son válidas. Ese azar dificulta ciertos ataques físicos contra el equipo que firma; no cambia nada para quien verifica.

## Por qué resiste a las computadoras cuánticas

Igual que ML-KEM, ML-DSA se apoya en problemas de **redes de puntos** con ruido, para los que no se conoce ningún atajo cuántico. Las firmas actuales con RSA o curvas elípticas sí podrían falsificarse con una computadora cuántica grande.

El NIST sitúa ML-DSA-65 en su categoría 3 de seguridad, comparable a romper un cifrado AES de 192 bits.

## Dónde se usa

- **Actualizaciones de software:** el fabricante firma cada actualización; tu equipo comprueba la firma antes de instalarla.
- **Certificados de los sitios web:** el candado del navegador se apoya en firmas que dicen "esta clave pública pertenece a este sitio".
- **Documentos y contratos digitales:** para demostrar que no se alteraron después de firmarse.

## Qué no hace ML-DSA

- **No oculta el mensaje.** El mensaje firmado se puede leer; la firma solo garantiza quién lo escribió y que está intacto. Para ocultarlo hace falta cifrarlo, por ejemplo con un secreto acordado con [ML-KEM](ml-kem.md).
- **No garantiza que la clave pública sea de quien dice ser.** Eso lo resuelven los certificados, que son a su vez firmas de alguien de confianza.

## Para saber más

- FIPS 204, texto oficial: <https://csrc.nist.gov/pubs/fips/204/final>
- Cómo lo usa la demo de la página: [demos.md](demos.md)
