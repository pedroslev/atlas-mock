"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Megaphone, Minus } from "lucide-react";
import { AdjuntosCampo } from "@/components/notificaciones/adjuntos";
import { textoPlano } from "@/components/notificaciones/aviso-flotante";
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
  editarProgramada,
  enviarNotificacion,
  estaProgramada,
  leerNotificaciones,
  MAX_ASUNTO,
  MAX_MENSAJE,
  notificacionesDelServidor,
  resolverDestinatarios,
  suscribirNotificaciones,
  VIGENCIA_SUGERIDA,
  VIGENCIAS,
  type AdjuntoNotificacion,
  type Criticidad,
  type Notificacion,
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

/** La usa el detalle de una programada, en Enviadas. */
const EVENTO_EDITAR = "atlas-notificacion-editar";
export function editarNotificacion(n: Notificacion) {
  window.dispatchEvent(new CustomEvent(EVENTO_EDITAR, { detail: n }));
}

/** La avisa Hermes cuando entra una interacción: la ventana deja lugar. */
const EVENTO_INTERACCION = "atlas-interaccion-entrante";
export function avisarInteraccionEntrante() {
  window.dispatchEvent(new Event(EVENTO_INTERACCION));
}

// Si hay una notificación a medio escribir, minimizada o a la vista: mientras
// tanto no se edita otra, para no perderla.
let enCurso = false;
const oyentes = new Set<() => void>();
function anotarEnCurso(v: boolean) {
  enCurso = v;
  oyentes.forEach((f) => f());
}
export function useEnvioEnCurso() {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => enCurso,
    () => false
  );
}

// Botón de la barra superior para escribir una notificación, en Olimpo y en
// Hermes. Solo con el permiso Notificar.
// `enHermes`: la atención sigue por detrás, así que la ventana no tapa con fondo
// ni se cierra al tocar afuera, y se minimiza sola cuando entra una interacción.
// MOCK: lo minimizado se pierde al recargar o salir de Hermes.
export function EnviarNotificacion({ enHermes = false }: { enHermes?: boolean }) {
  const t = useT();
  const puede = usePuedeNotificar();
  const [abierto, setAbierto] = useState(false);
  const [minimizada, setMinimizada] = useState(false);
  const [editando, setEditando] = useState<Notificacion | null>(null);
  const hayAlgo = useRef(false);
  const alCambiarContenido = useCallback((v: boolean) => {
    hayAlgo.current = v;
  }, []);

  useEffect(() => {
    const editar = (e: Event) => {
      setEditando((e as CustomEvent<Notificacion>).detail);
      setMinimizada(false);
      setAbierto(true);
    };
    // Sin nada escrito no hay qué guardar: se cierra.
    const interaccion = () => (hayAlgo.current ? setMinimizada(true) : setAbierto(false));
    window.addEventListener(EVENTO_EDITAR, editar);
    if (enHermes) window.addEventListener(EVENTO_INTERACCION, interaccion);
    return () => {
      window.removeEventListener(EVENTO_EDITAR, editar);
      window.removeEventListener(EVENTO_INTERACCION, interaccion);
    };
  }, [enHermes]);

  useEffect(() => {
    anotarEnCurso(abierto && puede);
    return () => anotarEnCurso(false);
  }, [abierto, puede]);

  if (!puede) return null;
  const pendiente = abierto && minimizada;
  const etiqueta = t(pendiente ? "notificaciones.enviar.retomar" : "notificaciones.enviar.boton");
  return (
    <>
      <ActionTooltip label={etiqueta}>
        <button
          type="button"
          onClick={() => {
            if (!abierto) setEditando(null);
            setMinimizada(false);
            setAbierto(true);
          }}
          className="relative flex size-8 items-center justify-center rounded-lg hover:bg-white/10"
          aria-label={etiqueta}
          data-testid="notif-abrir-envio"
        >
          <Megaphone className="size-4.5" />
          {pendiente && (
            <span
              className="absolute top-0.5 right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-header"
              data-testid="notif-pendiente"
            />
          )}
        </button>
      </ActionTooltip>
      <DialogConAviso open={abierto} onOpenChange={setAbierto} modal={!enHermes}>
        {/* Se monta al abrir: cada vez arranca vacía, o con la que se edita. */}
        {abierto && (
          <Formulario
            editando={editando}
            enHermes={enHermes}
            minimizada={minimizada}
            onMinimizar={() => setMinimizada(true)}
            onContenido={alCambiarContenido}
            onEnviada={() => setAbierto(false)}
          />
        )}
      </DialogConAviso>
    </>
  );
}

