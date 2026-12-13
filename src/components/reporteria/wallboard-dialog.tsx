"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { puedeVer, useReporteria } from "@/lib/mock-reporteria";

export function WallboardDialog({ tableroId, onClose }: { tableroId: string | null; onClose: () => void }) {
  return (
    <Dialog open={tableroId !== null} onOpenChange={(v) => !v && onClose()}>
      {tableroId && <Contenido key={tableroId} inicial={tableroId} />}
    </Dialog>
  );
}

function Contenido({ inicial }: { inicial: string }) {
  const t = useT();
  const router = useRouter();
  const tableros = useReporteria().tableros.filter((x) => puedeVer(x) && x.widgets.length > 0);
  const [ids, setIds] = useState([inicial]);
  const [segundos, setSegundos] = useState("20");
  const elegidos = ids.flatMap((id) => tableros.find((x) => x.id === id) ?? []);
  const resto = tableros.filter((x) => !ids.includes(x.id));

  function mover(i: number, d: number) {
    const n = [...ids];
    [n[i], n[i + d]] = [n[i + d], n[i]];
    setIds(n);
  }
  async function iniciar() {
    // El navegador solo permite pantalla completa como respuesta a un clic. Si la niega, se abre igual.
    try { await document.documentElement.requestFullscreen(); } catch {}
    router.push(`/reporteria/wallboard?ids=${elegidos.map((x) => x.id).join(",")}&s=${segundos}&volver=${inicial}`);
  }

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{t("reporteria.wb.titulo")}</DialogTitle>
        <DialogDescription>{t("reporteria.wb.desc")}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t("reporteria.wb.elegir")}</p>
        <ol className="flex flex-col gap-1">
          {elegidos.map((x, i) => (
            <li key={x.id} className="flex items-center gap-2 rounded-lg px-3 py-1.5 ring-1 ring-foreground/10">
              <span className="w-4 text-muted-foreground tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{x.nombre}</span>
              <Button variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => mover(i, -1)} aria-label={t("reporteria.wb.subir", { nombre: x.nombre })}><ArrowUp /></Button>
              <Button variant="ghost" size="icon-sm" disabled={i === elegidos.length - 1} onClick={() => mover(i, 1)} aria-label={t("reporteria.wb.bajar", { nombre: x.nombre })}><ArrowDown /></Button>
              <Button variant="ghost" size="icon-sm" disabled={elegidos.length === 1} onClick={() => setIds(ids.filter((id) => id !== x.id))} aria-label={t("reporteria.wb.sacar", { nombre: x.nombre })}><X /></Button>
            </li>
          ))}
        </ol>
        {resto.length > 0 && (
          <Select value="" onValueChange={(id) => setIds([...ids, id])}>
            <SelectTrigger className="w-full" data-testid="wb-agregar"><SelectValue placeholder={t("reporteria.wb.agregar")} /></SelectTrigger>
            <SelectContent>{resto.map((x) => <SelectItem key={x.id} value={x.id}>{x.nombre}</SelectItem>)}</SelectContent>
          </Select>
        )}
      </div>
      {elegidos.length > 1 && (
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="wb-segundos">{t("reporteria.wb.cada")}</Label>
          <Select value={segundos} onValueChange={setSegundos}>
            <SelectTrigger id="wb-segundos"><SelectValue /></SelectTrigger>
            <SelectContent>{["10", "20", "30", "60"].map((n) => <SelectItem key={n} value={n}>{t("reporteria.wb.segundos", { n })}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      )}
      <p className="rounded-lg bg-info-tint px-3 py-2 text-sm">{t("reporteria.wb.aviso")}</p>
      <DialogFooter>
        <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
        <Button onClick={iniciar} data-testid="wb-iniciar">{t("reporteria.wb.iniciar")}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
