"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DialogConAviso } from "@/components/layout/aviso-cambios";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  CanalExclusion,
  ContactoExcluido,
  SentidoExclusion,
} from "@/lib/mock-data";
import {
  CANALES,
  CANALES_NUMERO,
  SENTIDOS,
  USUARIO_ACTUAL,
  clave,
  combinarSentido,
  nuevoId,
  validarContacto,
  type TipoContacto,
} from "@/lib/listas-exclusion";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EleccionSentido, type DecisionSentido } from "./eleccion-sentido";

// Agregar contactos (varios, uno por línea) y Editar un contacto (ATLAS-1444).
// - Agregar: primero Tipo de contacto (Número o Email), Canales (un número va a
//   Llamada, WhatsApp o los dos) y Sentido; después los contactos, que se validan
//   línea por línea mientras se escriben. "Agregar {n}" carga solo los válidos:
//   cada número una vez por canal marcado. Si alguno ya está con ese canal y otro
//   sentido, un modal pide elegir: el sentido nuevo o Bidireccional (una elección
//   para todos). Si el sentido nuevo es Bidireccional no pregunta.
// - Editar: un contacto con un canal; se valida mientras se escribe. Si queda
//   igual a otro de la lista con ese canal, avisa y no guarda.
// Lo aplicado queda pendiente hasta el Confirmar de la pantalla.
export function ContactoDialog({
  open,
  onOpenChange,
  contactos,
  editando,
  onAplicar,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactos: ContactoExcluido[];
  editando?: ContactoExcluido;
  onAplicar: (nuevos: ContactoExcluido[], resumen: string) => void;
}) {
  return (
    <DialogConAviso open={open} onOpenChange={onOpenChange}>
      {open &&
        (editando ? (
          <Editar
            key={editando.id}
            contactos={contactos}
            editando={editando}
            onAplicar={(nuevos) => {
              onAplicar(nuevos, "");
              onOpenChange(false);
            }}
          />
        ) : (
          <Agregar
            contactos={contactos}
            onAplicar={(nuevos, resumen) => {
              onAplicar(nuevos, resumen);
              onOpenChange(false);
            }}
          />
        ))}
    </DialogConAviso>
  );
}

const MAX_INVALIDAS_VISIBLES = 5;

