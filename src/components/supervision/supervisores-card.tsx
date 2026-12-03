"use client";

// Solapa Supervisores de un área, grupo, proyecto o campaña (ATLAS-1620): se
// entra a lo supervisado y ahí se agrega quién lo supervisa. Arriba lo
// asignado acá; abajo lo que llega desde otro lado, que se quita donde fue
// asignado. En proyecto y campaña cada asignación dice a quién ve.
// MOCK: los cambios quedan en la pantalla hasta Confirmar.
// REAL: se guardan con el Confirmar de la pantalla; asignar pide el permiso de
// edición del lugar (Grupos de trabajo, Proyectos o Campañas) y sin escritura
// la solapa es de solo lectura.

import { useState } from "react";
import Link from "next/link";
import { UserPlus, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { AgregarVariosDialog, CasillaTodos, QuitarVarios } from "@/components/asignacion/agregar-varios";
import { ListaSeleccionable, type Opcion } from "@/components/asignacion/lista-seleccionable";
import { filtrosDeUsuarios } from "@/app/(backoffice)/grupos-de-trabajo/[id]/grupo-miembros";
import { useT } from "@/lib/i18n";
import { agentes, campanias, getCampania, getGrupoTrabajo, getProyecto, gruposTrabajo } from "@/lib/mock-data";
import {
  alguienAtiende,
  guardarAsignaciones,
  limiteVacio,
  nombresDeGrupos,
  useAlConfirmar,
  useSupervision,
  usuario,
  type Asignacion,
  type Limite,
  type Supervision,
} from "@/lib/mock-supervision";

type Destino = "area" | "grupo" | "proyecto" | "campania";

type T = (k: string, v?: Record<string, string | number>) => string;

export function iniciales(nombre: string) {
  return nombre.split(" ").map((n) => n[0]).join("");
}

export function detalleLimite(t: T, s: Supervision, limite?: Limite) {
  if (!limite) return t("supervision.todos");
  return [
    ...s.areas.filter((a) => limite.areaIds.includes(a.id)).map((a) => t("supervision.area.una", { nombre: a.nombre })),
    ...gruposTrabajo.filter((g) => limite.grupoIds.includes(g.id)).map((g) => g.nombre),
  ].join(", ");
}

/** Asignaciones hechas en otro lado que también alcanzan a este destino. */
function heredadas(t: T, s: Supervision, tipo: Destino, destinoId: string) {
  const res: { a: Asignacion; origen: string; veA?: Asignacion }[] = [];
  const areaId = tipo === "grupo" ? s.areaDeGrupo[destinoId] : undefined;
  const proyectoId = tipo === "campania" ? getCampania(destinoId)?.proyectoId : undefined;

  for (const a of s.asignaciones) {
    if (areaId && a.tipo === "area" && a.destinoId === areaId) {
      const area = s.areas.find((x) => x.id === areaId);
      res.push({ a, origen: t("supervision.origen.area", { nombre: area?.nombre ?? "" }) });
    }
    if (proyectoId && a.tipo === "proyecto" && a.destinoId === proyectoId) {
      res.push({ a, origen: t("supervision.origen.proyecto", { nombre: getProyecto(proyectoId)?.nombre ?? "" }), veA: a });
    }
    // En un grupo (o área) también se ve quién lo alcanza por un límite de proyecto o campaña.
    if ((tipo === "grupo" || tipo === "area") && a.limite) {
      const alcanza =
        tipo === "grupo"
          ? a.limite.grupoIds.includes(destinoId) || (areaId ? a.limite.areaIds.includes(areaId) : false)
          : a.limite.areaIds.includes(destinoId);
      if (alcanza) {
        res.push({
          a,
          origen:
            a.tipo === "proyecto"
              ? t("supervision.origen.soloProyecto", { nombre: getProyecto(a.destinoId)?.nombre ?? "" })
              : t("supervision.origen.soloCampania", { nombre: getCampania(a.destinoId)?.nombre ?? "" }),
        });
      }
    }
    if (a.tipo === "general") res.push({ a, origen: t("supervision.origen.general") });
  }
  return res;
}

function Persona({ id }: { id: string }) {
  const t = useT();
  const u = usuario(id);
  if (!u) return null;
  return (
    <Link href={`/agentes/${u.id}`} className="flex min-w-0 items-center gap-2 font-medium hover:underline">
      <Avatar className="size-7 shrink-0">
        <AvatarFallback className="text-xs">{iniciales(u.nombre)}</AvatarFallback>
      </Avatar>
      <span className="truncate">{u.nombre}</span>
      {!u.habilitado && <Badge variant="outline" className="shrink-0">{t("supervision.deshabilitado")}</Badge>}
    </Link>
  );
}

export function SupervisoresCard({ tipo, destinoId }: { tipo: Destino; destinoId: string }) {
  const t = useT();
  const s = useSupervision();
  const guardadas = s.asignaciones.filter((a) => a.tipo === tipo && a.destinoId === destinoId);
  const [borrador, setBorrador] = useState<Asignacion[] | null>(null);
  const lista = borrador ?? guardadas;
  const [agregando, setAgregando] = useState(false);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [limitando, setLimitando] = useState<string | null>(null);
  const conLimite = tipo === "proyecto" || tipo === "campania";
  const campaniaIds =
    tipo === "campania" ? [destinoId] : campanias.filter((c) => c.proyectoId === destinoId).map((c) => c.id);

  useAlConfirmar(() => {
    if (borrador) guardarAsignaciones(tipo, destinoId, borrador);
  });

  const otras = heredadas(t, s, tipo, destinoId);

  function quitar(ids: string[]) {
    setBorrador(lista.filter((a) => !ids.includes(a.usuarioId)));
    setMarcados((m) => m.filter((id) => !ids.includes(id)));
  }

  return (
    <Card data-testid={`supervisores-${tipo}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>{t(`supervision.titulo.${tipo}`)}</CardTitle>
          <CardDescription>{t(`supervision.desc.${tipo}`)}</CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* Marcar filas no es un cambio: no dispara el aviso de cambios sin guardar. */}
          <div data-no-vigilar className="contents">
          <QuitarVarios
            nombres={lista.filter((a) => marcados.includes(a.usuarioId)).map((a) => usuario(a.usuarioId)?.nombre ?? "")}
            titulo={t("supervision.quitarVariosTitulo", { n: marcados.length })}
            ayuda={t("supervision.quitarAyuda")}
            onConfirmar={() => quitar(marcados)}
          />
          </div>
          <Button variant="outline" size="sm" onClick={() => setAgregando(true)}>
            <UserPlus />
            {t("supervision.agregar")}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          {lista.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("supervision.vacio")}</p>
          ) : (
            <div data-no-vigilar>
              <CasillaTodos ids={lista.map((a) => a.usuarioId)} marcados={marcados} onChange={setMarcados} />
            </div>
          )}
          {lista.map((a) => {
            const nombre = usuario(a.usuarioId)?.nombre ?? "";
            return (
              <div
                key={a.usuarioId}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-3 py-2 text-sm ring-1 ring-foreground/10"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Checkbox
                    data-no-vigilar
                    aria-label={nombre}
                    checked={marcados.includes(a.usuarioId)}
                    onCheckedChange={(v) =>
                      setMarcados((p) => (v === true ? [...p, a.usuarioId] : p.filter((id) => id !== a.usuarioId)))
                    }
                  />
                  <Persona id={a.usuarioId} />
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {conLimite ? (
                    <>
                      {a.limite && limiteVacio(s, a.limite) ? (
                        <Badge variant="destructive">{t("supervision.nadie")}</Badge>
                      ) : (
                        <span className="text-muted-foreground">
                          {t("supervision.veA", { detalle: detalleLimite(t, s, a.limite) })}
                        </span>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setLimitando(a.usuarioId)}>
                        {t("supervision.limite.boton")}
                      </Button>
                    </>
                  ) : (
                    <span className="hidden text-muted-foreground sm:inline">{nombresDeGrupos(a.usuarioId)}</span>
                  )}
                  <ActionTooltip label={t("supervision.quitar")}>
                    <button
                      type="button"
                      aria-label={t("supervision.quitarAria", { nombre })}
                      onClick={() => quitar([a.usuarioId])}
                      className="flex size-7 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                    >
                      <X className="size-3.5" />
                    </button>
                  </ActionTooltip>
                </div>
              </div>
            );
          })}
        </div>

        {otras.length > 0 && (
          <div className="flex flex-col gap-2">
            <div>
              <h3 className="text-sm font-semibold">{t(`supervision.tambien.${tipo}`)}</h3>
              <p className="text-xs text-muted-foreground">{t("supervision.tambienAyuda")}</p>
            </div>
            {otras.map(({ a, origen, veA }) => (
              <div
                key={`${a.usuarioId}:${a.tipo}:${a.destinoId}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-muted/40 px-3 py-2 text-sm"
              >
                <Persona id={a.usuarioId} />
                <span className="text-muted-foreground">
                  {origen}
                  {veA &&
                    ` · ${
                      veA.limite && limiteVacio(s, veA.limite)
                        ? t("supervision.nadie")
                        : t("supervision.veA", { detalle: detalleLimite(t, s, veA.limite) })
                    }`}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {agregando && (
        <AgregarVariosDialog
          titulo={t("supervision.agregar")}
          descripcion={t("supervision.agregarAyuda")}
          opciones={agentes
            .filter((u) => u.habilitado && !lista.some((a) => a.usuarioId === u.id))
            .map((u) => ({ id: u.id, nombre: u.nombre, detalle: u.email }))}
          filtros={filtrosDeUsuarios(t)}
          placeholder={t("supervision.buscar")}
          vacio={t("supervision.sinDisponibles")}
          onClose={() => setAgregando(false)}
          onAgregar={(ids) => {
            setBorrador([...lista, ...ids.map((usuarioId) => ({ usuarioId, tipo, destinoId }))]);
            setAgregando(false);
          }}
        />
      )}

      {limitando && (
        <LimiteDialog
          s={s}
          tipo={tipo === "proyecto" ? "proyecto" : "campania"}
          campaniaIds={campaniaIds}
          asignacion={lista.find((a) => a.usuarioId === limitando)!}
          onClose={() => setLimitando(null)}
          onGuardar={(limite) => {
            setBorrador(lista.map((a) => (a.usuarioId === limitando ? { ...a, limite } : a)));
            setLimitando(null);
          }}
        />
      )}
    </Card>
  );
}

function LimiteDialog({
  s,
  tipo,
  campaniaIds,
  asignacion,
  onClose,
  onGuardar,
}: {
  s: Supervision;
  tipo: "proyecto" | "campania";
  campaniaIds: string[];
  asignacion: Asignacion;
  onClose: () => void;
  onGuardar: (limite?: Limite) => void;
}) {
  const t = useT();
  const [solo, setSolo] = useState(Boolean(asignacion.limite));
  const [elegidos, setElegidos] = useState<string[]>([
    ...(asignacion.limite?.areaIds.map((id) => `area:${id}`) ?? []),
    ...(asignacion.limite?.grupoIds.map((id) => `grupo:${id}`) ?? []),
  ]);
  const opciones: Opcion[] = [
    ...s.areas.map((a) => ({
      id: `area:${a.id}`,
      nombre: a.nombre,
      grupo: { id: "areas", nombre: t("supervision.limite.areas") },
    })),
    ...gruposTrabajo.map((g) => ({
      id: `grupo:${g.id}`,
      nombre: getGrupoTrabajo(g.id)?.nombre ?? g.nombre,
      grupo: { id: "grupos", nombre: t("supervision.limite.grupos") },
    })),
  ];
  const limite: Limite = {
    areaIds: elegidos.filter((x) => x.startsWith("area:")).map((x) => x.slice(5)),
    grupoIds: elegidos.filter((x) => x.startsWith("grupo:")).map((x) => x.slice(6)),
  };
  const nadie = solo && elegidos.length > 0 && !alguienAtiende(s, limite, campaniaIds);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("supervision.limite.titulo", { nombre: usuario(asignacion.usuarioId)?.nombre ?? "" })}</DialogTitle>
          <DialogDescription>{t("supervision.limite.noResta")}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 text-sm">
          {[false, true].map((v) => (
            <label key={String(v)} className="flex items-center gap-2">
              <input
                type="radio"
                name="limite"
                className="size-4 accent-primary"
                checked={solo === v}
                onChange={() => setSolo(v)}
              />
              {v ? t("supervision.limite.solo") : t(`supervision.limite.todos.${tipo}`)}
            </label>
          ))}
        </div>
        {solo && (
          <ListaSeleccionable
            opciones={opciones}
            elegidos={elegidos}
            onChange={setElegidos}
            placeholder={t("supervision.limite.buscar")}
            vacio={t("supervision.limite.sinOpciones")}
          />
        )}
        {nadie && <p role="alert" className="text-sm text-destructive">{t("supervision.limite.nadieAtiende")}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{t("common.acciones.cancelar")}</Button>
          <Button disabled={solo && elegidos.length === 0} onClick={() => onGuardar(solo ? limite : undefined)}>
            {t("supervision.limite.guardar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
