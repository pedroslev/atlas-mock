"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DialogConAviso } from "@/components/layout/aviso-cambios";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QUIEN_LO_DICE, type Marcador, type QuienLoDice } from "@/lib/mock-data";
import { useT } from "@/lib/i18n";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { seRepite } from "@/lib/campos-unicos";

// Alta/edición de un bookmark como modal (feedback 2026-07-16: 3 campos no
// justifican una pantalla entera). El bookmark es una entidad del pool,
// reutilizable en varios grupos. Duplicar (ATLAS-1291) abre el alta con los
// datos de `duplicarDe`; la copia no entra en ningún grupo.
export function MarcadorDialog({
  open,
  onOpenChange,
  initial,
  duplicarDe,
  pool,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = crear nuevo */
  initial: Marcador | null;
  duplicarDe?: Marcador | null;
  pool: Marcador[];
  onSave: (marcador: Marcador) => void;
}) {
  const t = useT();
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prompt, setPrompt] = useState("");
  const [palabras, setPalabras] = useState("");
  const [quien, setQuien] = useState<QuienLoDice>("agente");

  // Reset del form al abrir (patrón "adjust state during render" de React,
  // en vez de un setState dentro de un efecto).
  const [lastResetKey, setLastResetKey] = useState<string | null>(null);
  const base = initial ?? duplicarDe;
  const resetKey = open ? (initial?.id ?? (duplicarDe ? `__duplicar-${duplicarDe.id}__` : "__nuevo__")) : null;
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    if (resetKey !== null) {
      setNombre(base?.nombre ?? "");
      setDescripcion(base?.descripcion ?? "");
      setPrompt(base?.prompt ?? "");
      setPalabras(base?.palabras ?? "");
      setQuien(base?.quienLoDice ?? "agente");
    }
  }

  const nombreRepetido = seRepite(
    nombre,
    pool.filter((m) => m.id !== initial?.id).map((m) => m.nombre)
  );

  const limpias = palabras.split(",").map((p) => p.trim()).filter(Boolean).join(", ");

  function guardar() {
    if (!nombre.trim() || nombreRepetido) return;
    onSave({
      id: initial?.id ?? `mk-${pool.length + 1}-${nombre.trim().toLowerCase().replace(/\s+/g, "-")}`,
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || undefined,
      prompt: prompt.trim() || undefined,
      palabras: limpias || undefined,
      quienLoDice: limpias ? quien : undefined,
    });
    onOpenChange(false);
  }

  return (
    <DialogConAviso open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initial
              ? t("marcas.dialogo.editar", { nombre: initial.nombre })
              : t("marcas.nuevaMarca")}
          </DialogTitle>
          <DialogDescription>
            {t("marcas.dialogo.descripcion")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mk-nombre">{t("common.comunes.nombre")}</Label>
            <Input
              id="mk-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={t("marcas.dialogo.placeholderNombre")}
              autoFocus
              aria-invalid={nombreRepetido}
            />
            {nombreRepetido && <MensajeRepetido />}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mk-descripcion">
              {t("common.comunes.descripcion")}
            </Label>
            <Textarea
              id="mk-descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              placeholder={t("common.comunes.opcional")}
            />
          </div>
          {/* ATLAS-1712: la marca se pone sola en el momento en que se dice. */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mk-palabras">{t("marcas.dialogo.palabras")}</Label>
            <div className="flex gap-2">
              <Select value={quien} onValueChange={(v) => setQuien(v as QuienLoDice)}>
                <SelectTrigger aria-label={t("marcas.dialogo.quien")} data-testid="mk-quien">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUIEN_LO_DICE.map((q) => (
                    <SelectItem key={q} value={q}>
                      {t(`marcas.dialogo.quien.${q}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                id="mk-palabras"
                value={palabras}
                onChange={(e) => setPalabras(e.target.value)}
                placeholder={t("marcas.dialogo.palabras.placeholder")}
                className="flex-1"
              />
            </div>
            <span className="text-xs text-muted-foreground">{t("marcas.dialogo.palabras.ayuda")}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mk-prompt">{t("marcas.dialogo.prompt")}</Label>
            <Textarea
              id="mk-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={2}
              placeholder={t("common.comunes.opcional")}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">
            {t("common.acciones.cancelar")}
          </Button>
          </DialogClose>
          <Button onClick={guardar} disabled={!nombre.trim() || nombreRepetido}>
            {initial ? t("common.acciones.guardar") : t("marcas.crearMarca")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogConAviso>
  );
}
