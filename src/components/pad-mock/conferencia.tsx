"use client";

import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowRightLeft,
  Forward,
  Headset,
  Hash,
  LogOut,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Undo2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";
import { ESTADOS_DIRECTORIO } from "@/lib/pad-mock/data";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useNow, formatDuration } from "@/lib/pad-mock/use-now";
import type { ConferenceParams, TransferParams } from "@/lib/mock-data";
import {
  destinosConferencia,
  llegaParaAceptar,
  motivoNoTransferir,
  respuestasConsultaMock,
  type MotivoTransferencia,
  type DestinoConferencia,
  type TipoDestino,
} from "@/lib/pad-mock/conferencia-data";

// ATLAS-1639 (propuesta, sin acordar con Pedro): conferencia en Hermes.
//
// Un solo botón, "Agregar participante" (en la barra de controles, Ctrl/Cmd+Shift+P). El asesor elige
// a quién y cómo: "Consultar" (Enter, por defecto) o "Agregar sin consultar"
// (Ctrl/Cmd+Enter, si la campaña lo permite y no es un número externo).
//
// Voz (llamada, interna, webcall, videollamada):
// - Consultar: el cliente pasa a espera (la misma espera de la barra) y el
//   asesor habla a solas con el tercero. Termina en Unir, Transferir o Volver
//   con el cliente. Mientras, puede alternar entre el cliente y el tercero.
//   Si el tercero no atiende, solo queda Volver con el cliente.
// - Directo: el tercero suena y entra cuando atiende; el cliente sigue con el
//   asesor. Si no atiende, el intento se cancela con un aviso.
//
// Digital (chat): la consulta es una conversación a solas al costado; el
// tercero ve el historial y el cliente no se entera. Termina en Sumar a la
// conversación, Transferir o Cerrar consulta. Directo: el tercero entra y el
// cliente lo ve.
//
// Durante la conferencia: lista de participantes con su tiempo, sacar a
// cualquiera, Retirarme (si la campaña lo permite y no deja al cliente solo
// con un número externo) y, con el botón de siempre, cortar para todos.
//
// La barra punteada de abajo ("Simular conferencia") existe solo para probar
// el mock: que el tercero atienda, no atienda o responda.

export type MedioConferencia = "voz" | "digital";
export type FormaSuma = "consulta" | "directo";
/** Con qué botón se abrió el modal: decide la salida resaltada de la consulta
 *  y qué hace "sin consultar". */
export type ModoModal = "agregar" | "transferir";

type Tercero = { destino: DestinoConferencia; estado: "llamando" | "conectado"; desde: number };
type MensajeConsulta = { de: "vos" | "tercero"; texto: string };
type Consulta = {
  destino: DestinoConferencia;
  estado: "llamando" | "hablando" | "noAtendio";
  desde: number;
  /** Voz: el asesor volvió a hablar con el cliente (el tercero queda en espera). */
  conCliente: boolean;
  mensajes: MensajeConsulta[];
  /** Para qué se abrió: la salida que queda resaltada. */
  objetivo: ModoModal;
};

const ICONO_TIPO: Record<TipoDestino, typeof UserRound> = {
  agente: Headset,
  supervisor: ShieldCheck,
  cola: Users,
  numero: Hash,
};

