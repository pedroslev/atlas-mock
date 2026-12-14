"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Info, Plus, X } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import {
  MitrolTable,
  type MRT_ColumnDef,
} from "@/components/data-table/mitrol-table";
import { Button } from "@/components/ui/button";
import { listasExclusion, type ListaExclusion } from "@/lib/mock-data";
import { AVISO_SIN_CONTACTAR, claveSinContactar, descargarLista } from "@/lib/listas-exclusion";
import { useT } from "@/lib/i18n";

export default function ListasDeExclusionPage() {
  const t = useT();
  const columns = useMemo<MRT_ColumnDef<ListaExclusion>[]>(
    () => [
      {
        accessorKey: "nombre",
        header: t("common.comunes.nombre"),
        Cell: ({ row }) => (
          <Link
            href={`/listas-de-exclusion/${row.original.id}`}
            className="font-medium hover:underline"
          >
            {row.original.nombre}
          </Link>
        ),
      },
      {
        accessorKey: "descripcion",
        header: t("common.comunes.descripcion"),
        Cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.descripcion}</span>
        ),
      },
      {
        id: "contactos",
        header: t("listas.col.contactos"),
        accessorFn: (lista) => lista.contactos.length,
        Cell: ({ cell }) => (
          <span className="text-muted-foreground">
            {cell.getValue<number>().toLocaleString("es-AR")}
          </span>
        ),
      },
    ],
    [t]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("common.nav.listasExclusion")}
        description={t("listas.descripcion")}
        actions={
          <Button asChild>
            <Link href="/listas-de-exclusion/nueva">
              <Plus />
              {t("listas.nuevaLista")}
            </Link>
          </Button>
        }
      />

      <AvisoSinContactar />

      <MitrolTable
        columns={columns}
        data={listasExclusion}
        options={{
          enableRowActions: true,
          renderRowActions: ({ row }) => (
            <RowActions
              actions={[
                {
                  label: t("common.acciones.editar"),
                  href: `/listas-de-exclusion/${row.original.id}`,
                },
                {
                  label: t("common.acciones.duplicar"),
                  href: `/listas-de-exclusion/nueva?duplicar=${row.original.id}`,
                },
                {
                  label: t("listas.descargar"),
                  onSelect: () => descargarLista(row.original.nombre, row.original.contactos, t),
                },
                {
                  label: t("common.acciones.eliminar"),
                  destructive: true,
                  separatorBefore: true,
                },
              ]}
            />
          ),
        }}
      />
    </div>
  );
}

// Al volver del detalle con Confirmar (ATLAS-1444): si guardar dejó clientes en curso sin contactar por un contacto
// pendientes de las campañas que usan la lista, se avisa cuántas.
// MOCK: lo deja el detalle en sessionStorage. REAL: lo devuelve el servicio al guardar.
function AvisoSinContactar() {
  const t = useT();
  const [aviso, setAviso] = useState<{ lista: string; clientes: number; campanias: number } | null>(null);
  useEffect(() => {
    try {
      const guardado = sessionStorage.getItem(AVISO_SIN_CONTACTAR);
      sessionStorage.removeItem(AVISO_SIN_CONTACTAR);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- se lee una vez al entrar
      if (guardado) setAviso(JSON.parse(guardado));
    } catch {}
  }, []);
  if (!aviso) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-info/40 bg-info/10 px-3 py-2 text-sm" role="status">
      <span className="flex flex-1 items-center gap-1.5">
        {t(claveSinContactar("listas.sinContactar.aviso", aviso.clientes, aviso.campanias), {
          lista: aviso.lista,
          n: aviso.clientes,
          k: aviso.campanias,
        })}
        <ActionTooltip label={t("listas.sinContactar.ayuda")}>
          <button type="button" aria-label={t("listas.sinContactar.ayuda")} className="flex text-muted-foreground">
            <Info className="size-3.5" />
          </button>
        </ActionTooltip>
      </span>
      <button
        type="button"
        aria-label={t("common.acciones.cerrar")}
        onClick={() => setAviso(null)}
        className="text-muted-foreground hover:text-foreground"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
