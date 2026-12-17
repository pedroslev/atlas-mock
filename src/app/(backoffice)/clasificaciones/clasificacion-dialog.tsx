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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EntityCombobox } from "../campanias/entity-combobox";
import { useT } from "@/lib/i18n";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { seRepite } from "@/lib/campos-unicos";
import type { Clasificacion, Efecto } from "@/lib/mock-data";

const SIN_PADRE = "__sin_padre__";

// El `tipo` de una clasificación es un dato de mock-data en castellano. Acá
// sólo se traduce en el punto de render: cada valor tiene su clave en
// `clasificaciones.tipo.*` y el dato crudo sigue siendo el que se guarda.
export const TIPOS: Clasificacion["tipo"][] = [
  "Exitoso",
  "No exitoso",
  "No efectivo",
  "Neutro",
];

const TIPO_CLAVE: Record<string, string> = {
  Exitoso: "exitoso",
  "No exitoso": "noExitoso",
  "No efectivo": "noEfectivo",
  Neutro: "neutro",
};

export function tipoClave(tipo: string) {
  return TIPO_CLAVE[tipo] ?? "neutro";
}

// Efecto sobre el contacto: mismo criterio que `tipo` (dato crudo en
// castellano, se traduce al renderizar con `clasificaciones.efecto.*`).
export const EFECTOS: Efecto[] = [
  "Seguir intentando",
  "Dejar este medio",
  "Dejar de contactar",
  "Sin efecto",
];

const EFECTO_CLAVE: Record<Efecto, string> = {
  "Seguir intentando": "seguir",
  "Dejar este medio": "dejarMedio",
  "Dejar de contactar": "dejarContactar",
  "Sin efecto": "sinEfecto",
};

export function efectoClave(efecto: Efecto) {
  return EFECTO_CLAVE[efecto];
}

export const efectoVariant: Record<
  Efecto,
  "info" | "warning" | "secondary" | "outline"
> = {
  "Seguir intentando": "info",
  "Dejar este medio": "warning",
  "Dejar de contactar": "secondary",
  "Sin efecto": "outline",
};

