"use client";

// Interacciones en curso y terminadas (ATLAS-1585). Se ven las de las campañas que supervisa el usuario.

import { useMemo, useState } from "react";
import Link from "next/link";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import { PageHeader } from "@/components/layout/page-header";
import { FaseBadge } from "@/components/reporteria/interaccion-vista";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { interacciones, nombreAgente, nombreCampania, type Interaccion } from "@/lib/mock-interacciones";
import { MIS_CAMPANIAS, reloj } from "@/lib/mock-reporteria";

const FILTROS = ["todas", "curso", "terminada"] as const;

export default function InteraccionesPage() {
  const t = useT();
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("todas");
  const datos = useMemo(
    () => interacciones.filter((i) => MIS_CAMPANIAS.some((c) => c.id === i.campaniaId) && (filtro === "todas" || i.fase === filtro)),
    [filtro]
  );
  const columnas = useMemo<MRT_ColumnDef<Interaccion>[]>(
    () => [
      { accessorKey: "cliente", size: 150, header: t("reporteria.tabla.cliente"), Cell: ({ row }) => <Link href={`/interacciones/${row.original.id}`} className="font-medium hover:underline">{row.original.cliente}</Link> },
      { id: "fase", size: 120, header: t("reporteria.tabla.estado"), accessorFn: (i) => t(`reporteria.int.fase.${i.fase}`), Cell: ({ row }) => <FaseBadge fase={row.original.fase} /> },
      { id: "inicio", size: 150, header: t("reporteria.tabla.inicio"), accessorFn: (i) => `${i.inicio.slice(8, 10)}/${i.inicio.slice(5, 7)}/${i.inicio.slice(0, 4)} ${i.inicio.slice(11, 16)}`, sortingFn: (a, b) => a.original.inicio.localeCompare(b.original.inicio) },
      { id: "canal", size: 130, header: t("reporteria.tabla.canal"), accessorFn: (i) => t(`reporteria.int.canal.${i.canal}`) },
      { id: "campania", size: 180, header: t("reporteria.tabla.campania"), accessorFn: (i) => nombreCampania(i.campaniaId) },
      { id: "agente", size: 150, header: t("reporteria.tabla.agente"), accessorFn: (i) => nombreAgente(i.agenteId) },
      { id: "clasificacion", size: 160, header: t("reporteria.tabla.clasificacion"), accessorFn: (i) => i.clasificacion ?? "—" },
      { id: "duracion", size: 120, header: t("reporteria.tabla.duracion"), accessorFn: (i) => reloj(i.duracion) },
    ],
    [t]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader title={t("reporteria.int.titulo")} description={t("reporteria.int.descripcion")} />
      <div className="flex gap-1">
        {FILTROS.map((f) => (
          <Button key={f} size="sm" variant={filtro === f ? "default" : "ghost"} aria-pressed={filtro === f} onClick={() => setFiltro(f)} data-testid={`int-${f}`}>
            {t(f === "todas" ? "reporteria.int.filtro.todas" : `reporteria.int.fase.${f}`)}
          </Button>
        ))}
      </div>
      <MitrolTable columns={columnas} data={datos} />
    </div>
  );
}
