import { useCallback, useEffect, useMemo, useState } from "react";
import {
   type ConfirmacionRegistro,
   cargarPanelRemoto,
   guardarPanelRemoto,
   tieneApiRemota,
} from "./api";
import { config } from "./config";
import {
   type Invitado,
   generarCodigoInvitacion,
   invitadosRegistrados,
   normalizarCodigo,
} from "./invitados";

type FilaInvitado = {
   id: string;
   nombre: string;
   apellidos: string;
   celular: string;
   codigoInvitacion: string;
};

type SesionPanel = {
   clave: string;
   conectadoSheets: boolean;
   invitadosIniciales: Invitado[];
   mensajeInicial: string;
   confirmacionesIniciales: ConfirmacionRegistro[];
};

const CLAVE_SESION_VALOR = "panel-saf-clave";
const CLAVE_BORRADOR = `panel-borrador-${config.panel.prefijoCodigo}`;
const CLAVE_MENSAJE = `panel-mensaje-${config.panel.prefijoCodigo}`;

const urlBase = () => `${window.location.origin}${import.meta.env.BASE_URL}`;
const linkInvitado = (codigo: string) => `${urlBase()}#${codigo}`;
const soloDigitos = (tel: string) => tel.replace(/\D/g, "");
const nuevoId = () => Math.random().toString(36).slice(2, 10);
const nombreFila = (f: Pick<FilaInvitado, "nombre" | "apellidos">) =>
   `${f.nombre.trim()} ${f.apellidos.trim()}`.trim();

const aFila = (inv: Invitado): FilaInvitado => ({
   id: nuevoId(),
   nombre: inv.nombre,
   apellidos: inv.apellidos,
   celular: inv.telefono ?? "",
   codigoInvitacion: inv.codigoInvitacion,
});

function aListaGuardable(filas: FilaInvitado[], incluirTelefono: boolean): Invitado[] {
   return filas
      .filter((f) => nombreFila(f))
      .map((f) => {
         const base: Invitado = {
            nombre: f.nombre.trim(),
            apellidos: f.apellidos.trim(),
            codigoInvitacion: f.codigoInvitacion,
         };
         if (incluirTelefono && f.celular.trim()) {
            base.telefono = f.celular.trim();
         }
         return base;
      });
}

const armarMensaje = (fila: FilaInvitado, plantilla: string) =>
   plantilla
      .split("{nombre}")
      .join(nombreFila(fila))
      .split("{cumpleanero}")
      .join(config.nombre)
      .split("{link}")
      .join(linkInvitado(fila.codigoInvitacion));

const linkWhatsApp = (fila: FilaInvitado, plantilla: string) => {
   const tel = soloDigitos(fila.celular);
   const numero = tel.length === 9 ? `51${tel}` : tel;
   return `https://wa.me/${numero}?text=${encodeURIComponent(armarMensaje(fila, plantilla))}`;
};

function descargarJson(lista: Invitado[]) {
   const contenido = `${JSON.stringify(lista, null, 4)}\n`;
   const url = URL.createObjectURL(
      new Blob([contenido], { type: "application/json" }),
   );
   const enlace = document.createElement("a");
   enlace.href = url;
   enlace.download = "invitados.json";
   enlace.click();
   URL.revokeObjectURL(url);
}

function leerBorrador(): FilaInvitado[] | null {
   try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) || "null");
      if (!Array.isArray(guardado)) return null;
      return guardado.map((f) => ({
         id: String(f.id || nuevoId()),
         nombre: String(f.nombre || ""),
         apellidos: String(f.apellidos || ""),
         celular: String(f.celular || ""),
         codigoInvitacion: String(
            f.codigoInvitacion || generarCodigoInvitacion(),
         ),
      }));
   } catch {
      return null;
   }
}

function leerMensajeLocal(): string {
   try {
      const guardado = localStorage.getItem(CLAVE_MENSAJE);
      return guardado !== null ? guardado : config.panel.mensaje;
   } catch {
      return config.panel.mensaje;
   }
}

