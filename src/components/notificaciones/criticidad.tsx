import { Info, OctagonAlert, TriangleAlert } from "lucide-react";
import type { Criticidad } from "@/lib/notificaciones";
import { cn } from "@/lib/utils";

// Cada criticidad tiene su ícono además de su color, para que se distingan
// también sin ver el color.
const ICONO = { informativa: Info, importante: TriangleAlert, critica: OctagonAlert };
const COLOR: Record<Criticidad, string> = {
  informativa: "text-info",
  importante: "text-warning",
  critica: "text-destructive",
};
export const BORDE_CRITICIDAD: Record<Criticidad, string> = {
  informativa: "border-l-info",
  importante: "border-l-warning",
  critica: "border-l-destructive",
};

export function IconoCriticidad({ criticidad, className }: { criticidad: Criticidad; className?: string }) {
  const Icono = ICONO[criticidad];
  return <Icono className={cn("size-5 shrink-0", COLOR[criticidad], className)} aria-hidden />;
}
