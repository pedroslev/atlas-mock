"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MessagesSquare, MicOff, Pause, PhoneCall, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { IconoRol } from "@/components/pad-mock/icono-rol";
import { AccionesConsulta, CambiarConQuien, rolDestino, type ConferenciaState } from "@/components/pad-mock/conferencia";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatDuration, useNow } from "@/lib/pad-mock/use-now";
import type { DestinoConferencia, TipoDestino } from "@/lib/pad-mock/conferencia-data";

// ATLAS-1639: los participantes de una consulta o una conferencia de voz, cada
// uno en su recuadro y con su vúmetro, como en una videollamada.
//
// Se reparten en dos grupos, para ver de un vistazo quién escucha a quién:
// - "En conversación": el asesor y los que está escuchando.
// - "En espera": los que no escuchan ni son escuchados. Vúmetro quieto y en
//   amarillo. Desde ahí se cambia con quién se habla.
// Sin una consulta en curso hay un solo grupo, y cada uno se puede poner en
// espera por separado desde su recuadro, que no cambia de lugar.
//
// En una llamada van grandes, en el centro, con las acciones de la consulta
// debajo. Si el centro lo ocupa el video o un chat, van compactos arriba de la
// barra de controles. En las páginas externas (CRM) no se muestran: la solapa
// de la interacción dice qué está pasando.

type EstadoRecuadro = "activo" | "espera" | "llamando" | "cola";

export type Participante = {
  id: string;
  nombre: string;
  rol: string;
  tipo: TipoDestino | "usted" | "cliente";
  estado: EstadoRecuadro;
  silenciado?: boolean;
  desde?: number;
  onSacar?: () => void;
  /** Ponerlo en espera o retomarlo, solo a él. */
  onEspera?: () => void;
  /** Abre el chat interno con esa persona. */
  onChatear?: () => void;
};

// Quién habla: en el mock no hay audio, así que los que están en conversación
// se turnan, con pausas. Devuelve quién y con qué nivel.
export function useTurnosDeHabla(ids: string[]) {
  const clave = ids.join("|");
  const [turno, setTurno] = useState<{ id: string | null; nivel: number }>({ id: null, nivel: 0 });
  useEffect(() => {
    const orden = clave ? clave.split("|") : [];
    if (orden.length < 2) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let paso = 0;
    let resto = 4;
    let pausa = true;
    const timer = window.setInterval(() => {
      resto--;
      if (resto <= 0) {
        pausa = !pausa;
        if (!pausa) paso = (paso + 1) % orden.length;
        resto = pausa ? 3 : 10 + Math.floor(Math.random() * 14);
      }
      setTurno(pausa ? { id: null, nivel: 0 } : { id: orden[paso], nivel: quieto ? 0.6 : 0.35 + Math.random() * 0.65 });
    }, 140);
    return () => window.clearInterval(timer);
  }, [clave]);
  return ids.length > 1 && turno.id && ids.includes(turno.id) ? turno : { id: null, nivel: 0 };
}

const VARIACION = [0.55, 0.9, 0.7, 1, 0.8, 1, 0.65, 0.95, 0.6];

function VumetroParticipante({ nivel, estado, chico }: { nivel: number; estado: EstadoRecuadro; chico?: boolean }) {
  const barras = chico ? VARIACION.slice(2, 7) : VARIACION;
  const medio = (barras.length - 1) / 2;
  return (
    <span aria-hidden className={cn("flex items-center", chico ? "h-4 gap-0.5" : "h-8 gap-1")}>
      {barras.map((v, i) => {
        const forma = 0.4 + (1 - Math.abs(i - medio) / medio) * 0.6;
        // Alto fijo y el nivel como scaleY, igual que Vumetro. En espera,
        // quieto a media altura: se ve que está, pero no se lo escucha.
        const escala = estado === "espera" ? 0.45 : Math.max(0.12, nivel * forma * v);
        return (
          <span
            key={i}
            style={{ transform: `scaleY(${escala.toFixed(2)})` }}
            className={cn(
              "h-full origin-center rounded-full transition-transform duration-100 ease-out",
              chico ? "w-0.5" : "w-1.5",
              estado === "espera" ? "bg-warning" : nivel > 0 ? "bg-success" : "bg-muted-foreground/30"
            )}
          />
        );
      })}
    </span>
  );
}

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase() ?? "")
    .join("");
}