export function useConferencia({
  cfg,
  tcfg,
  medio,
  enEspera,
  onToggleEspera,
  onFinalizar,
}: {
  cfg: ConferenceParams;
  tcfg: TransferParams;
  medio: MedioConferencia;
  enEspera: boolean;
  onToggleEspera: () => void;
  onFinalizar?: () => void;
}) {
  const t = useT();
  const [terceros, setTerceros] = useState<Tercero[]>([]);
  const [consulta, setConsulta] = useState<Consulta | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [modo, setModo] = useState<ModoModal>("agregar");

  function abrir(m: ModoModal) {
    setModo(m);
    setDialogAbierto(true);
  }
  const [respuestas, setRespuestas] = useState(0);

  // Cliente y asesor + terceros (y el de la consulta, que ocupa lugar).
  const ocupados = 2 + terceros.length + (consulta ? 1 : 0);

  function ponerEnEspera(v: boolean) {
    if (medio !== "voz") return;
    if (v !== enEspera) onToggleEspera();
  }

  function sumar(destino: DestinoConferencia, forma: FormaSuma) {
    setDialogAbierto(false);
    setAviso(null);
    if (forma === "consulta") {
      setConsulta({ destino, estado: "llamando", desde: Date.now(), conCliente: false, mensajes: [], objetivo: modo });
      ponerEnEspera(true);
      return;
    }
    if (modo === "transferir") {
      // Transferencia sin consultar (ciega): el cliente pasa al destino y el
      // asesor sale a tipificar su tramo.
      setTerceros([]);
      ponerEnEspera(false);
      setAviso(
        llegaParaAceptar(destino)
          ? t("conferencia.hermes.transferidoParaAceptar", { nombre: destino.nombre })
          : t("conferencia.hermes.transferirConfirma", { nombre: destino.nombre })
      );
      onFinalizar?.();
      return;
    }
    if (medio === "voz") {
      setTerceros((cur) => [...cur, { destino, estado: "llamando", desde: Date.now() }]);
    } else {
      setTerceros((cur) => [...cur, { destino, estado: "conectado", desde: Date.now() }]);
      setAviso(t("conferencia.hermes.sumado", { nombre: destino.nombre }));
    }
  }

  function simularAtiende() {
    if (consulta?.estado === "llamando") {
      setConsulta({ ...consulta, estado: "hablando", desde: Date.now() });
      return;
    }
    setTerceros((cur) => {
      const i = cur.findIndex((x) => x.estado === "llamando");
      if (i === -1) return cur;
      const next = [...cur];
      next[i] = { ...next[i], estado: "conectado", desde: Date.now() };
      return next;
    });
  }

  function simularNoAtiende() {
    if (consulta?.estado === "llamando") {
      setConsulta({ ...consulta, estado: "noAtendio" });
      return;
    }
    const pendiente = terceros.find((x) => x.estado === "llamando");
    if (!pendiente) return;
    setTerceros((cur) => cur.filter((x) => x !== pendiente));
    setAviso(t("conferencia.hermes.directoNoAtendio", { nombre: pendiente.destino.nombre }));
  }

  function simularResponde() {
    if (!consulta || consulta.estado !== "hablando") return;
    const texto = respuestasConsultaMock[respuestas % respuestasConsultaMock.length];
    setRespuestas((n) => n + 1);
    setConsulta({ ...consulta, mensajes: [...consulta.mensajes, { de: "tercero", texto }] });
  }

  function enviarConsulta(texto: string) {
    if (!consulta || !texto.trim()) return;
    setConsulta({ ...consulta, mensajes: [...consulta.mensajes, { de: "vos", texto: texto.trim() }] });
  }

  function alternar() {
    if (!consulta || consulta.estado !== "hablando") return;
    const conCliente = !consulta.conCliente;
    setConsulta({ ...consulta, conCliente });
    ponerEnEspera(!conCliente);
  }

  function unir() {
    if (!consulta) return;
    setTerceros((cur) => [...cur, { destino: consulta.destino, estado: "conectado", desde: Date.now() }]);
    if (medio === "digital") setAviso(t("conferencia.hermes.sumado", { nombre: consulta.destino.nombre }));
    setConsulta(null);
    ponerEnEspera(false);
  }

  function transferir() {
    if (!consulta) return;
    const nombre = consulta.destino.nombre;
    setConsulta(null);
    setTerceros([]);
    ponerEnEspera(false);
    setAviso(t("conferencia.hermes.transferirConfirma", { nombre }));
    onFinalizar?.();
  }

  function volverConCliente() {
    setConsulta(null);
    ponerEnEspera(false);
  }

  function sacar(tercero: Tercero) {
    setTerceros((cur) => cur.filter((x) => x !== tercero));
    setAviso(
      medio === "digital"
        ? t("conferencia.hermes.salio", { nombre: tercero.destino.nombre })
        : t("conferencia.hermes.sacado", { nombre: tercero.destino.nombre })
    );
  }

  const conectados = terceros.filter((x) => x.estado === "conectado");
  const soloExternos = conectados.length > 0 && conectados.every((x) => x.destino.tipo === "numero");
  const motivoNoRetirarse = !cfg.permitirRetirarse
    ? t("conferencia.hermes.retirarmeNoCampania")
    : !tcfg.enabled
      ? t("conferencia.hermes.retirarmeNoTransferencia")
      : soloExternos
      ? t("conferencia.hermes.retirarmeNoExterno")
      : undefined;

  function retirarme() {
    if (motivoNoRetirarse || conectados.length === 0) return;
    setTerceros([]);
    setAviso(t("conferencia.hermes.retirado"));
    onFinalizar?.();
  }

  const motivoNoSumar = consulta
    ? t("conferencia.hermes.sumarDeshabilitadoConsulta")
    : ocupados >= cfg.maxParticipantes
      ? t("conferencia.hermes.sumarDeshabilitadoMax")
      : undefined;
  const motivoNoTransferirBoton = consulta ? t("conferencia.hermes.transferirDeshabilitadoConsulta") : undefined;

  return {
    cfg,
    tcfg,
    medio,
    modo,
    abrir,
    motivoNoTransferirBoton,
    terceros,
    consulta,
    aviso,
    setAviso,
    dialogAbierto,
    setDialogAbierto,
    ocupados,
    motivoNoSumar,
    motivoNoRetirarse,
    sumar,
    simularAtiende,
    simularNoAtiende,
    simularResponde,
    enviarConsulta,
    alternar,
    unir,
    transferir,
    volverConCliente,
    sacar,
    retirarme,
  };
}

