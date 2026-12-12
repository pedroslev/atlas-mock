"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { AdjuntosCampo } from "@/components/notificaciones/adjuntos";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { EditorEnriquecido } from "@/components/notificaciones/editor-enriquecido";
import { ListaSeleccionable, opcionesDeCampanias, type Opcion } from "@/components/asignacion/lista-seleccionable";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { DialogConAviso } from "@/components/layout/aviso-cambios";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { agentes, gruposTrabajo } from "@/lib/mock-data";
import {
  calcularVencimiento,
  CRITICIDADES,
  enviarNotificacion,
  MAX_ASUNTO,
  MAX_MENSAJE,
  resolverDestinatarios,
  VIGENCIA_SUGERIDA,
  VIGENCIAS,
  type AdjuntoNotificacion,
  type Criticidad,
  type TipoDestino,
  type Vigencia,
  usePuedeNotificar,
} from "@/lib/notificaciones";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TIPOS: TipoDestino[] = ["personas", "grupos", "campanias", "todos"];
/** Avisa a la campana que salió una, para mostrar la confirmación flotante. */
export const EVENTO_ENVIADA = "atlas-notificacion-enviada";
export type EnvioHecho = { cantidad: number; programada?: string };

const horaActual = () => Date.now();

/** Fecha y hora local, como la pide el campo de fecha. */
function paraCampo(ms: number) {
  const d = new Date(ms);
  return new Date(ms - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function opcionesDe(tipo: TipoDestino): Opcion[] {
  if (tipo === "personas")
    return agentes.filter((a) => a.habilitado).map((a) => ({ id: a.id, nombre: a.nombre, detalle: a.email }));
  if (tipo === "grupos") return gruposTrabajo.map((g) => ({ id: g.id, nombre: g.nombre }));
  if (tipo === "campanias") return opcionesDeCampanias();
  return [];
}

// Botón de la barra superior para escribir una notificación, en Olimpo y en
// Hermes. Solo con el permiso Notificar.
// `sinBloquear`: en Hermes la atención sigue por detrás, así que la ventana no
// tapa con fondo ni se cierra al tocar afuera.
export function EnviarNotificacion({ sinBloquear = false }: { sinBloquear?: boolean }) {
  const t = useT();
  const puede = usePuedeNotificar();
  const [abierto, setAbierto] = useState(false);
  if (!puede) return null;
  return (
    <>
      <ActionTooltip label={t("notificaciones.enviar.boton")}>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10"
          aria-label={t("notificaciones.enviar.boton")}
          data-testid="notif-abrir-envio"
        >
          <Megaphone className="size-4.5" />
        </button>
      </ActionTooltip>
      <DialogConAviso open={abierto} onOpenChange={setAbierto} modal={!sinBloquear}>
        <Formulario sinBloquear={sinBloquear} onEnviada={() => setAbierto(false)} />
      </DialogConAviso>
    </>
  );
}

function Formulario({ sinBloquear, onEnviada }: { sinBloquear: boolean; onEnviada: () => void }) {
  const t = useT();
  const [tipo, setTipo] = useState<TipoDestino>("personas");
  const [ids, setIds] = useState<string[]>([]);
  const [asunto, setAsunto] = useState("");
  const [criticidad, setCriticidad] = useState<Criticidad>("informativa");
  const [mensaje, setMensaje] = useState({ html: "", largo: 0 });
  const [adjuntos, setAdjuntos] = useState<AdjuntoNotificacion[]>([]);
  const [porMail, setPorMail] = useState(false);
  const [pideConfirmacion, setPideConfirmacion] = useState(false);
  const [cuando, setCuando] = useState<"ahora" | "programar">("ahora");
  const [fechaEnvio, setFechaEnvio] = useState("");
  // Sin elegir, sigue a la criticidad.
  const [vigenciaElegida, setVigenciaElegida] = useState<Vigencia | null>(null);
  const [fechaVence, setFechaVence] = useState("");
  // La hora corre mientras se escribe: una fecha válida puede dejar de serlo.
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 5000);
    return () => clearInterval(reloj);
  }, []);

  const vigencia = vigenciaElegida ?? VIGENCIA_SUGERIDA[criticidad];
  const programada = cuando === "programar";
  const salida = programada ? Date.parse(fechaEnvio) : ahora;
  const errorDeFechas = (momento: number) => {
    if (programada && !fechaEnvio) return "faltaFecha";
    if (programada && Date.parse(fechaEnvio) <= momento) return "fechaPasada";
    if (vigencia === "fecha" && !fechaVence) return "faltaVence";
    if (vigencia === "fecha" && Date.parse(fechaVence) <= (programada ? Date.parse(fechaEnvio) : momento))
      return "venceAntes";
    return null;
  };
  const errorFechas = errorDeFechas(ahora);

  const opciones = opcionesDe(tipo);
  const personas = resolverDestinatarios(tipo, ids);
  const excedido = mensaje.largo > MAX_MENSAJE;
  const falta =
    personas.length === 0
      ? ids.length > 0
        ? "sinHabilitados"
        : "faltaDestino"
      : !asunto.trim()
        ? "faltaAsunto"
        : mensaje.largo === 0
          ? "faltaMensaje"
          : excedido
            ? "muyLargo"
            : errorFechas;

  function enviar() {
    const momento = horaActual();
    if (errorDeFechas(momento)) return setAhora(momento);
    const sale = new Date(programada ? fechaEnvio : momento);
    enviarNotificacion({
      enviada: sale.toISOString(),
      vence: calcularVencimiento(vigencia, sale, fechaVence),
      asunto: asunto.trim(),
      html: mensaje.html,
      criticidad,
      adjuntos,
      pideConfirmacion,
      porMail,
      destino: { tipo, nombres: opciones.filter((o) => ids.includes(o.id)).map((o) => o.nombre) },
      destinatarios: personas.map((usuarioId) => ({ usuarioId })),
    });
    const detail: EnvioHecho = { cantidad: personas.length, programada: programada ? sale.toISOString() : undefined };
    window.dispatchEvent(new CustomEvent(EVENTO_ENVIADA, { detail }));
    onEnviada();
  }

  return (
    <DialogContent
      onInteractOutside={(e) => sinBloquear && e.preventDefault()}
      className="flex h-[94dvh] flex-col gap-3 sm:max-w-2xl md:max-h-[46rem] md:max-w-5xl" data-testid="notif-envio">
      <DialogHeader>
        <DialogTitle>{t("notificaciones.enviar.titulo")}</DialogTitle>
        <DialogDescription className="max-sm:sr-only">{t("notificaciones.enviar.descripcion")}</DialogDescription>
      </DialogHeader>

      {/* Todo a la vista sin desplazar: a quién y qué dice, lado a lado, y abajo
          cuándo y cómo. Lo que sobra o falta de alto lo absorben la lista y el
          mensaje. En pantallas angostas va todo uno debajo del otro. */}
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-1 pb-1">
        <div className="flex min-h-[30rem] max-[480px]:min-h-[38rem] flex-1 flex-col gap-x-6 gap-y-3 md:grid md:min-h-64 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[minmax(0,1fr)]">
          <section className="flex min-h-0 min-w-0 flex-1 flex-col" data-testid="notif-a-quien">
            <div className="flex min-h-0 flex-1 flex-col gap-1.5">
              <Label htmlFor="notif-destino">{t("notificaciones.enviar.para")}</Label>
              <Select
                value={tipo}
                onValueChange={(v) => {
                  setTipo(v as TipoDestino);
                  setIds([]);
                }}
              >
                <SelectTrigger id="notif-destino" className="w-full" data-testid="notif-destino">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS.map((x) => (
                    <SelectItem key={x} value={x}>
                      {t(`notificaciones.destino.${x}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {tipo !== "todos" && (
                <ListaSeleccionable
                  llenar
                  key={tipo}
                  opciones={opciones}
                  elegidos={ids}
                  onChange={setIds}
                  placeholder={t(`notificaciones.enviar.buscar.${tipo}`)}
                  vacio={t("notificaciones.enviar.sinResultados")}
                />
              )}
              {personas.length > 0 && (
                <p className="text-xs text-muted-foreground" data-testid="notif-alcance">
                  {personas.length === 1
                    ? t("notificaciones.enviar.alcanceUna")
                    : t("notificaciones.enviar.alcance", { n: personas.length })}
                </p>
              )}
            </div>
          </section>

          <section className="flex min-h-0 min-w-0 flex-[1.6] flex-col gap-3 md:border-l md:pl-6" data-testid="notif-que">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="notif-asunto">{t("notificaciones.enviar.asunto")}</Label>
              <Input
                id="notif-asunto"
                value={asunto}
                maxLength={MAX_ASUNTO}
                onChange={(e) => setAsunto(e.target.value)}
                data-testid="notif-asunto"
              />
            </div>

            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1.5 text-sm font-medium">
                {t("notificaciones.enviar.criticidad")}
                <span className="ml-2 text-xs font-normal text-muted-foreground" data-testid="notif-criticidad-ayuda">
                  {t(`notificaciones.criticidad.${criticidad}.ayuda`)}
                </span>
              </legend>
              <div className="grid grid-cols-3 gap-2" role="radiogroup">
                {CRITICIDADES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={criticidad === c}
                    onClick={() => setCriticidad(c)}
                    className={cn(
                      "flex min-w-0 items-center gap-1 rounded-lg border px-1 py-1.5 text-left text-xs max-sm:[&_svg]:size-3.5 font-medium transition-colors hover:bg-muted sm:gap-2 sm:px-2.5 sm:text-sm",
                      criticidad === c && "border-primary bg-accent hover:bg-accent"
                    )}
                    data-testid={`notif-criticidad-${c}`}
                  >
                    <IconoCriticidad criticidad={c} />
                    {t(`notificaciones.criticidad.${c}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="flex min-h-0 flex-1 flex-col gap-1.5">
              <span className="text-sm font-medium">{t("notificaciones.enviar.mensaje")}</span>
              <EditorEnriquecido id="notif-mensaje" onChange={(html, largo) => setMensaje({ html, largo })} />
            </div>

            <AdjuntosCampo
              adjuntos={adjuntos}
              onChange={setAdjuntos}
              contador={
                <span className={cn("text-xs text-muted-foreground tabular-nums", excedido && "text-destructive")}>
                  {mensaje.largo} / {MAX_MENSAJE}
                </span>
              }
            />
          </section>
        </div>

        {/* Cuándo sale y cómo llega: una franja aparte, siempre a la vista. */}
        <section
          className="grid shrink-0 gap-x-5 gap-y-3 grid-cols-2 border-t pt-3 lg:grid-cols-4"
          data-testid="notif-como"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="notif-cuando">{t("notificaciones.enviar.cuando")}</Label>
            <Select value={cuando} onValueChange={(v) => setCuando(v as typeof cuando)}>
              <SelectTrigger id="notif-cuando" className="w-full" data-testid="notif-cuando">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ahora">{t("notificaciones.enviar.ahora")}</SelectItem>
                <SelectItem value="programar">{t("notificaciones.enviar.programar")}</SelectItem>
              </SelectContent>
            </Select>
            {programada && (
              <Input
                type="datetime-local"
                value={fechaEnvio}
                min={paraCampo(ahora)}
                onChange={(e) => setFechaEnvio(e.target.value)}
                aria-label={t("notificaciones.enviar.fechaEnvio")}
                aria-invalid={errorFechas === "fechaPasada" || undefined}
                data-testid="notif-fecha-envio"
              />
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="notif-vigencia">{t("notificaciones.enviar.vigencia")}</Label>
            <Select value={vigencia} onValueChange={(v) => setVigenciaElegida(v as Vigencia)}>
              <SelectTrigger id="notif-vigencia" className="w-full" data-testid="notif-vigencia">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VIGENCIAS.map((v) => (
                  <SelectItem key={v} value={v}>
                    {t(`notificaciones.vigencia.${v}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {vigencia === "fecha" && (
              <Input
                type="datetime-local"
                value={fechaVence}
                min={paraCampo(Number.isNaN(salida) ? ahora : salida)}
                onChange={(e) => setFechaVence(e.target.value)}
                aria-label={t("notificaciones.enviar.fechaVence")}
                aria-invalid={errorFechas === "venceAntes" || undefined}
                data-testid="notif-fecha-vence"
              />
            )}
            {vigencia !== "fecha" && (
              <p className="text-xs text-muted-foreground max-sm:hidden">
                {t(vigencia === "nunca" ? "notificaciones.enviar.vigenciaNunca" : "notificaciones.enviar.vigenciaAyuda")}
              </p>
            )}
          </div>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox
              className="mt-0.5"
              checked={pideConfirmacion || criticidad === "critica"}
              disabled={criticidad === "critica"}
              onCheckedChange={(v) => setPideConfirmacion(v === true)}
              data-testid="notif-confirmacion"
            />
            <span className="flex flex-col">
              {t("notificaciones.enviar.confirmacion")}
              <span className="text-xs text-muted-foreground max-sm:hidden">{t(
                  criticidad === "critica"
                    ? "notificaciones.enviar.confirmacionCritica"
                    : "notificaciones.enviar.confirmacionAyuda"
                )}</span>
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox
              className="mt-0.5"
              checked={porMail}
              onCheckedChange={(v) => setPorMail(v === true)}
              data-testid="notif-mail"
            />
            <span className="flex flex-col">
              {t("notificaciones.enviar.mail")}
              <span className="text-xs text-muted-foreground max-sm:hidden">{t("notificaciones.enviar.mailAyuda")}</span>
            </span>
          </label>
        </section>
      </div>

      <DialogFooter className="flex-row items-center justify-end">
        {falta && (
          <span className="mr-auto text-xs text-muted-foreground" data-no-vigilar>
            {t(`notificaciones.enviar.${falta}`, { n: MAX_MENSAJE })}
          </span>
        )}
        <DialogClose asChild>
          <Button variant="outline">{t("common.acciones.cancelar")}</Button>
        </DialogClose>
        <Button disabled={falta !== null} onClick={enviar} data-testid="notif-enviar">
          {t(programada ? "notificaciones.enviar.programarEnvio" : "notificaciones.enviar.enviar")}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
