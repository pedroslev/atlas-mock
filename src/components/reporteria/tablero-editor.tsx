"use client";

// Crear, editar o armar un tablero a partir de otro. La copia recién existe cuando se guarda, y el
// tablero de origen nunca se modifica.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, GripVertical, Info, Plus, Settings2, X } from "lucide-react";
import { useCambiosDeValor } from "@/components/layout/aviso-cambios";
import { PageHeader } from "@/components/layout/page-header";
import { useMontado } from "@/components/reporteria/comunes";
import { NoEsta } from "@/components/reporteria/tablero-vista";
import { WidgetDialog } from "@/components/reporteria/widget-dialog";
import { CLASE_ANCHO, WidgetVista } from "@/components/reporteria/widget-vista";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { seRepite } from "@/lib/campos-unicos";
import {
  copiaDe, esMio, guardarTablero, nombreDuenio, nombreLibre, puedeVer, SIN_FILTROS, tableroVacio, useReporteria, widgetConId,
  type Ancho, type Tablero, type Widget,
} from "@/lib/mock-reporteria";
import { cn } from "@/lib/utils";

export function TableroEditor({ id, baseId }: { id?: string; baseId?: string }) {
  const t = useT();
  const montado = useMontado();
  const { tableros } = useReporteria();
  if (!montado) return null;
  const origen = tableros.find((x) => x.id === (id ?? baseId));
  if ((id || baseId) && (!origen || !puedeVer(origen))) return <NoEsta texto={t("reporteria.tablero.noEsta")} />;
  // Entrar a editar el tablero de otra persona es lo mismo que usarlo como base.
  return <Editor key={id ?? baseId ?? "nuevo"} origen={origen} editando={!!id && !!origen && esMio(origen)} />;
}

