"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShieldAlert } from "lucide-react";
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
import {
  cuentasDelDominio,
  dominioValido,
  PROVEEDORES_EMAIL,
  useDominiosEmail,
  type DominioEmail,
  type ProveedorEmail,
} from "@/lib/mock-dominios-email";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { puedeModulo } from "@/lib/mock-claves-api";
import { useT } from "@/lib/i18n";
import { useFormatoFecha } from "../claves-api/componentes";
import { EstadoDominioBadge } from "./estado-dominio";

// Dominios de envío del tenant (ADR-IDIGITALES-001 §Email). Cada fila abre el
// detalle con los registros DNS a publicar. Los permisos son los de Cuentas:
// el dominio existe solo para que las cuentas de email envíen.
export default function DominiosEmailPage() {
  const t = useT();
  const router = useRouter();
  const fecha = useFormatoFecha();
  const { dominios, agregar, eliminar } = useDominiosEmail();
  const [alta, setAlta] = useState(false);
  const [nuevo, setNuevo] = useState("");
  // Amazon SES es el proveedor por defecto.
  const [proveedor, setProveedor] = useState<ProveedorEmail>("ses");
  const puedeEditar = puedeModulo("Cuentas", "escritura");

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
        accessorKey: "proveedor",
        header: t("cuentas.dominios.col.proveedor"),
        Cell: ({ row }) => (
          <span className="text-muted-foreground">{t(`cuentas.dominios.proveedor.${row.original.proveedor}`)}</span>
        ),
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

  if (!puedeModulo("Cuentas", "lectura")) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("common.nav.dominiosEmail")} />
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {t("cuentas.dominios.sinAcceso")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("common.nav.dominiosEmail")}
        description={t("cuentas.dominios.descripcion")}
        actions={
          puedeEditar && (
            <Button onClick={() => setAlta(true)} data-testid="dominio-agregar">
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
          enableRowActions: puedeEditar,
          renderRowActions: ({ row }) =>
            cuentasDelDominio(row.original.id).length > 0 ? null : (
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

      <Dialog open={alta} onOpenChange={(v) => { setAlta(v); if (!v) { setNuevo(""); setProveedor("ses"); } }}>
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
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dominio-proveedor">{t("cuentas.dominios.col.proveedor")}</Label>
            <Select value={proveedor} onValueChange={(v) => setProveedor(v as ProveedorEmail)}>
              <SelectTrigger id="dominio-proveedor" className="w-full" data-testid="dominio-proveedor">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVEEDORES_EMAIL.map((p) => (
                  <SelectItem key={p} value={p} data-testid={`dominio-proveedor-${p}`}>
                    {t(`cuentas.dominios.proveedor.${p}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{t("cuentas.dominios.proveedorDesc")}</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAlta(false)}>
              {t("common.acciones.cancelar")}
            </Button>
            <Button
              disabled={!normalizado || !!error}
              data-testid="dominio-confirmar"
              onClick={() => router.push(`/configuracion/dominios-email/${agregar(normalizado, proveedor)}`)}
            >
              {t("cuentas.dominios.agregar")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
