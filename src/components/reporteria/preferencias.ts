// Cómo le gusta mirar a cada persona: se elige una vez y vale para la próxima interacción (ATLAS-1585).
// No se guarda lo que depende de cada interacción: el volumen, silenciar, el acercamiento ni los filtros.
// MOCK: queda en el navegador. REAL: con el usuario, para encontrarlo igual en cualquier computadora.

import { createMockStore } from "@/lib/mock-store";

type Preferencias = {
  /** La de las grabaciones. En vivo siempre se empieza a 1x. */
  velocidad: string;
  /** Los demás videos, ocultos. */
  ocultos: boolean;
  /** Qué video prefiere en grande (una cámara o un monitor), o el automático. */
  video: string | null;
};
const store = createMockStore<Preferencias>("atlas-mock-reporteria-preferencias", { velocidad: "1", ocultos: false, video: null });
export const preferencias = store.read;
export const recordar = (p: Partial<Preferencias>) => store.write({ ...store.read(), ...p });
