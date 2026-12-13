"use client";

// Permisos de Reportería del grupo (ATLAS-1585). Escuchar y revisar interacciones ya tiene sus
// permisos en Supervisión (ATLAS-1620).
// MOCK: lo tildado queda en la pantalla y no persiste, como el resto de la solapa.
// REAL: se guarda con los permisos del grupo.

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useT } from "@/lib/i18n";

const SECCIONES = [
  { id: "tableros", permisos: ["ver", "crear", "compartir", "wallboard", "administrar"] },
  { id: "descargas", permisos: ["datos", "contenido"] },
];

export function PermisosReporteria() {
  const t = useT();
  const [permisos, setPermisos] = useState<string[]>(["ver", "crear", "compartir", "wallboard", "datos"]);

  function alternar(p: string) {
    setPermisos((a) => {
      // Compartir no tiene sentido sin crear: van juntos.
      if (a.includes(p)) return a.filter((x) => x !== p && !(p === "crear" && x === "compartir"));
      return [...new Set([...a, p, ...(p === "compartir" ? ["crear"] : [])])];
    });
  }

  return (
    <div className="flex flex-col gap-2" data-testid="permisos-reporteria">
      <h3 className="text-sm font-semibold text-foreground">{t("reporteria.perm.titulo")}</h3>
      <p className="text-sm text-muted-foreground">{t("reporteria.perm.desc")}</p>
      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        {SECCIONES.map((s, i) => (
          <div key={s.id}>
            <div className={`border-b bg-muted/50 px-3 py-2 text-sm font-medium${i > 0 ? " border-t" : ""}`}>{t(`reporteria.perm.${s.id}`)}</div>
            {s.permisos.map((p, j) => (
              <label key={p} className={`grid grid-cols-[24px_minmax(0,280px)_1fr] items-center gap-x-2 px-3 py-2 text-sm${j > 0 ? " border-t" : ""}`}>
                <Checkbox checked={permisos.includes(p)} onCheckedChange={() => alternar(p)} data-testid={`permiso-reporteria-${p}`} />
                <span className="font-medium">{t(`reporteria.perm.${p}`)}</span>
                <span className="text-muted-foreground">{t(`reporteria.perm.${p}.ayuda`)}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
