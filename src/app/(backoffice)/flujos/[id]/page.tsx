"use client";

// MOCK: lee y cambia el catálogo de localStorage (mock-workflows.ts).
// REAL: API de workflows de olimpo-api: detalle, versiones (hasta 10),
// borradores y cuentas asignadas.

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Eye, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { infoCanal } from "@/components/cuentas/tipos";
import { MergearEnMio } from "@/components/workflow/acciones-borrador";
import { NombreDialog, VerWorkflowDialog } from "@/components/workflow/dialogos-catalogo";
import { useT } from "@/lib/i18n";
import { usuarioActual } from "@/lib/mock-claves-api";
import type { Workflow } from "@/lib/mock-data";
import {
  borrarBorrador,
  crearBorrador,
  cuentasDe,
  estaAlDia,
  nombreRepetido,
  nombreUsuario,
  publicada,
  renombrarBorrador,
  renombrarWorkflow,
  restaurarVersion,
  useWorkflow,
  type Borrador,
} from "@/lib/mock-workflows";

const fecha = (iso: string) => new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });

// Detalle de un workflow del catálogo: la versión publicada (la que atiende),
// los borradores de todos, el historial de versiones y las cuentas que lo usan.
export default function WorkflowDetallePage() {
  const t = useT();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { wf, listo } = useWorkflow(id);
  const [viendo, setViendo] = useState<{ titulo: string; workflow: Workflow } | null>(null);
  const [renombrando, setRenombrando] = useState(false);
  const [renombrandoBorrador, setRenombrandoBorrador] = useState<Borrador | null>(null);
  const [mergeando, setMergeando] = useState<Borrador | null>(null);

  if (!wf) {
    return listo ? (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("workflows.noExiste")} backHref="/flujos" />
      </div>
    ) : null;
  }

  const v = publicada(wf);
  const cuentas = cuentasDe(wf.id);
  const canal = infoCanal(wf.canal);
  const abrir = (borradorId?: string) => borradorId && router.push(`/flujos/${wf.id}/borradores/${borradorId}`);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={wf.nombre}
        description={wf.descripcion}
        backHref="/flujos"
        actions={
          <>
            <Button variant="outline" onClick={() => setRenombrando(true)} data-testid="renombrar-flujo">
              {t("workflows.accion.renombrar")}
            </Button>
            <Button onClick={() => abrir(crearBorrador(wf.id))} data-testid="nuevo-borrador">
              <Plus />
              {t("workflows.borradores.nuevo")}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Versión publicada: la que atiende hoy. */}
        <Card data-testid="version-publicada">
          <CardHeader>
            <CardTitle>{t("workflows.publicada.titulo")}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <canal.icon className="size-4" />
              {t(canal.tKey)}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            {v ? (
              <>
                <span className="text-sm">
                  {t("workflows.publicada.detalle", { n: v.numero, usuario: nombreUsuario(v.publicadaPor), fecha: fecha(v.publicadaEl) })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViendo({ titulo: t("workflows.version", { n: v.numero }), workflow: v.workflow })}
                  data-testid="ver-publicada"
                >
                  <Eye />
                  {t("workflows.accion.ver")}
                </Button>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">{t("workflows.publicada.ninguna")}</span>
            )}
          </CardContent>
        </Card>

        {/* Cuentas que lo usan: publicar cambia lo que atienden todas. */}
        <Card data-testid="cuentas-del-flujo">
          <CardHeader>
            <CardTitle>{t("workflows.col.cuentas")}</CardTitle>
            <CardDescription>{t("workflows.cuentas.descripcion")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {cuentas.length === 0 ? (
              <span className="text-sm text-muted-foreground">{t("workflows.sinCuentas")}</span>
            ) : (
              cuentas.map((c) => (
                <Badge key={c.id} variant="outline" asChild>
                  <Link href={`/cuentas/${c.id}`}>{c.nombre}</Link>
                </Badge>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Borradores: todos ven los de todos; solo el dueño edita el suyo. */}
      <Card data-testid="borradores">
        <CardHeader>
          <CardTitle>{t("workflows.borradores.titulo")}</CardTitle>
          <CardDescription>{t("workflows.borradores.descripcion")}</CardDescription>
        </CardHeader>
        <CardContent>
          {wf.borradores.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("workflows.borradores.ninguno")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("common.comunes.nombre")}</TableHead>
                  <TableHead>{t("workflows.borradores.dueno")}</TableHead>
                  <TableHead>{t("workflows.borradores.origen")}</TableHead>
                  <TableHead>{t("workflows.borradores.edicion")}</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {wf.borradores.map((b) => {
                  const propio = b.duenoId === usuarioActual.id;
                  return (
                    <TableRow key={b.id} data-testid={`borrador-${b.id}`}>
                      <TableCell>
                        <Link href={`/flujos/${wf.id}/borradores/${b.id}`} className="font-medium hover:underline">
                          {b.nombre}
                        </Link>
                      </TableCell>
                      <TableCell>{nombreUsuario(b.duenoId)}</TableCell>
                      <TableCell>
                        <span className="flex flex-wrap items-center gap-1">
                          {b.baseVersion > 0 ? t("workflows.version", { n: b.baseVersion }) : t("workflows.borradores.sinVersion")}
                          {/* Salió de una versión que ya no es la publicada. */}
                          {!estaAlDia(wf, b) && <Badge variant="secondary">{t("workflows.borradores.desactualizado")}</Badge>}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{fecha(b.editadoEl)}</TableCell>
                      <TableCell>
                        <RowActions
                          actions={[
                            { label: t("workflows.accion.abrir"), href: `/flujos/${wf.id}/borradores/${b.id}` },
                            ...(propio
                              ? [
                                  { label: t("workflows.accion.renombrar"), onSelect: () => setRenombrandoBorrador(b) },
                                  {
                                    label: t("common.acciones.eliminar"),
                                    destructive: true,
                                    separatorBefore: true,
                                    confirmDescription: t("workflows.borradores.eliminar"),
                                    onSelect: () => borrarBorrador(wf.id, b.id),
                                  },
                                ]
                              : [{ label: t("workflows.mergear.titulo"), onSelect: () => setMergeando(b) }]),
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Historial: hasta 10 versiones; restaurar copia una a un borrador nuevo. */}
      <Card data-testid="historial">
        <CardHeader>
          <CardTitle>{t("workflows.historial.titulo")}</CardTitle>
          <CardDescription>{t("workflows.historial.descripcion")}</CardDescription>
        </CardHeader>
        <CardContent>
          {wf.versiones.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("workflows.publicada.ninguna")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("workflows.historial.version")}</TableHead>
                  <TableHead>{t("workflows.historial.publicadaPor")}</TableHead>
                  <TableHead>{t("workflows.historial.fecha")}</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...wf.versiones].reverse().map((x) => (
                  <TableRow key={x.numero} data-testid={`version-${x.numero}`}>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        {t("workflows.version", { n: x.numero })}
                        {x.numero === v?.numero && (
                          <Badge className="bg-success/15 text-success">{t("workflows.historial.vigente")}</Badge>
                        )}
                      </span>
                    </TableCell>
                    <TableCell>{nombreUsuario(x.publicadaPor)}</TableCell>
                    <TableCell className="text-muted-foreground">{fecha(x.publicadaEl)}</TableCell>
                    <TableCell>
                      <RowActions
                        actions={[
                          {
                            label: t("workflows.accion.ver"),
                            onSelect: () => setViendo({ titulo: t("workflows.version", { n: x.numero }), workflow: x.workflow }),
                          },
                          ...(x.numero === v?.numero
                            ? []
                            : [{ label: t("workflows.historial.restaurar"), onSelect: () => abrir(restaurarVersion(wf.id, x.numero)) }]),
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <VerWorkflowDialog
        open={viendo !== null}
        onOpenChange={(abre) => !abre && setViendo(null)}
        titulo={`${wf.nombre} · ${viendo?.titulo ?? ""}`}
        descripcion={t("workflows.soloLectura")}
        workflow={viendo?.workflow}
        canal={wf.canal}
      />

      <NombreDialog
        open={renombrando}
        onOpenChange={setRenombrando}
        titulo={t("workflows.renombrar.titulo")}
        inicial={wf.nombre}
        accion={t("common.acciones.guardar")}
        repetido={(nombre) => nombreRepetido(nombre, wf.id)}
        onConfirmar={(nombre) => {
          renombrarWorkflow(wf.id, nombre);
          setRenombrando(false);
        }}
      />

      <NombreDialog
        open={renombrandoBorrador !== null}
        onOpenChange={(abre) => !abre && setRenombrandoBorrador(null)}
        titulo={t("workflows.borradores.renombrar")}
        inicial={renombrandoBorrador?.nombre ?? ""}
        accion={t("common.acciones.guardar")}
        onConfirmar={(nombre) => {
          if (renombrandoBorrador) renombrarBorrador(wf.id, renombrandoBorrador.id, nombre);
          setRenombrandoBorrador(null);
        }}
      />

      {mergeando && (
        <MergearEnMio wf={wf} origen={mergeando} open onOpenChange={(abre) => !abre && setMergeando(null)} />
      )}
    </div>
  );
}
