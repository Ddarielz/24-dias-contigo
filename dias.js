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
 *    - tipoVista: (Opcional) "polaroids", "abrazo", "vinilo", "frasco", "tragaperras", "jengibre", "ventana", "muneco", "garra", "cocacola", "radio_vinilo", "unas", "rompecabezas", "postal", "sobre-arbol", "coraline", "cupon", "carta", "santa-regalo", "foto-estrella", "jack-navidad", "reactor", "loki", "wanda", "antman", "spiderman", "thor" o "doom" para vistas interactivas especiales.
 *    - fragmentoVinilo: (Opcional) 1, 2 o 3 para otorgar un fragmento coleccionable rumbo al Día 23.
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
    titulo: "Nuestros recuerdos",
    tipo: "Recuerdo",
    tipoVista: "polaroids",
    leyenda: "Las mejores historias merecen fotos para guardar cada momento importante. Aquí tienes una pequeña selección de mis recuerdos favoritos contigo.",
    polaroids: [
      {
        imagen: "imagenes/Dia 2 p1.jpeg",
        pie: "El inicio de todo",
        dedicatoria: "Una de las primeras veces que te invité a salir. No te voy a mentir, estaba súper nervioso y ni sabía bien qué decirte, pero tú y yo sabemos cómo terminó... Fue un día increíble, porque ahí empezó oficialmente nuestra historia."
      },
      {
        imagen: "imagenes/Dia 2 p2.jpeg",
        pie: "Toy Story en el carro",
        dedicatoria: "Esta es una de mis fotos favoritas tuyas. Aunque ese día el plan no salió como esperábamos, me encantó quedarnos los dos juntos en el carro viendo Toy Story. Contigo hasta los planes improvisados son los mejores."
      },
      {
        imagen: "imagenes/Dia 2 p3.jpeg",
        pie: "Escapada bajo la lluvia",
        dedicatoria: "Otro día hermoso... o mejor dicho, otra escapada JAJA. Ninguno de los dos tenía tiempo, así que pasé por ti al trabajo solo para verte aunque fuera un ratito. Todavía recuerdo cómo las luces te hacían ver preciosa, y la lluvia agarrándonos en el Parque Madero."
      },
      {
        imagen: "imagenes/Dia 2 p4.jpeg",
        pie: "Sin barba, pero contigo",
        dedicatoria: "«Me siento raro sin barba, pero me siento bien contigo». Fue un día súper bonito a tu lado... con todo y que me tiré un pedo jajaja. Gracias por reírte conmigo hasta en esos momentos."
      },
      {
        imagen: "imagenes/Dia 2 p5.jpeg",
        pie: "El mejor día",
        dedicatoria: "Sin duda, uno de los mejores días de todos. Me encantó escaparnos al zoológico a dar la vuelta y luego ver cómo mi familia te secuestró el resto del día. Compartir mi mundo contigo es lo mejor que me ha pasado. En serio, te amo muchísimo."
      }
    ],
    mensaje: "",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 3,
    especial: false,
    titulo: "Un abrazo hasta donde estés",
    tipo: "Apapacho",
    tipoVista: "abrazo",
    audio: "audio/dia3.m4a",
    mensaje: `Sé que estos días han estado pesados y que no te has sentido al cien. Quería que hoy, desde temprano, tuvieras un pedacito de mí contigo.

Dale play cuando tengas un minutito para ti. Y recuerda que en cuanto nos veamos, ese abrazo te lo cobro en persona, con cobijita y cero preocupaciones. Te amo muchísimo.`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 4,
    especial: false,
    titulo: "Maldita Costumbre",
    artista: "Morat — Balas Perdidas",
    tipo: "Canción",
    tipoVista: "vinilo",
    fragmentoVinilo: 1,
    imagen: "imagenes/dia 4.png",
    audio: "audio/Maldita Costumbre.mp3",
    mensaje: `Dale play al vinilo antes de leer...

Elegí esta canción porque, aunque a veces nos enredemos o tengamos días complicados, la verdad es que ya te volviste mi costumbre favorita. Me encanta pensarte, buscarte y compartir mis días contigo.

Nunca dudes de que sí quiero estar contigo, hoy y todos los días que vienen. Te amo muchísimo.`,
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 5,
    especial: false,
    titulo: "Frasco de estrellas",
    tipo: "Cumplidos",
    tipoVista: "frasco",
    notas: [
      "Me encanta cómo se te iluminan los ojos cuando me cuentas algo que te emociona.",
      "Amo tu risa, sobre todo cuando nos reímos de puras tonterías que nadie más entendería.",
      "Me fascina cómo haces que hasta un plan improvisado en el carro se vuelva mi momento favorito de la semana.",
      "Me encanta la paz que siento cuando simplemente estamos juntos, aunque no estemos diciendo nada.",
      "Admiro muchísimo lo fuerte que eres, incluso en los días en los que sientes que no puedes con todo.",
      "Me encanta tu pelo precioso y rojo, eres mi rosita fresita, mi niña.",
      "Y aunque sé que a veces te hago enojar y luego reír, eres lo mejor que me ha pasado en la vida y agradezco cada segundo, minuto y momento que paso contigo, mi amor."
    ],
    mensajeFinal: "Estas son solo 7, pero la verdad es que me faltaría un frasco gigante para meter todo lo que me encanta de ti. Te amo muchísimo.",
    mensaje: "",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 6,
    especial: false,
    titulo: "Tu suerte hoy",
    tipo: "Juego",
    tipoVista: "tragaperras",
    premioTitulo: "✨ VALE POR 1 DESEO LIBRE ✨",
    mensaje: "JACKPOT: Ganaste 1 deseo oficial, sin preguntas y sin fecha de caducidad. Puedes canjearlo cuando quieras por un favor, un antojo, un masaje o una escapada improvisada. ¡Felicidades, mi ludópata favorita! Te amo.",
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Acabo de sacar el JACKPOT en el Día 6 🎉✨ Vengo a reclamar mi deseo libre 💛",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 7,
    especial: false,
    titulo: "Nuestra casita de jengibre",
    tipo: "Interactivo",
    tipoVista: "jengibre",
    mensaje: `¡Bienvenida adentro! 🍪✨

Quise hacerte esta casita porque estar contigo se siente justo así: calientito, dulce y como en casa. 

Gracias por esta primera semana de diciembre juntos, por cada risa y por hacer mis días mucho más bonitos. Ojalá algún día armemos una de verdad (aunque nos comamos la mitad de los dulces antes de terminar). Te amo muchísimo, mi niña.`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 8,
    especial: false,
    titulo: "Detrás de la escarcha",
    tipo: "Interactivo",
    tipoVista: "ventana",
    mensaje: `A veces los días se nublan un poquito o se sienten fríos, pero solo hace falta limpiar tantito el vidrio para recordar lo bonito que tenemos.

Respira hondo, mi amor. No estás sola en nada; pase lo que pase y venga lo que venga, aquí estoy contigo de la mano. Te amo muchísimo.`,
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 9,
    especial: false,
    titulo: "Arma tu muñeco de nieve",
    tipo: "Interactivo",
    tipoVista: "muneco",
    premioTitulo: "🎫 BOLETO SECRETO ENCONTRADO 🍫",
    mensaje: "¡Has encontrado el boleto secreto! Te ganaste un pay de chocolate 🥧✨\n\nVálido para canjearlo cuando quieras (y sin tener que compartir... bueno, tal vez una cucharadita). Te amo muchísimo, mi niña.",
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Armé mi muñeco de nieve del Día 9 y encontré el boleto secreto ⛄🎫 Vengo a reclamar mi pay de chocolate 🍫🥧",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
{
    dia: 10,
    especial: false,
    titulo: "Misión: Cápsula Dorada",
    tipo: "Juego",
    tipoVista: "garra",
    premioTitulo: "🏆 CÁPSULA DORADA DESBLOQUEADA ✨",
    mensaje: `¡Lo lograste, mi amor! Ya comprobamos que además de ludópata también eres buena en las maquinitas 🎯✨

Te armé esta máquina de garra desde cero para que vieras que siempre le pongo todo mi corazón a cada detallito que hago para ti. Gracias por ser mi persona favorita, por aguantar mis ocurrencias y por llenar mis días de risas.

Tu premio real de hoy: vale por un masaje largo de espalda y hombros + una tarde de pelis o serie con cobijita donde tú eliges todo y yo no me quejo de nada. Te amo muchísimo, mi niña.`,
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Ya gané en tu máquina de garra del Día 10 🕹️🏆 Vengo a reclamar mi masaje y tarde de pelis ✨💛",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 11,
    especial: false,
    titulo: "Algo refrescante",
    tipo: "Invitación",
    tipoVista: "cocacola",
    premioTitulo: "🎄 ¿ME ACOMPAÑAS HOY AL DESFILE NAVIDEÑO? 🥤✨",
    mensaje: `¡Ups, perdón por la mojada de soda! 😂

Pero ya que abriste la botella... ¿me acompañas hoy a ver el desfile navideño de la Coca-Cola? Quiero ir contigo, ver las luces, caminar un rato y pasar una noche bien bonita juntos.

¿Qué dices, jalamos? Te amo muchísimo, mi niña.`,
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Me bañaste de Coca-Cola en el Día 11 😂🥤 ¡Obvio sí voy contigo al desfile navideño! 🎄✨",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 12,
    especial: true,
    titulo: "Me mata — Morat",
    tipo: "Vinilo (2/3)",
    tipoVista: "vinilo",
    cancion: "Me mata",
    artista: "Morat",
    audio: "audio/Letra Me Mata — Morat.mp3",
    portada: "imagenes/dia 12.jpg",
    imagen: "imagenes/dia 12.jpg",
    fragmento: 2,
    mensaje: `Quise dejarte esta canción porque, incluso en los días en los que no todo sale como planeamos, tú sigues siendo mi persona favorita y lo que siento por ti no cambia ni un poquito.

Aquí tienes el segundo fragmento del vinilo (2/3). Ya casi juntamos los tres... te amo muchísimo, mi niña.`,
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 13,
    especial: false,
    titulo: "Tu estudio navideño",
    tipo: "Interactivo",
    tipoVista: "unas",
    premioTitulo: "💅✨ 10/10 — LA MEJOR MANICURISTA ✨💅",
    mensaje: `Obvio que te quedó increíble el set, si eres la mejor en lo que haces ✨

Quise hacerte este mini estudio porque admiro muchísimo tu talento, la paciencia que tienes y lo bonito que dejas todo lo que tocas. Me encanta verte brillar haciendo lo que te gusta.

(Mándame captura de cómo dejaste las uñas para presumir tu diseño 👀). Te amo muchísimo, mi niña.`,
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Ya terminé mi set navideño en el Día 13 💅✨ Te mando captura de cómo quedaron 👀❤️",
    imagen: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 14,
    especial: false,
    titulo: "Bajo las luces de diciembre",
    tipo: "Recuerdo",
    tipoVista: "sobre-arbol",
    premioTitulo: "🎄 El verdadero Día 14",
    imagen: "imagenes/Pino de navidad.jpeg",
    pieFoto: "Bajo las luces de diciembre ✨",
    imagenPosicion: "center",
    mensaje: `¡Sorpresa! Doctor Doom había escondido los regalos reales desde el 14... así que aquí empieza tu maratón navideño de verdad ✨

Quise abrir esta recuperación con esta foto porque me encanta cómo se veía ese árbol enorme iluminado con la catedral atrás, pero más me encanta saber que este diciembre por fin me toca vivir estas noches contigo.

Todo se ve más bonito cuando vas de mi mano ❤️`,
    whatsapp: "",
    textoWhatsapp: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 15,
    especial: true,
    titulo: "La Mejor de las Historias",
    cancion: "La Mejor de las Historias",
    artista: "Alfredo Olivas",
    tipo: "Vinilo (3/3)",
    tipoVista: "vinilo",
    fragmentoVinilo: 3,
    premioTitulo: "💿 Un pedacito de nuestra canción",
    imagen: "imagenes/La Mejor de las Historias.jpg",
    portada: "imagenes/La Mejor de las Historias.jpg",
    audio: "audio/La Mejor de las Historias.mp3",
    mensaje: `Recuperaste el verdadero Día 15... y con él un fragmento clave de nuestro vinilo 🎶✨

No necesito tener grandes lujos para darte un detalle que dure para siempre: mientras tengamos canciones que nos hagan pensar el uno en el otro, siempre vamos a tener un lugar al que volver cuando suenen los primeros segundos.

Sigue abriendo los demás, todavía te quedan varias sorpresas hoy ❤️`,
    whatsapp: "",
    textoWhatsapp: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 16,
    especial: false,
    titulo: "🗝️ La Puerta Secreta",
    tipo: "Interactivo",
    tipoVista: "coraline",
    premioTitulo: "✨ Mucho mejor que el Otro Mundo",
    imagen: "",
    mensaje: `Dicen que en el Otro Mundo todo parece perfecto... pero yo no cambiaría el nuestro por nada.

Aquí tengo a la niña más bonita, con la mejor risa, amante de Coraline, del pastel de chocolate y de los chihuahuas. Si alguna vez me tocara cruzar un túnel mágico, solo sería para volver a encontrarte a ti.

(Prometo nunca pedirte botones en los ojos, solo que sigas mirándome igual de bonito 💙💛)`,
    whatsapp: "",
    textoWhatsapp: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 17,
    especial: false,
    titulo: "Vale de consentimiento total",
    tipo: "Cupón VIP",
    tipoVista: "cupon",
    premioTitulo: "💆‍♀️ Modo consentida activado",
    imagen: "",
    mensaje: `Oficialmente tienes un vale canjeable cuando tú digas (costo $0, valor infinito):

- Sesión completa de masaje en espalda y hombros.
- Piojito sin límite de tiempo y sin quejas.
- Cero pendientes: tú solo te acuestas, descansas y te dejas consentir.

Bonus: acompañado de tu pastel de chocolate favorito en cuanto se pueda 🍰🐾

Mándame un mensaje cuando lo quieras cobrar y lo activamos en automático ❤️`,
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Voy a querer cobrar pronto mi vale de masaje y piojito del Día 17 💆‍♀️🍰❤️",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 18,
    especial: false,
    titulo: "Una carta guardada para ti",
    tipo: "Carta",
    tipoVista: "carta",
    premioTitulo: "💌 Para leer despacito",
    imagen: "",
    mensaje: `Mi vida hermosa:

A veces me pongo a pensar en todo lo que ha pasado desde finales de agosto y no puedo evitar sonreír. Te convertiste súper rápido en la persona con la que quiero compartir las cosas buenas, los memes raros, las salidas improvisadas y hasta los días en los que no pasa nada extraordinario.

Gracias por tu paciencia, por tu forma tan linda de querer y por hacerme sentir en casa cada vez que estoy contigo. No siempre tengo todo resuelto ni los regalos más caros, pero sí tienes a alguien que te elige todos los días y que se muere de ganas de seguir armando recuerdos contigo.

Te quiero muchísimo, Alejandra ❤️`,
    whatsapp: "",
    textoWhatsapp: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 19,
    especial: false,
    titulo: "Tu Santa oficial",
    tipo: "Foto",
    tipoVista: "santa-regalo",
    premioTitulo: "🎅 ¡Ho, ho, ho... feliz diciembre!",
    imagen: "imagenes/daniel santa.jpeg",
    pieFoto: "Tu Santa oficial 🎅",
    imagenPosicion: "top",
    mensaje: `Tenía que meter un respiro de risas en medio de tanto romanticismo 😂🎅

Aquí tienes a tu Santa oficial, listo para entregar sonrisas y con la mejor mirada de "ya sé quién se portó bien este año" (tú, obvio).

Aunque me tocara ponerme la barba, la peluca y los lentes, mi verdadero regalo navideño no cabía en ningún costal... porque ya lo tengo contigo ❤️`,
    whatsapp: "",
    textoWhatsapp: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 20,
    especial: true,
    titulo: "Mi foto favorita de esta Navidad",
    tipo: "Foto",
    tipoVista: "foto-estrella",
    premioTitulo: "📸 Navidad HMO contigo",
    imagen: "imagenes/en el arbol.jpeg",
    pieFoto: "Navidad HMO contigo ❤️",
    imagenPosicion: "center",
    mensaje: `Ahora sí llegamos a la joya de toda la línea temporal restaurada ❤️✨

No me canso de ver esta foto. Tú dándome un beso en la mejilla, las luces atrás, el letrero de Navidad HMO y yo con una cara de paz y felicidad que no se puede fingir (y obviamente con mi suéter navideño haciendo acto de presencia).

Si algún día alguien me pregunta cómo se siente ser afortunado en diciembre, le enseñaría exactamente este momento. Gracias por dejarme vivir la Navidad más bonita de todas a tu lado, mi vida hermosa.

Te amo muchísimo ❤️`,
    whatsapp: "",
    textoWhatsapp: "",
    linkTexto: "",
    linkUrl: ""
  },
  {
    dia: 21,
    especial: true,
    titulo: "¡Navidad Salvada!",
    tipo: "Especial",
    tipoVista: "jack-navidad",
    premioTitulo: "🎃🎄 Al estilo de El Increíble Mundo de Jack",
    imagen: "",
    mensaje: `¡Llegaste al final del maratón navideño, amor! ✨🎄

Entre derrotar a Doctor Doom y recuperar los 7 días reales, oficialmente salvaste la Navidad mejor que Jack Skellington.

Quedan poquitos días para Nochebuena, pero prepárate... porque el Día 23 se libera una playlist muy especial con tus canciones favoritas y las mías 🎧❤️

Mándame un mensajito cuando termines de abrir todos para saber cuál fue tu favorito (si no fue tu Santa oficial, me ofendo tantito 😂❤️).`,
    whatsapp: "526624628209",
    textoWhatsapp: "¡Amor! Ya abrí todo el rush de regalos del 14 al 21 🎄🎃❤️ Me encantaron las fotos, sobre todo la de Navidad HMO 🥺✨",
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
