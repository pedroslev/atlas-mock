"use client";

import { Badge } from "@/components/ui/badge";
import type { EstadoDominio } from "@/lib/mock-dominios-email";
import { useT } from "@/lib/i18n";

// Etiqueta del estado de un dominio de envío, la misma en la lista y el detalle.
const VARIANTE: Record<EstadoDominio, "success" | "warning" | "destructive"> = {
  verificado: "success",
  pendiente: "warning",
  error: "destructive",
};

export function EstadoDominioBadge({ estado }: { estado: EstadoDominio }) {
  const t = useT();
  return (
    <Badge variant={VARIANTE[estado]} data-testid={`dominio-estado-${estado}`}>
      {t(`cuentas.dominios.estado.${estado}`)}
    </Badge>
  );
}
