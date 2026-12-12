// Sprites de la escena pixelada, dibujados como matrices de colores.
// Cada letra es un color de PALETA; el punto es transparente.
// Todos son originales de este proyecto.
// - Cada material tiene tres tonos: sombra (mayúscula o letra aparte), base y luz.
// - Los personajes miran a la derecha; la escena los refleja cuando hace falta.

export const PALETA = {
  k: "#1A1433", // contorno: índigo muy oscuro en lugar de negro
  w: "#FFFFFF", // brillo
  // Piel: base, sombra y luz
  s: "#F0C29A",
  t: "#C48A68",
  u: "#FFE0C2",
  // Kyber (ML-KEM): túnica de lapislázuli con broche dorado
  B: "#1C2C80",
  b: "#2E4BC6",
  c: "#6F8CFF",
  // Oro: broche, llave pública y herrajes del cofre
  y: "#F2D43D",
  Y: "#B98A1E",
  // Dilithium (ML-DSA): túnica de malaquita
  G: "#105A4A",
  g: "#1F8A70",
  h: "#4FD1A5",
  // Villano cuántico
  P: "#3B1858",
  p: "#6A2C91",
  q: "#A45EE5",
  e: "#5FF3FF",
  E: "#2A9DB8",
  // Madera del cofre
  N: "#3A2210",
  n: "#5C3A1A",
  m: "#8B5A2B",
  M: "#B57D45",
  // Pergamino
  a: "#F1E3B5",
  A: "#CDB57D",
  l: "#A88F55",
  // Lacre del sello
  r: "#D63A2F",
  R: "#8E2219",
  f: "#FF8E73",
  // Secreto (gema)
  x: "#FF6FB5",
  X: "#C2367F",
  // Llave secreta (plata)
  v: "#C9CDD6",
  V: "#7E8596",
  // Marcas de resultado
  o: "#3DDC84",
  z: "#FF5A4F",
};

export const SPRITES = {
  // ---------- Kyber: 16 × 20 ----------
  kyber: [
    "......kkkk......",
    ".....kcbbbk.....",
    "....kcbbbbBk....",
    "...kcbbbbbbBk...",
    "...kbBBBBBBbk...",
    "...kbBsuuusbk...",
    "...kbBskskubk...",
    "...kbBssssubk...",
    "...kcbBtttbBk...",
    "...kcbbyybbBk...",
    "..kcbbbyybbbBk..",
    ".kcbbbyYYybbbBk.",
    ".kcbkbbyybbkbBk.",
    ".kukcbbbbbbBkuk.",
    "..kkcbbbbbbBkk..",
    "...kcbbbbbbBk...",
    "..kcbbbbbbbbBk..",
    "..kcbbbbbbbbBk..",
    "..kBBBBBBBBBBk..",
    "...kkk....kkk...",
  ],

  // ---------- Dilithium: 16 × 20, gorro con diadema y barba blanca ----------
  dilithium: [
    "....kkkkkkkk....",
    "...khhhhhhhhk...",
    "...kGyyyyyyGk...",
    "..kgggggggggGk..",
    "..kgGGGGGGGgGk..",
    "..kgGsuuuusgGk..",
    "..kgGskusksgGk..",
    "..kgGsssssugGk..",
    "..kgwwwwwwwgGk..",
    "...kgwwwwwgGk...",
    "..kghgwwwghgGk..",
    ".kghggkwkgggGGk.",
    ".kghggrfrgggGGk.",
    ".kukggrRrggGkuk.",
    "..kkghgggggGkk..",
    "...kghggggGGk...",
    "..kghgggggggGk..",
    "..kghgggggggGk..",
    "..kGGGGGGGGGGk..",
    "...kkk....kkk...",
  ],

  // ---------- Villano cuántico: 16 × 16, fantasma encapuchado ----------
  villano: [
    ".....kkkkkk.....",
    "....kqqqqqpk....",
    "...kqqppppppPk..",
    "..kqpPPPPPPPpPk.",
    "..kqPkkPPPkkPpk.",
    "..kqPeEPPPeEPpk.",
    "..kqPPPPPPPPPpk.",
    "..kqpPPkkkPPppk.",
    ".kqqpppPPPpppPpk",
    ".kqppppppppppPk.",
    "kqkpppppppppPkqk",
    "...kpppppppPPk..",
    "...kppppppppPk..",
    "...kpqppppqpPk..",
    "...kPk.kPk.kPk..",
    "....k...k...k...",
  ],

  // ---------- Objetos ----------
  // El cofre va en dos piezas para poder abrir la tapa
  tapa: [
    "..kkkkkkkkkkkk..",
    ".kMMMMMMMMMMMMk.",
    "kmmmmmmmmmmmmmnk",
    "kYyyyyyyyyyyyyYk",
  ],
  cofre: [
    "kmmmmmyYYymmmmnk",
    "kMmmmmykkymmmmnk",
    "kYyyyyyyyyyyyyYk",
    "kMmmmnmmmmnmmmnk",
    "kmmmmnmmmmnmmmnk",
    "knnnnnnnnnnnnnNk",
    "kkkkkkkkkkkkkkkk",
  ],
  pergamino: [
    ".kkkkkkkkkk.",
    "kAaaaaaaaaAk",
    "kallllllllAk",
    "kaaaaaaaaaAk",
    "kalllllllaAk",
    "kaaaaaaaaaAk",
    "kallllaaaaAk",
    "kAAAAAAAAAAk",
    ".kkkkkkkkkk.",
  ],
  sello: [
    ".kkkk.",
    "kfrrrk",
    "krryRk",
    "kryrRk",
    "krRRRk",
    ".kkkk.",
  ],
  selloRoto: [
    ".kk.k.",
    "kfrkrk",
    "krk.Rk",
    "k.krRk",
    "krkRRk",
    ".k.kk.",
  ],
  llavePublica: [
    ".kk......",
    "kwyk.....",
    "kyYkkkkkk",
    "kyyyyyyyk",
    "kYYkkYkY.",
    ".kk..k.k.",
  ],
  llaveSecreta: [
    ".kk......",
    "kwvk.....",
    "kvVkkkkkk",
    "kvvvvvvvk",
    "kVVkkVkV.",
    ".kk..k.k.",
  ],
  gema: [
    ".kkk.",
    "kwxXk",
    "kxxXk",
    ".kXk.",
    "..k..",
  ],
  bien: [
    "......o",
    ".....oo",
    "o...oo.",
    "oo.oo..",
    ".ooo...",
    "..o....",
  ],
  mal: [
    "z....z",
    "zz..zz",
    ".zzzz.",
    ".zzzz.",
    "zz..zz",
    "z....z",
  ],
};
