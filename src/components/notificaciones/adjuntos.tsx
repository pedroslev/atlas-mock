"use client";

import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, Music, Paperclip, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import type { AdjuntoNotificacion } from "@/lib/notificaciones";
import { ADJUNTOS_CHAT } from "@/lib/pad-mock/data";
import { useT } from "@/lib/i18n";

type Rechazo = { nombre: string; maxMB?: number };
const GRUPOS = Object.values(ADJUNTOS_CHAT);
// MOCK: hasta este tamaño la imagen o el PDF se guarda para poder verlo.
const GUARDAR_HASTA = 700 * 1024;

export function IconoAdjunto({ adjunto }: { adjunto: AdjuntoNotificacion }) {
  const Icono = adjunto.esImagen ? ImageIcon : adjunto.esAudio ? Music : FileText;
  return <Icono className="size-4 shrink-0 text-muted-foreground" />;
}

function tamano(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function leerComoUrl(f: File) {
  return new Promise<string>((listo, error) => {
    const lector = new FileReader();
    lector.onload = () => listo(String(lector.result));
    lector.onerror = error;
    lector.readAsDataURL(f);
  });
}

// Adjuntos de la notificación: los mismos tipos y tamaños que el chat de
// Hermes. Valida antes y después, como todo Atlas: el selector ya viene
// filtrado y, al elegir, se revisa de nuevo cada archivo.
// MOCK: se fía de la extensión.
// REAL: el tipo se verifica por el contenido del archivo, no por su extensión.
export function AdjuntosCampo({
  adjuntos,
  onChange,
}: {
  adjuntos: AdjuntoNotificacion[];
  onChange: (a: AdjuntoNotificacion[]) => void;
}) {
  const t = useT();
  const selector = useRef<HTMLInputElement>(null);
  const entendido = useRef<HTMLButtonElement>(null);
  const [rechazados, setRechazados] = useState<Rechazo[]>([]);

  async function elegir(archivos: File[]) {
    const aceptados: AdjuntoNotificacion[] = [];
    const conProblema: Rechazo[] = [];
    for (const f of archivos) {
      const ext = f.name.includes(".") ? f.name.split(".").pop()!.toLowerCase() : "";
      const grupo = GRUPOS.find((g) => g.extensiones.includes(ext));
      if (!grupo) conProblema.push({ nombre: f.name });
      else if (f.size > grupo.maxMB * 1024 * 1024) conProblema.push({ nombre: f.name, maxMB: grupo.maxMB });
      else {
        const esImagen = grupo === ADJUNTOS_CHAT.imagen;
        const esAudio = grupo === ADJUNTOS_CHAT.audio;
        const url =
          (esImagen || esAudio || ext === "pdf") && f.size <= GUARDAR_HASTA ? await leerComoUrl(f) : undefined;
        aceptados.push({ nombre: f.name, tamano: tamano(f.size), esImagen, esAudio, url });
      }
    }
    onChange([...adjuntos, ...aceptados]);
    setRechazados(conProblema);
  }

  const lista = (e: string[]) => e.map((x) => x.toUpperCase()).join(", ");

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={selector}
        type="file"
        multiple
        className="hidden"
        accept={GRUPOS.flatMap((g) => g.extensiones).map((e) => `.${e}`).join(",")}
        onChange={(e) => {
          void elegir(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
        data-testid="notif-archivo"
      />
      {/* Un solo renglón: con muchos archivos se desliza a lo ancho y no le quita lugar al mensaje. */}
      <div className="flex items-center gap-2">
        <ActionTooltip label={t("notificaciones.adjuntos.adjuntar")} atajo="archivo">
          <Button type="button" variant="outline" size="sm" onClick={() => selector.current?.click()}>
            <Paperclip />
            {t("notificaciones.adjuntos.adjuntar")}
          </Button>
        </ActionTooltip>
        {adjuntos.length > 0 && (
          <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
            {adjuntos.map((a, i) => (
              <li key={`${i}-${a.nombre}`} className="flex max-w-52 shrink-0 items-center gap-2 rounded-lg border px-2 py-1 text-sm">
                <IconoAdjunto adjunto={a} />
                <span className="truncate">{a.nombre}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{a.tamano}</span>
                <ActionTooltip label={t("notificaciones.adjuntos.quitar", { nombre: a.nombre })} atajo="eliminar" fila>
                  <button
                    type="button"
                    className="shrink-0 rounded text-muted-foreground hover:text-destructive"
                    aria-label={t("notificaciones.adjuntos.quitar", { nombre: a.nombre })}
                    onClick={() => onChange(adjuntos.filter((_, j) => j !== i))}
                  >
                    <X className="size-3.5" />
                  </button>
                </ActionTooltip>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AlertDialog open={rechazados.length > 0} onOpenChange={(o) => !o && setRechazados([])}>
        <AlertDialogContent
          // Dentro de otra ventana autoFocus no alcanza: la de atrás retiene el foco.
          onOpenAutoFocus={() => setTimeout(() => entendido.current?.focus())}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {rechazados.length === 1
                ? t("notificaciones.adjuntos.rechazado")
                : t("notificaciones.adjuntos.rechazados", { n: rechazados.length })}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="flex flex-col gap-3">
                <ul className="flex flex-col gap-1.5">
                  {rechazados.map((r, i) => (
                    <li key={i} className="flex flex-col">
                      <span className="font-medium break-all text-foreground">{r.nombre}</span>
                      <span>
                        {r.maxMB
                          ? t("notificaciones.adjuntos.muyGrande", { mb: r.maxMB })
                          : t("notificaciones.adjuntos.tipoNo")}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs">
                  {t("notificaciones.adjuntos.permitidos", {
                    imagenes: lista(ADJUNTOS_CHAT.imagen.extensiones),
                    mbImagen: ADJUNTOS_CHAT.imagen.maxMB,
                    archivos: lista(ADJUNTOS_CHAT.archivo.extensiones),
                    mbArchivo: ADJUNTOS_CHAT.archivo.maxMB,
                    audios: lista(ADJUNTOS_CHAT.audio.extensiones),
                    mbAudio: ADJUNTOS_CHAT.audio.maxMB,
                  })}
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* Con el foco en "Entendido" al abrir, Enter lo cierra. */}
            <AlertDialogAction ref={entendido} className="gap-1.5">
              {t("notificaciones.adjuntos.entendido")}
              <Kbd className="bg-primary-foreground/15 text-primary-foreground">Enter</Kbd>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
