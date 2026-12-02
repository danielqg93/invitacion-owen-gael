import { useCallback, useEffect, useRef, useState } from "react";
import { ANIMALES, Animal, type AnimalName, Leaf } from "./animales";

const DURACION_SEG = 20;
const CANTIDAD_ARBUSTOS = 6;
const CLAVE_RECORD = "safari-foto-record";

type Hueco = {
   animal: AnimalName;
   id: number;
   capturado: boolean;
} | null;

type EstadoJuego = "idle" | "playing" | "finished";

function leerRecord(): number {
   try {
      return Math.max(0, Number.parseInt(localStorage.getItem(CLAVE_RECORD) || "0", 10) || 0);
   } catch {
      return 0;
   }
}

function obtenerRango(puntos: number) {
   if (puntos >= 18) {
      return {
         titulo: "Rey del Safari",
         icono: "👑",
         mensaje: "¡Increíble reflejo! Ningún animalito se te escapó.",
      };
   }
   if (puntos >= 12) {
      return {
         titulo: "Guía de la Selva",
         icono: "🧭",
         mensaje: "¡Excelente ojo fotográfico, explorador!",
      };
   }
   if (puntos >= 6) {
      return {
         titulo: "Explorador Curioso",
         icono: "🔭",
         mensaje: "¡Buen recorrido por la sabana! ¿Lo intentas otra vez?",
      };
   }
   return {
      titulo: "Explorador Novato",
      icono: "🌿",
      mensaje: "¡Los animalitos son rápidos! Inténtalo de nuevo.",
   };
}

function Arbusto({ className = "" }: { className?: string }) {
   return (
      <svg
         className={`sg-bush ${className}`}
         viewBox="0 0 180 78"
         aria-hidden="true"
      >
         <ellipse cx="38" cy="54" rx="34" ry="26" fill="#4f7a55" />
         <ellipse cx="90" cy="46" rx="46" ry="34" fill="#5e8d62" />
         <ellipse cx="142" cy="54" rx="34" ry="26" fill="#4f7a55" />
         <ellipse cx="62" cy="58" rx="32" ry="22" fill="#7fa77a" />
         <ellipse cx="118" cy="58" rx="32" ry="22" fill="#7fa77a" />
         <ellipse cx="90" cy="64" rx="44" ry="18" fill="#8fb889" />
         <circle cx="54" cy="52" r="4" fill="#cfe0b8" opacity="0.8" />
         <circle cx="126" cy="50" r="3.5" fill="#f6c667" opacity="0.85" />
         <circle cx="94" cy="42" r="3" fill="#cfe0b8" opacity="0.7" />
      </svg>
   );
}

