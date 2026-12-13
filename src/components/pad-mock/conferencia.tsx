"use client";

import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Forward,
  Headset,
  Hash,
  Search,
  Send,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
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
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";
import { ESTADOS_DIRECTORIO } from "@/lib/pad-mock/data";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  destinosConferencia,
  alAtender,
  motivoNoElegible,
  respuestasConsultaMock,
  type MotivoDestino,
  type DestinoConferencia,
  type TipoDestino,
} from "@/lib/pad-mock/conferencia-data";

// ATLAS-1639 (propuesta, sin acordar con Pedro): conferencia en Hermes.
//
// Un solo botón, "Agregar participante" (en la barra de controles, Ctrl/Cmd+Shift+P). El asesor elige
// a quién y cómo: "Consultar" (Enter, por defecto) o "Agregar sin consultar"
// (Ctrl/Cmd+Enter, si no es un número externo).
//
// Voz (llamada, interna, webcall, videollamada):
// - Consultar: el cliente sigue hablando con el asesor mientras el tercero no
//   atiende. Cuando atiende, pasa a espera (la misma de la barra) y el
//   asesor habla a solas con el tercero. Termina en Unir, Transferir o
//   Terminar consulta. Mientras, puede alternar entre el cliente y el tercero.
//   Si el tercero no atiende, la consulta se cierra sola con un aviso.
// - Directo: el tercero suena y entra cuando atiende; el cliente sigue con el
//   asesor. Si no atiende, el intento se cancela con un aviso.
//
// Digital (chat): la consulta es una conversación a solas al costado; el
// tercero ve el historial y el cliente no se entera. Termina en Sumar a la
// conversación, Transferir o Cerrar consulta. Directo: el tercero entra y el
// cliente lo ve.
//
// Durante la conferencia: lista de participantes con su tiempo, sacar a
// cualquiera, Retirarme (si la campaña permite transferir: retirarse dejando al
// cliente con otro es una transferencia) y, con el botón de siempre, cortar para todos.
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
  estado: "llamando" | "hablando";
  desde: number;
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

export type OpcionSalir = {
  id: string;
  label: string;
  desc: string;
  disabled?: boolean;
  destructiva?: boolean;
  onClick: () => void;
};