export function Panel() {
   const [sesion, setSesion] = useState<SesionPanel | null>(null);
   const [clave, setClave] = useState("");
   const [cargando, setCargando] = useState(() => {
      try {
         return Boolean(sessionStorage.getItem(CLAVE_SESION_VALOR));
      } catch {
         return false;
      }
   });
   const [errorClave, setErrorClave] = useState("");

   const autenticar = useCallback(async (claveIngresada: string) => {
      const limpia = claveIngresada.trim();
      if (!limpia) return;
      setCargando(true);
      setErrorClave("");

      if (tieneApiRemota()) {
         const remoto = await cargarPanelRemoto(limpia);
         if (remoto.estado === "ok") {
            try {
               sessionStorage.setItem(CLAVE_SESION_VALOR, limpia);
            } catch {
               // noop
            }
            setSesion({
               clave: limpia,
               conectadoSheets: true,
               invitadosIniciales: remoto.invitados,
               mensajeInicial: remoto.mensaje || config.panel.mensaje,
               confirmacionesIniciales: remoto.confirmaciones,
            });
            setCargando(false);
            return;
         }
         if (remoto.estado === "clave_invalida") {
            try {
               sessionStorage.removeItem(CLAVE_SESION_VALOR);
            } catch {
               // noop
            }
            setErrorClave("Clave incorrecta");
            setCargando(false);
            return;
         }
      }

      // Respaldo local (si el Google Apps Script aún no tiene el nuevo Code.gs)
      if (limpia === config.panel.clave) {
         try {
            sessionStorage.setItem(CLAVE_SESION_VALOR, limpia);
         } catch {
            // noop
         }
         setSesion({
            clave: limpia,
            conectadoSheets: false,
            invitadosIniciales: invitadosRegistrados,
            mensajeInicial: leerMensajeLocal(),
            confirmacionesIniciales: [],
         });
      } else {
         try {
            sessionStorage.removeItem(CLAVE_SESION_VALOR);
         } catch {
            // noop
         }
         setErrorClave("Clave incorrecta");
      }
      setCargando(false);
   }, []);

   useEffect(() => {
      try {
         const guardada = sessionStorage.getItem(CLAVE_SESION_VALOR);
         if (guardada) {
            void autenticar(guardada);
         }
      } catch {
         setCargando(false);
      }
   }, [autenticar]);

   const cerrarSesion = () => {
      try {
         sessionStorage.removeItem(CLAVE_SESION_VALOR);
      } catch {
         // noop
      }
      setSesion(null);
      setClave("");
      setErrorClave("");
   };

   if (!sesion) {
      return (
         <main className="panel panel-login">
            <form
               className="panel-tarjeta"
               onSubmit={(e) => {
                  e.preventDefault();
                  void autenticar(clave);
               }}
            >
               <p className="panel-etiqueta">Panel del cumpleañero</p>
               <h1>{config.nombre}</h1>
               <label className="panel-campo">
                  <span>Clave</span>
                  <input
                     type="password"
                     value={clave}
                     onChange={(e) => {
                        setClave(e.target.value);
                        setErrorClave("");
                     }}
                     disabled={cargando}
                     autoFocus
                  />
               </label>
               {errorClave && <p className="panel-error">{errorClave}</p>}
               <button
                  type="submit"
                  className="panel-boton panel-boton-solido"
                  disabled={cargando}
               >
                  {cargando ? "Verificando…" : "Entrar"}
               </button>
            </form>
         </main>
      );
   }

   return <PanelLista sesion={sesion} onCerrarSesion={cerrarSesion} />;
}

