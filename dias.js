/*
 * ============================================================
 *  CONFIGURACIÓN DE LOS 24 REGALOS — ÚNICO ARCHIVO A EDITAR
 * ============================================================
 *  Cada noche edita aquí el regalo del día siguiente.
 *
 *  Campos de cada día:
 *    - dia:       Número del 1 al 24.
 *    - especial:  true para días especiales (1, 7, 14 y 24), false para el resto.
 *    - titulo:    Título que aparece al abrir el regalo.
 *    - tipo:      Etiqueta del regalo (ej. "Carta", "Cupón", "Sorpresa", "Canción", "Recuerdo").
 *    - mensaje:   Texto del día. Usa comillas invertidas (`...`) para escribir
 *                 varios párrafos o saltos de línea libremente.
 *    - imagen:    (Opcional) Foto guardada en la carpeta "imagenes/" (ej. "imagenes/dia1.jpg")
 *                 o una URL directa. Déjalo "" si ese día no lleva imagen.
 *    - linkTexto: (Opcional) Texto del botón de enlace (ej. "Escuchar nuestra canción"). Déjalo "" si no hay.
 *    - linkUrl:   (Opcional) URL del enlace (ej. "https://open.spotify.com/..."). Déjalo "" si no hay.
 */

const DIAS = [
  {
    dia: 1,
    especial: true, // ⭐ Día especial
    titulo: "Empiezan 24 días contigo",
    tipo: "Carta",
    mensaje: `¡Buenos días! Hoy comienza nuestra pequeña cuenta regresiva hacia la Navidad.

Preparé este calendario de adviento especialmente para ti. Cada mañana a las 7:00 AM se desbloqueará una nueva casilla con una carta, un cupón o una sorpresa pensada para sacarte una sonrisa.

Gracias por iluminar mis días como las estrellas en la noche. ¡Feliz 1 de diciembre!
`,
    imagen: "imagenes/dia1.jpg",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 2,
    especial: false,
    titulo: "Sorpresa del día 2",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 3,
    especial: false,
    titulo: "Sorpresa del día 3",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 4,
    especial: false,
    titulo: "Sorpresa del día 4",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 5,
    especial: false,
    titulo: "Sorpresa del día 5",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 6,
    especial: false,
    titulo: "Sorpresa del día 6",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 7,
    especial: true, // ⭐ Día especial
    titulo: "Sorpresa del día 7",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 8,
    especial: false,
    titulo: "Sorpresa del día 8",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 9,
    especial: false,
    titulo: "Sorpresa del día 9",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 10,
    especial: false,
    titulo: "Sorpresa del día 10",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 11,
    especial: false,
    titulo: "Sorpresa del día 11",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 12,
    especial: false,
    titulo: "Sorpresa del día 12",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 13,
    especial: false,
    titulo: "Sorpresa del día 13",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 14,
    especial: true, // ⭐ Día especial
    titulo: "Sorpresa del día 14",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 15,
    especial: false,
    titulo: "Sorpresa del día 15",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 16,
    especial: false,
    titulo: "Sorpresa del día 16",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 17,
    especial: false,
    titulo: "Sorpresa del día 17",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 18,
    especial: false,
    titulo: "Sorpresa del día 18",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 19,
    especial: false,
    titulo: "Sorpresa del día 19",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 20,
    especial: false,
    titulo: "Sorpresa del día 20",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 21,
    especial: false,
    titulo: "Sorpresa del día 21",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 22,
    especial: false,
    titulo: "Sorpresa del día 22",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 23,
    especial: false,
    titulo: "Sorpresa del día 23",
    tipo: "Sorpresa",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 24,
    especial: true, // ⭐ Día especial (Nochebuena)
    titulo: "Sorpresa de Nochebuena",
    tipo: "Carta",
    mensaje: `Próximamente...`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  }
];
