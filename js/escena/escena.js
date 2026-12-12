// Animación interactiva: escena pixelada con Kyber (ML-KEM) y Dilithium (ML-DSA).
// Se carga solo al pulsar el botón «Animación interactiva» (ver js/animacion.js).
// Cada paso llama a la librería real de js/vendor/ (@noble/post-quantum 0.8.0).
// - El canvas mide 160 × 90 píxeles lógicos y el CSS lo amplía sin suavizar.
// - Solo se anima durante la transición de cada paso; después, el dibujo queda quieto.
// - Con movimiento reducido, cada paso se dibuja directamente en su estado final.
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { SPRITES, PALETA } from "./sprites.js";

const W = 160;
const H = 90;
const SUELO = 72;
const TOTAL = 5;
const MENSAJE = "El secreto es para Kyber.";
// El villano cambia una sola letra: la «b» de Kyber por una «d»
const POS_CAMBIO = MENSAJE.lastIndexOf("b");
const ALTERADO = MENSAJE.slice(0, POS_CAMBIO) + "d" + MENSAJE.slice(POS_CAMBIO + 1);

const DURACION = [0, 900, 1600, 1400, 1800, 2600];
// Cuadros de caminar y de flotar: el cuadro cambia cada CUADRO_MS milisegundos
const CUADRO_MS = 110;
const CAMINAR = ["kyberPaso1", "kyberPaso2", "kyberPaso3", "kyberPaso2"];
const FLOTAR = ["villano", "villanoFlota2"];

const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const enc = new TextEncoder();

// ---------- Utilidades ----------

const hex = (bytes, n = 8) =>
  Array.from(bytes.slice(0, n), (b) => b.toString(16).padStart(2, "0")).join(" ");

function distintos(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

const facil = (t) => 1 - (1 - t) ** 3;
// Progreso de un tramo [a, b] dentro de la transición, de 0 a 1
const lineal = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const tramo = (p, a, b) => facil(lineal(p, a, b));
// Cuadro de un ciclo según el tiempo
const ciclo = (cuadros, ahora, ms = CUADRO_MS) => cuadros[Math.floor(ahora / ms) % cuadros.length];
// Lanzar el poder dentro del tramo [a, b]: primero el brazo al frente, luego en alto
const lanza = (nombre, p, a, b) =>
  p < a || p > b ? null : nombre + (p < a + (b - a) * 0.3 ? "Lanza1" : "Lanza2");
const mezcla = (a, b, t) => Math.round(a + (b - a) * t);

function el(tag, texto, clase) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

// ---------- Dibujo ----------

// Cada sprite se dibuja una vez en un canvas pequeño y después solo se copia.
// Con espejo, se dibuja reflejado: los personajes miran a la derecha en sprites.js.
function prerender(nombre, espejo = false) {
  const filas = SPRITES[nombre];
  const ancho = filas[0].length;
  const c = document.createElement("canvas");
  c.width = ancho;
  c.height = filas.length;
  const x = c.getContext("2d");
  filas.forEach((fila, j) => {
    for (let i = 0; i < ancho; i++) {
      const ch = fila[i];
      if (ch === ".") continue;
      x.fillStyle = PALETA[ch];
      x.fillRect(espejo ? ancho - 1 - i : i, j, 1, 1);
    }
  });
  return c;
}

// Fondo: cielo nocturno en franjas, estrellas fijas y suelo de piedra
function fondo() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  const franjas = ["#0B0D26", "#0E1130", "#12163A", "#171C45"];
  franjas.forEach((color, i) => {
    x.fillStyle = color;
    x.fillRect(0, Math.round((i * SUELO) / franjas.length), W, Math.ceil(SUELO / franjas.length));
  });
  // Estrellas en posiciones fijas (generador pseudoaleatorio con semilla)
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 38; i++) {
    x.fillStyle = i % 5 === 0 ? "#F2D43D" : "#C9CDE3";
    x.fillRect(Math.floor(azar() * W), Math.floor(azar() * (SUELO - 20)), 1, 1);
  }
  // Luna creciente con sombra y un cráter
  x.fillStyle = "#E6E8F2";
  x.fillRect(138, 8, 6, 6);
  x.fillRect(137, 9, 8, 4);
  x.fillStyle = "#B9BDD6";
  x.fillRect(138, 11, 1, 1);
  x.fillRect(139, 12, 2, 1);
  x.fillStyle = "#0B0D26";
  x.fillRect(141, 8, 3, 3);
  x.fillRect(142, 11, 2, 1);
  // Suelo de piedra: borde iluminado, juntas y piedras sueltas
  x.fillStyle = "#2A2F55";
  x.fillRect(0, SUELO, W, H - SUELO);
  x.fillStyle = "#3D4478";
  x.fillRect(0, SUELO, W, 1);
  x.fillStyle = "#1E2244";
  x.fillRect(0, SUELO + 1, W, 1);
  for (let i = 0; i < W; i += 8) {
    const d = ((i / 8) % 2) * 4;
    x.fillStyle = "#353B6B";
    x.fillRect(i + d, SUELO + 4, 5, 1);
    x.fillStyle = "#1E2244";
    x.fillRect(i + d + 5, SUELO + 4, 1, 3);
    x.fillRect(i + d + 1, SUELO + 10, 4, 1);
  }
  return c;
}