function Editor({ origen, editando }: { origen?: Tablero; editando: boolean }) {
  const t = useT();
  const router = useRouter();
  const { tableros } = useReporteria();
  const misNombres = tableros.filter((x) => esMio(x) && !(editando && x.id === origen?.id)).map((x) => x.nombre);
  const [tablero, setTablero] = useState<Tablero>(() =>
    !origen ? tableroVacio() : editando ? origen : copiaDe(origen, nombreLibre(t("reporteria.ed.nombreCopia", { nombre: origen.nombre }), misNombres))
  );
  const [dialogo, setDialogo] = useState<{ widget: Widget | null } | null>(null);
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [destino, setDestino] = useState<string | null>(null);
  useCambiosDeValor("tablero", { n: tablero.nombre, d: tablero.descripcion, w: tablero.widgets });

  const { widgets } = tablero;
  const setWidgets = (w: Widget[]) => setTablero((x) => ({ ...x, widgets: w }));
  const repetido = seRepite(tablero.nombre, misNombres);

  function mover(desde: number, hasta: number) {
    if (desde === hasta || hasta < 0 || hasta >= widgets.length) return;
    const n = [...widgets];
    n.splice(hasta, 0, ...n.splice(desde, 1));
    setWidgets(n);
  }
  function guardar() {
    guardarTablero({ ...tablero, nombre: tablero.nombre.trim() });
    router.push(`/reporteria/tableros/${tablero.id}`);
  }

  const aviso = editando
    ? tablero.visibilidad !== "privado" && t("reporteria.ed.avisoCompartido")
    : origen && t("reporteria.ed.avisoCopia", { nombre: origen.nombre, autor: esMio(origen) ? t("reporteria.yo") : nombreDuenio(origen.duenio) });
  const volver = origen ? `/reporteria/tableros/${origen.id}` : "/reporteria";

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        backHref={volver}
        title={editando ? t("reporteria.ed.editar") : origen ? t("reporteria.ed.copia", { nombre: origen.nombre }) : t("reporteria.ed.nuevo")}
        actions={
          <>
            <Button variant="outline" asChild><Link href={volver}>{t("common.acciones.cancelar")}</Link></Button>
            <Button disabled={!tablero.nombre.trim() || repetido} onClick={guardar} data-testid="tablero-guardar">{t(!editando && origen ? "reporteria.acc.guardarCopia" : "reporteria.acc.guardar")}</Button>
          </>
        }
      />
      {aviso && <p className="flex items-start gap-2 rounded-lg bg-info-tint px-3 py-2 text-sm" data-testid="aviso-copia"><Info className="mt-0.5 size-4 shrink-0" />{aviso}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tab-nombre">{t("reporteria.ed.nombre")}</Label>
          <Input id="tab-nombre" value={tablero.nombre} maxLength={60} aria-invalid={repetido} placeholder={t("reporteria.ed.nombrePlaceholder")} onChange={(e) => setTablero({ ...tablero, nombre: e.target.value })} />
          {repetido && <p className="text-sm text-destructive">{t("reporteria.ed.repetido")}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tab-desc">{t("reporteria.ed.descripcion")}</Label>
          <Input id="tab-desc" value={tablero.descripcion} maxLength={120} onChange={(e) => setTablero({ ...tablero, descripcion: e.target.value })} />
        </div>
      </div>

      {/* Los widgets se informan con useCambiosDeValor: acá adentro hay horas que cambian solas. */}
      <div data-no-vigilar className="flex flex-col gap-4">
        {widgets.length === 0 && <p className="rounded-xl border border-dashed py-12 text-center text-muted-foreground">{t("reporteria.ed.vacio")}</p>}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {widgets.map((w, i) => (
            <div
              key={w.id}
              className={cn("flex min-w-0 flex-col", CLASE_ANCHO[w.ancho], arrastrando === w.id && "opacity-50", arrastrando && arrastrando !== w.id && destino === w.id && "rounded-xl outline-2 outline-offset-2 outline-primary")}
              onDragOver={(e) => {
                if (!arrastrando) return;
                e.preventDefault();
                setDestino(w.id);
              }}
              onDrop={(e) => {
                e.preventDefault();
                mover(widgets.findIndex((x) => x.id === arrastrando), i);
              }}
            >
              <div className="flex flex-wrap items-center gap-0.5 rounded-t-xl bg-muted px-2 py-1 ring-1 ring-foreground/10">
                <span
                  draggable
                  role="img"
                  aria-label={t("reporteria.ed.mover", { nombre: w.titulo })}
                  title={t("reporteria.ed.mover", { nombre: w.titulo })}
                  className="cursor-grab p-1 text-muted-foreground active:cursor-grabbing"
                  onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", w.id); setArrastrando(w.id); }}
                  onDragEnd={() => { setArrastrando(null); setDestino(null); }}
                >
                  <GripVertical className="size-4" />
                </span>
                <Button variant="ghost" size="icon-xs" disabled={i === 0} onClick={() => mover(i, i - 1)} aria-label={t("reporteria.ed.antes", { nombre: w.titulo })}><ArrowLeft /></Button>
                <Button variant="ghost" size="icon-xs" disabled={i === widgets.length - 1} onClick={() => mover(i, i + 1)} aria-label={t("reporteria.ed.despues", { nombre: w.titulo })}><ArrowRight /></Button>
                <span className="flex-1" />
                <Select value={String(w.ancho)} onValueChange={(v) => setWidgets(widgets.map((x) => (x.id === w.id ? { ...x, ancho: Number(v) as Ancho } : x)))}>
                  <SelectTrigger size="sm" className="border-transparent" aria-label={t("reporteria.ed.ancho", { nombre: w.titulo })}><SelectValue /></SelectTrigger>
                  <SelectContent>{[1, 2, 4].map((n) => <SelectItem key={n} value={String(n)}>{t(`reporteria.ancho.${n}`)}</SelectItem>)}</SelectContent>
                </Select>
                <Button variant="ghost" size="icon-xs" onClick={() => setDialogo({ widget: w })} aria-label={t("reporteria.ed.configurar", { nombre: w.titulo })}><Settings2 /></Button>
                <Button variant="ghost" size="icon-xs" onClick={() => setWidgets(widgets.filter((x) => x.id !== w.id))} aria-label={t("reporteria.ed.quitar", { nombre: w.titulo })}><X /></Button>
              </div>
              <WidgetVista widget={w} filtros={SIN_FILTROS} seg={0} className="flex-1 rounded-t-none" />
            </div>
          ))}
        </div>
        <Button variant="outline" className="self-start" onClick={() => setDialogo({ widget: null })} data-testid="agregar-widget"><Plus />{t("reporteria.ed.agregar")}</Button>
      </div>

      <WidgetDialog
        abierto={dialogo !== null}
        inicial={dialogo?.widget ?? null}
        onClose={() => setDialogo(null)}
        onGuardar={(datos) => {
          const actual = dialogo?.widget;
          setWidgets(actual ? widgets.map((x) => (x.id === actual.id ? { ...datos, id: actual.id } : x)) : [...widgets, widgetConId(datos)]);
          setDialogo(null);
        }}
      />
    </div>
  );
}