function Avatar({ p, hablando }: { p: Participante; hablando: boolean }) {
  return (
    <span
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-shadow",
        p.estado === "espera"
          ? "bg-warning/15 text-[color-mix(in_oklab,var(--warning),black_45%)] dark:text-warning"
          : p.tipo === "usted"
            ? "bg-primary text-primary-foreground"
            : p.tipo === "cliente"
              ? "bg-muted text-foreground"
              : "bg-primary/15 text-primary",
        hablando && "ring-3 ring-success/40"
      )}
    >
      {(p.estado === "llamando" || p.estado === "cola") && (
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-info/20 [animation-duration:2s] motion-reduce:hidden" />
      )}
      {p.tipo === "usted" || p.tipo === "numero" || p.estado === "cola" ? (
        <IconoRol tipo={p.tipo} className="size-5" />
      ) : (
        <>
          {iniciales(p.nombre)}
          {p.tipo !== "cliente" && (
            <span className="absolute -right-1 -bottom-1 flex size-5.5 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground">
              <IconoRol tipo={p.tipo} atendio className="size-3" />
            </span>
          )}
        </>
      )}
    </span>
  );
}

function TextoEstado({ p, now }: { p: Participante; now: number }) {
  const t = useT();
  const tiempo = p.desde ? formatDuration(Math.max(0, Math.floor((now - p.desde) / 1000))) : null;
  // Alto fijo: todos los recuadros miden lo mismo, haya o no algo que decir.
  const base = "flex h-4 items-center gap-1 text-xs";
  if (p.silenciado)
    return (
      <span className={cn(base, "text-destructive")}>
        <MicOff className="size-3.5" />
        {t("conferencia.hermes.silenciado")}
      </span>
    );
  if (p.estado === "espera")
    return (
      <span className={cn(base, "text-[color-mix(in_oklab,var(--warning),black_45%)] dark:text-warning")}>
        <Pause className="size-3" />
        {t("conferencia.hermes.enEsperaEstado")}
        {tiempo && <span className="font-mono tabular-nums">{tiempo}</span>}
      </span>
    );
  if (p.estado === "llamando" || p.estado === "cola")
    return (
      <span className={cn(base, "text-muted-foreground")}>
        <PhoneCall className="size-3.5" />
        {p.estado === "cola" ? t("conferencia.hermes.enCola") : t("conferencia.hermes.llamando")}
      </span>
    );
  return <span className={cn(base, "font-mono text-muted-foreground tabular-nums")}>{tiempo}</span>;
}

