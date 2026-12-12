# QuantumShield

Página web estática que explica, en lenguaje claro, los dos nuevos estándares de criptografía post-cuántica del NIST. Incluye dos demos interactivas que se ejecutan por completo en el navegador.

- **ML-KEM** (FIPS 203, antes conocido como *Kyber*): sirve para que dos partes acuerden una clave secreta compartida.
- **ML-DSA** (FIPS 204, antes conocido como *Dilithium*): sirve para crear firmas digitales.

## Demos

1. **Intercambio de clave (ML-KEM-768).** El visitante genera un par de claves. Después ve cómo la otra parte encapsula un secreto con la clave pública y cómo ambos lados terminan con el mismo secreto compartido.
2. **Firma digital (ML-DSA-65).** El visitante escribe un mensaje, lo firma y verifica la firma. Luego cambia una sola letra del mensaje y comprueba que la firma ya no es válida.
3. **Animación interactiva (opcional).** Una escena en píxeles, paso a paso: Kyber (ML-KEM) esconde un secreto en un cofre, Dilithium (ML-DSA) sella un mensaje y un villano cuántico intenta abrir el cofre y falsificar el sello. Cada paso ejecuta la misma librería que las demos. Su código solo se descarga al pulsar el botón «Animación interactiva».

Toda la criptografía se ejecuta en el navegador. No se envía nada a ningún servidor, y una vez cargada, la página funciona sin conexión.

## Algoritmos y librería

| Algoritmo | Estándar | Parámetro usado | Uso en la página |
|---|---|---|---|
| ML-KEM | [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) | ML-KEM-768 | Demo de intercambio de clave |
| ML-DSA | [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) | ML-DSA-65 | Demo de firma digital |

La implementación proviene de [`@noble/post-quantum`](https://github.com/paulmillr/noble-post-quantum) (licencia MIT), una librería en JavaScript puro, auditada y sin dependencias nativas. Se sirve desde una copia local en `js/vendor/` (no desde un CDN), para que las demos funcionen sin servicios externos.

| Paquete | Versión | Fuente | Descargado | Licencia |
|---|---|---|---|---|
| [`@noble/post-quantum`](https://www.npmjs.com/package/@noble/post-quantum) | 0.8.0 | registro de npm (registry.npmjs.org) | 2026-12-12 | MIT |
| [`@noble/hashes`](https://www.npmjs.com/package/@noble/hashes) | 2.5.0 | registro de npm (registry.npmjs.org) | 2026-12-12 | MIT |

La integridad de cada paquete se comprobó con el hash `dist.integrity` publicado en npm. Los detalles de qué archivos se copiaron están en [`js/vendor/README.md`](js/vendor/README.md) y en [`docs/librerias.md`](docs/librerias.md).

API usada (v0.8.0):

```js
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';

// ML-KEM
const { publicKey, secretKey } = ml_kem768.keygen();
const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
const recovered = ml_kem768.decapsulate(cipherText, secretKey);

// ML-DSA
const keys = ml_dsa65.keygen();
const sig = ml_dsa65.sign(msg, keys.secretKey);
const ok = ml_dsa65.verify(sig, msg, keys.publicKey);
```

## Documentación

Explicaciones en lenguaje claro, en la carpeta [`docs/`](docs/):

- [`ml-kem.md`](docs/ml-kem.md): qué es ML-KEM, cómo acuerda un secreto y por qué resiste a las computadoras cuánticas.
- [`ml-dsa.md`](docs/ml-dsa.md): qué es ML-DSA, qué garantiza una firma y por qué cambiar una letra la invalida.
- [`demos.md`](docs/demos.md): qué hace cada botón de las demos y qué función de la librería llama.
- [`librerias.md`](docs/librerias.md): qué librerías se usan, en qué versión, de dónde salieron y cómo se comprobó su integridad.

## Abrirlo localmente

La página usa módulos de JavaScript (`type="module"`). Los navegadores no los cargan si abres `index.html` con doble clic (`file://`), así que hay que servir la carpeta con un servidor local cualquiera:

```bash
cd quantumshield-web
python3 -m http.server 8000
```

Después abre <http://localhost:8000> en el navegador.

## Estructura

```
quantumshield-web/
├── index.html          Página principal
├── favicon.svg         Ícono de la pestaña
├── css/
│   ├── styles.css      Estilos, movimiento e interacción
│   └── fonts/          Fuentes locales (licencia OFL)
├── js/
│   ├── theme.js        Botón para alternar modo oscuro y diurno
│   ├── lattice.js      Red de puntos de fondo (canvas)
│   ├── main.js         Aparición al hacer scroll y tarjetas 3D
│   ├── demo-kem.js     Demo de intercambio de clave (ML-KEM-768)
│   ├── demo-dsa.js     Demo de firma digital (ML-DSA-65)
│   ├── bytes.js        Cómo se muestran claves, cápsulas y firmas
│   ├── animacion.js    Botón que carga la animación interactiva
│   ├── escena/         Animación interactiva: sprites y escena (se carga al pulsar el botón)
│   └── vendor/         Copia local de @noble/post-quantum y @noble/hashes
├── docs/               Explicaciones para público no técnico
└── README.md
```

## Modo oscuro y diurno

- El modo oscuro es el predeterminado. Si el sistema pide modo claro (`prefers-color-scheme: light`), la página abre en modo diurno.
- El botón de arriba a la derecha alterna entre los dos y guarda la elección en el navegador (`localStorage`). Si el navegador no permite guardarla, el cambio vale solo para esa visita.
- Todos los colores están en variables CSS en `:root`; cambiar de tema solo cambia esas variables. El texto cumple contraste AAA (7:1 o más) en los dos modos.

## Movimiento y accesibilidad

- La red de fondo reacciona al mouse y al tacto, y se detiene cuando no hay nada que mover o la pestaña no está visible.
- En escritorio, las demos modifican la red: generar claves la reacomoda y cambiar una letra del mensaje firmado rompe un tramo de líneas. En el celular las demos funcionan igual, sin modificar la red.
- Con la opción del sistema «reducir movimiento» activada, la página queda estática y todo el contenido es visible desde el principio.
- La animación interactiva solo se mueve durante la transición de cada paso, y solo cuando se pulsa «Siguiente paso». Con «reducir movimiento», cada paso se dibuja directamente en su estado final.

## Enlaces oficiales

- FIPS 203, *Module-Lattice-Based Key-Encapsulation Mechanism Standard*: <https://csrc.nist.gov/pubs/fips/203/final> ([PDF](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf))
- FIPS 204, *Module-Lattice-Based Digital Signature Standard*: <https://csrc.nist.gov/pubs/fips/204/final> ([PDF](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf))
- Proyecto de criptografía post-cuántica del NIST: <https://csrc.nist.gov/projects/post-quantum-cryptography>

## Aviso

Este proyecto es educativo. Las claves que genera la página son de demostración y no deben usarse para proteger información real.