// ---------- Escena ----------

export function iniciar(raiz) {
  const canvas = raiz.querySelector("#anim-canvas");
  const ctx = canvas.getContext("2d");
  const botonSiguiente = raiz.querySelector("#anim-next");
  const indicador = raiz.querySelector("#anim-paso");
  const narracion = raiz.querySelector("#anim-narracion");

  const img = {};
  const reflejo = {};
  for (const nombre of Object.keys(SPRITES)) {
    img[nombre] = prerender(nombre);
    reflejo[nombre] = prerender(nombre, true);
  }
  const cielo = fondo();

  const estado = { paso: 0, p: 1, inicio: 0, raf: 0, datos: {} };

  function dibujar(nombre, x, y, alfa = 1, espejo = false) {
    if (alfa <= 0) return;
    ctx.globalAlpha = alfa;
    ctx.drawImage((espejo ? reflejo : img)[nombre], Math.round(x), Math.round(y));
    ctx.globalAlpha = 1;
  }

  function destello(x, y, t) {
    const on = Math.floor(t / 120) % 2 === 0;
    ctx.fillStyle = on ? PALETA.w : PALETA.y;
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.fillRect(x - 1, y, 3, 1);
  }

  function rayo(x0, y0, x1, y1, t) {
    ctx.fillStyle = Math.floor(t / 60) % 2 ? PALETA.e : PALETA.w;
    const pasos = 12;
    for (let i = 0; i <= pasos; i++) {
      const k = i / pasos;
      const zig = i % 2 ? 2 : -2;
      ctx.fillRect(mezcla(x0, x1, k) + zig, mezcla(y0, y1, k), 1, 1);
    }
  }

  function render(ahora) {
    const s = estado.paso;
    const p = estado.p;
    const animando = p < 1;
    const vaiven = animando ? Math.round(Math.sin(ahora / 160)) : 0;

    ctx.drawImage(cielo, 0, 0);

    // Kyber: en el paso 5 camina hasta el cofre y vuelve, de espaldas al cofre
    let xKyber = 14;
    let kyber = "kyber";
    let kyberEspejo = false;
    let yKyber = SUELO - 20 + vaiven;
    if (s === 5 && animando && (p < 0.2 || p > 0.78)) {
      const vuelve = p > 0.78;
      xKyber = vuelve ? mezcla(36, 14, lineal(p, 0.78, 1)) : mezcla(14, 36, lineal(p, 0, 0.2));
      kyber = ciclo(CAMINAR, ahora);
      kyberEspejo = vuelve;
      yKyber = SUELO - 20;
    } else if (s === 5 && animando) {
      xKyber = 36;
    }
    // Kyber lanza el poder al recibir las llaves, al cerrar el cofre y al enviar la llave secreta
    const lanzaKyber = !animando
      ? null
      : s === 1
        ? lanza("kyber", p, 0, 0.7)
        : s === 2
          ? lanza("kyber", p, 0, 0.4)
          : s === 5
            ? lanza("kyber", p, 0.2, 0.42)
            : null;
    if (lanzaKyber) kyber = lanzaKyber;
    // Dilithium lanza el poder mientras cae el sello
    const dilithium = (s === 3 && animando && lanza("dilithium", p, 0.3, 0.8)) || "dilithium";

    // Personajes: miden 16 × 20; Dilithium se refleja para mirar al centro
    dibujar(kyber, xKyber, yKyber, 1, kyberEspejo);
    dibujar(dilithium, 130, SUELO - 20 - vaiven, 1, true);
    // El destello de la mano en alto parpadea
    if (kyber === "kyberLanza2") destello(xKyber + 14, yKyber + 4, ahora);
    if (dilithium === "dilithiumLanza2") destello(131, SUELO - 17 - vaiven, ahora);

    // Llaves de Kyber (desde el paso 1)
    let llaveEnCofre = null;
    if (s >= 1) {
      const aparece = s === 1 ? tramo(p, 0, 0.7) : 1;
      const yLlave = mezcla(SUELO - 26, SUELO - 40, aparece);
      // Paso 2: la llave pública va al cofre, lo cierra y vuelve
      let xPub = 4;
      let yPub = yLlave;
      if (s === 2) {
        const ida = tramo(p, 0.05, 0.4);
        const vuelta = tramo(p, 0.6, 0.95);
        xPub = mezcla(mezcla(4, 60, ida), 4, vuelta);
        yPub = mezcla(mezcla(yLlave, SUELO - 18, ida), yLlave, vuelta);
      }
      dibujar("llavePublica", xPub, yPub, aparece);
      // Paso 5: la llave secreta va al cofre y se queda en la cerradura
      // (se dibuja después del cofre, para que se vea delante)
      if (s === 5) {
        const ida = tramo(p, 0.22, 0.42);
        llaveEnCofre = [mezcla(24, 57, ida), mezcla(yLlave, SUELO - 9, ida)];
      } else {
        dibujar("llaveSecreta", 24, yLlave, aparece);
      }
      if (s === 1 && animando) {
        destello(8, SUELO - 44, ahora);
        destello(30, SUELO - 43, ahora + 200);
      }
    }

    // Cofre: abierto al principio, se cierra en el paso 2 y se abre en el 5
    let abierto;
    if (s < 2) abierto = 1;
    else if (s === 2) abierto = 1 - tramo(p, 0.55, 0.85);
    else if (s < 5) abierto = 0;
    else abierto = tramo(p, 0.42, 0.55);
    const xCofre = 58;
    const yCuerpo = SUELO - 7;

    // Gema (secreto): baja al cofre en el paso 2; sube en el paso 5
    if (s === 2 && p < 0.7) {
      const sale = tramo(p, 0, 0.15);
      const baja = tramo(p, 0.2, 0.6);
      dibujar("gema", mezcla(26, 63, baja), mezcla(SUELO - 22, yCuerpo - 2, baja), sale);
    }
    if (s === 5 && p > 0.5) {
      const sube = tramo(p, 0.5, 0.75);
      dibujar("gema", 63, mezcla(yCuerpo - 2, SUELO - 30, sube));
      if (p > 0.8) dibujar("bien", 70, SUELO - 32);
      if (animando) destello(61, SUELO - 33, ahora);
    }

    dibujar("cofre", xCofre, yCuerpo);
    if (abierto > 0) {
      ctx.fillStyle = PALETA.k;
      ctx.fillRect(xCofre + 1, yCuerpo, 14, 1);
    }
    dibujar("tapa", xCofre, yCuerpo - 4 - Math.round(6 * abierto));
    if (llaveEnCofre) dibujar("llaveSecreta", llaveEnCofre[0], llaveEnCofre[1]);

    // Pergamino y sello de Dilithium (desde el paso 3)
    if (s >= 3) {
      const aparece = s === 3 ? tramo(p, 0, 0.4) : 1;
      const xPerg = 112;
      const yPerg = SUELO - 30;
      dibujar("pergamino", xPerg, yPerg, aparece);
      const sellado = s === 3 ? tramo(p, 0.45, 0.75) : 1;
      const roto = s >= 4 && (s > 4 || p > 0.5);
      if (sellado > 0) {
        const ySello = mezcla(yPerg - 10, yPerg + 4, sellado);
        dibujar(roto ? "selloRoto" : "sello", xPerg + 6, ySello);
      }
      if (s === 3 && p > 0.8) dibujar("bien", xPerg + 3, yPerg - 9);
      // La letra cambiada: un píxel rojo en la última línea del pergamino
      if (s >= 4 && (s > 4 || p > 0.35)) {
        ctx.fillStyle = PALETA.r;
        ctx.fillRect(xPerg + 5, yPerg + 6, 2, 1);
      }
      if (roto) dibujar("mal", xPerg + 3, yPerg - 9);
    }

    // Villano cuántico: entra en el paso 4 y huye en el 5
    if (s >= 4) {
      let xV = 94;
      let yV = 16;
      let alfa = 1;
      if (s === 4) {
        const entra = tramo(p, 0, 0.3);
        const alCofre = tramo(p, 0.6, 0.75);
        const regresa = tramo(p, 0.9, 1);
        xV = mezcla(mezcla(mezcla(166, 108, entra), 64, alCofre), 94, regresa);
        yV = mezcla(mezcla(mezcla(-14, 18, entra), 30, alCofre), 16, regresa);
        // Chispas sobre el pergamino y rayo contra el cofre, que rebota
        if (p > 0.3 && p < 0.5) rayo(xV + 8, yV + 12, 117, SUELO - 24, ahora);
        if (p > 0.75 && p < 0.9) rayo(xV + 8, yV + 12, xCofre + 8, yCuerpo - 3, ahora);
      } else {
        alfa = 1 - tramo(p, 0, 0.35);
        xV = mezcla(94, 170, tramo(p, 0, 0.35));
      }
      const lanzando = s === 4 && ((p > 0.28 && p < 0.5) || (p > 0.73 && p < 0.9));
      const villano = !animando ? "villano" : lanzando ? "villanoLanza" : ciclo(FLOTAR, ahora, 180);
      dibujar(villano, xV, yV + (animando ? vaiven : 0), alfa);
      if (animando && alfa > 0) {
        // Parpadeo «cuántico» alrededor del villano
        ctx.fillStyle = PALETA.e;
        const f = Math.floor(ahora / 90);
        ctx.fillRect(xV + ((f * 5) % 16), yV - 2, 1, 1);
        ctx.fillRect(xV + ((f * 3 + 7) % 16), yV + 17, 1, 1);
      }
    }
  }

  // ---------- Bucle: solo mientras dura la transición ----------

  function fotograma(ahora) {
    estado.raf = 0;
    if (!estado.inicio) estado.inicio = ahora;
    const dur = DURACION[estado.paso] || 1;
    estado.p = Math.min(1, (ahora - estado.inicio) / dur);
    render(ahora);
    if (estado.p < 1) estado.raf = requestAnimationFrame(fotograma);
  }

  function animar() {
    if (estado.raf) cancelAnimationFrame(estado.raf);
    estado.raf = 0;
    if (mqReduce.matches || document.hidden) {
      estado.p = 1;
      render(0);
      return;
    }
    estado.p = 0;
    estado.inicio = 0;
    estado.raf = requestAnimationFrame(fotograma);
  }

  // Pestaña oculta a mitad de una transición: se salta al estado final
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && estado.raf) {
      cancelAnimationFrame(estado.raf);
      estado.raf = 0;
      estado.p = 1;
      render(0);
    }
  });
  mqReduce.addEventListener("change", () => {
    if (mqReduce.matches && estado.raf) {
      cancelAnimationFrame(estado.raf);
      estado.raf = 0;
      estado.p = 1;
      render(0);
    }
  });

  // ---------- Narración ----------

  function narrar(titulo, partes, descripcion) {
    indicador.textContent = titulo;
    narracion.replaceChildren(...partes);
    canvas.setAttribute("aria-label", descripcion);
  }

  function linea(...hijos) {
    const p = el("p");
    for (const h of hijos) p.append(typeof h === "string" ? document.createTextNode(h) : h);
    return p;
  }
  const bytes = (b) => el("span", hex(b) + " …", "anim__bytes");
  const mensajeMarcado = (texto, pos) => {
    const s = el("span", undefined, "anim__msg");
    s.append(texto.slice(0, pos), el("mark", texto[pos], "char-diff"), texto.slice(pos + 1));
    return s;
  };

  // ---------- Pasos: cada uno ejecuta la criptografía real ----------

  const pasos = [
    function intro() {
      estado.datos = {};
      narrar(
        "Antes de empezar",
        [
          linea("Kyber guarda secretos en un cofre y Dilithium sella mensajes. Un villano cuántico va a intentar abrir el cofre y falsificar el sello."),
          linea("Pulsa «Siguiente paso». Cada paso ejecuta ML-KEM o ML-DSA de verdad, en tu navegador."),
        ],
        "Escena pixelada de noche: Kyber, con túnica azul, a la izquierda; un cofre abierto en el centro; Dilithium, con túnica verde, a la derecha."
      );
    },
    function generarClaves() {
      const claves = ml_kem768.keygen();
      estado.datos.kem = claves;
      narrar(
        `Paso 1 de ${TOTAL}: Kyber genera sus claves`,
        [
          linea("Con ML-KEM-768, Kyber obtiene una llave dorada, la clave pública, de ", String(claves.publicKey.length), " bytes: ", bytes(claves.publicKey)),
          linea("Y una llave plateada, la clave secreta, de ", String(claves.secretKey.length), " bytes. Esa no se muestra: nunca sale de su equipo."),
        ],
        "Sobre la cabeza de Kyber aparecen dos llaves: una dorada, la pública, y una plateada, la secreta."
      );
    },
    function esconderSecreto() {
      const { cipherText, sharedSecret } = ml_kem768.encapsulate(estado.datos.kem.publicKey);
      estado.datos.capsula = cipherText;
      estado.datos.secreto = sharedSecret;
      narrar(
        `Paso 2 de ${TOTAL}: Kyber esconde el secreto en el cofre`,
        [
          linea("Con la llave dorada se cierra el cofre: ML-KEM elige un secreto de ", String(sharedSecret.length), " bytes y lo encierra en una cápsula de ", String(cipherText.length), " bytes: ", bytes(cipherText)),
          linea("En internet, quien cierra el cofre es la otra parte, con la clave pública de Kyber. Aquí Kyber hace los dos papeles."),
        ],
        "Una gema rosa, el secreto, baja al cofre. La llave dorada lo cierra y vuelve con Kyber."
      );
    },
    function firmar() {
      const claves = ml_dsa65.keygen();
      const firma = ml_dsa65.sign(enc.encode(MENSAJE), claves.secretKey);
      const valida = ml_dsa65.verify(firma, enc.encode(MENSAJE), claves.publicKey);
      estado.datos.dsa = claves;
      estado.datos.firma = firma;
      narrar(
        `Paso 3 de ${TOTAL}: Dilithium firma el mensaje`,
        [
          linea("Con ML-DSA-65, Dilithium firma el mensaje «", el("span", MENSAJE, "anim__msg"), "». La firma mide ", String(firma.length), " bytes: ", bytes(firma)),
          linea("Verificación con su clave pública: ", el("strong", valida ? "firma válida." : "firma no válida.")),
        ],
        `Junto a Dilithium aparece un pergamino. Un sello rojo cae sobre él y se marca con un visto verde: firma ${valida ? "válida" : "no válida"}.`
      );
    },
    function atacar() {
      const { dsa, firma, capsula, secreto } = estado.datos;
      const valida = ml_dsa65.verify(firma, enc.encode(ALTERADO), dsa.publicKey);
      const intruso = ml_kem768.keygen();
      const robado = ml_kem768.decapsulate(capsula, intruso.secretKey);
      const d = distintos(robado, secreto);
      narrar(
        `Paso 4 de ${TOTAL}: el villano cuántico ataca`,
        [
          linea("Cambia una sola letra del mensaje: «", mensajeMarcado(ALTERADO, POS_CAMBIO), "». Verificación de la firma: ", el("strong", valida ? "firma válida." : "firma no válida.")),
          linea("Después intenta abrir el cofre con su propia clave secreta. ML-KEM no da error: le devuelve un secreto falso, distinto en ", String(d), " de ", String(robado.length), " bytes."),
        ],
        `El villano, un fantasma morado, cambia una letra del pergamino y el sello se rompe con una cruz roja: firma ${valida ? "válida" : "no válida"}. Luego lanza un rayo contra el cofre, que sigue cerrado.`
      );
    },
    function abrirCofre() {
      const { kem, capsula, secreto } = estado.datos;
      const recuperado = ml_kem768.decapsulate(capsula, kem.secretKey);
      const d = distintos(recuperado, secreto);
      narrar(
        `Paso 5 de ${TOTAL}: Kyber abre el cofre`,
        [
          linea("Con su llave plateada, la clave secreta, Kyber abre el cofre y recupera el secreto: ", bytes(recuperado)),
          linea(
            d === 0
              ? `Coincide con el secreto escondido en los ${secreto.length} bytes. El villano huye: no pudo abrir el cofre ni falsificar el sello.`
              : `No coincide: ${d} bytes son distintos.`
          ),
        ],
        `El villano huye. La llave plateada abre el cofre y la gema sube con un visto verde: el secreto ${d === 0 ? "coincide" : "no coincide"}.`
      );
    },
  ];

  function irA(n) {
    estado.paso = n;
    pasos[n]();
    botonSiguiente.textContent = n === TOTAL ? "Empezar de nuevo" : "Siguiente paso";
    if (n === 0) {
      estado.p = 1;
      render(0);
    } else {
      animar();
    }
  }

  botonSiguiente.addEventListener("click", () => {
    irA(estado.paso === TOTAL ? 0 : estado.paso + 1);
  });

  irA(0);
}