export type ConferenciaState = ReturnType<typeof useConferencia>;

// ---------------------------------------------------------------------------
// Modal "Agregar participante"
// ---------------------------------------------------------------------------
//
// Pensado para usarse con el teclado:
// - Se abre con Ctrl/Cmd+Shift+P (desde la barra de controles) y el foco
//   queda en el buscador.
// - ↑ ↓ eligen; Enter consulta; Ctrl/Cmd+Enter agrega sin consultar (solo si
//   la campaña lo permite y no es un número externo); Esc cierra.
// - Si lo escrito es un número (y la campaña permite números externos en
//   voz), aparece primero "Llamar al <número>".
//
// Estados: cada asesor y supervisor muestra su estado en un chip, y la lista
// se ordena por estado (definición de Omnipad de Manuel Klurfan, "Estado del
// agente destino al transferir"). La regla de quién se puede elegir es la
// misma para Transferir y Agregar participante: ver motivoNoTransferir en
// conferencia-data.ts. Lo que no se puede elegir se ve grisado, con el motivo.
//
// Las dos formas son dos botones, no una elección aparte: "Agregar sin
// consultar" solo aparece cuando se puede usar.

export function SumarAlguienDialog({ conf }: { conf: ConferenciaState }) {
  const t = useT();
  const isMac = useIsMac();
  const mod = isMac ? "⌘" : "Ctrl";
  const { cfg, medio, modo } = conf;
  const transferir = modo === "transferir";
  const [busqueda, setBusqueda] = useState("");
  const [indice, setIndice] = useState(0);

  const yaEstan = new Set(conf.terceros.map((x) => x.destino.id));
  const q = busqueda.trim().toLowerCase();
  const digitos = busqueda.replace(/\D/g, "");
  const permiteNumero = cfg.destinos.numeroExterno && medio === "voz";
  const esNumero = permiteNumero && digitos.length >= 6 && /^[\d+\s()-]+$/.test(busqueda.trim());

  // Lista plana y en orden, para moverse con las flechas.
  const opciones = useMemo(() => {
    const lista = destinosConferencia(cfg).filter(
      (d) => !yaEstan.has(d.id) && (!q || d.nombre.toLowerCase().includes(q))
    );
    const numero: DestinoConferencia[] = esNumero
      ? [{ id: `num-${digitos}`, nombre: busqueda.trim(), tipo: "numero" }]
      : [];
    return [...numero, ...lista];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg, q, esNumero, digitos, conf.terceros]);

  const elegido = opciones[Math.min(indice, opciones.length - 1)];
  const formas = transferir ? conf.tcfg.formas : cfg.formas;
  const directoPermitido = formas === "consultaODirecto" && elegido?.tipo !== "numero";

  // Transferir: regla de estado del destino (motivoNoTransferir). Agregar
  // participante: solo un aviso, como en la definición de Omnipad.
  const textoMotivo = (m: MotivoTransferencia) =>
    m.clave === "atencionForzada"
      ? t("conferencia.hermes.motivo.atencionForzada", { campania: m.campania })
      : m.clave === "estadoNoPermite"
        ? t("conferencia.hermes.motivo.estadoNoPermite", { estado: m.estado })
        : t("conferencia.hermes.motivo.consultaSoloDisponible");
  const bloqueoConsulta = elegido ? motivoNoTransferir(elegido, "consulta") : undefined;
  const bloqueoDirecto = elegido ? motivoNoTransferir(elegido, "directo") : undefined;
  const puedeConsultar = !!elegido && !bloqueoConsulta;
  const puedeDirecto = !!elegido && directoPermitido && !bloqueoDirecto;

  // Si no se puede de ninguna forma, el motivo de "sin consultar" (el más
  // amplio); si solo falla la consulta, que para consultar tiene que estar
  // Disponible (y, si la campaña lo permite, que puede ir sin consultar).
  const alerta = bloqueoDirecto
    ? textoMotivo(bloqueoDirecto)
    : bloqueoConsulta
      ? directoPermitido
        ? textoMotivo(bloqueoConsulta)
        : t("conferencia.hermes.motivo.consultaSoloDisponibleSinDirecto")
      : null;

  function cerrar(open: boolean) {
    conf.setDialogAbierto(open);
    if (!open) {
      setBusqueda("");
      setIndice(0);
    }
  }

  function confirmar(forma: FormaSuma) {
    if (!elegido) return;
    if (forma === "directo" && !puedeDirecto) return;
    if (forma === "consulta" && !puedeConsultar) return;
    conf.sumar(elegido, forma);
    setBusqueda("");
    setIndice(0);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndice((i) => Math.min(i + 1, Math.max(0, opciones.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndice((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      confirmar(e.ctrlKey || e.metaKey ? "directo" : "consulta");
    }
  }

  let grupoAnterior: TipoDestino | null = null;
  const tituloGrupo: Record<TipoDestino, string> = {
    numero: t("conferencia.hermes.grupo.numero"),
    agente: t("conferencia.hermes.grupo.agentes"),
    supervisor: t("conferencia.hermes.grupo.supervisores"),
    cola: t("conferencia.hermes.grupo.colas"),
  };

  return (
    <Dialog open={conf.dialogAbierto} onOpenChange={cerrar}>
      <DialogContent className="gap-3 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {transferir ? t("conferencia.hermes.transferirTitulo") : t("conferencia.hermes.dialogTitulo")}
          </DialogTitle>
          <DialogDescription>
            {permiteNumero ? t("conferencia.hermes.dialogDesc") : t("conferencia.hermes.dialogDescSinNumero")}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setIndice(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t("conferencia.hermes.buscar")}
            className="pl-8"
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls="agregar-participante-lista"
            aria-activedescendant={elegido ? `ap-${elegido.id}` : undefined}
          />
        </div>

        <div id="agregar-participante-lista" role="listbox" className="flex max-h-64 flex-col overflow-y-auto pr-1">
          {opciones.length === 0 && (
            <p className="px-1 py-4 text-center text-sm text-muted-foreground">{t("conferencia.hermes.sinResultados")}</p>
          )}
          {opciones.map((d, i) => {
            const cabecera = d.tipo !== grupoAnterior ? tituloGrupo[d.tipo] : null;
            grupoAnterior = d.tipo;
            const Icono = ICONO_TIPO[d.tipo];
            const sel = elegido?.id === d.id;
            const est = d.estadoId ? ESTADOS_DIRECTORIO[d.estadoId] : undefined;
            // Grisado si no se lo puede elegir de ninguna forma.
            const noTransferible =
              !!motivoNoTransferir(d, "consulta") &&
              (!!motivoNoTransferir(d, "directo") || formas === "consulta" || d.tipo === "numero");
            return (
              <div key={d.id}>
                {cabecera && <p className="px-1 pt-2 pb-1 text-xs font-medium text-muted-foreground">{cabecera}</p>}
                <button
                  id={`ap-${d.id}`}
                  type="button"
                  role="option"
                  aria-selected={sel}
                  tabIndex={-1}
                  onClick={() => setIndice(i)}
                  onDoubleClick={() => {
                    setIndice(i);
                    if (!transferir || !motivoNoTransferir(d, "consulta")) conf.sumar(d, "consulta");
                  }}
                  ref={(el) => {
                    if (sel) el?.scrollIntoView({ block: "nearest" });
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors",
                    sel ? "bg-primary/10 ring-1 ring-primary/40" : "hover:bg-muted/60",
                    noTransferible && "text-muted-foreground"
                  )}
                >
                  <Icono className="size-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">
                    {d.tipo === "numero" ? t("conferencia.hermes.llamarNumero", { numero: d.nombre }) : d.nombre}
                  </span>
                  {est && (
                    <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn("size-2 rounded-full", est.dotClass)} />
                      {est.nombre}
                    </span>
                  )}
                  {d.tipo === "cola" && (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {t("conferencia.hermes.esperaEnCola", { n: d.enEspera ?? 0 })}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {alerta && (
          <p className="rounded-md bg-warning/15 px-2.5 py-1.5 text-xs text-[color-mix(in_oklab,var(--warning),black_45%)] dark:text-warning">
            {alerta}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> {t("conferencia.hermes.atajoElegir")}
          </span>
          <span className="flex items-center gap-1">
            <Kbd>Enter</Kbd> {t("conferencia.hermes.atajoConsultar")}
          </span>
          {directoPermitido && (
            <span className="flex items-center gap-1">
              <KbdGroup>
                <Kbd>{mod}</Kbd>
                <Kbd>Enter</Kbd>
              </KbdGroup>{" "}
              {transferir ? t("conferencia.hermes.atajoTransferirDirecto") : t("conferencia.hermes.atajoDirecto")}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Kbd>Esc</Kbd> {t("conferencia.hermes.atajoCerrar")}
          </span>
        </div>

        <DialogFooter>
          {directoPermitido && (
            <Button variant="outline" disabled={!puedeDirecto} onClick={() => confirmar("directo")}>
              {transferir ? t("conferencia.hermes.transferirDirecto") : t("conferencia.hermes.confirmarDirecto")}
            </Button>
          )}
          <Button disabled={!puedeConsultar} onClick={() => confirmar("consulta")}>
            {t("conferencia.hermes.confirmarConsultar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Panel de consulta y conferencia (arriba de la barra de controles)
// ---------------------------------------------------------------------------

function Fila({
  icono: Icono,
  nombre,
  estado,
  desde,
  now,
  tono = "neutral",
  accion,
}: {
  icono: typeof UserRound;
  nombre: string;
  estado: string;
  desde?: number;
  now: number;
  tono?: "neutral" | "warning" | "success" | "destructive" | "info";
  accion?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icono className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate font-medium">{nombre}</span>
      <Badge variant={tono} className="shrink-0">
        {estado}
      </Badge>
      {desde !== undefined && (
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {formatDuration(Math.max(0, Math.floor((now - desde) / 1000)))}
        </span>
      )}
      {accion && <span className="ml-auto">{accion}</span>}
    </div>
  );
}

export function ConferenciaPanel({
  conf,
  nombreCliente,
  finalizada,
}: {
  conf: ConferenciaState;
  nombreCliente: string;
  finalizada: boolean;
}) {
  const t = useT();
  const { consulta, terceros, medio, cfg } = conf;
  const activo = !finalizada && (!!consulta || terceros.length > 0);
  const now = useNow(activo);
  const [texto, setTexto] = useState("");

  if (!activo && !conf.aviso) return null;

  const pendienteDirecto = terceros.some((x) => x.estado === "llamando");
  const IconoCliente = medio === "voz" ? UserRound : MessageSquare;

  return (
    <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-muted/30 px-4 py-2.5">
      {conf.aviso && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex-1">{conf.aviso}</span>
          <button
            type="button"
            aria-label={t("conferencia.hermes.cancelar")}
            onClick={() => conf.setAviso(null)}
            className="rounded p-0.5 hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {activo && consulta && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            {consulta.objetivo === "transferir"
              ? t("conferencia.hermes.consultaTransferirTitulo", { nombre: consulta.destino.nombre })
              : t("conferencia.hermes.consultaTitulo", { nombre: consulta.destino.nombre })}
          </p>
          <Fila
            icono={IconoCliente}
            nombre={nombreCliente}
            estado={
              medio === "digital"
                ? t("conferencia.hermes.clienteSigue")
                : consulta.conCliente
                  ? t("conferencia.hermes.conVos")
                  : t("conferencia.hermes.clienteEnEspera")
            }
            tono={medio === "voz" && !consulta.conCliente ? "warning" : "neutral"}
            now={now}
          />
          <Fila
            icono={ICONO_TIPO[consulta.destino.tipo]}
            nombre={consulta.destino.nombre}
            estado={
              consulta.estado === "llamando"
                ? medio === "voz"
                  ? t("conferencia.hermes.llamando")
                  : t("conferencia.hermes.esperando")
                : consulta.estado === "noAtendio"
                  ? medio === "voz"
                    ? t("conferencia.hermes.noAtendio")
                    : t("conferencia.hermes.rechazo")
                  : medio === "voz"
                    ? consulta.conCliente
                      ? t("conferencia.hermes.clienteEnEspera")
                      : t("conferencia.hermes.hablando")
                    : t("conferencia.hermes.enLinea")
            }
            tono={consulta.estado === "noAtendio" ? "destructive" : consulta.estado === "hablando" ? "success" : "info"}
            desde={consulta.estado === "hablando" ? consulta.desde : undefined}
            now={now}
          />

          {medio === "digital" && consulta.estado === "hablando" && (
            <div className="flex flex-col gap-1.5 rounded-md border border-border bg-background p-2">
              <div className="flex max-h-28 flex-col gap-1 overflow-y-auto">
                {consulta.mensajes.map((m, i) => (
                  <p
                    key={i}
                    className={cn(
                      "w-fit max-w-[85%] rounded-md px-2 py-1 text-xs",
                      m.de === "vos" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"
                    )}
                  >
                    {m.texto}
                  </p>
                ))}
              </div>
              <form
                className="flex items-center gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  conf.enviarConsulta(texto);
                  setTexto("");
                }}
              >
                <Input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder={t("conferencia.hermes.chatConsultaPlaceholder", { nombre: consulta.destino.nombre })}
                  className="h-8 text-xs"
                />
                <Button type="submit" size="sm" variant="outline" disabled={!texto.trim()} aria-label={t("conferencia.hermes.enviar")}>
                  <Send className="size-3.5" />
                </Button>
              </form>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {consulta.estado === "hablando" && (
              <>
                {medio === "voz" && (
                  <Button size="sm" variant="outline" onClick={conf.alternar}>
                    <ArrowRightLeft className="size-3.5" />
                    {consulta.conCliente ? t("conferencia.hermes.hablarConTercero") : t("conferencia.hermes.hablarConCliente")}
                  </Button>
                )}
                {/* Las tres salidas siempre; la del botón con el que se abrió
                    queda resaltada y primero. */}
                {(consulta.objetivo === "transferir" ? ["transferir", "unir"] : ["unir", "transferir"]).map((salida, i) =>
                  salida === "unir" ? (
                    <Button key="unir" size="sm" variant={i === 0 ? "default" : "outline"} onClick={conf.unir}>
                      <Users className="size-3.5" />
                      {medio === "voz" ? t("conferencia.hermes.unir") : t("conferencia.hermes.unirDigital")}
                    </Button>
                  ) : conf.tcfg.enabled ? (
                    <Button key="transferir" size="sm" variant={i === 0 ? "default" : "outline"} onClick={conf.transferir}>
                      <Forward className="size-3.5" />
                      {t("conferencia.hermes.transferir")}
                    </Button>
                  ) : null
                )}
              </>
            )}
            <Button size="sm" variant="ghost" onClick={conf.volverConCliente}>
              <Undo2 className="size-3.5" />
              {medio === "voz" ? t("conferencia.hermes.volverCliente") : t("conferencia.hermes.cerrarConsulta")}
            </Button>
          </div>
        </div>
      )}

      {activo && !consulta && terceros.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            {t("conferencia.hermes.conferenciaTitulo")} ·{" "}
            {t("conferencia.hermes.participantes", { n: conf.ocupados, max: cfg.maxParticipantes })}
          </p>
          <Fila icono={Headset} nombre={t("conferencia.hermes.tu")} estado={t("conferencia.hermes.enLinea")} tono="success" now={now} />
          <Fila icono={IconoCliente} nombre={nombreCliente} estado={t("conferencia.hermes.cliente")} now={now} />
          {terceros.map((x) => (
            <Fila
              key={x.destino.id}
              icono={ICONO_TIPO[x.destino.tipo]}
              nombre={x.destino.nombre}
              estado={x.estado === "llamando" ? t("conferencia.hermes.llamando") : t("conferencia.hermes.enLinea")}
              tono={x.estado === "llamando" ? "info" : "success"}
              desde={x.estado === "conectado" ? x.desde : undefined}
              now={now}
              accion={
                <ActionTooltip label={t("conferencia.hermes.sacar")}>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7"
                    aria-label={t("conferencia.hermes.sacar")}
                    onClick={() => conf.sacar(x)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </ActionTooltip>
              }
            />
          ))}
          <div className="flex items-center gap-2">
            <ActionTooltip label={conf.motivoNoRetirarse ?? t("conferencia.hermes.retirarmeDesc")}>
              <span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!!conf.motivoNoRetirarse || !terceros.some((x) => x.estado === "conectado")}
                  onClick={conf.retirarme}
                >
                  <LogOut className="size-3.5" />
                  {t("conferencia.hermes.retirarme")}
                </Button>
              </span>
            </ActionTooltip>
          </div>
        </div>
      )}

      {/* Solo para probar el mock: lo que haría el tercero. No es parte de la
          pantalla. */}
      {activo && (consulta?.estado === "llamando" || pendienteDirecto || (medio === "digital" && consulta?.estado === "hablando")) && (
        <div className="flex items-center gap-3 border-t border-dashed border-border pt-1.5 text-xs text-muted-foreground">
          {t("conferencia.simular.titulo")}
          {(consulta?.estado === "llamando" || pendienteDirecto) && (
            <>
              <button type="button" onClick={conf.simularAtiende} className="underline-offset-2 hover:text-foreground hover:underline">
                {t("conferencia.simular.atiende")}
              </button>
              <button type="button" onClick={conf.simularNoAtiende} className="underline-offset-2 hover:text-foreground hover:underline">
                {t("conferencia.simular.noAtiende")}
              </button>
            </>
          )}
          {medio === "digital" && consulta?.estado === "hablando" && (
            <button type="button" onClick={conf.simularResponde} className="underline-offset-2 hover:text-foreground hover:underline">
              {t("conferencia.simular.responde")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
