"use client";

// Quién ve un tablero: privado, compartido con personas o grupos de trabajo, o público.
// REAL: las áreas (ATLAS-1620) se suman a la lista cuando existan en Olimpo.

import { useState } from "react";
import { Globe, Lock, Users } from "lucide-react";
import { ListaSeleccionable, type Opcion } from "@/components/asignacion/lista-seleccionable";
import { DialogConAviso } from "@/components/layout/aviso-cambios";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { agentes, gruposTrabajo } from "@/lib/mock-data";
import { YO, type Tablero, type Visibilidad } from "@/lib/mock-reporteria";
import { cn } from "@/lib/utils";

const ICONOS = { privado: Lock, compartido: Users, publico: Globe };

export function CompartirDialog({ tablero, onGuardar, onClose }: { tablero: Tablero | null; onGuardar: (t: Tablero) => void; onClose: () => void }) {
  return (
    <DialogConAviso open={tablero !== null} onOpenChange={(v) => !v && onClose()}>
      {tablero && <Contenido key={tablero.id} tablero={tablero} onGuardar={onGuardar} />}
    </DialogConAviso>
  );
}

function Contenido({ tablero, onGuardar }: { tablero: Tablero; onGuardar: (t: Tablero) => void }) {
  const t = useT();
  const [vis, setVis] = useState<Visibilidad>(tablero.visibilidad);
  const [con, setCon] = useState<string[]>([...tablero.compartidoCon.grupos, ...tablero.compartidoCon.usuarios]);
  const opciones: Opcion[] = [
    ...gruposTrabajo.map((g) => ({ id: g.id, nombre: g.nombre, grupo: { id: "grupos", nombre: t("reporteria.compartir.grupos") } })),
    ...agentes.filter((a) => a.habilitado && a.id !== YO).map((a) => ({ id: a.id, nombre: a.nombre, detalle: a.email, grupo: { id: "personas", nombre: t("reporteria.compartir.personas") } })),
  ];
  const faltaElegir = vis === "compartido" && con.length === 0;

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{t("reporteria.compartir.titulo", { nombre: tablero.nombre })}</DialogTitle>
        <DialogDescription>{t("reporteria.compartir.desc")}</DialogDescription>
      </DialogHeader>
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{t("reporteria.col.visibilidad")}</legend>
        {(["privado", "compartido", "publico"] as const).map((v) => {
          const Icono = ICONOS[v];
          return (
            <label key={v} className={cn("flex cursor-pointer items-start gap-3 rounded-lg p-3 ring-1 ring-foreground/10 hover:bg-muted", vis === v && "bg-accent ring-primary hover:bg-accent")}>
              <input type="radio" name="visibilidad" value={v} checked={vis === v} onChange={() => setVis(v)} className="mt-1 accent-primary" data-testid={`vis-${v}`} />
              <Icono className="mt-0.5 size-4 shrink-0" />
              <span className="flex flex-col">
                <span className="font-medium">{t(`reporteria.compartir.${v}`)}</span>
                <span className="text-muted-foreground">{t(`reporteria.compartir.${v}.ayuda`)}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
      {vis === "compartido" && (
        <div className="flex flex-col gap-2">
          <ListaSeleccionable opciones={opciones} elegidos={con} onChange={setCon} placeholder={t("reporteria.compartir.buscar")} vacio={t("reporteria.compartir.vacio")} />
          {faltaElegir && <p className="text-sm text-muted-foreground">{t("reporteria.compartir.elegir")}</p>}
        </div>
      )}
      <DialogFooter>
        <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
        <Button
          disabled={faltaElegir}
          data-testid="compartir-guardar"
          onClick={() =>
            onGuardar({
              ...tablero,
              visibilidad: vis,
              compartidoCon: vis === "compartido" ? { grupos: con.filter((x) => gruposTrabajo.some((g) => g.id === x)), usuarios: con.filter((x) => agentes.some((a) => a.id === x)) } : { grupos: [], usuarios: [] },
            })
          }
        >
          {t("reporteria.acc.guardar")}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
