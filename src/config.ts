/**
 * ============================================================
 *  CONFIGURACIÓN DE LA INVITACIÓN — TEMA SAFARI
 *  Todo lo que dice "TODO" debe reemplazarse con los datos reales.
 * ============================================================
 */

/** Años que cumple. Con 1 se usan los textos "Wild One / Mi primer añito". */
const EDAD: number = 1; // TODO: 1 o 5

/* ------------------------------------------------------------
 *  BIENVENIDA (ventana inicial) — 5 diseños para elegir
 *  En los textos puedes usar {nombre} y {invitado}.
 *  Para verlos sin tocar el código abre la invitación con
 *  ?bienvenida=binoculares  (o clasica, pasaporte, mapa, rugido)
 *  Ej: https://.../?bienvenida=mapa#SAF001
 * ------------------------------------------------------------ */
export type VarianteBienvenida =
   | "clasica"
   | "binoculares"
   | "pasaporte"
   | "mapa"
   | "rugido";

export type Bienvenida = {
   /** Texto pequeño arriba del nombre. */
   saludo: string;
   /** Saludo cuando el invitado entra con su código (usa {invitado}). */
   saludoInvitado: string;
   /** Texto pequeño debajo del nombre. */
   subtitulo: string;
   botonConMusica: string;
   botonSinMusica: string;
   /** Botón único cuando no hay música. */
   botonEntrar: string;
};

export const bienvenidas: Record<VarianteBienvenida, Bienvenida> = {
   clasica: {
      saludo: "¡Hola, explorador! Bienvenid@ a la aventura de",
      saludoInvitado: "¡Hola, {invitado}! Bienvenid@ a la aventura de",
      subtitulo: "La música de fondo es parte de la expedición",
      botonConMusica: "ENTRAR CON MÚSICA",
      botonSinMusica: "Entrar sin música",
      botonEntrar: "¡COMENZAR LA AVENTURA!",
   },
   binoculares: {
      saludo: "¡Shhh! Algo se mueve entre los arbustos… ¡es la fiesta de",
      saludoInvitado:
         "¡Shhh, {invitado}! Algo se mueve entre los arbustos… ¡es la fiesta de",
      subtitulo: "Ajusta tus binoculares y no te pierdas ningún detalle",
      botonConMusica: "MIRAR CON MÚSICA",
      botonSinMusica: "Mirar sin música",
      botonEntrar: "¡A OBSERVAR!",
   },
   pasaporte: {
      saludo: "Tu pasaporte de explorador fue sellado para el safari de",
      saludoInvitado: "{invitado}, tu pasaporte fue sellado para el safari de",
      subtitulo: "Destino: la expedición más salvaje del año",
      botonConMusica: "ABORDAR CON MÚSICA",
      botonSinMusica: "Abordar sin música",
      botonEntrar: "¡ABORDAR EL JEEP!",
   },
   mapa: {
      saludo: "Encontraste un mapa secreto. La X marca la fiesta de",
      saludoInvitado:
         "{invitado}, encontraste un mapa secreto. La X marca la fiesta de",
      subtitulo: "Sigue las huellas para descubrir la aventura",
      botonConMusica: "SEGUIR EL MAPA CON MÚSICA",
      botonSinMusica: "Seguir sin música",
      botonEntrar: "¡SEGUIR EL MAPA!",
   },
   rugido: {
      saludo: "¡El rey de la sabana te invita a la fiesta de",
      saludoInvitado:
         "¡{invitado}, el rey de la sabana te invita a la fiesta de",
      subtitulo: "Responde con tu mejor rugido… ¡y entra!",
      botonConMusica: "RUGIR CON MÚSICA",
      botonSinMusica: "Rugir sin música",
      botonEntrar: "¡ROAAAR!",
   },
};

/* ------------------------------------------------------------
 *  PORTADA — 5 diseños para elegir
 *   - "sabana":  paisaje de día con acacias y animalitos
 *   - "noche":   sabana de noche con luna, estrellas y luciérnagas
 *   - "foto":    foto del cumpleañero/a en un marco de hojas
 *   - "letrero": letrero de madera colgado de lianas, con el mono
 *   - "jeep":    jeep de expedición con los animales a bordo
 *  Para probar sin tocar el código: ?portada=noche (o sabana, foto, letrero, jeep)
 * ------------------------------------------------------------ */
export type ModoPortada = "sabana" | "noche" | "foto" | "letrero" | "jeep";

