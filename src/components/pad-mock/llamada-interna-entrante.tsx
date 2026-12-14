"use client";

import { Phone, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { Kbd } from "@/components/ui/kbd";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";
import { etiquetaAtender, etiquetaRechazar, useAtajosEntrante } from "@/lib/pad-mock/use-atajos-entrante";
import type { AgenteDirectorio } from "@/lib/pad-mock/data";

// Aviso de llamada interna entrante — igual que una llamada normal: muestra
// quién llama y el agente decide si atiende o no. Flota abajo a la derecha
// para no tapar lo que el agente esté haciendo. El chat interno no pasa por
// acá: se abre solo, sin aceptar (ver pad-mock-shell.tsx).
export function LlamadaInternaEntrante({
  agente,
  onAtender,
  onRechazar,
}: {
  agente: AgenteDirectorio;
  onAtender: () => void;
  onRechazar: () => void;
}) {
  const t = useT();
  const isMac = useIsMac();
  useAtajosEntrante(onAtender, onRechazar);
  const titulo = t("padMock.llamadaInterna.entrante");
  return (
    <div
      role="alertdialog"
      aria-label={titulo}
      data-testid="llamada-interna-entrante"
      className="fixed right-6 bottom-6 z-50 flex w-80 flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-lg"
    >
      <div className="flex items-center gap-3">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/20" />
          <Phone className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs text-muted-foreground">{titulo}</span>
          <span className="truncate text-sm font-semibold">{agente.nombre}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="flex-1 gap-1.5" onClick={onRechazar}>
          <PhoneOff className="size-4" />
          {t("padMock.llamadaInterna.rechazar")}
          <Kbd className="ml-1">{etiquetaRechazar(isMac)}</Kbd>
        </Button>
        <Button type="button" className="flex-1 gap-1.5 bg-success text-white hover:bg-success/90" onClick={onAtender}>
          <Phone className="size-4" />
          {t("padMock.llamadaInterna.atender")}
          <Kbd className="ml-1 bg-white/20 text-white">{etiquetaAtender(isMac)}</Kbd>
        </Button>
      </div>
    </div>
  );
}
