"use client";

// Supervisión (ATLAS-1620): la única pantalla donde se asignan supervisores. Una
// fila por supervisor; cada asignación contesta a quiénes supervisa y en qué
// campañas, o es supervisión general.
// REAL: el servidor exige los permisos del módulo «Supervisión»: lectura para
// ver, escritura para asignar y editar, eliminación para quitar.

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import { RowActions } from "@/components/data-table/row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { campanias, gruposTrabajo, proyectos } from "@/lib/mock-data";
import { puedeModulo } from "@/lib/mock-claves-api";
import { textoAsignacion } from "@/components/supervision/textos";
import { SinSupervisor } from "@/components/supervision/sin-supervisor";
import {
  alcanza,
  quitarSupervision,
  usuario,
  useReglas,
  useSupervision,
  type Regla,
} from "@/lib/mock-supervision";

/** Una fila por supervisor, con sus asignaciones (las que cumplen los filtros). */
type Fila = { usuarioId: string; reglas: Regla[] };

const TODAS = "todas";

export default function SupervisionPage() {
  const t = useT();
  const s = useSupervision();
  const reglas = useReglas();
  const [campania, setCampania] = useState(TODAS);
  const [grupo, setGrupo] = useState(TODAS);

  const filas = useMemo<Fila[]>(() => {
    const porUsuario = new Map<string, Regla[]>();
    for (const r of reglas) {
      if (campania !== TODAS && !alcanza(r, "campania", campania, s.areaDeGrupo)) continue;
      if (grupo !== TODAS && !alcanza(r, "grupo", grupo, s.areaDeGrupo)) continue;
      porUsuario.set(r.usuarioId, [...(porUsuario.get(r.usuarioId) ?? []), r]);
    }
    return [...porUsuario].map(([usuarioId, rs]) => ({ usuarioId, reglas: rs }));
  }, [reglas, campania, grupo, s.areaDeGrupo]);

  const columns = useMemo<MRT_ColumnDef<Fila>[]>(
    () => [
      {
        id: "supervisor",
        header: t("supervision.col.supervisor"),
        accessorFn: (f) => usuario(f.usuarioId)?.nombre ?? f.usuarioId,
        size: 240,
        Cell: ({ cell, row }) => {
          const u = usuario(row.original.usuarioId);
          return (
            <span className="inline-flex items-center gap-2 font-medium">
              {puedeModulo("Supervisión", "escritura") ? (
                <Link href={`/supervision/${row.original.usuarioId}`} className="hover:underline">
                  {cell.getValue<string>()}
                </Link>
              ) : (
                cell.getValue<string>()
              )}
              {u && !u.habilitado && <Badge variant="outline">{t("supervision.deshabilitado")}</Badge>}
            </span>
          );
        },
      },
      {
        id: "supervisa",
        header: t("supervision.col.supervisa"),
        accessorFn: (f) => f.reglas.map((r) => textoAsignacion(t, s, r)).join(" | "),
        Cell: ({ row }) => (
          <ul className="flex flex-col gap-0.5">
            {row.original.reglas.map((r) => (
              <li key={r.id}>
                {!r.personas && !r.campanias ? (
                  <Badge variant="secondary">{t("supervision.general")}</Badge>
                ) : (
                  textoAsignacion(t, s, r)
                )}
              </li>
            ))}
          </ul>
        ),
      },
    ],
    [t, s]
  );

  if (!puedeModulo("Supervisión", "lectura")) {
    return <p className="py-6 text-sm text-muted-foreground">{t("supervision.sinPermiso")}</p>;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        title={t("supervision.titulo")}
        description={t("supervision.desc")}
        actions={
          puedeModulo("Supervisión", "escritura") && (
            <Button atajo="nuevo" asChild>
              <Link href="/supervision/nueva">
                <Plus />
                {t("supervision.nueva")}
              </Link>
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>{t("supervision.filtro.campania")}</Label>
          <Select value={campania} onValueChange={setCampania}>
            <SelectTrigger className="w-64" data-testid="filtro-campania">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODAS}>{t("supervision.filtro.todas")}</SelectItem>
              {proyectos.map((p) => (
                <SelectGroup key={p.id}>
                  <SelectLabel>{p.nombre}</SelectLabel>
                  {campanias.filter((c) => c.proyectoId === p.id).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("supervision.filtro.grupo")}</Label>
          <Select value={grupo} onValueChange={setGrupo}>
            <SelectTrigger className="w-64" data-testid="filtro-grupo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODAS}>{t("supervision.filtro.todos")}</SelectItem>
              {gruposTrabajo.map((g) => (
                <SelectItem key={g.id} value={g.id}>{g.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <SinSupervisor />

      <MitrolTable
        columns={columns}
        data={filas}
        options={{
          positionToolbarAlertBanner: "none",
          enableRowActions: puedeModulo("Supervisión", "escritura") || puedeModulo("Supervisión", "eliminacion"),
          initialState: { density: "compact" },
          localization: {
            noRecordsToDisplay:
              reglas.length === 0 ? t("supervision.vacio") : t("supervision.sinResultados"),
          },
          renderRowActions: ({ row }) => (
            <RowActions
              actions={[
                ...(puedeModulo("Supervisión", "escritura")
                  ? [{ label: t("supervision.editar"), href: `/supervision/${row.original.usuarioId}` }]
                  : []),
                ...(puedeModulo("Supervisión", "eliminacion") ? [{
                  label: t("supervision.quitar"),
                  destructive: true,
                  separatorBefore: true,
                  confirmTitle: t("supervision.quitarTitulo"),
                  confirmDescription: t("supervision.quitarDesc", {
                    nombre: usuario(row.original.usuarioId)?.nombre ?? "",
                  }),
                  onSelect: () => quitarSupervision(row.original.usuarioId),
                }] : []),
              ]}
            />
          ),
        }}
      />

    </div>
  );
}
