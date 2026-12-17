import { Hash, Headset, ShieldCheck, Users } from "lucide-react";
import type { TipoDestino } from "@/lib/pad-mock/conferencia-data";

// Quién es cada persona, además del texto: los mismos íconos en el buscador,
// los recuadros, el video y el chat. El cliente no lleva ícono: así se distingue
// de un vistazo de quienes son de la operación.
export const ICONO_TIPO: Record<TipoDestino, typeof Headset> = {
  agente: Headset,
  supervisor: ShieldCheck,
  cola: Users,
  numero: Hash,
};

export function IconoRol({
  tipo,
  atendio = false,
  className = "size-3.5",
}: {
  tipo: TipoDestino | "usted" | "cliente";
  /** Una cola ya atendida es un asesor. */
  atendio?: boolean;
  className?: string;
}) {
  if (tipo === "cliente") return null;
  const Icono = ICONO_TIPO[tipo === "usted" || (tipo === "cola" && atendio) ? "agente" : tipo];
  return <Icono aria-hidden className={`shrink-0 ${className}`} />;
}
