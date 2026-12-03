"use client";

// Configuración → Supervisores generales (ATLAS-1620): ven toda la operación,
// incluido lo que se cree después. Se suma buscando entre los usuarios y
// confirmando.
// MOCK: se guarda en el navegador y los permisos son los del usuario de ejemplo.
// REAL: el servidor exige los permisos de «Supervisores generales»: lectura para
// ver la pantalla, escritura para sumar y eliminación para quitar. Un usuario
// deshabilitado sigue en la lista; uno eliminado sale.

import { useMemo, useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import { RowActions } from "@/components/data-table/row-actions";
import { AgregarVariosDialog } from "@/components/asignacion/agregar-varios";
import { filtrosDeUsuarios } from "@/app/(backoffice)/grupos-de-trabajo/[id]/grupo-miembros";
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
import { useT } from "@/lib/i18n";
import { agentes, type Agente } from "@/lib/mock-data";
import { puedeModulo } from "@/lib/mock-claves-api";
import { guardarAsignaciones, nombresDeGrupos, useSupervision, usuario } from "@/lib/mock-supervision";

const MODULO = "Supervisores generales";

export default function SupervisoresGeneralesPage() {
  const t = useT();
  const s = useSupervision();
  const generales = s.asignaciones.filter((a) => a.tipo === "general");
  const filas = useMemo(
    () => agentes.filter((u) => s.asignaciones.some((a) => a.tipo === "general" && a.usuarioId === u.id)),
    [s]
  );
  const [buscando, setBuscando] = useState(false);
  const [porSumar, setPorSumar] = useState<string[]>([]);
  const [porQuitar, setPorQuitar] = useState<Agente | null>(null);

  const columns = useMemo<MRT_ColumnDef<Agente>[]>(
    () => [
      {
        accessorKey: "nombre",
        header: t("common.comunes.nombre"),
        Cell: ({ row }) => (
          <Link href={`/agentes/${row.original.id}`} className="font-medium hover:underline">
            {row.original.nombre}
          </Link>
        ),
      },
      { accessorKey: "email", header: t("supervision.generales.email") },
      { id: "grupo", header: t("supervision.generales.grupo"), accessorFn: (u) => nombresDeGrupos(u.id) || "—" },
      {
        id: "estado",
        header: t("supervision.generales.estado"),
        accessorFn: (u) => t(u.habilitado ? "supervision.habilitado" : "supervision.deshabilitado"),
        Cell: ({ cell, row }) => (
          <Badge variant={row.original.habilitado ? "secondary" : "outline"}>{cell.getValue<string>()}</Badge>
        ),
      },
    ],
    [t]
  );

  if (!puedeModulo(MODULO, "lectura")) {
    return <p className="py-6 text-sm text-muted-foreground">{t("supervision.generales.sinPermiso")}</p>;
  }

  const nombres = porSumar.map((id) => usuario(id)?.nombre ?? id).join(", ");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("supervision.generales.titulo")}
        description={t("supervision.generales.desc")}
        actions={
          puedeModulo(MODULO, "escritura") && (
            <Button onClick={() => setBuscando(true)}>
              <UserPlus />
              {t("supervision.agregar")}
            </Button>
          )
        }
      />

      <MitrolTable
        columns={columns}
        data={filas}
        options={{
          enableRowActions: puedeModulo(MODULO, "eliminacion"),
          localization: { noRecordsToDisplay: t("supervision.generales.vacio") },
          renderRowActions: ({ row }) => (
            <RowActions actions={[{ label: t("supervision.quitar"), onSelect: () => setPorQuitar(row.original) }]} />
          ),
        }}
      />

      {buscando && (
        <AgregarVariosDialog
          titulo={t("supervision.agregar")}
          descripcion={t("supervision.generales.elegirAyuda")}
          opciones={agentes
            .filter((u) => u.habilitado && !generales.some((a) => a.usuarioId === u.id))
            .map((u) => ({ id: u.id, nombre: u.nombre, detalle: u.email }))}
          filtros={filtrosDeUsuarios(t)}
          placeholder={t("supervision.buscar")}
          vacio={t("supervision.sinDisponibles")}
          onClose={() => setBuscando(false)}
          onAgregar={(ids) => {
            setBuscando(false);
            setPorSumar(ids);
          }}
        />
      )}

      <AlertDialog open={porSumar.length > 0} onOpenChange={(o) => !o && setPorSumar([])}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {porSumar.length === 1
                ? t("supervision.generales.confirmarTitulo", { nombres })
                : t("supervision.generales.confirmarTituloVarios", { n: porSumar.length })}
            </AlertDialogTitle>
            <AlertDialogDescription>{t("supervision.generales.confirmarDesc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto text-sm text-muted-foreground">
            {porSumar.map((id) => (
              <li key={id}>
                {t("supervision.generales.confirmarPermisos", {
                  nombre: usuario(id)?.nombre ?? id,
                  grupo: nombresDeGrupos(id) || t("supervision.generales.sinGrupo"),
                })}
              </li>
            ))}
          </ul>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                guardarAsignaciones("general", "", [
                  ...generales,
                  ...porSumar.map((usuarioId) => ({ usuarioId, tipo: "general" as const, destinoId: "" })),
                ]);
                setPorSumar([]);
              }}
            >
              {t("supervision.generales.sumar")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={porQuitar !== null} onOpenChange={(o) => !o && setPorQuitar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("supervision.generales.quitarTitulo", { nombre: porQuitar?.nombre ?? "" })}</AlertDialogTitle>
            <AlertDialogDescription>{t("supervision.generales.quitarDesc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                guardarAsignaciones("general", "", generales.filter((a) => a.usuarioId !== porQuitar?.id));
                setPorQuitar(null);
              }}
            >
              {t("supervision.quitar")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
