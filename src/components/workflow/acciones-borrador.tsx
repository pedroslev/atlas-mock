"use client";

// Acciones sobre un borrador del catálogo de workflows: publicarlo y
// mergearlo en un borrador propio. Las reglas viven en mock-workflows.ts.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConflictosDialog } from "@/components/workflow/dialogos-catalogo";
import { marcarSinConectar, useEstadoConexiones } from "@/components/workflow/estado-conexiones";
import { useT } from "@/lib/i18n";
import { usuarioActual } from "@/lib/mock-claves-api";
import {
  crearBorrador,
  cuentasDe,
  estaAlDia,
  mergearBorradores,
  nombreUsuario,
  publicada,
  publicarBorrador,
  traerCambios,
  type Borrador,
  type ConflictoNodo,
  type WorkflowCatalogo,
} from "@/lib/mock-workflows";

type Paso = "traer" | "sinConectar" | "cuentas";

/**
 * «Publicar» del borrador. Antes de publicar, en orden:
 * 1. Si alguien publicó después de que salió el borrador, pide traer esos
 *    cambios (merge desde la versión publicada, con conflictos si chocan).
 * 2. Si hay partes sin conectar, el aviso de siempre (revisar o publicar igual).
 * 3. Si el workflow está en cuentas, avisa a cuántas y cuáles cambia.
 */
