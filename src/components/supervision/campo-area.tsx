"use client";

// Área del grupo (ATLAS-1620): opcional, se elige al crear el grupo y se puede
// cambiar al editarlo. Al cambiarla se avisa quién gana o pierde a esa gente.
// MOCK: en la edición se guarda al Confirmar; en el alta no persiste.
// REAL: viaja con el alta y con el guardado del grupo.

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { gruposTrabajo } from "@/lib/mock-data";
import {
  alcanza,
  campaniasDe,
  guardarAreaDeGrupo,
  useAlConfirmar,
  useReglas,
  useSupervision,
  usuario,
  type Regla,
} from "@/lib/mock-supervision";

const SIN_AREA = "ninguna";

/**
 * En qué campañas ve cada supervisor a la gente del grupo si el grupo está en esa
 * área (la misma regla que las consultas). "todas" gana sobre las puntuales; sin
 * entrada, no lo ve.
 */
function cobertura(reglas: Regla[], grupoId: string, areaId: string, areaDeGrupo: Record<string, string>) {
  const conArea = { ...areaDeGrupo, [grupoId]: areaId };
  const miembros = gruposTrabajo.find((g) => g.id === grupoId)?.usuarioIds ?? [];
  const porUsuario = new Map<string, Set<string>>();
  for (const r of reglas) {
    if (!alcanza(r, "grupo", grupoId, conArea)) continue;
    const vistas = porUsuario.get(r.usuarioId) ?? new Set<string>();
    if (!r.campanias) vistas.add("todas");
    else {
      campaniasDe(r.campanias)
        .filter((c) => c.usuariosAsignados.some((u) => miembros.includes(u)))
        .forEach((c) => vistas.add(c.id));
    }
    porUsuario.set(r.usuarioId, vistas);
  }
  return new Map([...porUsuario].map(([id, c]) => [id, c.has("todas") ? "todas" : [...c].sort().join()]));
}

export function CampoArea({ grupoId, areaInicialDe }: { grupoId?: string; areaInicialDe?: string }) {
  const t = useT();
  const s = useSupervision();
  const reglas = useReglas();
  const guardada = s.areaDeGrupo[grupoId ?? areaInicialDe ?? ""] ?? "";
  const [elegida, setElegida] = useState<string | null>(null);
  const area = elegida ?? guardada;

  useAlConfirmar(() => {
    if (grupoId && elegida !== null) guardarAreaDeGrupo(grupoId, elegida);
  });

  const nombres = (ids: string[]) => ids.map((id) => usuario(id)?.nombre ?? id).join(", ");
  const cambia = Boolean(grupoId) && area !== guardada;
  const antes = cambia ? cobertura(reglas, grupoId!, guardada, s.areaDeGrupo) : new Map<string, string>();
  const despues = cambia ? cobertura(reglas, grupoId!, area, s.areaDeGrupo) : new Map<string, string>();
  const pierden = [...antes.keys()].filter((id) => !despues.has(id));
  const ganan = [...despues.keys()].filter((id) => !antes.has(id));
  const cambian = [...antes.keys()].filter((id) => despues.has(id) && despues.get(id) !== antes.get(id));

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="area">{t("supervision.area.columna")}</Label>
      <Select value={area || SIN_AREA} onValueChange={(v) => setElegida(v === SIN_AREA ? "" : v)}>
        <SelectTrigger id="area" className="w-full" data-testid="campo-area">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={SIN_AREA}>{t("supervision.area.sin")}</SelectItem>
          {s.areas.map((a) => (
            <SelectItem key={a.id} value={a.id}>{a.nombre}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {pierden.length > 0 && (
        <p role="alert" className="text-xs text-destructive">{t("supervision.area.pierden", { nombres: nombres(pierden) })}</p>
      )}
      {ganan.length > 0 && (
        <p role="alert" className="text-xs text-destructive">{t("supervision.area.ganan", { nombres: nombres(ganan) })}</p>
      )}
      {cambian.length > 0 && (
        <p role="alert" className="text-xs text-destructive">{t("supervision.area.cambian", { nombres: nombres(cambian) })}</p>
      )}
    </div>
  );
}
