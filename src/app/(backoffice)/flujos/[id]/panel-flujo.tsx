"use client";

// Panel lateral del espacio de trabajo de un flujo: solapas Versiones,
// Borradores y Cuentas, y el panel de Merge mientras se mergea.

import { AlertTriangle, Check, ExternalLink, Plus } from "lucide-react";
import { RowActions } from "@/components/data-table/row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LinkCuenta, ResumenNodo } from "@/components/workflow/dialogos-catalogo";
import { useT } from "@/lib/i18n";
import { usuarioActual } from "@/lib/mock-claves-api";
import type { Cuenta } from "@/lib/mock-data";
import {
  estaAlDia,
  fechaCorta,
  nombreDeNumero,
  nombreUsuario,
  nombreVersion,
  publicada,
  type Borrador,
  type ConflictoNodo,
  type Lado,
  type MarcaMerge,
  type WorkflowCatalogo,
} from "@/lib/mock-workflows";
import { cn } from "@/lib/utils";

// Ítem de lista seleccionable del panel: el seleccionado queda resaltado.
function Item({
  seleccionado,
  onClick,
  children,
  acciones,
  testid,
}: {
  seleccionado: boolean;
  onClick: () => void;
  children: React.ReactNode;
  acciones?: React.ReactNode;
  testid: string;
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-1 rounded-lg px-2 py-2 hover:bg-muted",
        seleccionado && "bg-primary/10 ring-1 ring-primary/40 hover:bg-primary/10",
      )}
      data-testid={testid}
      aria-current={seleccionado || undefined}
    >
      <button type="button" onClick={onClick} className="flex min-w-0 flex-1 flex-col gap-0.5 text-left text-sm">
        {children}
      </button>
      {acciones}
    </li>
  );
}

// Contenido de cada solapa: scroll propio, con lugar reservado para la barra de
// scroll y aire a la derecha para que nada toque el borde.
const CONTENIDO = "min-h-0 flex-1 overflow-y-auto py-2 pr-3 pl-2 [scrollbar-gutter:stable]";

export type Solapa = "versiones" | "borradores" | "cuentas";

export type Seleccion = { tipo: "version"; numero: number } | { tipo: "borrador"; id: string } | null;