function PanelLista({
   sesion,
   onCerrarSesion,
}: {
   sesion: SesionPanel;
   onCerrarSesion: () => void;
}) {
   const [conectadoSheets, setConectadoSheets] = useState(
      sesion.conectadoSheets,
   );
   const [publicados, setPublicados] = useState<Invitado[]>(
      sesion.invitadosIniciales,
   );
   const [mensajePublicado, setMensajePublicado] = useState(
      sesion.mensajeInicial,
   );
   const [confirmaciones, setConfirmaciones] = useState<ConfirmacionRegistro[]>(
      sesion.confirmacionesIniciales,
   );

   const [filas, setFilas] = useState<FilaInvitado[]>(() =>
      sesion.conectadoSheets
         ? sesion.invitadosIniciales.map(aFila)
         : (leerBorrador() ?? sesion.invitadosIniciales.map(aFila)),
   );
   const [plantillaMensaje, setPlantillaMensaje] = useState(
      sesion.mensajeInicial,
   );
   const [textoPegado, setTextoPegado] = useState("");
   const [copiadoId, setCopiadoId] = useState("");
   const [estadoGuardado, setEstadoGuardado] = useState<
      "idle" | "saving" | "ok" | "error"
   >("idle");
   const [errorGuardado, setErrorGuardado] = useState("");
   const [recargando, setRecargando] = useState(false);

   useEffect(() => {
      if (conectadoSheets) return;
      try {
         localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(filas));
      } catch {
         // noop
      }
   }, [filas, conectadoSheets]);

   useEffect(() => {
      if (conectadoSheets) return;
      try {
         localStorage.setItem(CLAVE_MENSAJE, plantillaMensaje);
      } catch {
         // noop
      }
   }, [plantillaMensaje, conectadoSheets]);

   const listaConTelefonos = useMemo(() => aListaGuardable(filas, true), [filas]);
   const listaSinTelefonos = useMemo(
      () => aListaGuardable(filas, false),
      [filas],
   );

   const hayCambiosLista = useMemo(() => {
      const base = conectadoSheets ? listaConTelefonos : listaSinTelefonos;
      const comparacion = conectadoSheets
         ? publicados.map((p) => ({
              nombre: p.nombre,
              apellidos: p.apellidos,
              codigoInvitacion: p.codigoInvitacion,
              ...(p.telefono?.trim() ? { telefono: p.telefono.trim() } : {}),
           }))
         : publicados.map((p) => ({
              nombre: p.nombre,
              apellidos: p.apellidos,
              codigoInvitacion: p.codigoInvitacion,
           }));
      return JSON.stringify(base) !== JSON.stringify(comparacion);
   }, [conectadoSheets, listaConTelefonos, listaSinTelefonos, publicados]);

   const hayCambiosMensaje = plantillaMensaje !== mensajePublicado;
   const hayCambios = hayCambiosLista || hayCambiosMensaje;

   const validas = filas.filter((f) => nombreFila(f));

   const generarCodigosUnicos = (actuales: FilaInvitado[], cantidad: number) => {
      const usados = new Set(
         [
            ...publicados.map((i) => i.codigoInvitacion),
            ...actuales.map((i) => i.codigoInvitacion),
         ].map(normalizarCodigo),
      );
      return Array.from({ length: cantidad }, () => {
         let codigo = "";
         do {
            codigo = generarCodigoInvitacion();
         } while (usados.has(normalizarCodigo(codigo)));
         usados.add(normalizarCodigo(codigo));
         return { codigoInvitacion: codigo };
      });
   };

   const agregarFila = () => {
      setEstadoGuardado("idle");
      setFilas((actual) => {
         const [nuevo] = generarCodigosUnicos(actual, 1);
         return [
            ...actual,
            { id: nuevoId(), nombre: "", apellidos: "", celular: "", ...nuevo },
         ];
      });
   };

   const actualizarFila = (
      id: string,
      campo: keyof FilaInvitado,
      valor: string,
   ) => {
      setEstadoGuardado("idle");
      setFilas((actual) =>
         actual.map((f) => (f.id === id ? { ...f, [campo]: valor } : f)),
      );
   };

   const quitarFila = (fila: FilaInvitado) => {
      const completo = nombreFila(fila);
      if (
         completo &&
         !window.confirm(`¿Quitar a ${completo} de la lista?`)
      ) {
         return;
      }
      setEstadoGuardado("idle");
      setFilas((actual) => actual.filter((f) => f.id !== fila.id));
   };

   const importarExcel = () => {
      const lineas = textoPegado
         .split("\n")
         .map((linea) => linea.split(/\t|[,;]/).map((c) => c.trim()))
         .filter(([nombre, apellidos]) => Boolean(nombre || apellidos));
      if (!lineas.length) return;

      setEstadoGuardado("idle");
      setFilas((actual) => {
         const copia = actual.map((f) => ({ ...f }));
         const nuevos: Omit<FilaInvitado, "codigoInvitacion">[] = [];
         for (const [nombre = "", apellidos = "", celular = ""] of lineas) {
            const claveNombre = `${nombre} ${apellidos}`.trim().toLowerCase();
            const existente = copia.find(
               (f) => nombreFila(f).toLowerCase() === claveNombre,
            );
            if (existente) {
               Object.assign(existente, {
                  nombre: nombre || existente.nombre,
                  apellidos: apellidos || existente.apellidos,
                  celular: celular || existente.celular,
               });
            } else {
               nuevos.push({
                  id: nuevoId(),
                  nombre,
                  apellidos,
                  celular,
               });
            }
         }
         const codigos = generarCodigosUnicos(copia, nuevos.length);
         return [
            ...copia,
            ...nuevos.map((f, idx) => ({ ...f, ...codigos[idx] })),
         ];
      });
      setTextoPegado("");
   };

   const restaurarPublicada = () => {
      if (
         window.confirm(
            "¿Descartar los cambios sin guardar y volver a la última lista guardada?",
         )
      ) {
         setFilas(publicados.map(aFila));
         setPlantillaMensaje(mensajePublicado);
         setEstadoGuardado("idle");
         setErrorGuardado("");
      }
   };

   const guardarEnSheets = async () => {
      setEstadoGuardado("saving");
      setErrorGuardado("");
      try {
         const res = await guardarPanelRemoto({
            clave: sesion.clave,
            invitados: listaConTelefonos,
            mensaje: plantillaMensaje,
         });
         if (res.ok) {
            setPublicados(listaConTelefonos);
            setMensajePublicado(plantillaMensaje);
            setEstadoGuardado("ok");
            window.setTimeout(() => setEstadoGuardado("idle"), 3000);
         } else {
            setEstadoGuardado("error");
            setErrorGuardado(res.error || "No se pudo guardar en Google Sheets.");
         }
      } catch {
         setEstadoGuardado("error");
         setErrorGuardado("Error de conexión con Google Sheets.");
      }
   };

   const recargarDesdeSheets = async () => {
      if (
         hayCambios &&
         !window.confirm(
            "Tienes cambios sin guardar. ¿Recargar de Google Sheets y descartarlos?",
         )
      ) {
         return;
      }
      setRecargando(true);
      const remoto = await cargarPanelRemoto(sesion.clave);
      if (remoto.estado === "ok") {
         setConectadoSheets(true);
         setPublicados(remoto.invitados);
         setFilas(remoto.invitados.map(aFila));
         const msg = remoto.mensaje || config.panel.mensaje;
         setMensajePublicado(msg);
         setPlantillaMensaje(msg);
         setConfirmaciones(remoto.confirmaciones);
         setEstadoGuardado("idle");
      }
      setRecargando(false);
   };

   const copiarLink = async (link: string, id: string) => {
      try {
         await navigator.clipboard.writeText(link);
      } catch {
         const area = document.createElement("textarea");
         area.value = link;
         document.body.appendChild(area);
         area.select();
         document.execCommand("copy");
         area.remove();
      }
      setCopiadoId(id);
      window.setTimeout(() => setCopiadoId(""), 1500);
   };

   const asistentes = confirmaciones.filter((c) => c.asistira).length;
   const noAsistentes = confirmaciones.length - asistentes;

   return (
      <main className="panel">
         <header className="panel-cabecera">
            <p className="panel-etiqueta">Panel del cumpleañero</p>
            <h1>{config.nombre}</h1>
            <p>
               {validas.length}{" "}
               {validas.length === 1 ? "invitación" : "invitaciones"}
            </p>
            <div className="panel-estado-barra">
               <span
                  className={`panel-pill ${conectadoSheets ? "is-ok" : "is-local"}`}
               >
                  {conectadoSheets
                     ? "✓ Conectado a Google Sheets"
                     : "Modo local (sin Google Sheets)"}
               </span>
               {conectadoSheets && (
                  <button
                     type="button"
                     className="panel-link-btn"
                     onClick={() => void recargarDesdeSheets()}
                     disabled={recargando}
                  >
                     {recargando ? "Actualizando…" : "Actualizar"}
                  </button>
               )}
               <button
                  type="button"
                  className="panel-link-btn"
                  onClick={onCerrarSesion}
               >
                  Salir
               </button>
            </div>
         </header>

         {!conectadoSheets && (
            <div className="panel-aviso">
               <p>
                  <b>Conecta tu Google Sheet gratis:</b> para guardar invitados,
                  el mensaje de WhatsApp y ver confirmaciones en tiempo real
                  desde GitHub Pages, despliega{" "}
                  <code>google-apps-script/Code.gs</code> y pega su URL en{" "}
                  <code>src/config.ts → apiUrl</code>.
               </p>
            </div>
         )}

         <section className="panel-tarjeta">
            <h2>1. Tu lista de invitados</h2>
            <p className="panel-ayuda">
               Una fila por persona o familia. El celular solo sirve para abrir
               WhatsApp con esa persona: nunca se muestra en la invitación
               pública.
            </p>
            <div className="tabla-invitados sin-pases">
               <div className="tabla-fila tabla-cabecera" aria-hidden="true">
                  <span>Nombres</span>
                  <span>Apellidos</span>
                  <span>Celular</span>
                  <span className="sr-only">Quitar</span>
               </div>
               {filas.map((fila) => (
                  <div className="tabla-fila" key={fila.id}>
                     <label className="tabla-celda celda-nombre">
                        <span>Nombres</span>
                        <input
                           value={fila.nombre}
                           onChange={(e) =>
                              actualizarFila(fila.id, "nombre", e.target.value)
                           }
                           placeholder="María José / Familia"
                        />
                     </label>
                     <label className="tabla-celda">
                        <span>Apellidos</span>
                        <input
                           value={fila.apellidos}
                           onChange={(e) =>
                              actualizarFila(
                                 fila.id,
                                 "apellidos",
                                 e.target.value,
                              )
                           }
                           placeholder="Rodríguez Paz"
                        />
                     </label>
                     <label className="tabla-celda">
                        <span>Celular</span>
                        <input
                           type="tel"
                           inputMode="tel"
                           value={fila.celular}
                           onChange={(e) =>
                              actualizarFila(fila.id, "celular", e.target.value)
                           }
                           placeholder="Opcional"
                        />
                     </label>
                     <button
                        type="button"
                        className="tabla-quitar"
                        onClick={() => quitarFila(fila)}
                        aria-label={`Quitar ${nombreFila(fila) || "fila"}`}
                        title="Quitar"
                     >
                        ×
                     </button>
                  </div>
               ))}
            </div>

            <div className="panel-botones">
               <button
                  type="button"
                  className="panel-boton panel-boton-claro"
                  onClick={agregarFila}
               >
                  + Agregar invitado
               </button>
               {conectadoSheets && hayCambios && (
                  <button
                     type="button"
                     className="panel-boton panel-boton-solido"
                     onClick={() => void guardarEnSheets()}
                     disabled={estadoGuardado === "saving"}
                  >
                     {estadoGuardado === "saving"
                        ? "Guardando…"
                        : "Guardar en Google Sheets"}
                  </button>
               )}
               {hayCambios && (
                  <button
                     type="button"
                     className="panel-boton panel-boton-fantasma panel-boton-sm"
                     onClick={restaurarPublicada}
                  >
                     Descartar cambios
                  </button>
               )}
            </div>

            {estadoGuardado === "ok" && (
               <p className="panel-ok">
                  ✓ Cambios guardados en Google Sheets. Los links ya están
                  activos.
               </p>
            )}
            {estadoGuardado === "error" && (
               <p className="panel-error">{errorGuardado}</p>
            )}

            <details className="panel-pegar">
               <summary>¿Tienes la lista en Excel? Pégala aquí</summary>
               <p className="panel-ayuda">
                  Copia las columnas en este orden:{" "}
                  <b>nombres, apellidos, celular</b>. Si un invitado ya está en
                  la lista, se actualizan sus datos y conserva su link.
               </p>
               <textarea
                  value={textoPegado}
                  onChange={(e) => setTextoPegado(e.target.value)}
                  rows={4}
                  placeholder={
                     "Familia\tRodríguez Paz\t987654321\nCarlos\tFernández"
                  }
               />
               <button
                  type="button"
                  className="panel-boton panel-boton-claro panel-boton-sm"
                  onClick={importarExcel}
                  disabled={!textoPegado.trim()}
               >
                  Agregar a la tabla
               </button>
            </details>

            {!conectadoSheets && hayCambiosLista && (
               <div className="panel-aviso">
                  <p>
                     <b>Modo local:</b> sin Google Sheets conectado, descarga el
                     archivo y reemplaza <code>db/invitados.json</code> para
                     publicar los cambios.
                  </p>
                  <button
                     type="button"
                     className="panel-boton panel-boton-solido"
                     onClick={() => descargarJson(listaSinTelefonos)}
                  >
                     Descargar invitados.json
                  </button>
               </div>
            )}
         </section>

         <section className="panel-tarjeta">
            <h2>2. Mensaje que se envía</h2>
            <p className="panel-ayuda">
               Edita el texto que se abrirá en WhatsApp. Puedes usar{" "}
               <code>{"{nombre}"}</code>, <code>{"{cumpleanero}"}</code> y{" "}
               <code>{"{link}"}</code> (se reemplazan automáticamente por cada
               invitado).
            </p>
            <textarea
               value={plantillaMensaje}
               onChange={(e) => {
                  setEstadoGuardado("idle");
                  setPlantillaMensaje(e.target.value);
               }}
               rows={3}
               aria-label="Plantilla del mensaje de WhatsApp"
            />
            <div className="panel-botones">
               {conectadoSheets && hayCambios && (
                  <button
                     type="button"
                     className="panel-boton panel-boton-solido panel-boton-sm"
                     onClick={() => void guardarEnSheets()}
                     disabled={estadoGuardado === "saving"}
                  >
                     {estadoGuardado === "saving"
                        ? "Guardando…"
                        : "Guardar mensaje en Google Sheets"}
                  </button>
               )}
               {plantillaMensaje !== config.panel.mensaje && (
                  <button
                     type="button"
                     className="panel-boton panel-boton-fantasma panel-boton-sm"
                     onClick={() => {
                        setEstadoGuardado("idle");
                        setPlantillaMensaje(config.panel.mensaje);
                     }}
                  >
                     Restaurar mensaje original
                  </button>
               )}
            </div>
            <p className="panel-etiqueta">Vista previa</p>
            <p className="panel-mensaje">
               {validas[0]
                  ? armarMensaje(validas[0], plantillaMensaje)
                  : plantillaMensaje}
            </p>
         </section>

         <section className="panel-tarjeta">
            <h2>3. Envía cada invitación</h2>
            {conectadoSheets && hayCambiosLista && (
               <p className="panel-ayuda">
                  Recuerda pulsar <b>Guardar en Google Sheets</b> antes de
                  enviar links nuevos para que tus invitados vean su nombre al
                  abrirlos.
               </p>
            )}
            <ul className="panel-lista">
               {validas.map((fila) => {
                  const link = linkInvitado(fila.codigoInvitacion);
                  return (
                     <li key={fila.id}>
                        <div className="panel-invitado">
                           <b>{nombreFila(fila)}</b>
                           <span>
                              <code>{fila.codigoInvitacion}</code>
                           </span>
                           <a
                              href={link}
                              target="_blank"
                              rel="noreferrer"
                              className="panel-link"
                           >
                              {link}
                           </a>
                        </div>
                        <div className="panel-acciones">
                           <a
                              className="panel-boton panel-boton-solido panel-boton-sm"
                              href={linkWhatsApp(fila, plantillaMensaje)}
                              target="_blank"
                              rel="noreferrer"
                           >
                              WhatsApp
                           </a>
                           <button
                              type="button"
                              className="panel-boton panel-boton-fantasma panel-boton-sm"
                              onClick={() => copiarLink(link, fila.id)}
                           >
                              {copiadoId === fila.id
                                 ? "¡Copiado!"
                                 : "Copiar link"}
                           </button>
                        </div>
                     </li>
                  );
               })}
            </ul>
         </section>

         {conectadoSheets && (
            <section className="panel-tarjeta">
               <div className="panel-fila-titulo">
                  <h2>4. Confirmaciones ({confirmaciones.length})</h2>
                  <button
                     type="button"
                     className="panel-boton panel-boton-fantasma panel-boton-sm"
                     onClick={() => void recargarDesdeSheets()}
                     disabled={recargando}
                  >
                     {recargando ? "Actualizando…" : "Actualizar"}
                  </button>
               </div>
               <p className="panel-ayuda">
                  {asistentes} confirman asistencia · {noAsistentes} no podrán
                  ir
               </p>
               {confirmaciones.length === 0 ? (
                  <p className="panel-ayuda">
                     Todavía no hay confirmaciones registradas.
                  </p>
               ) : (
                  <ul className="panel-lista">
                     {confirmaciones.map((c, idx) => (
                        <li key={`${c.fecha}-${c.nombre}-${idx}`}>
                           <div className="panel-invitado">
                              <b>{c.nombre}</b>
                              <span>
                                 {c.fecha}
                                 {c.codigo ? ` · ${c.codigo}` : ""}
                              </span>
                              {c.mensaje && (
                                 <span className="panel-confirmacion-msg">
                                    “{c.mensaje}”
                                 </span>
                              )}
                           </div>
                           <span
                              className={`panel-pill ${c.asistira ? "is-ok" : "is-no"}`}
                           >
                              {c.asistira ? "Sí asiste" : "No podrá ir"}
                           </span>
                        </li>
                     ))}
                  </ul>
               )}
            </section>
         )}
      </main>
   );
}
