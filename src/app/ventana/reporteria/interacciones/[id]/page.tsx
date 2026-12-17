"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { marcarVentana } from "@/lib/ventana";

// Lo que abre «Abrir en otra pestaña»: marca la pestaña y pasa a la dirección de siempre.
export default function AbrirEnVentana({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  useEffect(() => {
    marcarVentana();
    router.replace(`/reporteria/interacciones/${id}`);
  }, [id, router]);
  return null;
}
