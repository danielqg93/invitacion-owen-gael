/**
 * ============================================================
 *  BACKEND GRATIS EN GOOGLE SHEETS — INVITACIÓN SAFARI (OWEN GAEL)
 * ============================================================
 *  Crea automáticamente 3 pestañas en tu Google Sheet:
 *   1. Invitados      -> codigoInvitacion | nombre | apellidos | celular
 *   2. Config         -> clave | valor (ej. mensaje_whatsapp)
 *   3. Confirmaciones -> fecha | codigo | nombre | asistira | mensaje
 *
 *  Despliegue: Implementar -> Nueva implementación -> Aplicación web
 *   - Ejecutar como: Yo
 *   - Quién tiene acceso: Cualquier persona
 */

const CLAVE_PANEL = "owengael1"; // Cambia esta clave si deseas (debe coincidir con la que usas en #/panel)

const HOJA_INVITADOS = "Invitados";
const HOJA_CONFIG = "Config";
const HOJA_CONFIRMACIONES = "Confirmaciones";

const MENSAJE_POR_DEFECTO =
   "¡Hola, {nombre}! 🦁🌿 Estás invitado al cumpleaños de {cumpleanero}. Abre tu invitación aquí: {link}";

function doGet(e) {
   try {
      const params = (e && e.parameter) || {};
      const accion = String(params.accion || "").trim().toLowerCase();

      if (accion === "invitado") {
         const codigo = normalizarCodigo_(params.codigo || "");
         if (!codigo) {
            return responderJson_({ ok: true, invitado: null });
         }
         const lista = leerInvitados_();
         const encontrado =
            lista.find((i) => normalizarCodigo_(i.codigoInvitacion) === codigo) ||
            null;
         if (!encontrado) {
            return responderJson_({ ok: true, invitado: null });
         }
         // Nunca devolvemos el celular al público
         return responderJson_({
            ok: true,
            invitado: {
               codigoInvitacion: encontrado.codigoInvitacion,
               nombre: encontrado.nombre,
               apellidos: encontrado.apellidos,
            },
         });
      }

      if (accion === "panel") {
         const clave = String(params.clave || "").trim();
         if (clave !== CLAVE_PANEL) {
            return responderJson_({ ok: false, error: "Clave incorrecta" });
         }
         return responderJson_({
            ok: true,
            invitados: leerInvitados_(),
            mensaje: leerMensaje_(),
            confirmaciones: leerConfirmaciones_(),
         });
      }

      return responderJson_({ ok: true, servicio: "invitacion-safari" });
   } catch (err) {
      return responderJson_({ ok: false, error: String(err) });
   }
}

function doPost(e) {
   try {
      const texto = (e && e.postData && e.postData.contents) || "{}";
      const data = JSON.parse(texto);
      const tipo = String(data.tipo || "rsvp").trim().toLowerCase();

      if (tipo === "guardar_panel") {
         const clave = String(data.clave || "").trim();
         if (clave !== CLAVE_PANEL) {
            return responderJson_({ ok: false, error: "Clave incorrecta" });
         }
         if (Array.isArray(data.invitados)) {
            guardarInvitados_(data.invitados);
         }
         if (typeof data.mensaje === "string") {
            guardarMensaje_(data.mensaje);
         }
         return responderJson_({ ok: true });
      }

      // Confirmación de asistencia (RSVP)
      if (typeof data.asistira !== "boolean") {
         return responderJson_({
            ok: false,
            error: "La asistencia es obligatoria",
         });
      }

      const hoja = asegurarHoja_(HOJA_CONFIRMACIONES, [
         "Fecha",
         "Código",
         "Nombre",
         "Asistirá",
         "Mensaje",
      ]);

      const fechaPeru = Utilities.formatDate(
         new Date(),
         "America/Lima",
         "dd/MM/yyyy HH:mm:ss",
      );

      hoja.appendRow([
         fechaPeru,
         String(data.codigo || "").trim(),
         String(data.nombre || "Invitado sin código").trim(),
         data.asistira ? "Sí" : "No",
         String(data.mensaje || "").trim(),
      ]);

      return responderJson_({ ok: true });
   } catch (err) {
      return responderJson_({ ok: false, error: String(err) });
   }
}

/* ------------------------------------------------------------ */
/* Funciones auxiliares                                          */
/* ------------------------------------------------------------ */

function responderJson_(objeto) {
   return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(
      ContentService.MimeType.JSON,
   );
}