export function SafariGame() {
   const [estado, setEstado] = useState<EstadoJuego>("idle");
   const [tiempo, setTiempo] = useState(DURACION_SEG);
   const [puntos, setPuntos] = useState(0);
   const [record, setRecord] = useState(leerRecord);
   const [nuevoRecord, setNuevoRecord] = useState(false);
   const [huecos, setHuecos] = useState<Hueco[]>(() =>
      Array.from({ length: CANTIDAD_ARBUSTOS }, () => null),
   );
   const [vistos, setVistos] = useState<AnimalName[]>([]);
   const [flashes, setFlashes] = useState<Record<number, number>>({});

   const timersRef = useRef<number[]>([]);
   const siguienteIdRef = useRef(1);
   const tiempoRef = useRef(DURACION_SEG);
   const puntosRef = useRef(0);

   const limpiarTimers = useCallback(() => {
      for (const id of timersRef.current) {
         window.clearTimeout(id);
      }
      timersRef.current = [];
   }, []);

   useEffect(() => () => limpiarTimers(), [limpiarTimers]);

   const programar = useCallback((fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
         timersRef.current = timersRef.current.filter((t) => t !== id);
         fn();
      }, ms);
      timersRef.current.push(id);
      return id;
   }, []);

   const iniciarJuego = () => {
      limpiarTimers();
      tiempoRef.current = DURACION_SEG;
      puntosRef.current = 0;
      setTiempo(DURACION_SEG);
      setPuntos(0);
      setNuevoRecord(false);
      setVistos([]);
      setFlashes({});
      setHuecos(Array.from({ length: CANTIDAD_ARBUSTOS }, () => null));
      setEstado("playing");
   };

   // Temporizador regresivo
   useEffect(() => {
      if (estado !== "playing") return;
      const intervalo = window.setInterval(() => {
         tiempoRef.current -= 1;
         setTiempo(tiempoRef.current);
         if (tiempoRef.current <= 0) {
            window.clearInterval(intervalo);
            limpiarTimers();
            setHuecos(Array.from({ length: CANTIDAD_ARBUSTOS }, () => null));
            setEstado("finished");
            const final = puntosRef.current;
            setRecord((prev) => {
               if (final > prev) {
                  setNuevoRecord(true);
                  try {
                     localStorage.setItem(CLAVE_RECORD, String(final));
                  } catch {
                     // noop
                  }
                  return final;
               }
               return prev;
            });
         }
      }, 1000);
      return () => window.clearInterval(intervalo);
   }, [estado, limpiarTimers]);

   // Aparición aleatoria de animalitos
   useEffect(() => {
      if (estado !== "playing") return;
      let cancelado = false;

      const lanzarAnimal = () => {
         if (cancelado || tiempoRef.current <= 0) return;

         const progreso = 1 - tiempoRef.current / DURACION_SEG;
         const visibleMs = Math.round(1350 - progreso * 380);
         const esperaSiguienteMs = Math.round(760 - progreso * 250);

         setHuecos((actual) => {
            const libres = actual
               .map((h, i) => (h === null ? i : -1))
               .filter((i) => i >= 0);
            if (libres.length === 0) return actual;

            const idx = libres[Math.floor(Math.random() * libres.length)];
            const animal = ANIMALES[Math.floor(Math.random() * ANIMALES.length)];
            const tokenId = siguienteIdRef.current++;

            programar(() => {
               setHuecos((prev) =>
                  prev.map((h, i) =>
                     i === idx && h?.id === tokenId ? null : h,
                  ),
               );
            }, visibleMs);

            return actual.map((h, i) =>
               i === idx ? { animal, id: tokenId, capturado: false } : h,
            );
         });

         programar(lanzarAnimal, esperaSiguienteMs);
      };

      programar(lanzarAnimal, 250);
      return () => {
         cancelado = true;
         limpiarTimers();
      };
   }, [estado, limpiarTimers, programar]);

   const capturar = (idx: number) => {
      if (estado !== "playing") return;
      const actual = huecos[idx];
      if (!actual || actual.capturado) return;

      const { id: tokenId, animal } = actual;
      puntosRef.current += 1;
      setPuntos(puntosRef.current);
      setVistos((prev) => (prev.includes(animal) ? prev : [...prev, animal]));
      setFlashes((prev) => ({ ...prev, [idx]: tokenId }));

      setHuecos((prev) =>
         prev.map((h, i) =>
            i === idx && h?.id === tokenId ? { ...h, capturado: true } : h,
         ),
      );

      programar(() => {
         setHuecos((prev) =>
            prev.map((h, i) => (i === idx && h?.id === tokenId ? null : h)),
         );
      }, 280);
   };

   const rango = obtenerRango(puntos);
   const porcentajeTiempo = Math.max(0, (tiempo / DURACION_SEG) * 100);

   return (
      <section className="safari-game" id="juego">
         <header className="section-title" data-reveal>
            <span className="kicker">Mini juego</span>
            <h2>Safari Fotográfico</h2>
            <p>
               Toca a los animalitos cuando se asomen entre los arbustos para
               tomarles foto antes de que se escondan.
            </p>
         </header>

         <div className="sg-card" data-reveal>
            <div className="sg-hud">
               <div className="sg-stat">
                  <span>Fotos</span>
                  <strong>📸 {puntos}</strong>
               </div>
               <div
                  className={`sg-stat ${estado === "playing" && tiempo <= 5 ? "is-urgent" : ""}`}
               >
                  <span>Tiempo</span>
                  <strong>{tiempo}s</strong>
               </div>
               <div className="sg-stat">
                  <span>Récord</span>
                  <strong>🏆 {record}</strong>
               </div>
            </div>

            <div className="sg-timer-track" aria-hidden="true">
               <div
                  className="sg-timer-fill"
                  style={{ width: `${porcentajeTiempo}%` }}
               />
            </div>

            {estado === "idle" && (
               <div className="sg-stage sg-intro">
                  <div className="sg-preview" aria-hidden="true">
                     <Animal name="leon" className="sg-preview-animal a1" />
                     <Animal name="jirafa" className="sg-preview-animal a2" />
                     <Animal name="mono" className="sg-preview-animal a3" />
                     <Arbusto className="sg-preview-bush" />
                  </div>
                  <p className="sg-hint">
                     Tienes <b>{DURACION_SEG} segundos</b>. ¿Cuántas fotos de
                     safari lograrás capturar?
                  </p>
                  <button
                     type="button"
                     className="btn btn-solid"
                     onClick={iniciarJuego}
                  >
                     ¡INICIAR SAFARI!
                  </button>
               </div>
            )}

            {estado === "playing" && (
               <div
                  className="sg-grid"
                  role="application"
                  aria-label="Tablero de Safari Fotográfico"
               >
                  {huecos.map((hueco, idx) => {
                     const activo = hueco !== null;
                     const capturado = Boolean(hueco?.capturado);
                     return (
                        <button
                           // biome-ignore lint/suspicious/noArrayIndexKey: 6 arbustos fijos
                           key={idx}
                           type="button"
                           className={`sg-hole ${activo ? "is-up" : ""} ${capturado ? "is-hit" : ""}`}
                           onPointerDown={(e) => {
                              e.preventDefault();
                              capturar(idx);
                           }}
                           aria-label={
                              hueco
                                 ? `Tomar foto a ${hueco.animal}`
                                 : `Arbusto ${idx + 1}`
                           }
                        >
                           <div className="sg-sky-patch" aria-hidden="true" />
                           <div className="sg-slot">
                              {hueco && (
                                 <Animal
                                    name={hueco.animal}
                                    className="sg-animal"
                                 />
                              )}
                           </div>
                           <Arbusto />
                           {flashes[idx] && (
                              <span
                                 key={flashes[idx]}
                                 className="sg-flash"
                                 aria-hidden="true"
                              >
                                 📸 +1
                              </span>
                           )}
                        </button>
                     );
                  })}
               </div>
            )}

            {estado === "finished" && (
               <div className="sg-stage sg-result" role="status">
                  <div className="sg-confetti" aria-hidden="true">
                     <Leaf className="sg-c1" color="#7fa77a" />
                     <Leaf className="sg-c2" color="#f6c667" />
                     <Leaf className="sg-c3" color="#e8916a" />
                  </div>
                  {nuevoRecord && (
                     <span className="sg-badge-record">★ ¡Nuevo récord!</span>
                  )}
                  <p className="sg-rank-icon" aria-hidden="true">
                     {rango.icono}
                  </p>
                  <h3>{rango.titulo}</h3>
                  <p className="sg-score-big">
                     Capturaste <b>{puntos}</b>{" "}
                     {puntos === 1 ? "foto" : "fotos"}
                  </p>
                  <p className="sg-hint">{rango.mensaje}</p>

                  <div
                     className="sg-collection"
                     aria-label="Animalitos fotografiados"
                  >
                     {ANIMALES.map((a) => {
                        const encontrado = vistos.includes(a);
                        return (
                           <span
                              key={a}
                              className={`sg-medal ${encontrado ? "is-found" : ""}`}
                              title={a}
                           >
                              <Animal name={a} />
                           </span>
                        );
                     })}
                  </div>

                  <button
                     type="button"
                     className="btn btn-solid"
                     onClick={iniciarJuego}
                  >
                     JUGAR OTRA VEZ
                  </button>
               </div>
            )}
         </div>
      </section>
   );
}