export function useConferencia({
  medio,
  permiteConferencia,
  permiteTransferencia,
  enEspera,
  onToggleEspera,
  onFinalizar,
}: {
  medio: MedioConferencia;
  /** "Permitir conferencia" de la campaña. En mail, nunca: se consulta o se
   *  transfiere, pero no se agrega a nadie. Sin esto, la consulta no ofrece Unir. */
  permiteConferencia: boolean;
  /** "Permitir transferencia" de la campaña. También decide si el asesor se
   *  puede retirar de una conferencia. */
  permiteTransferencia: boolean;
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
      setConsulta({ destino, estado: "llamando", desde: Date.now(), mensajes: [], objetivo: modo });
      return;
    }
    if (modo === "transferir") {
      // Transferencia sin consultar (ciega): el cliente pasa al destino y el
      // asesor sale a tipificar su tramo.
      setTerceros([]);
      ponerEnEspera(false);
      setAviso(t("conferencia.hermes.transferirConfirma", { nombre: destino.nombre }));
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
      setConsulta({ ...consulta, destino: alAtender(consulta.destino), estado: "hablando", desde: Date.now() });
      // Recién ahora el cliente pasa a espera: mientras el otro no atiende,
      // sigue hablando con el asesor.
      ponerEnEspera(true);
      return;
    }
    setTerceros((cur) => {
      const i = cur.findIndex((x) => x.estado === "llamando");
      if (i === -1) return cur;
      const next = [...cur];
      next[i] = { ...next[i], destino: alAtender(next[i].destino), estado: "conectado", desde: Date.now() };
      return next;
    });
  }

  function simularNoAtiende() {
    if (consulta?.estado === "llamando") {
      setConsulta(null);
      setAviso(
        t(medio === "voz" ? "conferencia.hermes.consultaNoAtendio" : "conferencia.hermes.consultaRechazada", {
          nombre: consulta.destino.nombre,
        })
      );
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

  // Voz: cambia con quién se habla sin terminar la consulta. Es la misma espera
  // de la barra: en espera el cliente, se habla con el consultado; sin espera,
  // con el cliente (y el consultado espera).
  function alternar() {
    if (!consulta || consulta.estado !== "hablando") return;
    onToggleEspera();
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
  // Retirarse deja al cliente con otro: es una transferencia. La decide
  // "Permitir transferencia", también si queda con un número externo. Sin ese
  // permiso, el asesor sigue en la conferencia o corta para todos.
  const motivoNoRetirarse = permiteTransferencia ? undefined : t("conferencia.hermes.retirarmeNoTransferencia");

  function retirarme() {
    if (motivoNoRetirarse || conectados.length === 0) return;
    setTerceros([]);
    setAviso(t("conferencia.hermes.retirado"));
    onFinalizar?.();
  }

  function cortarTodo() {
    setConsulta(null);
    setTerceros([]);
    setAviso(null);
    ponerEnEspera(false);
    onFinalizar?.();
  }

  // Con más de una persona, "Cortar" es ambiguo: puede ser irse o terminar la
  // llamada del cliente. El botón rojo abre estas opciones en lugar de cortar.
  const alSalir: OpcionSalir[] | undefined =
    consulta || conectados.length > 0
      ? [
          consulta
            ? {
                id: "consulta",
                label:
                  consulta.estado === "llamando"
                    ? t("conferencia.hermes.cancelarConsulta")
                    : t("conferencia.hermes.terminarConsulta"),
                desc: t("conferencia.hermes.terminarConsultaMenu", { nombre: consulta.destino.nombre.split(" · ")[0] }),
                onClick: volverConCliente,
              }
            : {
                id: "retirarme",
                label: t("conferencia.hermes.retirarme"),
                desc: motivoNoRetirarse ?? t("conferencia.hermes.retirarmeDesc"),
                disabled: !!motivoNoRetirarse,
                onClick: retirarme,
              },
          {
            id: "todo",
            label: t(medio === "voz" ? "conferencia.hermes.cortarTodo" : "conferencia.hermes.finalizarTodo"),
            desc: t("conferencia.hermes.cortarTodoDesc"),
            destructiva: true,
            onClick: cortarTodo,
          },
        ]
      : undefined;

  // Lo que se lee en la solapa de la interacción, también desde el CRM.
  const resumen = consulta
    ? {
        texto: t(
          consulta.estado === "hablando"
            ? "conferencia.hermes.consultaTitulo"
            : consulta.destino.tipo === "cola"
              ? "conferencia.hermes.resumenEnCola"
              : "conferencia.hermes.resumenLlamando",
          { nombre: consulta.destino.nombre.split(" · ")[0] }
        ),
        tono: consulta.estado === "hablando" ? ("warning" as const) : ("info" as const),
      }
    : terceros.length > 0
      ? { texto: t("conferencia.hermes.resumenConferencia", { n: ocupados }), tono: "success" as const }
      : undefined;

  const motivoNoSumar = consulta ? t("conferencia.hermes.sumarDeshabilitadoConsulta") : undefined;
  const motivoNoTransferirBoton = consulta ? t("conferencia.hermes.transferirDeshabilitadoConsulta") : undefined;

  return {
    medio,
    enEspera,
    permiteConferencia,
    permiteTransferencia,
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
    alSalir,
    resumen,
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
//   no es un número externo); Esc cierra.
// - Si lo escrito es un número (solo en
//   voz), aparece primero "Llamar al <número>".
//
// Estados: cada asesor y supervisor muestra su estado en un chip, y la lista
// se ordena por estado (definición de Omnipad de Manuel Klurfan, "Estado del
// agente destino al transferir"). La regla de quién se puede elegir es la
// misma para Transferir y Agregar participante: ver motivoNoElegible en
// conferencia-data.ts. Lo que no se puede elegir se ve grisado, con el motivo.
//
// Las dos formas son dos botones, no una elección aparte: "Agregar sin
// consultar" solo aparece cuando se puede usar.

export function SumarAlguienDialog({ conf }: { conf: ConferenciaState }) {
  const t = useT();
  const isMac = useIsMac();
  const mod = isMac ? "⌘" : "Ctrl";
  const { medio, modo } = conf;
  const transferir = modo === "transferir";
  const [busqueda, setBusqueda] = useState("");
  const [indice, setIndice] = useState(0);

  const yaEstan = new Set(conf.terceros.map((x) => x.destino.id));
  const q = busqueda.trim().toLowerCase();
  const digitos = busqueda.replace(/\D/g, "");
  const permiteNumero = medio === "voz";
  const esNumero = permiteNumero && digitos.length >= 6 && /^[\d+\s()-]+$/.test(busqueda.trim());

  // Lista plana y en orden, para moverse con las flechas.
  const opciones = useMemo(() => {
    const lista = destinosConferencia().filter(
      (d) => !yaEstan.has(d.id) && (!q || d.nombre.toLowerCase().includes(q))
    );
    const numero: DestinoConferencia[] = esNumero
      ? [{ id: `num-${digitos}`, nombre: busqueda.trim(), tipo: "numero" }]
      : [];
    return [...numero, ...lista];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, esNumero, digitos, conf.terceros]);

  const elegido = opciones[Math.min(indice, opciones.length - 1)];
  // A un número externo siempre se lo consulta primero.
  const directoPermitido = elegido?.tipo !== "numero";

  // Deja a la vista al elegido solo cuando cambia (flechas o búsqueda). Esta
  // columna se vuelve a dibujar cada segundo por el reloj de la llamada: si se
  // hiciera en cada dibujo, la lista volvería sola al elegido al desplazarla.
  const elegidoId = elegido?.id;
  useEffect(() => {
    if (conf.dialogAbierto && elegidoId) {
      document.getElementById(`ap-${elegidoId}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [conf.dialogAbierto, elegidoId]);

  // Regla del destino: la misma para los dos botones y para las dos formas.
  const textoMotivo = (m: MotivoDestino) =>
    t(`conferencia.hermes.motivo.${m.clave}`, "estado" in m ? { estado: m.estado } : undefined);
  const bloqueo = elegido ? motivoNoElegible(elegido, medio) : undefined;
  const alerta = bloqueo ? textoMotivo(bloqueo) : null;
  const puedeConsultar = !!elegido && !bloqueo;
  const puedeDirecto = puedeConsultar && directoPermitido;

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
            placeholder={permiteNumero ? t("conferencia.hermes.buscarConNumero") : t("conferencia.hermes.buscar")}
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
            const noElegible = !!motivoNoElegible(d, medio);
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
                    if (!noElegible) conf.sumar(d, "consulta");
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors",
                    sel ? "bg-primary/10 ring-1 ring-primary/40" : "hover:bg-muted/60",
                    noElegible && "text-muted-foreground"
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

// Salidas de la consulta. La del botón con el que se abrió va primero y
// resaltada. Terminar corta con el consultado y retoma al cliente.
export function AccionesConsulta({ conf, nombreCliente }: { conf: ConferenciaState; nombreCliente: string }) {
  const t = useT();
  const { consulta, medio } = conf;
  if (!consulta) return null;
  const hablando = consulta.estado === "hablando";
  const salidas = (consulta.objetivo === "transferir" ? ["transferir", "unir"] : ["unir", "transferir"]).filter((x) =>
    x === "unir" ? conf.permiteConferencia : conf.permiteTransferencia
  );
  const terminar = hablando ? t("conferencia.hermes.terminarConsulta") : t("conferencia.hermes.cancelarConsulta");
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {hablando &&
        salidas.map((x, i) => (
          <Button
            key={x}
            size="sm"
            variant={i === 0 ? "default" : "outline"}
            onClick={x === "unir" ? conf.unir : conf.transferir}
          >
            {x === "unir" ? <Users className="size-3.5" /> : <Forward className="size-3.5" />}
            {x === "transferir"
              ? t("conferencia.hermes.transferir")
              : medio === "voz"
                ? t("conferencia.hermes.unir")
                : t("conferencia.hermes.unirDigital")}
          </Button>
        ))}
      <ActionTooltip
        side="top"
        label={
          medio === "voz" && hablando
            ? t("conferencia.hermes.terminarConsultaDesc", {
                nombre: consulta.destino.nombre.split(" · ")[0],
                cliente: nombreCliente,
              })
            : terminar
        }
      >
        <Button size="sm" variant="outline" onClick={conf.volverConCliente}>
          <X className="size-3.5" />
          {terminar}
        </Button>
      </ActionTooltip>
    </div>
  );
}

// Arriba de la barra de controles, cuando el centro está ocupado por otra cosa
// (la conversación, el video): participantes y acciones. Con los recuadros en
// el centro no hace falta, y en las páginas externas (CRM) tampoco: ahí alcanza
// con lo que dice la solapa de la interacción. Los avisos se ven siempre.
export function ConferenciaPanel({
  conf,
  nombreCliente,
  finalizada,
  detalle,
  simulador,
  children,
}: {
  conf: ConferenciaState;
  nombreCliente: string;
  finalizada: boolean;
  /** Muestra participantes y acciones. */
  detalle: boolean;
  /** Solo para probar el mock: la línea que hace actuar al tercero. */
  simulador: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  const { consulta, terceros, medio } = conf;
  const activo = !finalizada && (!!consulta || terceros.length > 0);
  const [texto, setTexto] = useState("");

  const pendienteDirecto = terceros.some((x) => x.estado === "llamando");
  const nombreConsultado = consulta?.destino.nombre.split(" · ")[0] ?? "";
  const hablando = consulta?.estado === "hablando";
  const simula =
    activo && simulador && (consulta?.estado === "llamando" || pendienteDirecto || (medio === "digital" && hablando));

  if (!conf.aviso && !(activo && detalle) && !simula) return null;

  return (
    <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-muted/30 px-4 py-2.5">
      {conf.aviso && (
        <div role="status" className="flex items-center gap-2 text-sm">
          <span className="flex-1">{conf.aviso}</span>
          <button
            type="button"
            aria-label={t("conferencia.hermes.cerrarAviso")}
            onClick={() => conf.setAviso(null)}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {activo && detalle && children}

      {activo && detalle && consulta && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-medium">{conf.resumen?.texto}</p>
          <AccionesConsulta conf={conf} nombreCliente={nombreCliente} />
        </div>
      )}

      {/* Digital: no hay audio. Los participantes van en una línea y la
          consulta es una conversación aparte, que el cliente no ve. */}
      {activo && detalle && medio === "digital" && !consulta && (
        <ul className="flex flex-wrap gap-1.5">
          {[
            { id: "usted", nombre: t("conferencia.hermes.tu"), tercero: undefined },
            { id: "cliente", nombre: nombreCliente, tercero: undefined },
            ...terceros.map((x) => ({ id: x.destino.id, nombre: x.destino.nombre, tercero: x })),
          ].map((p) => (
            <li key={p.id} className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm">
              <span className="max-w-44 truncate">{p.nombre}</span>
              {p.tercero && (
                <ActionTooltip label={t("conferencia.hermes.sacarA", { nombre: p.nombre })}>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="-mr-1.5 size-6"
                    aria-label={t("conferencia.hermes.sacarA", { nombre: p.nombre })}
                    onClick={() => p.tercero && conf.sacar(p.tercero)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </ActionTooltip>
              )}
            </li>
          ))}
        </ul>
      )}
      {activo && detalle && medio === "digital" && consulta && hablando && (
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
              placeholder={t("conferencia.hermes.chatConsultaPlaceholder", { nombre: nombreConsultado })}
              className="h-8 text-xs"
            />
            <Button type="submit" size="sm" variant="outline" disabled={!texto.trim()} aria-label={t("conferencia.hermes.enviar")}>
              <Send className="size-3.5" />
            </Button>
          </form>
        </div>
      )}

      {/* Solo para probar el mock: lo que haría el tercero. No es parte de la
          pantalla. */}
      {simula && (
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