export function PublicarBorrador({ wf, borrador }: { wf: WorkflowCatalogo; borrador: Borrador }) {
  const t = useT();
  const router = useRouter();
  const { sinConectar } = useEstadoConexiones();
  const [paso, setPaso] = useState<Paso | null>(null);
  const [conflictos, setConflictos] = useState<ConflictoNodo[]>([]);
  const cuentas = cuentasDe(wf.id);
  const vigente = publicada(wf);

  // Sigue al paso que corresponde después de `desde` (o publica si no queda ninguno).
  function avanzar(desde?: Paso) {
    const pasos: Paso[] = [];
    if (!estaAlDia(wf, borrador)) pasos.push("traer");
    if (sinConectar > 0) pasos.push("sinConectar");
    if (cuentas.length > 0) pasos.push("cuentas");
    const siguiente = pasos[desde ? pasos.indexOf(desde) + 1 : 0];
    if (siguiente === "sinConectar") marcarSinConectar();
    if (siguiente) {
      setPaso(siguiente);
      return;
    }
    setPaso(null);
    if (publicarBorrador(wf.id, borrador.id)) router.push(`/flujos/${wf.id}`);
  }

  function traer() {
    const pendientes = traerCambios(wf.id, borrador.id);
    setPaso(null);
    // Sin conflictos el borrador ya quedó al día; se publica con otro clic,
    // después de ver cómo quedó.
    if (pendientes.length > 0) setConflictos(pendientes);
  }

  const textos: Record<Paso, { titulo: string; descripcion: string; accion: string }> = {
    traer: {
      titulo: t("workflows.publicar.desactualizado.titulo"),
      descripcion: t("workflows.publicar.desactualizado.descripcion", {
        base: borrador.baseVersion,
        version: vigente?.numero ?? 0,
        usuario: vigente ? nombreUsuario(vigente.publicadaPor) : "",
      }),
      accion: t("workflows.publicar.traerCambios"),
    },
    sinConectar: {
      titulo: t("cuentas.flujo.sinConectar.titulo"),
      descripcion: t("workflows.publicar.sinConectar", { n: sinConectar }),
      accion: t("workflows.publicar.igual"),
    },
    cuentas: {
      titulo: t("workflows.publicar.cuentas.titulo", { n: cuentas.length }),
      descripcion: t("workflows.publicar.cuentas.descripcion"),
      accion: t("workflows.publicar.confirmar"),
    },
  };

  return (
    <>
      <Button onClick={() => avanzar()} data-testid="publicar-borrador">
        {t("workflows.publicar")}
      </Button>

      <AlertDialog open={paso !== null} onOpenChange={(abre) => !abre && setPaso(null)}>
        {paso && (
          <AlertDialogContent className="sm:max-w-md" data-testid={`publicar-${paso}`}>
            <AlertDialogHeader>
              <AlertDialogTitle>{textos[paso].titulo}</AlertDialogTitle>
              <AlertDialogDescription>{textos[paso].descripcion}</AlertDialogDescription>
            </AlertDialogHeader>
            {paso === "cuentas" && (
              <ul className="flex flex-col gap-1 text-sm" data-testid="publicar-cuentas-lista">
                {cuentas.map((c) => (
                  <li key={c.id}>
                    <Link href={`/cuentas/${c.id}`} target="_blank" className="hover:underline">
                      {c.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel>
                {paso === "sinConectar" ? t("cuentas.flujo.sinConectar.revisar") : t("common.acciones.cancelar")}
              </AlertDialogCancel>
              <AlertDialogAction
                data-testid="publicar-continuar"
                onClick={(e) => {
                  e.preventDefault();
                  if (paso === "traer") traer();
                  else avanzar(paso);
                }}
              >
                {textos[paso].accion}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>

      <ConflictosDialog
        key={conflictos.map((c) => c.nodoId).join()}
        conflictos={conflictos}
        otroUsuario={vigente ? t("workflows.conflictos.publicada", { usuario: nombreUsuario(vigente.publicadaPor) }) : ""}
        descripcion={t("workflows.conflictos.descripcionPublicada", {
          usuario: vigente ? nombreUsuario(vigente.publicadaPor) : "",
        })}
        onCancelar={() => setConflictos([])}
        onConfirmar={(elecciones) => {
          traerCambios(wf.id, borrador.id, elecciones);
          setConflictos([]);
        }}
      />
    </>
  );
}

const NUEVO = "nuevo";

/**
 * «Mergear en el mío»: une un borrador ajeno en uno propio (o en uno nuevo).
 * Lo que no choca se une solo; si los dos tocaron el mismo nodo, se elige.
 * El borrador de origen se borra al mergearse.
 */
export function MergearEnMio({
  wf,
  origen,
  open,
  onOpenChange,
}: {
  wf: WorkflowCatalogo;
  origen: Borrador;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT();
  const router = useRouter();
  const mios = wf.borradores.filter((b) => b.duenoId === usuarioActual.id && b.id !== origen.id);
  const [destino, setDestino] = useState<string>(mios.at(-1)?.id ?? NUEVO);
  const [conflictos, setConflictos] = useState<ConflictoNodo[]>([]);
  const [destinoId, setDestinoId] = useState<string>();

  function terminar(id: string) {
    setConflictos([]);
    onOpenChange(false);
    router.push(`/flujos/${wf.id}/borradores/${id}`);
  }

  function mergear() {
    const id = destino === NUEVO ? crearBorrador(wf.id) : destino;
    if (!id) return;
    const pendientes = mergearBorradores(wf.id, origen.id, id);
    if (pendientes.length === 0) return terminar(id);
    setDestinoId(id);
    setConflictos(pendientes);
  }

  return (
    <>
      <Dialog open={open && conflictos.length === 0} onOpenChange={onOpenChange}>
        <DialogContent data-testid="mergear-dialogo">
          <DialogHeader>
            <DialogTitle>{t("workflows.mergear.titulo")}</DialogTitle>
            <DialogDescription>
              {t("workflows.mergear.descripcion", { nombre: origen.nombre, usuario: nombreUsuario(origen.duenoId) })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mergear-destino">{t("workflows.mergear.destino")}</Label>
            <Select value={destino} onValueChange={setDestino}>
              <SelectTrigger id="mergear-destino" className="w-full" data-testid="mergear-destino">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {mios.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.nombre}
                  </SelectItem>
                ))}
                <SelectItem value={NUEVO}>{t("workflows.mergear.nuevo")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("common.acciones.cancelar")}</Button>
            </DialogClose>
            <Button onClick={mergear} data-testid="mergear-confirmar">
              {t("workflows.mergear.accion")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConflictosDialog
        key={conflictos.map((c) => c.nodoId).join()}
        conflictos={conflictos}
        otroUsuario={nombreUsuario(origen.duenoId)}
        onCancelar={() => setConflictos([])}
        onConfirmar={(elecciones) => {
          if (!destinoId) return;
          mergearBorradores(wf.id, origen.id, destinoId, elecciones);
          terminar(destinoId);
        }}
      />
    </>
  );
}