function Agregar({
  contactos,
  onAplicar,
}: {
  contactos: ContactoExcluido[];
  onAplicar: (nuevos: ContactoExcluido[], resumen: string) => void;
}) {
  const t = useT();
  const [tipo, setTipo] = useState<TipoContacto>("numero");
  const [canalesNumero, setCanalesNumero] = useState<CanalExclusion[]>(["calline"]);
  const [sentido, setSentido] = useState<SentidoExclusion>("saliente");
  const [texto, setTexto] = useState("");

  const canales: CanalExclusion[] = tipo === "email" ? ["email"] : canalesNumero;
  // Las reglas de formato son las mismas para Llamada y WhatsApp.
  const canalValidacion: CanalExclusion = tipo === "email" ? "email" : "calline";

  // Validación en vivo, línea por línea.
  const lineas = texto
    .split(/\r?\n/)
    .map((l, i) => ({ texto: l.trim(), nro: i + 1 }))
    .filter((l) => l.texto);
  const analizadas = lineas.map((l) => ({ ...l, v: validarContacto(l.texto, canalValidacion) }));
  const invalidas = analizadas.filter((l) => !l.v.ok);
  const validos = [...new Set(analizadas.flatMap((l) => (l.v.ok ? [l.v.valor] : [])))];

  // Con líneas no válidas, lo válido queda aplicado en el diálogo y lo que no,
  // en el cuadro para corregirlo. "Cerrar" se queda con lo aplicado.
  type Parcial = { nuevos: ContactoExcluido[]; agregados: number; actualizados: number; ya: number };
  const [parcial, setParcial] = useState<Parcial | null>(null);
  const resumenDe = (p: Omit<Parcial, "nuevos">) =>
    t("listas.contactos.resultado", { agregados: p.agregados, actualizados: p.actualizados, ya: p.ya });

  // Contactos que ya están con otro sentido: esperan la elección del modal.
  type Conflicto = { contacto: string; canal: CanalExclusion; actual: SentidoExclusion };
  const [conflictos, setConflictos] = useState<Conflicto[] | null>(null);
  const [decision, setDecision] = useState<DecisionSentido | null>(null);

  function agregar(eleccion?: DecisionSentido) {
    const base = parcial?.nuevos ?? contactos;
    if (!eleccion && sentido !== "bidireccional") {
      const encontrados: Conflicto[] = [];
      for (const valor of validos) {
        for (const canal of canales) {
          const existente = base.find((c) => clave(c) === clave({ contacto: valor, canal }));
          if (existente && existente.sentido !== sentido) {
            encontrados.push({ contacto: valor, canal, actual: existente.sentido });
          }
        }
      }
      if (encontrados.length > 0) {
        setConflictos(encontrados);
        setDecision(null);
        return;
      }
    }
    const resultado = [...base];
    let agregados = parcial?.agregados ?? 0;
    let actualizados = parcial?.actualizados ?? 0;
    let ya = parcial?.ya ?? 0;
    for (const valor of validos) {
      for (const canal of canales) {
        const i = resultado.findIndex((c) => clave(c) === clave({ contacto: valor, canal }));
        if (i >= 0) {
          const actual = resultado[i].sentido;
          const final = eleccion === "nuevo" ? sentido : combinarSentido(actual, sentido);
          resultado[i] = { ...resultado[i], sentido: final };
          if (final !== actual) actualizados++;
          else ya++;
        } else {
          resultado.unshift({
            id: nuevoId(),
            contacto: valor,
            canal,
            sentido,
            fechaAlta: new Date().toISOString(),
            usuarioAlta: USUARIO_ACTUAL,
          });
          agregados++;
        }
      }
    }
    if (invalidas.length > 0) {
      setParcial({ nuevos: resultado, agregados, actualizados, ya });
      setTexto(invalidas.map((l) => l.texto).join("\n"));
      return;
    }
    onAplicar(resultado, resumenDe({ agregados, actualizados, ya }));
  }

  function alternarCanal(c: CanalExclusion, marcado: boolean) {
    setCanalesNumero((prev) =>
      marcado ? CANALES_NUMERO.filter((x) => x === c || prev.includes(x)) : prev.filter((x) => x !== c)
    );
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{t("listas.contactos.agregarTitulo")}</DialogTitle>
        {parcial && <DialogDescription>{resumenDe(parcial)}</DialogDescription>}
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">{t("listas.contactos.tipo")}</legend>
          <div className="inline-flex w-fit rounded-lg border p-0.5" role="radiogroup">
            {(["numero", "email"] as TipoContacto[]).map((tp) => (
              <button
                key={tp}
                type="button"
                role="radio"
                aria-checked={tipo === tp}
                onClick={() => setTipo(tp)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm",
                  tipo === tp ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                )}
              >
                {t(`listas.contactos.tipo.${tp}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{t("listas.contactos.canales")}</span>
            {tipo === "email" ? (
              <span className="text-sm text-muted-foreground">{t("listas.canal.email")}</span>
            ) : (
              <>
                <div className="flex flex-wrap gap-4">
                  {CANALES_NUMERO.map((c) => (
                    <label key={c} className="flex cursor-pointer items-center gap-2 text-sm">
                      <Checkbox
                        checked={canalesNumero.includes(c)}
                        onCheckedChange={(v) => alternarCanal(c, v === true)}
                        aria-invalid={canalesNumero.length === 0}
                      />
                      {t(`listas.canal.${c}`)}
                    </label>
                  ))}
                </div>
                <span
                  className={cn(
                    "text-xs",
                    canalesNumero.length === 0 ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  {t(canalesNumero.length === 0 ? "listas.contactos.canalesFalta" : "listas.contactos.canalesAyuda")}
                </span>
              </>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sentido-contacto">{t("listas.contactos.sentido")}</Label>
            <Select value={sentido} onValueChange={(v) => setSentido(v as SentidoExclusion)}>
              <SelectTrigger id="sentido-contacto" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SENTIDOS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {t(`listas.sentido.${s}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">{t(`listas.sentido.ayuda.${sentido}`)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contacto-excluido">{t("listas.contactos.lineas")}</Label>
          <Textarea
            id="contacto-excluido"
            rows={5}
            className="font-mono"
            placeholder={t(`listas.contactos.lineasPlaceholder.${tipo}`)}
            value={texto}
            aria-invalid={invalidas.length > 0}
            onChange={(e) => setTexto(e.target.value)}
          />
          {lineas.length === 0 ? (
            <span className="text-xs text-muted-foreground">{t("listas.contactos.lineasAyuda")}</span>
          ) : (
            <div className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">
                {t("listas.contactos.conteo", { n: validos.length, m: invalidas.length })}
              </span>
              {invalidas.length > 0 && (
                <ul className="flex flex-col gap-0.5 text-destructive">
                  {parcial && <li>{t("listas.contactos.invalidas")}</li>}
                  {invalidas.slice(0, MAX_INVALIDAS_VISIBLES).map((l) => (
                    <li key={l.nro}>
                      {t("listas.contactos.lineaInvalida", {
                        n: l.nro,
                        texto: l.texto,
                        motivo: t(`listas.contactos.invalido.${tipo}`),
                      })}
                    </li>
                  ))}
                  {invalidas.length > MAX_INVALIDAS_VISIBLES && (
                    <li>{t("listas.contactos.masInvalidas", { n: invalidas.length - MAX_INVALIDAS_VISIBLES })}</li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">{t("common.acciones.cancelar")}</Button>
        </DialogClose>
        {parcial && (
          <Button variant="outline" onClick={() => onAplicar(parcial.nuevos, resumenDe(parcial))}>
            {t("common.acciones.cerrar")}
          </Button>
        )}
        <Button onClick={() => agregar()} disabled={validos.length === 0 || canales.length === 0}>
          {t("listas.contactos.agregarN", { n: validos.length })}
        </Button>
      </DialogFooter>

      <AlertDialog open={conflictos !== null} onOpenChange={(abierto) => !abierto && setConflictos(null)}>
        <AlertDialogContent className="data-[size=default]:sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(conflictos?.length === 1 ? "listas.conflicto.tituloUno" : "listas.conflicto.titulo")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(conflictos?.length === 1 ? "listas.conflicto.descUno" : "listas.conflicto.desc", {
                sentido: t(`listas.sentido.${sentido}`),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="max-h-48 overflow-y-auto rounded-lg ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("listas.contactos.contacto")}</TableHead>
                  <TableHead>{t("listas.contactos.canal")}</TableHead>
                  <TableHead>{t("listas.conflicto.sentidoActual")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conflictos?.map((c) => (
                  <TableRow key={clave(c)}>
                    <TableCell className="font-mono text-xs">{c.contacto}</TableCell>
                    <TableCell>{t(`listas.canal.${c.canal}`)}</TableCell>
                    <TableCell>{t(`listas.sentido.${c.actual}`)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <EleccionSentido
            name="decision-sentido"
            etiquetaNuevo={t(conflictos?.length === 1 ? "listas.conflicto.dejarNuevoUno" : "listas.conflicto.dejarNuevo", {
              sentido: t(`listas.sentido.${sentido}`),
            })}
            decision={decision}
            onChange={setDecision}
          />
          <AlertDialogFooter>
            <AlertDialogCancel>{t("listas.conflicto.volver")}</AlertDialogCancel>
            <Button
              disabled={!decision}
              onClick={() => {
                const d = decision!;
                setConflictos(null);
                agregar(d);
              }}
            >
              {t("listas.conflicto.aplicar")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DialogContent>
  );
}

function Editar({
  contactos,
  editando,
  onAplicar,
}: {
  contactos: ContactoExcluido[];
  editando: ContactoExcluido;
  onAplicar: (nuevos: ContactoExcluido[]) => void;
}) {
  const t = useT();
  const [texto, setTexto] = useState(editando.contacto);
  const [canal, setCanal] = useState<CanalExclusion>(editando.canal);
  const [sentido, setSentido] = useState<SentidoExclusion>(editando.sentido);
  const [repetido, setRepetido] = useState(false);

  // Validación en vivo con el formato del canal elegido.
  const v = texto.trim() ? validarContacto(texto, canal) : null;
  const error = v && !v.ok ? t(`listas.contactos.invalido.${v.motivo}`) : repetido ? t("listas.contactos.repetido") : "";

  function guardar() {
    if (!v?.ok) return;
    const existe = contactos.some(
      (c) => c.id !== editando.id && clave(c) === clave({ contacto: v.valor, canal })
    );
    if (existe) {
      setRepetido(true);
      return;
    }
    onAplicar(contactos.map((c) => (c.id === editando.id ? { ...c, contacto: v.valor, canal, sentido } : c)));
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{t("listas.contactos.editarTitulo")}</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="canal-contacto">{t("listas.contactos.canal")}</Label>
            <Select
              value={canal}
              onValueChange={(c) => {
                setCanal(c as CanalExclusion);
                setRepetido(false);
              }}
            >
              <SelectTrigger id="canal-contacto" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CANALES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {t(`listas.canal.${c}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sentido-contacto">{t("listas.contactos.sentido")}</Label>
            <Select value={sentido} onValueChange={(s) => setSentido(s as SentidoExclusion)}>
              <SelectTrigger id="sentido-contacto" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SENTIDOS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {t(`listas.sentido.${s}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">{t(`listas.sentido.ayuda.${sentido}`)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contacto-excluido">{t("listas.contactos.contacto")}</Label>
          <Input
            id="contacto-excluido"
            value={texto}
            aria-invalid={!!error}
            onChange={(e) => {
              setTexto(e.target.value);
              setRepetido(false);
            }}
          />
          {error && <span className="text-xs text-destructive">{error}</span>}
        </div>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">{t("common.acciones.cancelar")}</Button>
        </DialogClose>
        <Button onClick={guardar} disabled={!v?.ok}>
          {t("common.acciones.guardar")}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
