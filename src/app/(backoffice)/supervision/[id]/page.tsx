"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { usuario, useReglas } from "@/lib/mock-supervision";
import { AsignacionForm } from "../asignacion-form";

/** `id` es el supervisor: una pantalla por persona, con todas sus asignaciones. */
export default function EditarSupervisionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const propias = useReglas().filter((r) => r.usuarioId === id);
  if (!usuario(id)) notFound();
  // La key hace que el formulario se arme con lo guardado cuando termina de cargar.
  return <AsignacionForm key={JSON.stringify(propias)} usuarioId={id} />;
}
