"use client";

import { Globe, Check } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALES, LOCALE_META, useLocale, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Los idiomas como opciones de un menú, con el actual marcado. */
export function OpcionesDeIdioma() {
  const { locale, setLocale } = useLocale();
  return (
    <>
      {LOCALES.map((code) => {
        const meta = LOCALE_META[code];
        const active = code === locale;
        return (
          <DropdownMenuItem
            key={code}
            onSelect={() => setLocale(code)}
            aria-current={active ? "true" : undefined}
            className={cn(active && "font-medium")}
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[0.625rem] font-semibold tracking-wide text-muted-foreground">
              {meta.code}
            </span>
            <span className="flex-1">{meta.label}</span>
            <Check className={cn("size-4", active ? "opacity-100" : "opacity-0")} />
          </DropdownMenuItem>
        );
      })}
    </>
  );
}

// Botón suelto de idioma: solo en la consola de Mitrol. Olimpo y Hermes lo
// tienen en el menú del usuario, con las mismas opciones. Muestra el código
// ISO en un chip en vez de banderas: un idioma no es un país (Portugués: PT/BR;
// Catalán directamente no tiene bandera emoji con soporte real).
export function LanguageMenu() {
  const t = useT();

  return (
    <DropdownMenu>
      <ActionTooltip label={t("common.header.idioma")} atajo="idioma">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-lg text-sm font-medium hover:bg-white/10"
            aria-label={t("common.header.idioma")}
          >
            <Globe className="size-4.5" />
          </button>
        </DropdownMenuTrigger>
      </ActionTooltip>
      <DropdownMenuContent align="end" className="min-w-44">
        <OpcionesDeIdioma />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
