"use client";

import { useState } from "react";
import { Paperclip, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdjuntosChips, MensajeRenderizado } from "@/components/plantillas/mensaje-renderizado";
import { getPlantillasDeGrupo, plantillas, tipoRenderDeCanal, type CanalPlantilla, type Plantilla } from "@/lib/mock-data";
import {
  aTextoPlano,
  datosEjemplo,
  marcadorFaltante,
  quitarArchivos,
  renderizarParaCanal,
  resolverVariables,
  type DatosVariables,
} from "@/lib/plantillas";
import { componerEmail } from "@/lib/componer-email";
import { escaparHtml, sanearCss, sanearHtml } from "@/lib/sanear-email";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Elegir una plantilla de mensajes viéndola: lista con búsqueda (por nombre,
// descripción o contenido) a la izquierda y la vista previa de la marcada a la
// derecha, con los datos del cliente resueltos. Nadie se acuerda el nombre de
// cada plantilla. Lo usan el redactor de mail de Hermes y los nodos del flujo
// (Enviar mensaje y Responder email). Sin datos del cliente, la vista previa
// usa los de ejemplo.
export function DialogoPlantillas({
  canal,
  datos = datosEjemplo,
  open,
  onOpenChange,
  onElegir,
  seleccionadaId,
  grupoId,
}: {
  canal: CanalPlantilla;
  /** Hermes: solo las del grupo de plantillas de la campaña. Sin grupo, el catálogo (nodos del flujo). */
  grupoId?: string;
  datos?: DatosVariables;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onElegir: (plantilla: Plantilla) => void;
  seleccionadaId?: string;
}) {
  const t = useT();
  const [busqueda, setBusqueda] = useState("");
  const [marcadaId, setMarcadaId] = useState<string | undefined>(seleccionadaId);
  const q = busqueda.trim().toLowerCase();
  // Solo las activas del canal.
  const opciones = (grupoId ? getPlantillasDeGrupo(grupoId) : plantillas).filter(
    (p) =>
      p.activa &&
      p.canales.includes(canal) &&
      (!q || `${p.nombre} ${p.descripcion ?? ""} ${aTextoPlano(p.contenido)}`.toLowerCase().includes(q))
  );
  const vista = opciones.find((p) => p.id === marcadaId) ?? opciones[0];

  const elegir = (p: Plantilla) => {
    onElegir(p);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 sm:max-w-4xl" data-testid="dialogo-plantillas">
        <DialogHeader>
          <DialogTitle>{t("plantillas.dialogo.titulo")}</DialogTitle>
          <DialogDescription>{t("plantillas.dialogo.descripcion")}</DialogDescription>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[280px_1fr]">
          <div className="flex min-h-0 flex-col gap-2">
            <div className="relative">
              <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                className="pl-8"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={t("plantillas.selector.buscar")}
                data-testid="dialogo-plantillas-buscar"
              />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto" role="listbox">
              {opciones.length === 0 && (
                <p className="p-2 text-sm text-muted-foreground">{t("plantillas.selector.sinResultados")}</p>
              )}
              {opciones.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={vista?.id === p.id}
                  onClick={() => setMarcadaId(p.id)}
                  onDoubleClick={() => elegir(p)}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
                    vista?.id === p.id && "bg-muted"
                  )}
                  data-testid={`dialogo-plantillas-${p.id}`}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="truncate font-medium">{p.nombre}</span>
                    {p.adjuntos.length > 0 && (
                      <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                        <Paperclip className="size-3" />
                        {p.adjuntos.length}
                      </span>
                    )}
                  </span>
                  {p.descripcion && <span className="line-clamp-2 text-xs text-muted-foreground">{p.descripcion}</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="min-h-0 overflow-y-auto rounded-xl border p-4" data-testid="dialogo-plantillas-vista">
            {vista ? <VistaPlantilla plantilla={vista} canal={canal} datos={datos} /> : null}
          </div>
        </div>
        <DialogFooter>
          <Button atajo="cancelar" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.acciones.cancelar")}
          </Button>
          <Button atajo="confirmar" disabled={!vista} onClick={() => vista && elegir(vista)} data-testid="dialogo-plantillas-usar">
            {t("plantillas.dialogo.usar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Cómo la recibe el cliente: asunto (email), cuerpo y archivos. El HTML de
// email va en un iframe sin permisos y siempre saneado.
function VistaPlantilla({ plantilla, canal, datos }: { plantilla: Plantilla; canal: CanalPlantilla; datos: DatosVariables }) {
  const t = useT();
  const faltante = (clave: string) => marcadorFaltante(clave);
  const html = canal === "email" && plantilla.bodyFormat === "html";
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="font-medium">{plantilla.nombre}</p>
        {plantilla.descripcion && <p className="text-xs text-muted-foreground">{plantilla.descripcion}</p>}
      </div>
      {canal === "email" && plantilla.asunto && (
        <p className="text-sm">
          <span className="text-muted-foreground">{t("plantillas.dialogo.asunto")}: </span>
          {resolverVariables(plantilla.asunto, datos, { faltante }).texto}
        </p>
      )}
      {html ? (
        <iframe
          title={plantilla.nombre}
          sandbox=""
          className="h-[420px] w-full rounded-md border bg-white"
          srcDoc={componerEmail(
            sanearHtml(quitarArchivos(resolverVariables(plantilla.contenido, datos, { transformar: escaparHtml, faltante }).texto)),
            sanearCss(plantilla.cuerpoCss ?? "")
          )}
        />
      ) : (
        <MensajeRenderizado texto={renderizarParaCanal(plantilla, canal, datos).texto} canal={tipoRenderDeCanal(canal)} />
      )}
      {plantilla.adjuntos.length > 0 && <AdjuntosChips adjuntos={plantilla.adjuntos} />}
    </div>
  );
}
