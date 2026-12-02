import { config } from "./config";
import type { Invitado } from "./invitados";

export type ConfirmacionRegistro = {
   fecha: string;
   codigo: string;
   nombre: string;
   asistira: boolean;
   mensaje: string;
};

export type ResultadoPanelRemoto =
   | {
        estado: "ok";
        invitados: Invitado[];
        mensaje: string;
        confirmaciones: ConfirmacionRegistro[];
     }
   | { estado: "clave_invalida" }
   | { estado: "no_disponible" };

const esAppsScript = (url: string) => url.includes("script.google.com");

const urlApi = () => config.apiUrl.trim();

export const tieneApiRemota = () => esAppsScript(urlApi());

/**
 * Busca un invitado por código en Google Sheets (no devuelve el celular).
 * Devuelve `null` si no existe o si el backend aún no soporta lectura.
 */
export async function obtenerInvitadoRemoto(
   codigo: string,
): Promise<Invitado | null> {
   const api = urlApi();
   if (!esAppsScript(api) || !codigo) return null;

   try {
      const res = await fetch(
         `${api}?accion=invitado&codigo=${encodeURIComponent(codigo)}`,
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (!data?.ok || !data.invitado) return null;
      return {
         codigoInvitacion: String(data.invitado.codigoInvitacion || codigo),
         nombre: String(data.invitado.nombre || ""),
         apellidos: String(data.invitado.apellidos || ""),
      };
   } catch {
      return null;
   }
}

/**
 * Carga la lista completa (con celulares), el mensaje de WhatsApp y las
 * confirmaciones desde Google Sheets validando la clave en el servidor.
 */
export async function cargarPanelRemoto(
   clave: string,
): Promise<ResultadoPanelRemoto> {
   const api = urlApi();
   if (!esAppsScript(api)) return { estado: "no_disponible" };

   try {
      const res = await fetch(
         `${api}?accion=panel&clave=${encodeURIComponent(clave)}`,
      );
      if (!res.ok) return { estado: "no_disponible" };
      const data = await res.json();
      if (data?.ok === false && /clave/i.test(String(data.error || ""))) {
         return { estado: "clave_invalida" };
      }
      if (!data?.ok || !Array.isArray(data.invitados)) {
         return { estado: "no_disponible" };
      }
      return {
         estado: "ok",
         invitados: data.invitados,
         mensaje: typeof data.mensaje === "string" ? data.mensaje : "",
         confirmaciones: Array.isArray(data.confirmaciones)
            ? data.confirmaciones
            : [],
      };
   } catch {
      return { estado: "no_disponible" };
   }
}

/**
 * Guarda la lista de invitados y el mensaje personalizado directo en Google Sheets.
 */
export async function guardarPanelRemoto(params: {
   clave: string;
   invitados: Invitado[];
   mensaje: string;
}): Promise<{ ok: boolean; error?: string }> {
   const api = urlApi();
   if (!esAppsScript(api)) {
      return { ok: false, error: "No hay Google Apps Script configurado." };
   }

   const res = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
         tipo: "guardar_panel",
         clave: params.clave,
         invitados: params.invitados,
         mensaje: params.mensaje,
      }),
   });

   if (!res.ok) {
      return { ok: false, error: "No se pudo conectar con Google Sheets." };
   }

   try {
      const data = await res.json();
      if (data?.ok) return { ok: true };
      return {
         ok: false,
         error: String(data?.error || "No se pudo guardar en Google Sheets."),
      };
   } catch {
      return {
         ok: false,
         error: "Respuesta inválida del script. Verifica que publicaste google-apps-script/Code.gs.",
      };
   }
}

/**
 * Envía una confirmación de asistencia (RSVP) a Google Sheets o al endpoint local.
 */
export async function enviarConfirmacion(body: {
   codigo: string;
   nombre: string;
   asistira: boolean;
   mensaje: string;
}) {
   const endpoint = urlApi() || config.rsvpEndpoint;
   const esScript = esAppsScript(endpoint);
   const payload = JSON.stringify({ tipo: "rsvp", ...body });

   if (esScript) {
      try {
         const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: payload,
         });
         if (res.ok) return;
      } catch {
         // Respaldo no-cors para compatibilidad con scripts antiguos
         await fetch(endpoint, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: payload,
         });
         return;
      }
   }

   const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
   });
   if (!response.ok) throw new Error("No se pudo guardar");
}
