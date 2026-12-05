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

/** Mini juego activo: "encuentra" (5 animalitos) o "fotografico" (20s tocando animalitos). */
export type ModoJuego = "encuentra" | "fotografico";

export const config = {
   /** Nombre del cumpleañero/a tal como aparece en grande. */
   nombre: "Owen Gael",

   edad: EDAD,

   /** "pequeño explorador" o "pequeña exploradora". */
   explorador: "pequeño explorador",

   /** Cómo referirse a él/ella en textos ("el cumpleañero" / "la cumpleañera"). */
   cumpleanero: "el cumpleañero",

   /** Diseño de la ventana de bienvenida (ver `bienvenidas` arriba). */
   bienvenidaActiva: "binoculares" as VarianteBienvenida, // TODO elige uno

   /** Diseño de la portada (ver arriba). */
   portada: "jeep" as ModoPortada, // TODO elige uno

   /** Mini juego mostrado en la invitación ("encuentra" o "fotografico"). También sirve ?juego=encuentra */
   juegoActivo: "fotografico" as ModoJuego,

   /** Texto bajo el nombre. Se calcula según la edad, pero puedes escribir otro. */
   edadTexto: EDAD === 1 ? "Mi primer añito" : `Mis ${EDAD} añitos`,

   /** Etiqueta pequeña sobre el nombre en la portada. */
   etiqueta: EDAD === 1 ? "Wild One" : "¡Expedición salvaje!",

   /**
    * Fecha y hora de inicio. OJO: el mes empieza en 0 (0 = enero, 11 = diciembre).
    * 14 de diciembre de 2026, 3:00 pm.
    */
   fechaEvento: new Date(2026, 11, 14, 15, 0),

   /** Duración aproximada en horas (para el botón "Agendar" de Google Calendar). */
   duracionHoras: 5,

   /** Frase principal de la introducción. */
   frase: "Prepara tus binoculares, ajusta tu sombrero y únete a la expedición más salvaje del año.",

   lugar: "RW VIDA",
   direccion: "Av. San Martín 241",
   referencia: "Referencia: a 3 casas del colegio San Miguel",
   mapsUrl: "https://maps.app.goo.gl/vaCCdteeXyEG3hVz5?g_st=aw",

   /**
    * ID del video de YouTube para la música de fondo
    * (lo que va después de "watch?v=" en el link). Deja "" para no usar música.
    */
   youtubeVideoId: "I_eqRr7hK5Y",
   /** Segundo desde el cual inicia (y vuelve a repetir) la canción. */
   youtubeStartSeconds: 60,

   /**
    * URL del Google Apps Script (ver google-apps-script/INSTRUCCIONES.md).
    * Conecta en tiempo real: invitados, mensaje de WhatsApp y confirmaciones (RSVP).
    */
   apiUrl:
      "https://script.google.com/macros/s/AKfycbwwl5XVzoVJJUXV1T1yVCJm_KTxL-t1S3v7YcBEZx2kGFbtqOQXCudShRGePFKuO7I3/exec",

   /** Respaldo local para confirmaciones cuando `apiUrl` está vacío. */
   rsvpEndpoint: "/api/confirmaciones",

   rsvp: {
      /** Número de WhatsApp con código de país (sin + ni espacios). Deja "" para ocultar el botón. */
      whatsapp: "",
   },

   panel: {
      /** Clave para abrir el panel de invitados (#/panel). */
      clave: "owengael1",
      /** Prefijo interno para guardar borradores locales en el navegador. */
      prefijoCodigo: "SAF",
      /** Mensaje que se arma para enviar cada invitación por WhatsApp. */
      mensaje:
         "¡Hola, {nombre}! 🦁🌿 Estás invitado al cumpleaños de {cumpleanero}. Abre tu invitación aquí: {link}",
   },

   galeria: {
      titulo: "Mi álbum de aventuras",
      subtitulo: "Los mejores recuerdos de mi expedición por la vida",
      /** Archivos dentro de public/img/galeria/. Si la lista está vacía, la sección se oculta. */
      fotos: [
         "0.jpeg",
         "1.jpeg",
         "2.jpeg",
         "3.jpeg",
         "4.jpeg",
         "5.jpeg",
         "6.jpeg",
         "7.jpeg",
         "8.jpeg",
         "9.jpeg",
         "10.jpeg",
         "11.jpeg",
      ] as string[],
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
   creditosUrl: "https://invitarte-peru.com",

   /**
    * Aviso flotante "Demo · Mágica · Cotízala" (esquina inferior izquierda).
    * Ponlo en activo: false en la invitación real del cliente.
    */
   demo: {
      activo: false,
      paquete: "Mágica",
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
