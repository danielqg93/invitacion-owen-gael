import invitadosJson from "../db/invitados.json";

export type Invitado = {
   nombre: string;
   apellidos: string;
   codigoInvitacion: string;
   telefono?: string;
};

export const invitadosRegistrados: Invitado[] = invitadosJson as Invitado[];

export const nombreCompleto = (inv: Pick<Invitado, "nombre" | "apellidos">) =>
   `${inv.nombre} ${inv.apellidos}`.trim();

const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const generarCodigoInvitacion = () =>
   Array.from(
      crypto.getRandomValues(new Uint8Array(8)),
      (n) => ALFABETO[n % ALFABETO.length],
   ).join("");

export const normalizarCodigo = (codigo: string) =>
   codigo.toUpperCase().replace(/[^A-Z0-9]/g, "");

const ANCLAS_SECCION = new Set([
   "INICIO",
   "CELEBRACION",
   "ITINERARIO",
   "GALERIA",
   "JUEGO",
   "FIESTA",
   "PANEL",
]);

export function obtenerCodigoDeHash(
   hashActual = window.location.hash,
): string {
   const segmento =
      hashActual.replace(/^#\/?/, "").trim().split("/").filter(Boolean)[0] ||
      "";
   if (!segmento) return "";
   let codigo = segmento;
   try {
      codigo = decodeURIComponent(segmento);
   } catch {
      codigo = segmento;
   }
   const normalizado = normalizarCodigo(codigo);
   if (!normalizado || ANCLAS_SECCION.has(normalizado)) return "";
   return normalizado;
}

export function obtenerInvitadoLocal(
   hashActual = window.location.hash,
): Invitado | null {
   const buscado = obtenerCodigoDeHash(hashActual);
   if (!buscado) return null;
   return (
      invitadosRegistrados.find(
         (i) => normalizarCodigo(i.codigoInvitacion) === buscado,
      ) ?? null
   );
}
