# Librerías incluidas

Copias locales, sin modificar, de los archivos que necesitan ML-KEM y ML-DSA. Se cargan con el *import map* de `index.html`, así que la página no depende de ningún CDN.

| Carpeta | Paquete npm | Versión | Descargado | Licencia |
|---|---|---|---|---|
| `noble-post-quantum/` | `@noble/post-quantum` | 0.8.0 | 2026-12-12 | MIT |
| `noble-hashes/` | `@noble/hashes` | 2.5.0 | 2026-12-12 | MIT |

Los paquetes se descargaron del registro de npm y su hash coincidió con el campo `dist.integrity` publicado allí. Solo se copiaron los archivos que importan `ml-kem.js` y `ml-dsa.js`:

- `noble-post-quantum/`: `ml-kem.js`, `ml-dsa.js`, `utils.js`
- `noble-hashes/`: `sha3.js`, `utils.js`

Para actualizar, descarga la nueva versión de cada paquete, verifica su integridad y reemplaza estos archivos.
