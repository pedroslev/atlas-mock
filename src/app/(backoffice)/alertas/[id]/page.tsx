"use client";

import { use } from "react";
import { useAlertas } from "@/lib/alertas";
import { AlertaEditor } from "../alerta-editor";

export default function EditarAlertaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const alerta = useAlertas().find((a) => a.id === id);
  // La clave rearma el formulario cuando llega lo guardado en el navegador.
  return alerta ? <AlertaEditor key={JSON.stringify(alerta)} inicial={alerta} existente /> : null;
}
