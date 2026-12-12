# Librerías que usa la página

Las demos no calculan la criptografía "a mano": usan una librería pública, revisada por expertos, que implementa los estándares oficiales. Para que la página funcione sin conexión, guardamos una copia de esa librería dentro del proyecto, en `js/vendor/`.

| Librería | Versión | Para qué sirve | De dónde salió | Fecha de descarga |
|---|---|---|---|---|
| `@noble/post-quantum` | 0.8.0 | ML-KEM (intercambio de clave) y ML-DSA (firma digital) | Registro oficial de npm: <https://www.npmjs.com/package/@noble/post-quantum> | 12 de diciembre de 2026 |
| `@noble/hashes` | 2.5.0 | Funciones de resumen (SHA-3) que los dos algoritmos usan por dentro | Registro oficial de npm: <https://www.npmjs.com/package/@noble/hashes> | 12 de diciembre de 2026 |

Las dos tienen licencia MIT, que permite usarlas y copiarlas libremente citando a su autor.

## Cómo sabemos que la copia es la original

npm publica, junto a cada paquete, una huella digital (un hash SHA-512). Al descargar los paquetes calculamos esa huella sobre el archivo recibido y la comparamos con la publicada: coincidieron en los dos casos. Si alguien hubiera alterado un solo byte, la huella sería distinta.
