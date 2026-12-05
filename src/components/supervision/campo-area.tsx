"use client";

// Área del grupo (ATLAS-1620): opcional, se elige al crear el grupo y se puede
// cambiar al editarlo. Al cambiarla se avisa quién gana o pierde a esa gente.
// MOCK: en la edición se guarda al Confirmar; en el alta no persiste.
// REAL: viaja con el alta y con el guardado del grupo.

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import {
  guardarAreaDeGrupo,
  useAlConfirmar,
  useSupervision,
  usuario,
  type Supervision,
} from "@/lib/mock-supervision";

const SIN_AREA = "ninguna";

const delArea = (s: Supervision, areaId: string) =>
  s.asignaciones.filter((a) => a.tipo === "area" && a.destinoId === areaId).map((a) => a.usuarioId);

/** Quienes ven a todo el grupo sin importar su área: generales y asignados al grupo. */
const sinImportarArea = (s: Supervision, grupoId: string) =>
  s.asignaciones
    .filter((a) => a.tipo === "general" || (a.tipo === "grupo" && a.destinoId === grupoId))
    .map((a) => a.usuarioId);

/** Límites de proyecto o campaña que, al cambiar de área, pasan a incluir al grupo o dejan de hacerlo. */
const porLimite = (s: Supervision, grupoId: string, antes: string, despues: string) =>
  s.asignaciones
    .filter(
      (a) =>
        a.limite &&
        !a.limite.grupoIds.includes(grupoId) &&
        a.limite.areaIds.includes(antes) !== a.limite.areaIds.includes(despues)
    )
    .map((a) => a.usuarioId);

export function CampoArea({ grupoId, areaInicialDe }: { grupoId?: string; areaInicialDe?: string }) {
  const t = useT();
  const s = useSupervision();
  const guardada = s.areaDeGrupo[grupoId ?? areaInicialDe ?? ""] ?? "";
  const [elegida, setElegida] = useState<string | null>(null);
  const area = elegida ?? guardada;

  useAlConfirmar(() => {
    if (grupoId && elegida !== null) guardarAreaDeGrupo(grupoId, elegida);
  });

  const nombres = (ids: string[]) => [...new Set(ids)].map((id) => usuario(id)?.nombre ?? id).join(", ");
  const cambia = Boolean(grupoId) && area !== guardada;
  const antes = cambia ? delArea(s, guardada) : [];
  const despues = cambia ? delArea(s, area) : [];
  const siempre = cambia ? sinImportarArea(s, grupoId!) : [];
  const pierden = antes.filter((id) => !despues.includes(id) && !siempre.includes(id));
  const ganan = despues.filter((id) => !antes.includes(id) && !siempre.includes(id));
  const limites = cambia ? porLimite(s, grupoId!, guardada, area) : [];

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
      <p className="text-xs text-muted-foreground">{t("supervision.area.ayudaGrupo")}</p>
      {pierden.length > 0 && (
        <p role="alert" className="text-xs text-destructive">{t("supervision.area.pierden", { nombres: nombres(pierden) })}</p>
      )}
      {ganan.length > 0 && (
        <p role="alert" className="text-xs text-destructive">{t("supervision.area.ganan", { nombres: nombres(ganan) })}</p>
      )}
      {limites.length > 0 && (
        <p role="alert" className="text-xs text-destructive">{t("supervision.area.limites", { nombres: nombres(limites) })}</p>
      )}
    </div>
  );
}
