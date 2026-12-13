"use client";

import { Headset, User } from "lucide-react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * El nombre de una persona con el ícono de su rol: auricular, agente; persona, cliente. El color es
 * el de su línea en la barra de tiempo. `claro`: sobre un video.
 */
export function Rol({ quien, children, claro, className }: { quien: "cliente" | "agente"; children: React.ReactNode; claro?: boolean; className?: string }) {
  const t = useT();
  const Icono = quien === "agente" ? Headset : User;
  const rol = t(`reporteria.int.${quien}`);
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)} title={rol}>
      <Icono aria-hidden className={cn("size-3.5 shrink-0", claro ? "text-white" : quien === "agente" ? "text-chart-1" : "text-chart-5")} />
      <span className="sr-only">{rol}:</span>
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}