// Alta/edición de una clasificación como modal (feedback 2026-07-16: formularios
// chicos no justifican una pantalla entera). La clasificación es una entidad
// del pool del tenant, reutilizable en varios grupos — acá NO se decide a qué
// grupo pertenece; eso se asigna desde cada grupo. Duplicar (ATLAS-1291) abre el
// alta con los datos de `duplicarDe`; la copia no lleva hijas ni entra en ningún grupo.
export function ClasificacionDialog({
  open,
  onOpenChange,
  initial,
  duplicarDe,
  pool,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = crear nueva */
  initial: Clasificacion | null;
  duplicarDe?: Clasificacion | null;
  /** Pool completo, para elegir padre (raíces, excluyéndose a sí misma). */
  pool: Clasificacion[];
  onSave: (clasificacion: Clasificacion) => void;
}) {
  const t = useT();
  const [nombre, setNombre] = useState("");
  const [idExt, setIdExt] = useState("");
  const [tipo, setTipo] = useState<Clasificacion["tipo"]>("Neutro");
  const [parentId, setParentId] = useState<string | undefined>(undefined);
  const [efecto, setEfecto] = useState<Efecto>("Sin efecto");
  const [descripcion, setDescripcion] = useState("");

  // Reset del form al abrir (patrón "adjust state during render" de React,
  // en vez de un setState dentro de un efecto).
  const [lastResetKey, setLastResetKey] = useState<string | null>(null);
  const base = initial ?? duplicarDe;
  const resetKey = open ? (initial?.id ?? (duplicarDe ? `__duplicar-${duplicarDe.id}__` : "__nueva__")) : null;
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    if (resetKey !== null) {
      setNombre(base?.nombre ?? "");
      setIdExt(base?.idExt ?? "");
      setTipo(base?.tipo ?? "Neutro");
      setParentId(base?.parentId);
      setEfecto(base?.efecto ?? "Sin efecto");
      setDescripcion(base?.descripcion ?? "");
    }
  }

  const padresPosibles = pool.filter(
    (c) => !c.parentId && c.id !== initial?.id
  );

  // El nombre se repite solo entre las que tienen el mismo padre ("Otros" puede
  // estar bajo "Venta" y bajo "Reclamo"); el ID externo, en todo el catálogo.
  const otras = pool.filter((c) => c.id !== initial?.id);
  const nombreRepetido = seRepite(
    nombre,
    otras.filter((c) => c.parentId === parentId).map((c) => c.nombre)
  );
  const idExtRepetido = seRepite(idExt, otras.map((c) => c.idExt));
  const bloqueado = !nombre.trim() || nombreRepetido || idExtRepetido;

  function guardar() {
    if (bloqueado) return;
    onSave({
      id: initial?.id ?? `clas-${nombre.trim().toLowerCase().replace(/\s+/g, "-")}-${pool.length}`,
      nombre: nombre.trim(),
      idExt: idExt.trim() || undefined,
      tipo,
      parentId,
      efecto,
      descripcion: descripcion.trim() || undefined,
    });
    onOpenChange(false);
  }

  return (
    <DialogConAviso open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {initial
              ? t("clasificaciones.dialog.editar", { nombre: initial.nombre })
              : t("clasificaciones.nuevaClasificacion")}
          </DialogTitle>
          <DialogDescription>
            {t("clasificaciones.dialog.descripcion")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="clas-nombre">{t("common.comunes.nombre")}</Label>
            <Input
              id="clas-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={t("clasificaciones.campo.nombrePlaceholder")}
              autoFocus
              aria-invalid={nombreRepetido}
            />
            {nombreRepetido && <MensajeRepetido campo="nombrePadre" />}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="clas-idext">
              {t("clasificaciones.campo.idExt")}
            </Label>
            <Input
              id="clas-idext"
              value={idExt}
              onChange={(e) => setIdExt(e.target.value)}
              placeholder={t("clasificaciones.campo.idExtPlaceholder")}
              aria-invalid={idExtRepetido}
            />
            {idExtRepetido && <MensajeRepetido campo="idExterno" />}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="clas-tipo">{t("clasificaciones.col.tipo")}</Label>
            <Select
              value={tipo}
              onValueChange={(v) => setTipo(v as Clasificacion["tipo"])}
            >
              <SelectTrigger id="clas-tipo" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPOS.map((opcion) => (
                  <SelectItem key={opcion} value={opcion}>
                    {t(`clasificaciones.tipo.${tipoClave(opcion)}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Reemplaza al tiempo de rellamada (propuesta 2026-10-16): la
              clasificación dice qué significa para el contacto; cuándo y por
              qué canal seguir lo decide la estrategia de salida. */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="clas-efecto">
              {t("clasificaciones.campo.efecto")}
            </Label>
            <Select value={efecto} onValueChange={(v) => setEfecto(v as Efecto)}>
              <SelectTrigger id="clas-efecto" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EFECTOS.map((opcion) => (
                  <SelectItem key={opcion} value={opcion}>
                    {t(`clasificaciones.efecto.${efectoClave(opcion)}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground sm:col-span-2">
            {t(`clasificaciones.efectoDesc.${efectoClave(efecto)}`)}{" "}
            {t("clasificaciones.efecto.ayuda")}
          </p>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="clas-padre">
              {t("clasificaciones.campo.padre")}
            </Label>
            <EntityCombobox
              id="clas-padre"
              items={[
                { id: SIN_PADRE, nombre: t("clasificaciones.campo.sinPadre") },
                ...padresPosibles,
              ]}
              value={parentId ?? SIN_PADRE}
              onChange={(v) =>
                setParentId(v === SIN_PADRE || !v ? undefined : v)
              }
              searchPlaceholder={t("clasificaciones.campo.buscar")}
              emptyLabel={t("clasificaciones.campo.sinRaices")}
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="clas-descripcion">
              {t("common.comunes.descripcion")}
            </Label>
            <Textarea
              id="clas-descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              placeholder={t("common.comunes.opcional")}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button atajo="cancelar" variant="outline">
            {t("common.acciones.cancelar")}
          </Button>
          </DialogClose>
          <Button atajo="confirmar" onClick={guardar} disabled={bloqueado}>
            {initial
              ? t("common.acciones.guardar")
              : t("clasificaciones.dialog.crear")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogConAviso>
  );
}