function Formulario({
  editando,
  enHermes,
  minimizada,
  onMinimizar,
  onContenido,
  onEnviada,
}: {
  /** La programada que se está editando. */
  editando: Notificacion | null;
  enHermes: boolean;
  minimizada: boolean;
  onMinimizar: () => void;
  onContenido: (hay: boolean) => void;
  onEnviada: () => void;
}) {
  const t = useT();
  const [tipo, setTipo] = useState<TipoDestino>(editando?.destino.tipo ?? "personas");
  const [ids, setIds] = useState<string[]>(editando?.destino.ids ?? []);
  const [asunto, setAsunto] = useState(editando?.asunto ?? "");
  const [criticidad, setCriticidad] = useState<Criticidad>(editando?.criticidad ?? "informativa");
  const [mensaje, setMensaje] = useState({
    html: editando?.html ?? "",
    largo: textoPlano(editando?.html ?? "").trim().length,
  });
  const [adjuntos, setAdjuntos] = useState<AdjuntoNotificacion[]>(editando?.adjuntos ?? []);
  const [porMail, setPorMail] = useState(editando?.porMail ?? false);
  const [pideConfirmacion, setPideConfirmacion] = useState(editando?.pideConfirmacion ?? false);
  const [cuando, setCuando] = useState<"ahora" | "programar">(editando ? "programar" : "ahora");
  const [fechaEnvio, setFechaEnvio] = useState(editando ? paraCampo(Date.parse(editando.enviada)) : "");
  // Sin elegir, sigue a la criticidad.
  const [vigenciaElegida, setVigenciaElegida] = useState<Vigencia | null>(
    editando ? (editando.vigencia ?? (editando.vence ? "fecha" : "nunca")) : null
  );
  const [fechaVence, setFechaVence] = useState(
    editando?.vence && (editando.vigencia ?? "fecha") === "fecha" ? paraCampo(Date.parse(editando.vence)) : ""
  );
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

  // Si sale o se cancela mientras se la edita, ya no hay qué guardar.
  const todas = useSyncExternalStore(suscribirNotificaciones, leerNotificaciones, notificacionesDelServidor);
  const yaSalio = !!editando && !todas.some((n) => n.id === editando.id && estaProgramada(n, ahora));

  const hayAlgo = !!editando || ids.length > 0 || !!asunto.trim() || mensaje.largo > 0 || adjuntos.length > 0;
  useEffect(() => {
    onContenido(hayAlgo);
    return () => onContenido(false);
  }, [hayAlgo, onContenido]);

  const opciones = opcionesDe(tipo);
  const personas = resolverDestinatarios(tipo, ids);
  const excedido = mensaje.largo > MAX_MENSAJE;
  const falta = yaSalio
    ? "yaSalio"
    : personas.length === 0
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
    const datos = {
      enviada: sale.toISOString(),
      vence: calcularVencimiento(vigencia, sale, fechaVence),
      vigencia,
      asunto: asunto.trim(),
      html: mensaje.html,
      criticidad,
      adjuntos,
      pideConfirmacion,
      porMail,
      destino: { tipo, ids, nombres: opciones.filter((o) => ids.includes(o.id)).map((o) => o.nombre) },
      destinatarios: personas.map((usuarioId) => ({ usuarioId })),
    };
    if (!editando) enviarNotificacion(datos);
    else if (!editarProgramada(editando.id, datos)) return setAhora(momento);
    const detail: EnvioHecho = { cantidad: personas.length, programada: programada ? sale.toISOString() : undefined };
    window.dispatchEvent(new CustomEvent(EVENTO_ENVIADA, { detail }));
    onEnviada();
  }

  return (
    <DialogContent
      onInteractOutside={(e) => enHermes && e.preventDefault()}
      // Minimizada sigue montada, con lo escrito: Esc no la descarta.
      onEscapeKeyDown={(e) => minimizada && e.preventDefault()}
      className={cn(
        "flex h-[94dvh] flex-col gap-3 sm:max-w-2xl md:max-h-[46rem] md:max-w-5xl",
        minimizada && "hidden"
      )}
      data-testid="notif-envio"
    >
      {enHermes && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute top-2 right-10"
          onClick={onMinimizar}
          aria-label={t("notificaciones.enviar.minimizar")}
          title={t("notificaciones.enviar.minimizar")}
          data-testid="notif-minimizar"
        >
          <Minus />
        </Button>
      )}
      <DialogHeader>
        <DialogTitle>{t(editando ? "notificaciones.enviar.tituloEditar" : "notificaciones.enviar.titulo")}</DialogTitle>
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
              <EditorEnriquecido
                id="notif-mensaje"
                inicial={editando?.html}
                onChange={(html, largo) => setMensaje({ html, largo })} />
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
          {t(
            !programada
              ? "notificaciones.enviar.enviar"
              : editando
                ? "notificaciones.enviar.guardar"
                : "notificaciones.enviar.programarEnvio"
          )}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
