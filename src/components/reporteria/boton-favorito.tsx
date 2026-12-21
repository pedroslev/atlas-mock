"use client";

import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { alternarFavorito, type Tablero } from "@/lib/mock-reporteria";
import { cn } from "@/lib/utils";

// Los favoritos son de cada persona.
export function BotonFavorito({ tablero, activo }: { tablero: Tablero; activo: boolean }) {
  const t = useT();
  return (
    <Button variant="ghost" size="icon-sm" aria-pressed={activo} aria-label={t(activo ? "reporteria.fav.quitar" : "reporteria.fav.agregar", { nombre: tablero.nombre })} onClick={() => alternarFavorito(tablero.id)}>
      <Star className={cn(activo ? "fill-warning text-warning" : "text-muted-foreground")} />
    </Button>
  );
}
