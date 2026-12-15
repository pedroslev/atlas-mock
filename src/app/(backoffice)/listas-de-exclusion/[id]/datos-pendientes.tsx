"use client";

import { useEffect, useState } from "react";
import { useCambiosDeValor } from "@/components/layout/aviso-cambios";

// Nombre y Descripción quedan pendientes hasta Confirmar, aunque se guarden
// los contactos (Quitar todos, Importar, Confirmar y seguir): esos botones
// renuevan la foto de la pantalla, así que estos dos campos se informan aparte.
export function DatosPendientes({ nombre, descripcion }: { nombre: string; descripcion?: string }) {
  const [valores, setValores] = useState({ nombre, descripcion: descripcion ?? "" });

  useEffect(() => {
    const leer = (e: Event) => {
      const id = (e.target as HTMLElement | null)?.id;
      if (id !== "nombre" && id !== "descripcion") return;
      setValores({
        nombre: (document.getElementById("nombre") as HTMLInputElement | null)?.value ?? nombre,
        descripcion: (document.getElementById("descripcion") as HTMLTextAreaElement | null)?.value ?? "",
      });
    };
    document.addEventListener("input", leer);
    return () => document.removeEventListener("input", leer);
  }, [nombre]);

  useCambiosDeValor("lista-exclusion-datos", valores);
  return null;
}
