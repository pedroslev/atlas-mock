"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  activarAlerta,
  alcanzaCampania,
  eliminarAlerta,
  fraseCuando,
  nombresAlcance,
  usaMarca,
  useAlertas,
  type Alerta,
} from "@/lib/alertas";
import { useCampanias } from "@/lib/campanias-store";
import { marcadores } from "@/lib/mock-data";
import { useT } from "@/lib/i18n";

// Alertas (ATLAS-1712): las reglas que generan notificaciones solas.
// Desde una campaña o una marca se llega con el listado ya filtrado.
export default function AlertasPage({
  searchParams,
}: {
  searchParams: Promise<{ campania?: string; marca?: string }>;
}) {
  const t = useT();
  const { campania: campaniaId, marca } = use(searchParams);
  const campania = useCampanias().campanias.find((c) => c.id === campaniaId);
  const todas = useAlertas();
  const alertas = useMemo(
    () => todas.filter((a) => (!campania || alcanzaCampania(a, campania)) && (!marca || usaMarca(a, marca))),
    [todas, campania, marca]
  );
  const filtro = campania
    ? t("alertas.filtro.campania", { nombre: campania.nombre })
    : marca
      ? t("alertas.filtro.marca", { nombre: marcadores.find((m) => m.id === marca)?.nombre ?? "" })
      : null;
  const [pausando, setPausando] = useState<Alerta | null>(null);

  const columns = useMemo<MRT_ColumnDef<Alerta>[]>(
    () => [
      {
        accessorKey: "nombre",
        header: t("common.comunes.nombre"),
        size: 380,
        Cell: ({ row: { original: a } }) => (
          <div className="flex flex-col gap-0.5 whitespace-normal">
            <Link href={`/alertas/${a.id}`} className="font-medium hover:underline">
              {a.nombre}
            </Link>
            <span className="text-xs text-muted-foreground">{fraseCuando(a, t).replace(/,$/, "")}</span>
          </div>
        ),
      },
      {
        id: "vigila",
        header: t("alertas.col.vigila"),
        accessorFn: (a) => t(`alertas.vigila.${a.vigila}`),
        size: 140,
      },
      {
        id: "alcance",
        header: t("alertas.col.alcance"),
        accessorFn: (a) => nombresAlcance(a.alcance).join(", ") || t("alertas.alcance.todo"),
        size: 180,
      },
      {
        id: "criticidad",
        header: t("alertas.col.criticidad"),
        accessorFn: (a) => t(`notificaciones.criticidad.${a.criticidad}`),
        size: 140,
        Cell: ({ row: { original: a } }) => (
          <span className="flex items-center gap-1.5">
            <IconoCriticidad criticidad={a.criticidad} className="size-4" />
            {t(`notificaciones.criticidad.${a.criticidad}`)}
          </span>
        ),
      },
      {
        accessorKey: "abiertas",
        header: t("alertas.col.abiertas"),
        size: 130,
        Cell: ({ row: { original: a } }) =>
          a.abiertas > 0 ? (
            <Badge variant="destructive">{a.abiertas}</Badge>
          ) : (
            <span className="text-muted-foreground">0</span>
          ),
      },
      {
        id: "activa",
        header: t("alertas.col.estado"),
        accessorFn: (a) => t(a.activa ? "alertas.estado.activa" : "alertas.estado.pausada"),
        size: 110,
        Cell: ({ row: { original: a } }) => (
          <Switch
            checked={a.activa}
            aria-label={t("alertas.activar.aria", { nombre: a.nombre })}
            // Con abiertas pregunta antes: pausarla las termina.
            onCheckedChange={(v) => (!v && a.abiertas > 0 ? setPausando(a) : activarAlerta(a.id, v))}
            data-testid={`alerta-activa-${a.id}`}
          />
        ),
      },
    ],
    [t]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("alertas.titulo")}
        description={t("alertas.descripcion")}
        actions={
          <Button asChild>
            <Link href="/alertas/nueva">
              <Plus />
              {t("alertas.nueva")}
            </Link>
          </Button>
        }
      />

      {filtro && (
        <div className="flex items-center gap-2 text-sm" data-testid="alertas-filtro">
          <Badge variant="secondary">{filtro}</Badge>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/alertas">
              <X />
              {t("alertas.filtro.quitar")}
            </Link>
          </Button>
        </div>
      )}

      <MitrolTable
        columns={columns}
        data={alertas}
        options={{
          enableRowActions: true,
          renderRowActions: ({ row: { original: a } }) => (
            <RowActions
              actions={[
                { label: t("common.acciones.editar"), href: `/alertas/${a.id}` },
                { label: t("common.acciones.duplicar"), href: `/alertas/nueva?duplicar=${a.id}` },
                {
                  label: t("common.acciones.eliminar"),
                  destructive: true,
                  separatorBefore: true,
                  confirmTitle: t("alertas.eliminar.titulo"),
                  confirmDescription: t("alertas.eliminar.descripcion"),
                  onSelect: () => eliminarAlerta(a.id),
                },
              ]}
            />
          ),
        }}
      />

      <AlertDialog open={pausando !== null} onOpenChange={(o) => !o && setPausando(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("alertas.pausar.titulo")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("alertas.pausar.descripcion", { n: pausando?.abiertas ?? 0 })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => pausando && activarAlerta(pausando.id, false)}>
              {t("alertas.pausar.boton")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
