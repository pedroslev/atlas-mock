"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Check, Moon, Sun } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// El script de layout.tsx lee esta misma clave antes del primer pintado.
const STORAGE_KEY = "atlas-theme";
const EVENTO = "atlas-theme-change";

export const TEMAS = [
  { id: "light", clave: "perfil.preferencias.temaClaro" },
  { id: "dark", clave: "perfil.preferencias.temaOscuro" },
  { id: "system", clave: "perfil.preferencias.temaSistema" },
] as const;
export type Tema = (typeof TEMAS)[number]["id"];

const sistema = () => window.matchMedia("(prefers-color-scheme: dark)");

function leer(): Tema {
  const guardado = localStorage.getItem(STORAGE_KEY);
  return guardado === "dark" || guardado === "system" ? guardado : "light";
}
const esOscuro = () => leer() === "dark" || (leer() === "system" && sistema().matches);

function suscribir(avisar: () => void) {
  const medio = sistema();
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  medio.addEventListener("change", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
    medio.removeEventListener("change", avisar);
  };
}

/** Tema de la persona: lo comparten el menú del usuario, Mi perfil y la consola. */
export function useTema() {
  const tema = useSyncExternalStore<Tema>(suscribir, leer, () => "light");
  const oscuro = useSyncExternalStore(suscribir, esOscuro, () => false);

  // Sigue al sistema y a los cambios hechos en otra pestaña. Lee el valor real
  // y no `oscuro`, que al hidratar todavía es el del servidor.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", esOscuro());
  }, [oscuro]);

  function elegir(nuevo: Tema) {
    localStorage.setItem(STORAGE_KEY, nuevo);
    window.dispatchEvent(new Event(EVENTO));
  }

  return { tema, oscuro, elegir };
}

/** Los temas como opciones de un menú, con el actual marcado. */
export function OpcionesDeTema() {
  const { tema, elegir } = useTema();
  const t = useT();
  return (
    <>
      {TEMAS.map(({ id, clave }) => (
        <DropdownMenuItem
          key={id}
          onSelect={() => elegir(id)}
          aria-current={id === tema ? "true" : undefined}
          className={cn(id === tema && "font-medium")}
          data-testid={`tema-${id}`}
        >
          <span className="flex-1">{t(clave)}</span>
          <Check className={cn("size-4", id === tema ? "opacity-100" : "opacity-0")} />
        </DropdownMenuItem>
      ))}
    </>
  );
}

// Botón suelto: solo en la consola de Mitrol. Olimpo y Hermes lo tienen en el
// menú del usuario.
export function ThemeToggle() {
  const { oscuro, elegir } = useTema();
  const t = useT();

  const label = oscuro
    ? t("common.header.temaClaro")
    : t("common.header.temaOscuro");

  return (
    <ActionTooltip label={label} atajo="tema">
      <button
        type="button"
        onClick={() => elegir(oscuro ? "light" : "dark")}
        className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10"
        aria-label={label}
      >
        {oscuro ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
      </button>
    </ActionTooltip>
  );
}
