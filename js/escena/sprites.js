// Sprites de la escena pixelada, dibujados como matrices de colores.
// Cada letra es un color de PALETA; el punto es transparente.
// Todos son originales de este proyecto.

export const PALETA = {
  k: "#14122B", // contorno
  s: "#F2C9A0", // piel
  w: "#FFFFFF", // brillo
  // Kyber (ML-KEM): túnica de lapislázuli con emblema dorado
  b: "#2E4BC6",
  c: "#6F8CFF",
  y: "#F2D43D",
  // Dilithium (ML-DSA): túnica de malaquita
  g: "#1F8A70",
  h: "#4FD1A5",
  // Villano cuántico
  p: "#6A2C91",
  q: "#A45EE5",
  e: "#5FF3FF",
  // Cofre
  m: "#8B5A2B",
  n: "#5C3A1A",
  // Pergamino y sello
  a: "#F1E3B5",
  l: "#A88F55",
  r: "#D63A2F",
  // Secreto (gema) y llave secreta
  x: "#FF6FB5",
  v: "#C9CDD6",
  // Marcas de resultado
  o: "#3DDC84",
  z: "#FF5A4F",
};

export const SPRITES = {
  kyber: [
    "....kkkk....",
    "...kbbbbk...",
    "..kbbccbbk..",
    "..kbssssbk..",
    "..kbskskbk..",
    "..kbssssbk..",
    "...kbbbbk...",
    "..kbbyybbk..",
    ".kbbbyybbbk.",
    ".kbcbbbbcbk.",
    ".kbcbbbbcbk.",
    ".ksbbbbbbsk.",
    "..kbbbbbbk..",
    "..kbbkkbbk..",
    "..kkk..kkk..",
  ],
  dilithium: [
    "...kkkkkk...",
    "..khhhhhhk..",
    "..kggggggk..",
    "..kssssssk..",
    "..kskssksk..",
    "..kssssssk..",
    "...kssssk...",
    "..kggggggk..",
    ".kgghhhhggk.",
    ".kgghrrhggk.",
    ".kgghhhhggk.",
    ".ksggggggsk.",
    "..kggggggk..",
    "..kggkkggk..",
    "..kkk..kkk..",
  ],
  villano: [
    "....kkkkkk....",
    "...kppppppk...",
    "..kppqqqqppk..",
    ".kppqqqqqqppk.",
    ".kpqekqqekqpk.",
    ".kpqeeqqeeqpk.",
    ".kpqqqqqqqqpk.",
    ".kppqkkkkqppk.",
    ".kpppqqqqpppk.",
    ".kppppppppppk.",
    ".kpkppkkppkpk.",
    ".kk.kk..kk.kk.",
  ],
  // El cofre va en dos piezas para poder abrir la tapa
  tapa: [
    "..kkkkkkkkkkkk..",
    ".kmmmmmmmmmmmmk.",
    "kmmnnnnnnnnnnmmk",
    "kyyyyyyyyyyyyyyk",
  ],
  cofre: [
    "kmmmmmykkymmmmmk",
    "kmmmmmykkymmmmmk",
    "kyyyyyyyyyyyyyyk",
    "kmmmmmmmmmmmmmmk",
    "kmnnnnnnnnnnnnmk",
    "kmmmmmmmmmmmmmmk",
    "kkkkkkkkkkkkkkkk",
  ],
  pergamino: [
    ".kkkkkkkkkk.",
    "kaaaaaaaaaak",
    "kallllllllak",
    "kaaaaaaaaaak",
    "kalllllllaak",
    "kaaaaaaaaaak",
    "kallllaaaaak",
    "kaaaaaaaaaak",
    ".kkkkkkkkkk.",
  ],
  sello: [
    ".kkkk.",
    "krrrrk",
    "krryrk",
    "kryrrk",
    "krrrrk",
    ".kkkk.",
  ],
  selloRoto: [
    ".kk.k.",
    "krrkrk",
    "krk.rk",
    "k.krrk",
    "krkrrk",
    ".k.kk.",
  ],
  llavePublica: [
    ".kk......",
    "kyyk.....",
    "kyykkkkkk",
    "kyyyyyyyk",
    "kyykkyky.",
    ".kk..k.k.",
  ],
  llaveSecreta: [
    ".kk......",
    "kvvk.....",
    "kvvkkkkkk",
    "kvvvvvvvk",
    "kvvkkvkv.",
    ".kk..k.k.",
  ],
  gema: [
    ".kkk.",
    "kxwxk",
    "kxxxk",
    ".kxk.",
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
