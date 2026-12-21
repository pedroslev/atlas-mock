"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  // ReactNode y no string: los Server Components pasan <T k="…" /> acá.
  title: ReactNode;
  description?: ReactNode;
  backHref?: string;
  /** «Volver» hace algo más que navegar (ej. cerrar lo que se está mirando). Reemplaza a backHref. */
  onBack?: () => void;
  /** Volver, título y descripción en una sola línea, para pantallas donde importa el alto. */
  enLinea?: boolean;
  actions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  backHref,
  onBack,
  enLinea,
  actions,
}: PageHeaderProps) {
  const t = useT();
  return (
    <div className={cn("sticky top-0 z-10 flex flex-col border-b bg-background sm:flex-row sm:justify-between", enLinea ? "gap-2 py-2.5 sm:items-center" : "gap-4 pt-4 pb-4 sm:items-start sm:pt-6")}>
      {/* pt-4/pt-6 acá y no en el <main> (layout.tsx): position:sticky en
          Chrome ignora el margen negativo de un elemento para calcular su
          posición pegada — el truco de -mt/-mx para "robarle" el padding al
          <main> se ve bien sin scrollear pero al pegarse salta al padding
          real y deja ver el fondo scrolleado. Sacando el padding-top del
          <main> y poniéndolo acá, el header se pega justo al borde real. */}
      <div className={cn("flex min-w-0", enLinea ? "flex-wrap items-center gap-x-3 gap-y-1" : "flex-col gap-1")}>
        {onBack && (
          <button type="button" onClick={onBack} className={cn("flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground", enLinea ? "sm:border-r sm:pr-3" : "self-start")}>
            <ChevronLeft className="size-4" />
            {t("common.acciones.volver")}
          </button>
        )}
        {!onBack && backHref && (
          <Link
            href={backHref}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
            {t("common.acciones.volver")}
          </Link>
        )}
        <h1 className={cn("font-semibold text-foreground", enLinea ? "text-lg" : "text-xl sm:text-2xl")}>
          {title}
        </h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
