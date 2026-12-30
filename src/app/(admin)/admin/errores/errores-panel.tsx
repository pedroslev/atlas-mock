"use client";

import { useEffect, useMemo, useState } from "react";
import { LineChart, Search, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import {
  MitrolTable,
  type MRT_ColumnDef,
} from "@/components/data-table/mitrol-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getOrganization, getRegion, organizations, regionLabel, regions } from "@/lib/mock-admin";
import {
  AHORA_MOCK,
  REGION_SIN_RESPUESTA,
  armarFilas,
  codigoDeEntrada,
  entradasLog,
  ventanaDe,
  type EntradaLog,
  type Fila,
  type TipoFila,
} from "@/lib/mock-errores";
import { useLocale, useT } from "@/lib/i18n";

type Periodo = "1h" | "24h" | "7d" | "personalizado";
type Tipo = "todos" | TipoFila;
const TODOS = "todos";

// Las filas salen una sola vez: el error reportado ya trae sus líneas de error.
const FILAS = armarFilas(entradasLog);

// Badge de cada tipo de fila: error en rojo, reportado en azul, error reportado en ámbar.
const BADGE: Record<TipoFila, "destructive" | "info" | "warning"> = {
  error: "destructive",
  reportado: "info",
  errorReportado: "warning",
};

const HORA_MS = 60 * 60 * 1000;
const DURACION_PERIODO: Record<Exclude<Periodo, "personalizado">, number> = {
  "1h": HORA_MS,
  "24h": 24 * HORA_MS,
  "7d": 7 * 24 * HORA_MS,
};

// Pantalla Errores de Zeus: lee los logs (Loki) de la región elegida y lista
// reportes de usuarios y errores del sistema. La región es obligatoria porque
// cada región tiene su propio Loki: no hay una consulta global.
export function ErroresPanel({
  region,
  tenant,
  codigo,
}: {
  region?: string;
  tenant?: string;
  codigo?: string;
}) {
  const t = useT();
  const { locale } = useLocale();
  const [regionId, setRegionId] = useState(region && getRegion(region) ? region : regions[0].id);
  const [tenantId, setTenantId] = useState(tenant ?? TODOS);
  // Si llega un código buscado, se amplía el período para encontrarlo.
  const [periodo, setPeriodo] = useState<Periodo>(codigo ? "7d" : "24h");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [tipo, setTipo] = useState<Tipo>("todos");
  const [busqueda, setBusqueda] = useState(codigo ?? "");
  const [seleccion, setSeleccion] = useState<Fila | null>(null);
  // Línea cuya observabilidad se está "abriendo" (diálogo mock, mismo patrón que Clientes).
  const [observando, setObservando] = useState<EntradaLog | null>(null);
  // MOCK: simula la demora de la consulta a Loki al entrar y al cambiar la región o el período.
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setCargando(false), 500);
    return () => clearTimeout(id);
  }, [regionId, periodo]);

  const clientesDeRegion = organizations.filter((o) => o.regionId === regionId);
  const regionSinRespuesta = regionId === REGION_SIN_RESPUESTA;

  // Hora de la línea en el huso del navegador; `completa` suma segundos y zona.
  const formatearHora = (iso: string, completa = false) =>
    new Date(iso).toLocaleString(locale, {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      ...(completa ? { year: "numeric", timeZoneName: "short" } : {}),
    });

  // Filtrado en memoria: en el real, región + período + cliente van en la
  // consulta LogQL, y tipo/código se filtran sobre las líneas que vuelven.
  const filas = useMemo(() => {
    if (regionSinRespuesta) return [];
    const [inicio, fin] =
      periodo === "personalizado"
        ? [desde ? Date.parse(desde) : -Infinity, hasta ? Date.parse(hasta) : Infinity]
        : [AHORA_MOCK - DURACION_PERIODO[periodo], AHORA_MOCK];
    const codigoBuscado = busqueda.trim().toUpperCase();
    return FILAS
      .filter((e) => {
        const momento = Date.parse(e.hora);
        return (
          e.regionId === regionId &&
          (tenantId === TODOS || e.tenantId === tenantId) &&
          momento >= inicio &&
          momento <= fin &&
          (tipo === "todos" || e.tipoFila === tipo) &&
          (!codigoBuscado || codigoDeEntrada(e).includes(codigoBuscado))
        );
      })
      .sort((a, b) => b.hora.localeCompare(a.hora));
  }, [regionSinRespuesta, regionId, tenantId, periodo, desde, hasta, tipo, busqueda]);

  const columns = useMemo<MRT_ColumnDef<Fila>[]>(
    () => [
      {
        id: "hora",
        header: t("errores.col.hora"),
        accessorFn: (e) => e.hora,
        Cell: ({ row }) => <span className="tabular-nums">{formatearHora(row.original.hora)}</span>,
      },
      {
        id: "cliente",
        header: t("errores.col.cliente"),
        accessorFn: (e) => getOrganization(e.tenantId)?.name ?? e.tenantId,
      },
      {
        id: "tipo",
        header: t("errores.col.tipo"),
        accessorFn: (e) => e.tipoFila,
        Cell: ({ row }) => (
          <Badge variant={BADGE[row.original.tipoFila]}>{t(`errores.badge.${row.original.tipoFila}`)}</Badge>
        ),
      },
      { accessorKey: "servicio", header: t("errores.col.servicio") },
      {
        id: "detalle",
        header: t("errores.col.detalle"),
        accessorFn: (e) => e.descripcion ?? e.msg ?? "",
        Cell: ({ row }) => (
          <span className="block max-w-[36ch] truncate">{row.original.descripcion ?? row.original.msg}</span>
        ),
      },
      {
        id: "usuario",
        header: t("errores.col.usuario"),
        accessorFn: (e) => e.usuario ?? "—",
      },
      {
        id: "codigo",
        header: t("errores.col.codigo"),
        accessorFn: codigoDeEntrada,
        Cell: ({ row }) => <code className="font-mono text-xs">{codigoDeEntrada(row.original)}</code>,
      },
    ],
    // formatearHora depende solo de locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, locale]
  );

  const region_ = getRegion(regionId);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader title={t("errores.titulo")} description={t("errores.descripcion")} />

      {/* Filtros. Región y período vuelven a consultar (skeleton); el resto filtra lo ya traído. */}
      <div className="flex flex-wrap items-end gap-3">
        <Filtro etiqueta={t("errores.filtro.region")}>
          <Select
            value={regionId}
            onValueChange={(v) => {
              setCargando(true);
              setRegionId(v);
              setTenantId(TODOS);
            }}
          >
            <SelectTrigger className="w-48" data-testid="admin-errores-filtro-region">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {regions.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.code} · {regionLabel(r, t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Filtro>

        <Filtro etiqueta={t("errores.filtro.cliente")}>
          <Select value={tenantId} onValueChange={setTenantId}>
            <SelectTrigger className="w-48" data-testid="admin-errores-filtro-cliente">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>{t("errores.todos")}</SelectItem>
              {clientesDeRegion.map((o) => (
                <SelectItem key={o.tenantId} value={o.tenantId}>
                  {o.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Filtro>

        <Filtro etiqueta={t("errores.filtro.periodo")}>
          <Select
            value={periodo}
            onValueChange={(v) => {
              setCargando(true);
              setPeriodo(v as Periodo);
            }}
          >
            <SelectTrigger className="w-44" data-testid="admin-errores-filtro-periodo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["1h", "24h", "7d", "personalizado"] as const).map((p) => (
                <SelectItem key={p} value={p}>
                  {t(`errores.periodo.${p}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Filtro>

        {periodo === "personalizado" && (
          <>
            <Filtro etiqueta={t("errores.filtro.desde")}>
              <Input type="datetime-local" value={desde} onChange={(e) => setDesde(e.target.value)} data-testid="admin-errores-filtro-desde" />
            </Filtro>
            <Filtro etiqueta={t("errores.filtro.hasta")}>
              <Input type="datetime-local" value={hasta} onChange={(e) => setHasta(e.target.value)} data-testid="admin-errores-filtro-hasta" />
            </Filtro>
          </>
        )}

        <Filtro etiqueta={t("errores.filtro.tipo")}>
          <Select value={tipo} onValueChange={(v) => setTipo(v as Tipo)}>
            <SelectTrigger className="w-48" data-testid="admin-errores-filtro-tipo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">{t("errores.todos")}</SelectItem>
              {(["error", "reportado", "errorReportado"] as const).map((v) => (
                <SelectItem key={v} value={v}>
                  {t(`errores.tipo.${v}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Filtro>

        <Filtro etiqueta={t("errores.filtro.codigo")}>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="3F9C2D1E"
              className="w-36 pl-8 font-mono uppercase"
              data-testid="admin-errores-filtro-codigo"
            />
          </div>
        </Filtro>
      </div>

      {/* La región que no respondió no bloquea la pantalla: se avisa y se puede cambiar de región. */}
      {regionSinRespuesta && !cargando && (
        <div
          role="status"
          data-testid="admin-errores-region-sin-respuesta"
          className="flex items-center gap-2.5 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm"
        >
          <TriangleAlert className="size-4 shrink-0" />
          {t("errores.sinRespuesta", { region: region_ ? regionLabel(region_, t) : regionId })}
        </div>
      )}

      {cargando ? (
        <div className="flex flex-col gap-2" data-testid="admin-errores-cargando">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : filas.length === 0 ? (
        !regionSinRespuesta && (
          <div
            data-testid="admin-errores-vacio"
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-16 text-sm text-muted-foreground"
          >
            {t("errores.vacio")}
          </div>
        )
      ) : (
        <MitrolTable
          columns={columns}
          data={filas}
          options={{
            // Usuario y Código arrancan ocultos; quien los necesite los prende
            // desde el selector de columnas de la tabla.
            initialState: { columnVisibility: { usuario: false, codigo: false } },
            enableRowActions: true,
            renderRowActions: ({ row }) => (
              <RowActions
                actions={[{ label: t("errores.accion.observabilidad"), onSelect: () => setObservando(row.original) }]}
              />
            ),
            muiTableBodyRowProps: ({ row }) => ({
              onClick: () => setSeleccion(row.original),
              sx: { cursor: "pointer" },
              // MRT no pasa data-* tipados: se castea para el test-id de la fila.
              ...({ "data-testid": "admin-errores-fila" } as object),
            }),
          }}
        />
      )}

      <Sheet open={seleccion !== null} onOpenChange={(abierto) => !abierto && setSeleccion(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg" data-testid="admin-errores-detalle">
          {seleccion && (
            <Detalle entrada={seleccion} formatearHora={formatearHora} onObservar={() => setObservando(seleccion)} />
          )}
        </SheetContent>
      </Sheet>

      {/* MOCK: igual que "Ver observabilidad" de Clientes, el diálogo reemplaza
          a la navegación. En el real abre la Grafana de la región con el
          tenant y la ventana del error en la URL. */}
      <Dialog open={observando !== null} onOpenChange={(abierto) => !abierto && setObservando(null)}>
        <DialogContent data-testid="admin-errores-observabilidad-dialogo">
          <DialogHeader>
            <DialogTitle>
              {t("admin.soporte.observabilidad.dialogTitulo", {
                nombre: observando ? getOrganization(observando.tenantId)?.name ?? observando.tenantId : "",
              })}
            </DialogTitle>
            <DialogDescription>{observando && <TextoVentana entrada={observando} />}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setObservando(null)}>{t("common.acciones.cerrar")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Rótulo + control de un filtro.
function Filtro({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-muted-foreground">{etiqueta}</Label>
      {children}
    </div>
  );
}

// "Abre Grafana de <región> con <cliente>, de HH:MM:SS a HH:MM:SS": la ventana
// de 5 minutos antes y después que va como filtro a la Grafana de la región.
function TextoVentana({ entrada }: { entrada: EntradaLog }) {
  const t = useT();
  const { locale } = useLocale();
  const { desde, hasta } = ventanaDe(entrada);
  const hora = (d: Date) => d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const region = getRegion(entrada.regionId);
  return t("errores.observabilidad.ventana", {
    region: region ? regionLabel(region, t) : entrada.regionId,
    cliente: getOrganization(entrada.tenantId)?.name ?? entrada.tenantId,
    desde: hora(desde),
    hasta: hora(hasta),
  });
}

// Detalle lateral: los campos del reporte o del error y "Ver en observabilidad".
function Detalle({
  entrada,
  formatearHora,
  onObservar,
}: {
  entrada: Fila;
  formatearHora: (iso: string, completa?: boolean) => string;
  onObservar: () => void;
}) {
  const t = useT();
  const esReporte = entrada.tipoFila !== "error";
  const cliente = getOrganization(entrada.tenantId)?.name ?? entrada.tenantId;
  // Campos a mostrar según el tipo; los vacíos no se pintan.
  const campos: [string, string | number | undefined][] = esReporte
    ? [
        [t("errores.detalle.descripcion"), entrada.descripcion],
        [t("errores.detalle.hora"), formatearHora(entrada.hora, true)],
        [t("errores.detalle.usuario"), entrada.usuario],
        [t("errores.detalle.app"), entrada.servicio],
        [t("errores.detalle.pantalla"), entrada.pantalla],
        [t("errores.detalle.codigo"), codigoDeEntrada(entrada)],
        [t("errores.detalle.errorReportado"), entrada.errorStatus],
        [t("errores.detalle.interaccion"), entrada.interaccion],
        [t("errores.detalle.navegador"), entrada.navegador],
        [t("errores.detalle.idioma"), entrada.idioma],
      ]
    : [
        [t("errores.detalle.msg"), entrada.msg],
        [t("errores.detalle.hora"), formatearHora(entrada.hora, true)],
        [t("errores.detalle.servicio"), entrada.servicio],
        [t("errores.detalle.nivel"), entrada.nivel],
        [t("errores.detalle.status"), [entrada.status, entrada.grpcCode].filter(Boolean).join(" · ") || undefined],
        [t("errores.detalle.requestId"), entrada.requestId],
        [t("errores.detalle.usuario"), entrada.usuario],
      ];

  return (
    <>
      <SheetHeader>
        <SheetTitle>{t(`errores.detalle.titulo.${entrada.tipoFila}`)}</SheetTitle>
        <SheetDescription>
          {cliente} · <code className="font-mono">{codigoDeEntrada(entrada)}</code>
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-6 px-4 pb-6">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {campos
            .filter(([, valor]) => valor !== undefined && valor !== "")
            .map(([etiqueta, valor]) => (
              <div key={etiqueta} className="contents">
                <dt className="text-muted-foreground">{etiqueta}</dt>
                <dd className="min-w-0 break-words">{valor}</dd>
              </div>
            ))}
        </dl>

        {/* Error reportado: las líneas de error que dejó el sistema con el mismo código. */}
        {entrada.tipoFila === "errorReportado" && (
          <div className="flex flex-col gap-2" data-testid="admin-errores-detalle-lineas">
            <h3 className="text-sm font-medium">{t("errores.detalle.lineas")}</h3>
            {entrada.errores.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("errores.detalle.sinLineas")}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {entrada.errores.map((l) => (
                  <li key={l.id} className="rounded-lg border border-border px-3 py-2 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-medium">{l.servicio}</span>
                      <span className="text-xs tabular-nums text-muted-foreground">{formatearHora(l.hora, true)}</span>
                    </div>
                    <p className="break-words">{l.msg}</p>
                    {(l.status || l.grpcCode) && (
                      <p className="text-xs text-muted-foreground">{[l.status, l.grpcCode].filter(Boolean).join(" · ")}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <Button className="self-start" onClick={onObservar} data-testid="admin-errores-detalle-observabilidad">
            <LineChart />
            {t("errores.accion.observabilidad")}
          </Button>
          <p className="text-xs text-muted-foreground" data-testid="admin-errores-detalle-ventana">
            <TextoVentana entrada={entrada} />
          </p>
        </div>
      </div>
    </>
  );
}
