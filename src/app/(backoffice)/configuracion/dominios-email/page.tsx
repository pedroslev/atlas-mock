"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cuentasDelDominio, dominioValido, useDominiosEmail, type DominioEmail } from "@/lib/mock-dominios-email";
import { useT } from "@/lib/i18n";
import { puedeModulo } from "@/lib/mock-claves-api";
import { useFormatoFecha } from "../claves-api/componentes";
import { EstadoDominioBadge } from "./estado-dominio";

// Dominios de envío del tenant (ADR-IDIGITALES-001 §Email). Cada fila abre el
// detalle con los registros DNS a publicar. Permisos del módulo «Dominios de
// email» (Grupos y roles): lectura ve la pantalla, escritura agrega, eliminación elimina.
export default function DominiosEmailPage() {
  const t = useT();
  const router = useRouter();
  const fecha = useFormatoFecha();
  const { dominios, agregar, eliminar } = useDominiosEmail();
  const [alta, setAlta] = useState(false);
  const [nuevo, setNuevo] = useState("");
  const puedeAgregar = puedeModulo("Dominios de email", "escritura");
  const puedeEliminar = puedeModulo("Dominios de email", "eliminacion");

  // El dominio se compara en minúsculas y sin espacios; se rechaza uno mal
  // formado o uno que el tenant ya cargó.
  const normalizado = nuevo.trim().toLowerCase();
  const error = !normalizado
    ? undefined
    : !dominioValido(normalizado)
      ? t("cuentas.dominios.errorFormato")
      : dominios.some((d) => d.dominio === normalizado)
        ? t("cuentas.dominios.errorRepetido")
        : undefined;

  const columns = useMemo<MRT_ColumnDef<DominioEmail>[]>(
    () => [
      {
        accessorKey: "dominio",
        header: t("cuentas.dominios.col.dominio"),
        Cell: ({ cell }) => <span className="font-medium">{cell.getValue<string>()}</span>,
      },
      {
        accessorKey: "estado",
        header: t("cuentas.dominios.col.estado"),
        Cell: ({ row }) => <EstadoDominioBadge estado={row.original.estado} />,
      },
      {
        id: "cuentas",
        header: t("cuentas.dominios.col.cuentas"),
        enableColumnFilter: false,
        Cell: ({ row }) => (
          <span className="text-muted-foreground">{cuentasDelDominio(row.original.id).length}</span>
        ),
      },
      {
        accessorKey: "verificadoEl",
        header: t("cuentas.dominios.col.verificado"),
        enableColumnFilter: false,
        Cell: ({ cell }) => {
          const v = cell.getValue<string | undefined>();
          return <span className="text-muted-foreground">{v ? fecha.format(new Date(v)) : "—"}</span>;
        },
      },
    ],
    [t, fecha]
  );

  if (!puedeModulo("Dominios de email", "lectura")) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("common.nav.dominiosEmail")} />
        <p className="text-sm text-muted-foreground" data-testid="dominios-sin-acceso">{t("cuentas.dominios.sinAcceso")}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("common.nav.dominiosEmail")}
        description={t("cuentas.dominios.descripcion")}
        actions={
          puedeAgregar && (
            <Button atajo="nuevo" onClick={() => setAlta(true)} data-testid="dominio-agregar">
              <Plus />
              {t("cuentas.dominios.agregar")}
            </Button>
          )
        }
      />

      <MitrolTable
        columns={columns}
        data={dominios}
        options={{
          muiTableBodyRowProps: ({ row }) => ({
            onClick: () => router.push(`/configuracion/dominios-email/${row.original.id}`),
            sx: { cursor: "pointer" },
          }),
          // Eliminar es la única acción de la fila; un dominio con cuentas no
          // se elimina (las cuentas se quedarían sin poder enviar).
          enableRowActions: puedeEliminar,
          renderRowActions: ({ row }) =>
            !puedeEliminar || cuentasDelDominio(row.original.id).length > 0 ? null : (
              <RowActions
                actions={[
                  {
                    label: t("common.acciones.eliminar"),
                    destructive: true,
                    confirmDescription: t("cuentas.dominios.eliminarConfirmacion", {
                      dominio: row.original.dominio,
                    }),
                    onSelect: () => eliminar(row.original.id),
                  },
                ]}
              />
            ),
        }}
      />

      <Dialog open={alta} onOpenChange={(v) => { setAlta(v); if (!v) setNuevo(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("cuentas.dominios.agregar")}</DialogTitle>
            <DialogDescription>{t("cuentas.dominios.agregarDesc")}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dominio-nuevo">{t("cuentas.dominios.col.dominio")}</Label>
            <Input
              id="dominio-nuevo"
              value={nuevo}
              onChange={(e) => setNuevo(e.target.value)}
              placeholder="empresa.com"
              aria-invalid={!!error}
              data-testid="dominio-nuevo"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button atajo="cancelar" variant="outline" onClick={() => setAlta(false)}>
              {t("common.acciones.cancelar")}
            </Button>
            <Button
              atajo="confirmar"
              disabled={!normalizado || !!error}
              data-testid="dominio-confirmar"
              onClick={() => router.push(`/configuracion/dominios-email/${agregar(normalizado)}`)}
            >
              {t("cuentas.dominios.agregar")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
