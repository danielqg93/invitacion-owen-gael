import { useState } from "react";
import { ANIMALES, Animal, type AnimalName, Leaf } from "./animales";
import { config } from "./config";

const DETALLES_ANIMAL: Record<AnimalName, { nombre: string; frase: string }> = {
   leon: { nombre: "León", frase: "¡Ruge de alegría!" },
   elefante: { nombre: "Elefante", frase: "¡Listo para la torta!" },
   jirafa: { nombre: "Jirafa", frase: "¡Ya te ve llegar!" },
   cebra: { nombre: "Cebra", frase: "¡A bailar en la selva!" },
   mono: { nombre: "Mono", frase: "¡Trae la piñata!" },
};

function mezclarAnimales(): AnimalName[] {
   const copia = [...ANIMALES];
   for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
   }
   return copia;
}

export function EncuentraAnimalesGame() {
   const [orden, setOrden] = useState<AnimalName[]>(mezclarAnimales);
   const [encontrados, setEncontrados] = useState<AnimalName[]>([]);
   const [ultimoEncontrado, setUltimoEncontrado] = useState<AnimalName | null>(
      null,
   );

   const total = ANIMALES.length;
   const completos = encontrados.length === total;

   const descubrir = (animal: AnimalName) => {
      if (encontrados.includes(animal)) return;
      setEncontrados((prev) => [...prev, animal]);
      setUltimoEncontrado(animal);
   };

   const reiniciar = () => {
      setOrden(mezclarAnimales());
      setEncontrados([]);
      setUltimoEncontrado(null);
   };

   const progreso = (encontrados.length / total) * 100;

   return (
      <section className="safari-game" id="juego">
         <header className="section-title" data-reveal>
            <span className="kicker">Mini juego</span>
            <h2>Encuentra a los 5 animalitos</h2>
            <p>
               Algo se mueve entre los arbustos… toca cada escondite para
               descubrir a los amigos de {config.nombre}.
            </p>
         </header>

         <div className="sg-card eg-card" data-reveal>
            <div className="eg-header">
               <div className="eg-counter">
                  <span>Encontrados</span>
                  <strong>
                     🌿 {encontrados.length} / {total}
                  </strong>
               </div>
               <div
                  className="sg-collection eg-mini-collection"
                  aria-label="Progreso de animalitos encontrados"
               >
                  {ANIMALES.map((a) => {
                     const ok = encontrados.includes(a);
                     return (
                        <span
                           key={a}
                           className={`sg-medal eg-medal ${ok ? "is-found" : ""}`}
                           title={DETALLES_ANIMAL[a].nombre}
                        >
                           <Animal name={a} />
                        </span>
                     );
                  })}
               </div>
            </div>

            <div className="sg-timer-track" aria-hidden="true">
               <div
                  className="sg-timer-fill eg-progress-fill"
                  style={{ width: `${progreso}%` }}
               />
            </div>

            {ultimoEncontrado && !completos && (
               <p className="eg-toast" role="status">
                  ¡Encontraste a <b>{DETALLES_ANIMAL[ultimoEncontrado].nombre}</b>!{" "}
                  {DETALLES_ANIMAL[ultimoEncontrado].frase}
               </p>
            )}

            <div className="eg-grid">
               {orden.map((animal, idx) => {
                  const descubierto = encontrados.includes(animal);
                  const info = DETALLES_ANIMAL[animal];
                  return (
                     <button
                        key={`${animal}-${idx}`}
                        type="button"
                        className={`eg-spot ${descubierto ? "is-found" : ""}`}
                        onClick={() => descubrir(animal)}
                        aria-pressed={descubierto}
                        aria-label={
                           descubierto
                              ? `${info.nombre} encontrado`
                              : `Revisar arbusto ${idx + 1}`
                        }
                     >
                        <div className="eg-animal-wrap">
                           <Animal name={animal} className="eg-animal" />
                           <span className="eg-caption">
                              <b>{info.nombre}</b>
                           </span>
                        </div>

                        <div className="eg-cover" aria-hidden="true">
                           <span className="eg-leaf-half eg-leaf-left">
                              <Leaf color="#4f7a55" />
                           </span>
                           <span className="eg-leaf-half eg-leaf-right">
                              <Leaf color="#7fa77a" />
                           </span>
                           <span className="eg-clue">?</span>
                        </div>

                        {descubierto && (
                           <span className="eg-spark" aria-hidden="true">
                              ✨
                           </span>
                        )}
                     </button>
                  );
               })}
            </div>

            {completos && (
               <div className="eg-win" role="status">
                  <div className="sg-confetti" aria-hidden="true">
                     <Leaf className="sg-c1" color="#7fa77a" />
                     <Leaf className="sg-c2" color="#f6c667" />
                     <Leaf className="sg-c3" color="#e8916a" />
                  </div>
                  <div className="eg-seal">
                     <span>EXPLORADOR OFICIAL</span>
                  </div>
                  <h3>¡Encontraste a toda la pandilla!</h3>
                  <p className="sg-hint">
                     Ya estás listo para celebrar el primer añito de{" "}
                     <b>{config.nombre}</b>. ¡Te esperamos en la expedición!
                  </p>
                  <button
                     type="button"
                     className="btn btn-solid"
                     onClick={reiniciar}
                  >
                     JUGAR OTRA VEZ
                  </button>
               </div>
            )}
         </div>
      </section>
   );
}
