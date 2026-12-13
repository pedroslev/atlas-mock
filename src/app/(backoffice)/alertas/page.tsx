"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { ActivasDialog } from "@/components/notificaciones/situacion";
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
  alcanza,
  simularDisparo,
  elementosDeAlcance,
  eliminarAlerta,
  fraseCuando,
  nombresAlcance,
  useAlertas,
  VIGILA,
  type Alerta,
} from "@/lib/alertas";
import { useCampanias } from "@/lib/campanias-store";
import { marcadores } from "@/lib/mock-data";
import { casosActivos, CRITICIDADES, useActivas } from "@/lib/notificaciones";
import { useT } from "@/lib/i18n";

// Alertas (ATLAS-1712): las reglas que generan notificaciones solas.
/** Con cuántas situaciones tiene pasando ahora. */
type Fila = Alerta & { activas: number };

// Desde una campaña o una marca se llega con el filtro de la columna ya puesto,
// como si lo hubiera elegido la persona: se ve, se cambia y se quita ahí mismo.
export default function AlertasPage({
  searchParams,
}: {
  searchParams: Promise<{ campania?: string; marca?: string }>;
}) {
  const t = useT();
  const { campania: campaniaId, marca: marcaId } = use(searchParams);
  const { campanias } = useCampanias();
  const alertas = useAlertas();
  const elementos = useMemo(() => elementosDeAlcance(campanias, t), [campanias, t]);
  const campania = elementos.find((e) => e.tipo === "campanias" && e.id === campaniaId)?.texto;
  // La marca está en la regla, que se lee debajo del nombre.
  const marca = marcadores.find((m) => m.id === marcaId)?.nombre;
  const filtrosDeEntrada = campania
    ? [{ id: "alcance", value: campania }]
    : marca
      ? [{ id: "nombre", value: marca }]
      : undefined;
  const [pausando, setPausando] = useState<Fila | null>(null);
  const [viendo, setViendo] = useState<Alerta | null>(null);
  const activas = useActivas();
  const filas = alertas.map<Fila>((a) => ({ ...a, activas: activas.filter((n) => n.situacion?.alertaId === a.id).flatMap(casosActivos).length }));

  const columns = useMemo<MRT_ColumnDef<Fila>[]>(
    () => [
      {
        id: "nombre",
        header: t("common.comunes.nombre"),
        // Busca en el nombre y en la regla escrita debajo.
        accessorFn: (a) => `${a.nombre} ${fraseCuando(a, t)}`,
        filterFn: "contains",
        muiFilterTextFieldProps: { placeholder: t("common.acciones.buscar") },
        size: 195,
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
        filterVariant: "multi-select",
        filterSelectOptions: VIGILA.map((v) => t(`alertas.vigila.${v}`)),
        filterFn: "arrIncludesSome",
        size: 100,
        Cell: ({ cell }) => <span className="whitespace-normal">{cell.getValue<string>()}</span>,
      },
      {
        id: "alcance",
        header: t("alertas.col.alcance"),
        accessorFn: (a) => nombresAlcance(a.alcance).join(", ") || t("alertas.alcance.todo"),
        // Se elige una campaña, un proyecto, un grupo o una cuenta, y quedan las
        // alertas que valen para eso, también las que se aplican a todo.
        filterVariant: "autocomplete",
        filterSelectOptions: elementos.map((e) => e.texto),
        filterFn: (row, id, valor: string) => {
          const elegido = elementos.find((e) => e.texto === valor);
          return elegido
            ? alcanza(row.original, elegido, campanias)
            : row.getValue<string>(id).toLowerCase().includes(valor.toLowerCase());
        },
        muiFilterTextFieldProps: { placeholder: t("common.acciones.buscar") },
        size: 155,
        Cell: ({ cell }) => <span className="whitespace-normal">{cell.getValue<string>()}</span>,
      },
      {
        id: "criticidad",
        header: t("alertas.col.criticidad"),
        accessorFn: (a) => t(`notificaciones.criticidad.${a.criticidad}`),
        filterVariant: "multi-select",
        filterSelectOptions: CRITICIDADES.map((c) => t(`notificaciones.criticidad.${c}`)),
        filterFn: "arrIncludesSome",
        // Por gravedad, no por orden alfabético.
        sortingFn: (x, y) => CRITICIDADES.indexOf(x.original.criticidad) - CRITICIDADES.indexOf(y.original.criticidad),
        size: 110,
        Cell: ({ row: { original: a } }) => (
          <span className="flex items-center gap-1.5">
            <IconoCriticidad criticidad={a.criticidad} className="size-4" />
            {t(`notificaciones.criticidad.${a.criticidad}`)}
          </span>
        ),
      },
      {
        accessorKey: "activas",
        header: t("alertas.col.activas"),
        filterVariant: "select",
        filterSelectOptions: (["con", "sin"] as const).map((v) => ({ value: v, label: t(`alertas.filtro.activas.${v}`) })),
        filterFn: (row, _id, valor) => row.original.activas > 0 === (valor === "con"),
        size: 75,
        Cell: ({ row: { original: a } }) =>
          a.activas > 0 ? (
            <button type="button" onClick={() => setViendo(a)} aria-label={t("alertas.activas.ver")} data-testid={`alerta-activas-${a.id}`}>
              <Badge variant="destructive">{a.activas}</Badge>
            </button>
          ) : (
            <span className="text-muted-foreground">0</span>
          ),
      },
      {
        id: "activa",
        header: t("alertas.col.estado"),
        accessorFn: (a) => t(a.activa ? "alertas.estado.activa" : "alertas.estado.pausada"),
        filterVariant: "select",
        filterSelectOptions: [t("alertas.estado.activa"), t("alertas.estado.pausada")],
        filterFn: "equals",
        size: 90,
        Cell: ({ row: { original: a } }) => (
          <Switch
            checked={a.activa}
            aria-label={t("alertas.activar.aria", { nombre: a.nombre })}
            // Con activas pregunta antes: pausarla las termina.
            onCheckedChange={(v) => (!v && a.activas > 0 ? setPausando(a) : activarAlerta(a.id, v))}
            data-testid={`alerta-activa-${a.id}`}
          />
        ),
      },
    ],
    [t, elementos, campanias]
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

      <MitrolTable
        key={filtrosDeEntrada?.[0].value}
        columns={columns}
        data={filas}
        filtrosDeEntrada={filtrosDeEntrada}
        options={{
          initialState: { showColumnFilters: !!filtrosDeEntrada },
          localization: { filterByColumn: t("alertas.filtro.placeholder") },
          // Todas las columnas entran en el ancho de la pantalla: se reparten lo que hay.
          enableColumnActions: false,
          displayColumnDefOptions: { "mrt-row-actions": { header: "", size: 50 } },
          muiTableProps: {
            sx: {
              tableLayout: "fixed",
              "& .MuiFormControl-root, & .MuiAutocomplete-root": { minWidth: "0 !important", width: "100%" },
              "& thead .MuiInputBase-root": { fontSize: "0.75rem", paddingLeft: 0 },
              "& thead .MuiInputBase-input": { paddingLeft: "8px" },
              // La cruz de borrar ocupa lugar solo cuando hay algo para borrar.
              "& thead .MuiInputAdornment-root:has(button:disabled)": { display: "none" },
              // Con algo elegido queda la cruz y se va la flecha, para que se lea.
              "& thead .MuiInputBase-root:has(.MuiInputAdornment-root button:not(:disabled))": {
                paddingRight: 0,
                "& .MuiSelect-icon": { display: "none" },
                "& .MuiSelect-select": { paddingRight: "0 !important" },
                "& .MuiInputAdornment-root": { margin: 0 },
                "& .MuiChip-root": { height: 22, fontSize: "0.7rem" },
                "& .MuiChip-label": { paddingInline: "6px" },
              },
            },
          },
          enableRowActions: true,
          renderRowActions: ({ row: { original: a } }) => (
            <RowActions
              actions={[
                { label: t("common.acciones.editar"), href: `/alertas/${a.id}` },
                { label: t("alertas.activas.ver"), onSelect: () => setViendo(a) },
                { label: t("common.acciones.duplicar"), href: `/alertas/nueva?duplicar=${a.id}` },
                {
                  label: t("alertas.simular.disparar"),
                  separatorBefore: true,
                  onSelect: () => simularDisparo(a, t),
                },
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

      <ActivasDialog alerta={viendo} onClose={() => setViendo(null)} />

      <AlertDialog open={pausando !== null} onOpenChange={(o) => !o && setPausando(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("alertas.pausar.titulo")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("alertas.pausar.descripcion", { n: pausando?.activas ?? 0 })}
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