function normalizarCodigo_(texto) {
   return String(texto || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
}

function asegurarHoja_(nombre, encabezados) {
   const ss = SpreadsheetApp.getActiveSpreadsheet();
   let hoja = ss.getSheetByName(nombre);
   if (!hoja) {
      hoja = ss.insertSheet(nombre);
   }
   if (hoja.getLastRow() === 0) {
      hoja.appendRow(encabezados);
      hoja.getRange(1, 1, 1, encabezados.length).setFontWeight("bold");
      hoja.setFrozenRows(1);
   }
   return hoja;
}

function leerInvitados_() {
   const hoja = asegurarHoja_(HOJA_INVITADOS, [
      "codigoInvitacion",
      "nombre",
      "apellidos",
      "celular",
   ]);
   const ultimaFila = hoja.getLastRow();
   if (ultimaFila < 2) return [];

   const valores = hoja.getRange(2, 1, ultimaFila - 1, 4).getDisplayValues();
   const resultado = [];
   for (let i = 0; i < valores.length; i++) {
      const codigo = String(valores[i][0] || "").trim();
      const nombre = String(valores[i][1] || "").trim();
      const apellidos = String(valores[i][2] || "").trim();
      const celular = String(valores[i][3] || "").trim();
      if (!codigo && !nombre) continue;
      resultado.push({
         codigoInvitacion: codigo,
         nombre: nombre,
         apellidos: apellidos,
         telefono: celular,
      });
   }
   return resultado;
}

function guardarInvitados_(lista) {
   const hoja = asegurarHoja_(HOJA_INVITADOS, [
      "codigoInvitacion",
      "nombre",
      "apellidos",
      "celular",
   ]);
   const ultimaFila = hoja.getLastRow();
   if (ultimaFila >= 2) {
      hoja.getRange(2, 1, ultimaFila - 1, 4).clearContent();
   }

   const filas = [];
   for (let i = 0; i < lista.length; i++) {
      const item = lista[i] || {};
      const nombre = String(item.nombre || "").trim();
      const apellidos = String(item.apellidos || "").trim();
      const codigo = String(item.codigoInvitacion || "").trim();
      const celular = String(item.telefono || item.celular || "").trim();
      if (!nombre && !apellidos) continue;
      filas.push([codigo, nombre, apellidos, celular]);
   }

   if (filas.length > 0) {
      // Guardamos como texto para no perder ceros iniciales en celulares o códigos
      const rango = hoja.getRange(2, 1, filas.length, 4);
      rango.setNumberFormat("@");
      rango.setValues(filas);
   }
}

function leerMensaje_() {
   const hoja = asegurarHoja_(HOJA_CONFIG, ["clave", "valor"]);
   const ultimaFila = hoja.getLastRow();
   if (ultimaFila < 2) return MENSAJE_POR_DEFECTO;

   const valores = hoja.getRange(2, 1, ultimaFila - 1, 2).getDisplayValues();
   for (let i = 0; i < valores.length; i++) {
      if (String(valores[i][0] || "").trim() === "mensaje_whatsapp") {
         const texto = String(valores[i][1] || "");
         return texto || MENSAJE_POR_DEFECTO;
      }
   }
   return MENSAJE_POR_DEFECTO;
}

function guardarMensaje_(mensaje) {
   const hoja = asegurarHoja_(HOJA_CONFIG, ["clave", "valor"]);
   const ultimaFila = hoja.getLastRow();
   if (ultimaFila >= 2) {
      const valores = hoja.getRange(2, 1, ultimaFila - 1, 2).getDisplayValues();
      for (let i = 0; i < valores.length; i++) {
         if (String(valores[i][0] || "").trim() === "mensaje_whatsapp") {
            hoja.getRange(i + 2, 2).setNumberFormat("@").setValue(mensaje);
            return;
         }
      }
   }
   hoja.appendRow(["mensaje_whatsapp", mensaje]);
}

function leerConfirmaciones_() {
   const hoja = asegurarHoja_(HOJA_CONFIRMACIONES, [
      "Fecha",
      "Código",
      "Nombre",
      "Asistirá",
      "Mensaje",
   ]);
   const ultimaFila = hoja.getLastRow();
   if (ultimaFila < 2) return [];

   const valores = hoja.getRange(2, 1, ultimaFila - 1, 5).getDisplayValues();
   const resultado = [];
   for (let i = valores.length - 1; i >= 0; i--) {
      const fecha = String(valores[i][0] || "").trim();
      const codigo = String(valores[i][1] || "").trim();
      const nombre = String(valores[i][2] || "").trim();
      const asistiraTexto = String(valores[i][3] || "").trim().toLowerCase();
      const mensaje = String(valores[i][4] || "").trim();
      if (!nombre && !fecha) continue;
      resultado.push({
         fecha: fecha,
         codigo: codigo,
         nombre: nombre,
         asistira: asistiraTexto === "sí" || asistiraTexto === "si" || asistiraTexto === "true",
         mensaje: mensaje,
      });
   }
   return resultado;
}
