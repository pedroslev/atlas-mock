"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { infoCanal } from "@/components/cuentas/tipos";
import { cn } from "@/lib/utils";

/** Los mismos íconos que el tipo de cuenta. */
export const ICONO_CANAL = { llamada: infoCanal("sipcall").icon, webcall: infoCanal("webcall").icon, chat: infoCanal("chat").icon, videollamada: infoCanal("videocall").icon };

const nada = () => () => {};
/** false en el servidor y al hidratar: lo que depende de la fecha o del navegador se dibuja después. */
export const useMontado = () => useSyncExternalStore(nada, () => true, () => false);

/** Segundos desde que se abrió la pantalla. Es lo que mueve los datos "en vivo" del mock. */
export function useSegundos(activo = true) {
  const [seg, setSeg] = useState(0);
  useEffect(() => {
    if (!activo) return;
    const id = setInterval(() => setSeg((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activo]);
  return seg;
}

/** Resultado de una acción, abajo a la derecha. Se va solo. */
export function useAviso() {
  const [aviso, setAviso] = useState<{ texto: string; n: number } | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(id);
  }, [aviso]);
  return {
    avisar: (texto: string) => setAviso({ texto, n: Date.now() }),
    nodo: (
      <div role="status" aria-live="polite" className="pointer-events-none fixed right-6 bottom-6 z-50">
        {aviso && (
          <p key={aviso.n} className="rounded-lg bg-popover px-4 py-3 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10">
            {aviso.texto}
          </p>
        )}
      </div>
    ),
  };
}

export function PuntoEnVivo({ className }: { className?: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full bg-success motion-safe:animate-pulse", className)} />;
}
