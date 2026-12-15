"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useInicioReporteria } from "@/components/layout/app-sidebar";

// Al entrar a Olimpo se abre lo primero del menú, Reportería, en el primer tablero favorito (ATLAS-1585).
// REAL: quien no tiene acceso a Reportería entra a la primera sección que puede ver.
export default function RootPage() {
  const router = useRouter();
  const destino = useInicioReporteria();
  useEffect(() => {
    router.replace(destino);
  }, [router, destino]);
  return null;
}
