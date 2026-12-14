"use client";

import { EyeOff } from "lucide-react";
import { HiloChat, Redactor } from "@/components/pad-mock/conversation-panel";
import { useT } from "@/lib/i18n";
import type { AdjuntoChat, MensajeChat } from "@/lib/pad-mock/data";

// ATLAS-1639: la conversación con el consultado en un chat o un mail, donde no
// hay audio. Es como un chat interno: texto, archivos y notas de voz, sin
// plantillas. Se prueba en dos lugares, A CONFIRMAR POR EL PO:
// - solapa: al lado de la conversación con el cliente. Es la que se abre;
// - ventana: la misma ventana flotante del chat interno, para comparar.
// Unir, transferir y terminar están en la franja de abajo en los dos casos.
export type VistaConsulta = "ventana" | "solapa";

export function ConsultaEscrita({
  nombre,
  nombreCliente,
  mensajes,
  onEnviar,
}: {
  nombre: string;
  nombreCliente: string;
  mensajes: MensajeChat[];
  onEnviar: (texto: string, adjuntos: AdjuntoChat[]) => void;
}) {
  const t = useT();
  return (
    <div className="flex h-full min-h-0 flex-col">
      {mensajes.length === 0 ? (
        <p className="min-h-0 flex-1 p-6 text-center text-sm text-balance text-muted-foreground">
          {t("conferencia.hermes.consultaVacia", { nombre, cliente: nombreCliente })}
        </p>
      ) : (
        <HiloChat mensajes={mensajes} />
      )}
      <p className="flex shrink-0 items-center gap-1.5 border-t border-border bg-warning/15 px-3 py-1.5 text-xs">
        <EyeOff className="size-3.5 shrink-0" />
        {t("conferencia.hermes.consultaSoloLaVe", { nombre })}
      </p>
      <Redactor onEnviar={onEnviar} sinPlantillas />
    </div>
  );
}
