"use client";

import { use } from "react";
import { AsignacionForm, type Inicial } from "../asignacion-form";

export default function NuevaAsignacionPage({ searchParams }: { searchParams: Promise<Inicial> }) {
  return <AsignacionForm inicial={use(searchParams)} />;
}
