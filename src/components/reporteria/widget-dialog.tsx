"use client";

import { useState } from "react";
import { WidgetVista } from "@/components/reporteria/widget-vista";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/lib/i18n";
import { esMio, indicadorDe, INDICADORES, SIN_FILTROS, useReporteria, type Ancho, type Corte, type Forma, type Widget } from "@/lib/mock-reporteria";

type Datos = Omit<Widget, "id">;
const anchoDe = (f: Forma): Ancho => (f === "numero" ? 1 : f === "tabla" ? 4 : 2);

export function WidgetDialog({ abierto, inicial, onGuardar, onClose }: { abierto: boolean; inicial: Widget | null; onGuardar: (w: Datos) => void; onClose: () => void }) {
  return (
    <Dialog open={abierto} onOpenChange={(v) => !v && onClose()}>
      {abierto && <Contenido key={inicial?.id ?? "nuevo"} inicial={inicial} onGuardar={onGuardar} />}
    </Dialog>
  );
}

function Contenido({ inicial, onGuardar }: { inicial: Widget | null; onGuardar: (w: Datos) => void }) {
  const t = useT();
  const { guardados } = useReporteria();
  const [w, setW] = useState<Datos>(inicial ?? { titulo: t("reporteria.ind.atendidas"), indicador: "atendidas", forma: "linea", corte: "dia", ancho: 2 });
  // El título acompaña al indicador hasta que la persona lo escribe.
  const [tituloPropio, setTituloPropio] = useState(!!inicial);
  const ind = indicadorDe(w.indicador);
  const formas = Object.keys(ind.formas) as Forma[];
  const cortes = ind.formas[w.forma] ?? [];

  function elegir(indicador: string, forma?: Forma) {
    const nuevo = indicadorDe(indicador);
    const f = forma ?? ((Object.keys(nuevo.formas) as Forma[]).includes(w.forma) ? w.forma : (Object.keys(nuevo.formas) as Forma[])[0]);
    const c = nuevo.formas[f]!;
    setW({ titulo: tituloPropio ? w.titulo : t(`reporteria.ind.${indicador}`), indicador, forma: f, corte: c.includes(w.corte) ? w.corte : c[0], ancho: f === w.forma ? w.ancho : anchoDe(f) });
  }

  const formulario = (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="flex flex-col gap-4">
        <Campo id="w-ind" label={t("reporteria.ed.que")}>
          <Select value={w.indicador} onValueChange={(v) => elegir(v)}>
            <SelectTrigger id="w-ind" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[true, false].map((vivo) => (
                <SelectGroup key={String(vivo)}>
                  <SelectLabel>{t(vivo ? "reporteria.ed.enVivo" : "reporteria.ed.historicos")}</SelectLabel>
                  {INDICADORES.filter((i) => i.vivo === vivo).map((i) => <SelectItem key={i.id} value={i.id}>{t(`reporteria.ind.${i.id}`)}</SelectItem>)}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </Campo>
        {formas.length > 1 && (
          <Campo id="w-forma" label={t("reporteria.ed.como")}>
            <Select value={w.forma} onValueChange={(v) => elegir(w.indicador, v as Forma)}>
              <SelectTrigger id="w-forma" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{formas.map((f) => <SelectItem key={f} value={f}>{t(`reporteria.forma.${f}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Campo>
        )}
        {cortes.length > 1 && (
          <Campo id="w-corte" label={t("reporteria.ed.porQue")}>
            <Select value={w.corte} onValueChange={(v) => setW({ ...w, corte: v as Corte })}>
              <SelectTrigger id="w-corte" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{cortes.map((c) => <SelectItem key={c} value={c}>{t(`reporteria.corte.${c}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Campo>
        )}
        <Campo id="w-titulo" label={t("reporteria.ed.tituloWidget")}>
          <Input id="w-titulo" value={w.titulo} maxLength={60} onChange={(e) => { setTituloPropio(true); setW({ ...w, titulo: e.target.value }); }} />
        </Campo>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="text-sm font-medium">{t("reporteria.ed.vistaPrevia")}</p>
        <div className="max-h-72 overflow-auto"><WidgetVista widget={{ ...w, id: "previa" }} filtros={SIN_FILTROS} seg={0} className="m-px" /></div>
      </div>
    </div>
  );

  const pie = (
    <DialogFooter>
      <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
      <Button disabled={!w.titulo.trim()} onClick={() => onGuardar({ ...w, titulo: w.titulo.trim() })} data-testid="widget-confirmar">{t(inicial ? "reporteria.ed.aplicar" : "reporteria.ed.agregarBoton")}</Button>
    </DialogFooter>
  );

  return (
    <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl">
      <DialogHeader>
        <DialogTitle>{t(inicial ? "reporteria.ed.dlgEditar" : "reporteria.ed.dlgNuevo")}</DialogTitle>
        <DialogDescription>{t("reporteria.ed.dlgDesc")}</DialogDescription>
      </DialogHeader>
      {inicial ? (
        <>{formulario}{pie}</>
      ) : (
        <Tabs defaultValue="nuevo" className="gap-4">
          <TabsList>
            <TabsTrigger value="nuevo">{t("reporteria.ed.desdeCero")}</TabsTrigger>
            <TabsTrigger value="guardados">{t("reporteria.ed.guardados")}</TabsTrigger>
          </TabsList>
          <TabsContent value="nuevo" className="flex flex-col gap-4">{formulario}{pie}</TabsContent>
          <TabsContent value="guardados">
            <ul className="flex flex-col gap-1">
              {guardados.filter((g) => esMio(g) || g.visibilidad === "publico").map((g) => (
                <li key={g.id} className="flex items-center gap-3 rounded-lg px-3 py-2 ring-1 ring-foreground/10">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{g.widget.titulo}</span>
                    <span className="text-xs text-muted-foreground">{t(`reporteria.forma.${g.widget.forma}`)} · {t(indicadorDe(g.widget.indicador).vivo ? "reporteria.tiempo.vivo" : "reporteria.tiempo.historico")}</span>
                  </span>
                  <Button size="sm" variant="outline" onClick={() => onGuardar(g.widget)}>{t("reporteria.ed.usar")}</Button>
                </li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>
      )}
    </DialogContent>
  );
}

function Campo({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="flex flex-col gap-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}