export function PanelFlujo({
  wf,
  cuentas,
  seleccion,
  escribe,
  solapa,
  onSolapa,
  onVerVersion,
  onAbrirBorrador,
  onNuevoBorrador,
  onRestaurarDirecto,
  onRestaurar,
  onDuplicarVersion,
  onRenombrarBorrador,
  onEliminarBorrador,
}: {
  wf: WorkflowCatalogo;
  cuentas: Cuenta[];
  seleccion: Seleccion;
  // Con Flujos.escritura: restaurar, duplicar y crear borradores.
  escribe: boolean;
  // La solapa la controla el espacio de trabajo: «Editar» pasa a Borradores.
  solapa: Solapa;
  onSolapa: (solapa: Solapa) => void;
  onVerVersion: (numero: number) => void;
  onAbrirBorrador: (id: string) => void;
  onNuevoBorrador: () => void;
  onRestaurarDirecto: (numero: number) => void;
  onRestaurar: (numero: number) => void;
  onDuplicarVersion: (numero: number) => void;
  onRenombrarBorrador: (b: Borrador) => void;
  onEliminarBorrador: (b: Borrador) => void;
}) {
  const t = useT();
  const vigente = publicada(wf);
  // Propios primero; dentro de cada grupo, el editado más recientemente arriba.
  const borradores = [...wf.borradores].sort(
    (a, b) =>
      Number(b.duenoId === usuarioActual.id) - Number(a.duenoId === usuarioActual.id) ||
      b.editadoEl.localeCompare(a.editadoEl),
  );

  return (
    <Tabs value={solapa} onValueChange={(v) => onSolapa(v as Solapa)} className="flex min-h-0 flex-1 flex-col gap-0">
      <div className="border-b p-2">
        <TabsList className="w-full">
          <TabsTrigger value="versiones" data-testid="panel-versiones">{t("workflows.panel.versiones")}</TabsTrigger>
          <TabsTrigger value="borradores" data-testid="panel-borradores">
            {t("workflows.panel.borradores")}
            {wf.borradores.length > 0 && <Badge variant="secondary">{wf.borradores.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="cuentas" data-testid="panel-cuentas">{t("workflows.panel.cuentas")}</TabsTrigger>
        </TabsList>
      </div>

      {/* Versiones: la más nueva arriba; click muestra esa versión en el lienzo. */}
      <TabsContent value="versiones" className={CONTENIDO}>
        {wf.versiones.length === 0 ? (
          <p className="p-2 text-sm text-muted-foreground">{t("workflows.publicada.ninguna")}</p>
        ) : (
          <>
            <ul className="flex flex-col gap-1">
              {[...wf.versiones].reverse().map((v) => (
                <Item
                  key={v.numero}
                  testid={`version-${v.numero}`}
                  seleccionado={seleccion?.tipo === "version" && seleccion.numero === v.numero}
                  onClick={() => onVerVersion(v.numero)}
                  acciones={
                    escribe && (
                    <RowActions
                      actions={[
                        ...(v.numero === vigente?.numero
                          ? []
                          : [
                              { label: t("workflows.barra.restaurarDirecto"), onSelect: () => onRestaurarDirecto(v.numero) },
                              { label: t("workflows.barra.restaurar"), onSelect: () => onRestaurar(v.numero) },
                            ]),
                        { label: t("workflows.panel.duplicarVersion"), onSelect: () => onDuplicarVersion(v.numero) },
                      ]}
                    />
                    )
                  }
                >
                  <span className="flex items-center gap-2 font-medium">
                    {t("workflows.version", { n: nombreVersion(v) })}
                    {v.numero === vigente?.numero && (
                      <Badge className="bg-success/15 text-success">{t("workflows.historial.vigente")}</Badge>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t("workflows.panel.por", { usuario: nombreUsuario(v.publicadaPor), fecha: fechaCorta(v.publicadaEl) })}
                  </span>
                  {/* Descripción de la versión: una línea; entera al pasar el mouse. */}
                  {v.descripcion && (
                    <span className="truncate text-xs" title={v.descripcion} data-testid={`version-${v.numero}-descripcion`}>
                      {v.descripcion}
                    </span>
                  )}
                </Item>
              ))}
            </ul>
            <p className="p-2 text-xs text-muted-foreground">{t("workflows.historial.limite")}</p>
          </>
        )}
      </TabsContent>

      {/* Borradores: propios editables, ajenos en solo lectura. */}
      <TabsContent value="borradores" className={cn(CONTENIDO, "flex flex-col gap-2")}>
        {escribe && (
          <Button atajo="nuevoBorrador" variant="outline" size="sm" onClick={onNuevoBorrador} data-testid="nuevo-borrador">
            <Plus />
            {t("workflows.borradores.nuevo")}
          </Button>
        )}
        {borradores.length === 0 ? (
          <p className="p-2 text-sm text-muted-foreground">{t("workflows.borradores.ninguno")}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {borradores.map((b) => {
              const propio = b.duenoId === usuarioActual.id;
              return (
                <Item
                  key={b.id}
                  testid={`borrador-${b.id}`}
                  seleccionado={seleccion?.tipo === "borrador" && seleccion.id === b.id}
                  onClick={() => onAbrirBorrador(b.id)}
                  acciones={
                    propio ? (
                      <RowActions
                        actions={[
                          { label: t("workflows.accion.renombrar"), onSelect: () => onRenombrarBorrador(b) },
                          {
                            label: t("common.acciones.eliminar"),
                            destructive: true,
                            separatorBefore: true,
                            confirmTitle: t("workflows.eliminarBorrador.titulo"),
                            confirmDescription: t("workflows.eliminarBorrador.descripcion"),
                            onSelect: () => onEliminarBorrador(b),
                          },
                        ]}
                      />
                    ) : undefined
                  }
                >
                  <span className="font-medium break-words">{b.nombre}</span>
                  <span className="text-xs text-muted-foreground">
                    {propio ? t("workflows.borradores.tuyo") : t("workflows.borradores.de", { usuario: nombreUsuario(b.duenoId) })}
                    {" · "}
                    {b.baseVersion > 0 ? t("workflows.borradores.sale", { n: nombreDeNumero(wf, b.baseVersion) }) : t("workflows.borradores.sinVersion")}
                    {" · "}
                    {fechaCorta(b.editadoEl)}
                  </span>
                  {!estaAlDia(wf, b) && (
                    <span className="w-fit">
                      <Badge variant="secondary">{t("workflows.borradores.desactualizado")}</Badge>
                    </span>
                  )}
                </Item>
              );
            })}
          </ul>
        )}
      </TabsContent>

      {/* Cuentas que usan el flujo: publicar cambia lo que atienden todas. */}
      <TabsContent value="cuentas" className={CONTENIDO}>
        <p className="p-2 text-sm text-muted-foreground">{t("workflows.cuentas.descripcion")}</p>
        {cuentas.length === 0 ? (
          <p className="p-2 text-sm text-muted-foreground">{t("workflows.sinCuentas")}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {cuentas.map((c) => (
              <li key={c.id}>
                <LinkCuenta
                  id={c.id}
                  target="_blank"
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted"
                >
                  <span className="min-w-0 flex-1 truncate">{c.nombre}</span>
                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                </LinkCuenta>
              </li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  );
}

/**
 * Panel de merge: resumen de lo que trae el otro lado y la lista de
 * conflictos. Click en un conflicto centra el lienzo en el nodo; cada lado
 * tiene «Quedarme con este».
 */
export function PanelMerge({
  marcas,
  conflictos,
  elecciones,
  otroLado,
  enfocado,
  onEnfocar,
  onElegir,
}: {
  marcas: Record<string, MarcaMerge>;
  conflictos: ConflictoNodo[];
  elecciones: Record<string, Lado>;
  otroLado: string;
  enfocado?: string;
  onEnfocar: (id: string) => void;
  onElegir: (id: string, lado: Lado) => void;
}) {
  const t = useT();
  const cuenta = (m: MarcaMerge) => Object.values(marcas).filter((x) => x === m).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-3 pr-4 pl-3 [scrollbar-gutter:stable]" data-testid="panel-merge">
      <h2 className="text-sm font-semibold">{t("workflows.merge.titulo")}</h2>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        <Badge className="bg-green-600/15 text-green-700 dark:text-green-400">{t("workflows.merge.nuevos", { n: cuenta("N") })}</Badge>
        <Badge className="bg-orange-500/15 text-orange-700 dark:text-orange-400">{t("workflows.merge.modificados", { n: cuenta("M") })}</Badge>
        <Badge className="bg-red-600/15 text-red-700 dark:text-red-400">{t("workflows.merge.borrados", { n: cuenta("D") })}</Badge>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("workflows.merge.leyenda")}</p>

      <h3 className="mt-4 text-sm font-semibold">{t("workflows.merge.conflictos", { n: conflictos.length })}</h3>
      {conflictos.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">{t("workflows.merge.sinConflictos")}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-3">
          {conflictos.map((c) => {
            const elegido = elecciones[c.nodoId];
            const nombre =
              ((c.mio ?? c.suyo)?.data?.titulo as string | undefined) || t(`cuentas.flujo.${(c.mio ?? c.suyo)?.type}`);
            return (
              <li
                key={c.nodoId}
                className={cn("rounded-xl p-2 ring-1 ring-foreground/10", enfocado === c.nodoId && "ring-2 ring-orange-500")}
                data-testid={`conflicto-${c.nodoId}`}
              >
                <button
                  type="button"
                  onClick={() => onEnfocar(c.nodoId)}
                  className="flex w-full items-center gap-2 text-left text-sm font-medium"
                >
                  {elegido ? (
                    <Check className="size-4 shrink-0 text-success" />
                  ) : (
                    <AlertTriangle className="size-4 shrink-0 text-orange-600" />
                  )}
                  <span className="min-w-0 flex-1 break-words">{nombre}</span>
                  <span className="shrink-0 text-xs font-normal text-muted-foreground">
                    {elegido ? t("workflows.merge.resuelto") : t("workflows.merge.sinResolver")}
                  </span>
                </button>
                <div className="mt-2 flex flex-col gap-2">
                  {(["mio", "suyo"] as const).map((lado) => (
                    <div
                      key={lado}
                      className={cn(
                        "flex flex-col gap-2 rounded-lg bg-muted/50 p-2",
                        elegido === lado && "bg-primary/10 ring-1 ring-primary",
                      )}
                    >
                      <span className="text-xs font-medium text-muted-foreground">
                        {lado === "mio" ? t("workflows.conflictos.mio") : t("workflows.conflictos.suyo", { usuario: otroLado })}
                      </span>
                      <ResumenNodo nodo={lado === "mio" ? c.mio : c.suyo} />
                      <Button
                        size="sm"
                        variant={elegido === lado ? "default" : "outline"}
                        className="w-fit"
                        onClick={() => onElegir(c.nodoId, lado)}
                        data-testid={`conflicto-${c.nodoId}-${lado}`}
                      >
                        {elegido === lado ? t("workflows.merge.elegido") : t("workflows.merge.quedarme")}
                      </Button>
                    </div>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