export const config = {
   /** Nombre del cumpleañero/a tal como aparece en grande. */
   nombre: "Gael",

   edad: EDAD,

   /** "pequeño explorador" o "pequeña exploradora". */
   explorador: "pequeño explorador",

   /** Cómo referirse a él/ella en textos ("el cumpleañero" / "la cumpleañera"). */
   cumpleanero: "el cumpleañero",

   /** Diseño de la ventana de bienvenida (ver `bienvenidas` arriba). */
   bienvenidaActiva: "binoculares" as VarianteBienvenida, // TODO elige uno

   /** Diseño de la portada (ver arriba). */
   portada: "jeep" as ModoPortada, // TODO elige uno

   /** Texto bajo el nombre. Se calcula según la edad, pero puedes escribir otro. */
   edadTexto: EDAD === 1 ? "Mi primer añito" : `Mis ${EDAD} añitos`,

   /** Etiqueta pequeña sobre el nombre en la portada. */
   etiqueta: EDAD === 1 ? "Wild One" : "¡Expedición salvaje!",

   /**
    * Fecha y hora de inicio. OJO: el mes empieza en 0 (0 = enero, 11 = diciembre).
    * Ejemplo: new Date(2027, 2, 20, 15, 0) = 20 de marzo 2027, 3:00 pm.
    */
   fechaEvento: new Date(2027, 2, 20, 15, 0), // TODO

   /** Duración aproximada en horas (para el botón "Agendar" de Google Calendar). */
   duracionHoras: 4,

   /** Frase principal de la introducción. */
   frase: "Prepara tus binoculares, ajusta tu sombrero y únete a la expedición más salvaje del año.",

   lugar: "Nombre del local", // TODO
   direccion: "Dirección del local", // TODO
   referencia: "Referencia: cerca de...", // TODO (deja "" para ocultarla)
   mapsUrl: "https://maps.google.com", // TODO link de Google Maps

   /**
    * ID del video de YouTube para la música de fondo
    * (lo que va después de "watch?v=" en el link). Deja "" para no usar música.
    */
   youtubeVideoId: "1VuGSU2qy80", // "Hakuna Matata" (El Rey León, latino)

   /**
    * Dónde se guardan las confirmaciones de asistencia.
    * - "/api/confirmaciones": funciona en local (bun run dev) y en Netlify.
    * - Para GitHub Pages usa la URL de tu propio Google Apps Script
    *   (https://script.google.com/macros/s/.../exec).
    */
   rsvpEndpoint: "/api/confirmaciones",

   galeria: {
      titulo: "Mi álbum de aventuras", // TODO
      subtitulo: "Los mejores recuerdos de mi expedición por la vida",
      /** Archivos dentro de public/img/galeria/. Si la lista está vacía, la sección se oculta. */
      fotos: ["1.jpg", "2.jpg", "3.jpg", "4.jpg", "5.jpg"] as string[], // TODO fotos reales de Gael
   },

   fotos: {
      /** Álbum compartido donde los invitados suben fotos. "" para ocultar el enlace. */
      albumUrl: "", // TODO
      hashtag: "#ExpediciónSalvaje", // TODO
   },

   modales: {
      vestimenta: {
         titulo: "¡Ven vestido de explorador!",
         texto: "Tonos caqui, verde o beige. Si tienes sombrero, chaleco o binoculares, ¡tráelos a la aventura!",
      },
      tips: {
         titulo: "¡La expedición sale puntual!",
         texto: "Te recomendamos llegar unos minutos antes para no perderte ninguna aventura.",
      },
      regalos: {
         titulo: "Tu presencia es mi mejor regalo",
         texto: "Si aun así deseas obsequiarme algo, podrás consultar los datos con mi familia.",
      },
   },

   /** Frase de cierre del pie de página. */
   cierre: "¡Ruge de emoción, te esperamos!",

   /** Créditos del pie de página. */
   creditos: "Invitarte",

   /**
    * Imágenes opcionales en public/img/ (ver public/img/LEEME.txt).
    * Si no existen, se usan los animalitos ilustrados incluidos.
    */
   /**
    * Aviso flotante "Demo · Personalizada · Cotízala" (esquina inferior izquierda).
    * Ponlo en activo: false en la invitación real del cliente.
    */
   demo: {
      activo: true,
      paquete: "Personalizada",
      cotizarUrl: "https://invitarte-peru.com/#cotiza",
   },

   imagenes: {
      /** Foto del cumpleañero/a (marco redondo de la intro y fondo de "Comparte tus fotos"). */
      fotoCumple: "foto-cumple.jpg",
      /** Foto de fondo de la portada (horizontal). "" para quitarla. */
      fondoPortada: "fondo-portada.jpg",
      /** Opacidad de la foto de fondo (0 = invisible, 1 = completa). */
      opacidadPortada: 0.55,
   },
};