export function Recuadro({ p, nivel, now, compacto }: { p: Participante; nivel: number; now: number; compacto: boolean }) {
  const t = useT();
  const hablando = nivel > 0;
  const borde = cn(
    "relative border bg-background",
    p.estado === "espera"
      ? "border-warning/50 bg-warning/5"
      : p.estado === "llamando" || p.estado === "cola"
        ? "border-dashed border-border"
        : hablando
          ? "border-success"
          : "border-border"
  );
  const enEspera = p.estado === "espera";
  const textoEspera = t(enEspera ? "conferencia.hermes.retomarA" : "conferencia.hermes.esperaA", { nombre: p.nombre });
  const textoSacar = t("conferencia.hermes.sacarA", { nombre: p.nombre });
  const textoChatear = t("conferencia.hermes.chatearCon", { nombre: p.nombre });
  const acciones = (p.onChatear || p.onEspera || p.onSacar) && (
    <span className={cn("flex", compacto ? "-mr-1.5" : "absolute top-1.5 right-1.5")}>
      {p.onChatear && (
        <ActionTooltip label={textoChatear}>
          <Button size="icon" variant="ghost" className={compacto ? "size-6" : "size-7"} aria-label={textoChatear} onClick={p.onChatear}>
            <MessagesSquare className="size-3.5" />
          </Button>
        </ActionTooltip>
      )}
      {p.onEspera && (
        <ActionTooltip label={textoEspera}>
          <Button
            size="icon"
            variant="ghost"
            className={cn(
              compacto ? "size-6" : "size-7",
              enEspera && "bg-warning text-white hover:bg-warning/90 hover:text-white"
            )}
            aria-label={textoEspera}
            aria-pressed={enEspera}
            onClick={p.onEspera}
          >
            {enEspera ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </Button>
        </ActionTooltip>
      )}
      {p.onSacar && (
        <ActionTooltip label={textoSacar}>
          <Button size="icon" variant="ghost" className={compacto ? "size-6" : "size-7"} aria-label={textoSacar} onClick={p.onSacar}>
            <X className="size-3.5" />
          </Button>
        </ActionTooltip>
      )}
    </span>
  );

  if (compacto)
    return (
      <li className={cn(borde, "flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm")}>
        <IconoRol tipo={p.tipo} atendio={p.estado !== "cola"} className="size-3.5 text-primary" />
        <span className="max-w-40 truncate font-medium">{p.nombre}</span>
        {p.estado === "activo" && !p.silenciado ? <VumetroParticipante nivel={nivel} estado={p.estado} chico /> : <TextoEstado p={p} now={now} />}
        {acciones}
      </li>
    );

  return (
    <li className={cn(borde, "flex w-48 flex-col items-center gap-2 rounded-xl px-3 pt-7 pb-3 text-center")}>
      {acciones}
      <Avatar p={p} hablando={hablando} />
      <span className="flex w-full min-w-0 flex-col">
        <span className="truncate text-sm font-medium" title={p.nombre}>
          {p.nombre}
        </span>
        <span className="truncate text-xs text-muted-foreground" title={p.rol}>
          {p.rol}
        </span>
      </span>
      <VumetroParticipante nivel={nivel} estado={p.estado} />
      <TextoEstado p={p} now={now} />
    </li>
  );
}

// Quiénes están, en qué grupo y quién habla. Lo usan los recuadros y la
// videollamada, que los muestra con su cámara.
export function useParticipantes({
  conf,
  activo,
  nombreCliente,
  interno = false,
  silenciado,
  holdStartedAt,
}: {
  conf: ConferenciaState;
  /** Hay una consulta o una conferencia de voz en curso. */
  activo: boolean;
  nombreCliente: string;
  /** Llamada interna: del otro lado hay un asesor, no un cliente. */
  interno?: boolean;
  silenciado: boolean;
  holdStartedAt: number | null;
}) {
  const t = useT();
  const { consulta, terceros, enEspera, retenidos } = conf;

  const rol = (d: DestinoConferencia) => rolDestino(t, d);
  const atendio = consulta?.estado === "atendio";
  // Durante una consulta la espera decide con quién se habla: con la llamada
  // en espera, con el consultado; sin espera, con el cliente.
  const aparte = !!consulta && enEspera;

  // La espera de la barra es para todos. Sin ella, cada uno se puede poner en
  // espera por separado, solo en una conferencia.
  const espera = (id: string) => {
    const propia = retenidos.find((x) => x.id === id);
    return {
      retenido: enEspera || !!propia,
      desde: propia?.desde ?? holdStartedAt ?? undefined,
      onEspera: !consulta && !enEspera && terceros.length > 0 ? () => conf.alternarEspera(id) : undefined,
    };
  };
  const cliente = espera("cliente");

  const usted: Participante = {
    id: "usted",
    nombre: t("conferencia.hermes.tu"),
    rol: t("conferencia.hermes.rol.agente"),
    tipo: "usted",
    estado: "activo",
    silenciado,
  };
  const llamada: Participante[] = [
    {
      id: "cliente",
      nombre: nombreCliente,
      rol: interno ? t("conferencia.hermes.rol.agente") : t("conferencia.hermes.cliente"),
      tipo: interno ? "agente" : "cliente",
      estado: cliente.retenido ? "espera" : "activo",
      desde: cliente.retenido ? cliente.desde : undefined,
      onEspera: cliente.onEspera,
      onChatear: interno ? conf.chatearCon({ id: "cliente", nombre: nombreCliente, tipo: "agente" }) : undefined,
    },
    ...terceros.map((x): Participante => {
      const e = espera(x.destino.id);
      return {
      id: x.destino.id,
      nombre: x.destino.nombre,
      rol: rol(x.destino),
      tipo: x.destino.tipo,
      estado:
        x.estado === "llamando" ? (x.destino.tipo === "cola" ? "cola" : "llamando") : e.retenido ? "espera" : "activo",
      desde: x.estado === "conectado" ? (e.retenido ? e.desde : x.desde) : undefined,
      onEspera: x.estado === "conectado" ? e.onEspera : undefined,
      onChatear: x.estado === "conectado" ? conf.chatearCon(x.destino) : undefined,
      onSacar: consulta ? undefined : () => conf.sacar(x),
      };
    }),
  ];
  const consultado: Participante[] = consulta
    ? [
        {
          id: consulta.destino.id,
          nombre: consulta.destino.nombre,
          rol: rol(consulta.destino),
          tipo: consulta.destino.tipo,
          estado:
            consulta.estado === "llamando"
              ? consulta.destino.tipo === "cola"
                ? "cola"
                : "llamando"
              : aparte
                ? "activo"
                : "espera",
          onChatear: consulta.estado === "llamando" ? undefined : conf.chatearCon(consulta.destino),
          desde: atendio || (aparte && consulta.estado === "hablando") ? consulta.desde : undefined,
        },
      ]
    : [];

  const conversando = [usted, ...(aparte ? consultado : llamada)];
  const enPausa = aparte ? llamada : consultado;
  const hablan = (activo ? conversando : []).filter((p) => p.estado === "activo" && !p.silenciado).map((p) => p.id);
  const turno = useTurnosDeHabla(hablan);
  return { conversando, enPausa, aparte, atendio, turno };
}

export function ConferenciaRecuadros({
  conf,
  participantes,
  nombreCliente,
  compacto = false,
}: {
  conf: ConferenciaState;
  participantes: ReturnType<typeof useParticipantes>;
  nombreCliente: string;
  compacto?: boolean;
}) {
  const t = useT();
  const now = useNow(true);
  const { consulta, enEspera } = conf;
  const { conversando, enPausa, aparte, atendio, turno } = participantes;

  const grupo = (titulo: string, lista: Participante[], accion?: ReactNode) => (
    <section className={cn("flex flex-col", compacto ? "gap-1" : "items-center gap-2.5")}>
      {consulta && <h3 className="text-xs font-medium text-muted-foreground">{titulo}</h3>}
      <ul className={cn("flex flex-wrap", compacto ? "gap-1.5" : "justify-center gap-3")}>
        {lista.map((p) => (
          <Recuadro key={p.id} p={p} nivel={turno.id === p.id ? turno.nivel : 0} now={now} compacto={compacto} />
        ))}
      </ul>
      {accion}
    </section>
  );

  // Compactos, el botón va con las demás acciones para no sumar un renglón.
  const cambiar = !compacto && <CambiarConQuien conf={conf} />;

  const grupos = (
    <>
      {grupo(t("conferencia.hermes.enConversacion"), conversando)}
      {enPausa.length > 0 &&
        grupo(
          consulta?.estado === "llamando" && !aparte
            ? t("conferencia.hermes.llamandoGrupo")
            : t("conferencia.hermes.enEsperaGrupo"),
          enPausa,
          cambiar
        )}
    </>
  );

  if (compacto) return <div className="flex flex-wrap gap-x-6 gap-y-2">{grupos}</div>;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto p-6">
      <div className="flex flex-wrap items-start justify-center gap-x-10 gap-y-6">{grupos}</div>
      {consulta && (
        <div className="flex flex-col items-center gap-2">
          {!enEspera && consulta.estado !== "hablando" && (
            <p className="max-w-md text-center text-sm text-balance text-muted-foreground">
              {atendio
                ? t("conferencia.hermes.atendioYEspera", { nombre: consulta.destino.nombre, cliente: nombreCliente })
                : t("conferencia.hermes.alAtender", { nombre: nombreCliente })}
            </p>
          )}
          <AccionesConsulta conf={conf} nombreCliente={nombreCliente} />
        </div>
      )}
    </div>
  );
}
