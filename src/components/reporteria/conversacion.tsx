"use client";

// Lo que se dijo en una interacción: lo hablado, lo escrito o los dos en un solo hilo, con las
// marcas y las esperas en el momento en que pasaron (ATLAS-1585).
// MOCK: los archivos no se descargan.
// REAL: sale de la transcripción y del chat guardados con la interacción.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowDown, Bookmark, ChevronDown, ChevronUp, Download, EyeOff, FileText, Headset, Hourglass, ImageIcon, MessageSquare, Mic, Search, SendHorizontal, User, type LucideIcon } from "lucide-react";
import { Rol } from "@/components/reporteria/rol";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useT } from "@/lib/i18n";
import type { Frase, Mensaje } from "@/lib/mock-interacciones";
import { corto, reloj } from "@/lib/mock-reporteria";
import { cn } from "@/lib/utils";

export function Hora({ seg, onIr }: { seg: number; onIr?: (s: number) => void }) {
  const t = useT();
  if (!onIr) return <span className="text-xs text-muted-foreground tabular-nums">{corto(seg)}</span>;
  return <button type="button" onClick={() => onIr(seg)} aria-label={t("reporteria.int.irA", { hora: reloj(seg) })} className="text-xs text-muted-foreground tabular-nums underline-offset-2 hover:text-foreground hover:underline">{corto(seg)}</button>;
}

function Adjunto({ archivo: a, children }: { archivo: NonNullable<Mensaje["archivo"]>; children: ReactNode }) {
  const t = useT();
  return (
    <span className="mt-2 flex items-center gap-2 rounded-md bg-card p-2 text-card-foreground ring-1 ring-foreground/10">
      {a.imagen ? <ImageIcon className="size-5 shrink-0 text-muted-foreground" /> : <FileText className="size-5 shrink-0 text-muted-foreground" />}
      <span className="flex min-w-0 flex-1 flex-col"><span className="truncate">{children}</span><span className="text-xs text-muted-foreground">{a.peso}</span></span>
      <Button variant="ghost" size="icon-sm" aria-label={t("reporteria.chat.descargar", { nombre: a.nombre })}><Download /></Button>
    </span>
  );
}

const ORIGEN = { voz: Mic, chat: MessageSquare };

function Origen({ de }: { de: "voz" | "chat" }) {
  const t = useT();
  const Icono = ORIGEN[de];
  const rotulo = t(`reporteria.origen.${de}`);
  // La voz es lo esperable y va con el ícono solo. Lo que se escribió es lo que hay que notar.
  if (de === "voz") return <Icono role="img" aria-label={rotulo} className="size-3 text-muted-foreground"><title>{rotulo}</title></Icono>;
  return <span className="inline-flex items-center gap-1 rounded-full bg-card px-2 text-xs leading-4.5 font-medium text-card-foreground ring-1 ring-foreground/15"><Icono aria-hidden className="size-3" />{rotulo}</span>;
}

type Linea = { seg: number; clase: "voz" | "chat" | "marca" | "espera"; quien?: Mensaje["quien"]; texto: string; archivo?: Mensaje["archivo"]; privado?: boolean };
/** Una coincidencia: en qué línea, en el texto o en el nombre del archivo, y desde qué letra. */
type Hallazgo = { linea: Linea; en: "texto" | "archivo"; desde: number };

/** Sin mayúsculas ni acentos, letra por letra: las posiciones son las del texto original. */
const plano = (x: string) => x.split("").map((c) => c.normalize("NFD")[0].toLowerCase()[0]).join("");

function buscarEn(lineas: Linea[], q: string, persona: "agente" | "cliente" | null): Hallazgo[] {
  if (!q) return [];
  return lineas.filter((l) => !persona || l.quien === persona).flatMap((linea) =>
    (["texto", "archivo"] as const).flatMap((en) => {
      const texto = plano((en === "texto" ? linea.texto : linea.archivo?.nombre) ?? "");
      const hallados: Hallazgo[] = [];
      for (let d = texto.indexOf(q); d >= 0; d = texto.indexOf(q, d + q.length)) hallados.push({ linea, en, desde: d });
      return hallados;
    })
  );
}

/** Prendido deja lo suyo; apagado, todo. */
function Filtro({ icono: Icono, rotulo, puesto, onClick, id }: { icono: LucideIcon; rotulo: string; puesto: boolean; onClick: () => void; id: string }) {
  return <Button variant={puesto ? "default" : "ghost"} size="icon-sm" aria-pressed={puesto} aria-label={rotulo} title={rotulo} className="shrink-0" onClick={onClick} data-testid={id}><Icono /></Button>;
}

export function Conversacion({
  frases: habladas, mensajes, marcas, esperas, duracion, inicio, cliente, agente, vivo, pos = null, onIr, escribir, onEnviar, borrador: texto = "", setBorrador: setTexto = () => {}, className, sinTranscripcion,
}: {
  /** Lo hablado, si hubo voz. */
  frases?: Frase[];
  /** Lo escrito, si hubo chat. */
  mensajes?: Mensaje[];
  marcas: { seg: number; texto: string }[];
  esperas?: { desde: number; hasta: number }[];
  duracion: number;
  /** Solo en un chat: la hora de cada mensaje es la del reloj y no el momento de la grabación. */
  inicio?: string;
  cliente: string;
  agente: string;
  vivo: boolean;
  /** Por dónde va la reproducción, si hay. */
  pos?: number | null;
  onIr?: (seg: number) => void;
  /** Con qué participa el supervisor, si participa. */
  escribir?: "susurrar" | "intervenir" | "tomar" | null;
  onEnviar?: (texto: string) => void;
  /** Lo que está escribiendo. Vive afuera para no perderse al pasar a otra interacción. */
  borrador?: string;
  setBorrador?: (x: string) => void;
  className?: string;
  /** Todavía no hay transcripción: la interacción sigue o se está transcribiendo. Lo escrito sí está. */
  sinTranscripcion?: "curso" | "procesando";
}) {
  const t = useT();
  // REAL: lo hablado se transcribe cuando la grabación ya está guardada, no mientras se habla.
  const frases = useMemo(() => (habladas && sinTranscripcion ? [] : habladas), [habladas, sinTranscripcion]);
  const [buscar, setBuscar] = useState("");
  const [persona, setPersona] = useState<"agente" | "cliente" | null>(null);
  const [ver, setVer] = useState<"todo" | "voz" | "chat">("todo");
  const [nro, setNro] = useState(0);
  const [sigue, setSigue] = useState(true);
  const caja = useRef<HTMLOListElement>(null);

  const lineas = useMemo(() => {
    const todo: Linea[] = [
      ...(frases ?? []).map((f): Linea => ({ ...f, clase: "voz" })),
      ...(mensajes ?? []).map((m): Linea => ({ ...m, clase: "chat" })),
      ...marcas.map((m): Linea => ({ ...m, clase: "marca" })),
      ...(esperas ?? []).filter((e) => e.desde < duracion).map((e): Linea => ({
        seg: e.desde, clase: "espera",
        texto: e.hasta > duracion ? t("reporteria.int.esperando") : t("reporteria.baja.enEspera", { tiempo: corto(e.hasta - e.desde) }),
      })),
    ];
    return todo.filter((l) => ver === "todo" || l.clase === ver).sort((a, b) => a.seg - b.seg);
  }, [frases, mensajes, marcas, esperas, duracion, ver, t]);

  const q = plano(buscar.trim());
  const hallados = useMemo(() => buscarEn(lineas, q, persona), [lineas, q, persona]);
  const n = Math.min(nro, Math.max(hallados.length - 1, 0));
  const enfocado = hallados.at(n);
  // Al llegar a la última sigue por la primera, y al revés.
  const recorrer = (paso: number) => hallados.length && setNro((n + paso + hallados.length) % hallados.length);

  // Lo que se está escuchando: lo último que ya empezó.
  const actual = pos === null ? -1 : lineas.reduce((a, l, k) => (l.quien && l.seg <= pos ? k : a), -1);
  const foco = vivo ? lineas.length - 1 : actual;
  const sigueSolo = vivo || pos !== null;

  useEffect(() => {
    const ol = caja.current;
    const el = ol?.children[foco] as HTMLElement | undefined;
    if (!ol || !el || !sigue || q) return;
    // Se mueve solo la caja, no la pantalla.
    ol.scrollTo({ top: el.offsetTop - ol.clientHeight / 2 + el.clientHeight / 2 });
  }, [foco, sigue, q]);

  const clave = enfocado && `${enfocado.linea.clase}-${enfocado.linea.seg}-${enfocado.en}-${enfocado.desde}`;
  useEffect(() => {
    const ol = caja.current;
    const el = clave && ol?.querySelector("[data-enfocado]");
    if (!ol || !el) return;
    ol.scrollTo({ top: ol.scrollTop + el.getBoundingClientRect().top - ol.getBoundingClientRect().top - ol.clientHeight / 2 });
  }, [clave, n, q]);

  const nombre = { cliente, agente, bot: t("reporteria.chat.bot"), supervisor: t("reporteria.chat.supervisor"), sistema: "" };
  const hora = (seg: number) =>
    inicio ? <span className="text-xs text-muted-foreground tabular-nums">{new Date(new Date(inicio).getTime() + seg * 1000).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
      : <Hora seg={seg} onIr={onIr && ((s) => { setSigue(true); onIr(s); })} />;

  /** El texto con lo buscado resaltado. */
  const resaltado = (linea: Linea, en: Hallazgo["en"]) => {
    const original = (en === "texto" ? linea.texto : linea.archivo?.nombre) ?? "";
    const partes: ReactNode[] = [];
    let corte = 0;
    for (const h of hallados) {
      if (h.linea !== linea || h.en !== en) continue;
      partes.push(original.slice(corte, h.desde));
      corte = h.desde + q.length;
      partes.push(
        <mark key={h.desde} data-enfocado={h === enfocado || undefined} className={cn("rounded-xs", h === enfocado ? "bg-primary text-primary-foreground" : "bg-warning/40 text-foreground")}>{original.slice(h.desde, corte)}</mark>
      );
    }
    return [...partes, original.slice(corte)];
  };

  return (
    <div className={cn("flex min-h-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-1" role="search">
        <InputGroup className="mr-1 w-auto min-w-48 flex-1">
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput
            type="text" value={buscar} placeholder={t("reporteria.buscar.corto")} aria-label={t("reporteria.int.buscar")} data-testid="buscar-texto"
            onChange={(e) => { setBuscar(e.target.value); setNro(0); }}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              recorrer(e.shiftKey ? -1 : 1);
            }}
          />
          {q && (
            <InputGroupAddon align="inline-end" className="gap-0.5">
              <span className="text-xs tabular-nums" role="status" aria-label={t("reporteria.buscar.van", { n: hallados.length ? n + 1 : 0, total: hallados.length })} data-testid="coincidencias">{hallados.length ? n + 1 : 0}/{hallados.length}</span>
              <Button variant="ghost" size="icon-xs" disabled={!hallados.length} onClick={() => recorrer(-1)} aria-label={t("reporteria.buscar.anterior")} title={t("reporteria.buscar.anterior")} data-testid="coincidencia-anterior"><ChevronUp /></Button>
              <Button variant="ghost" size="icon-xs" disabled={!hallados.length} onClick={() => recorrer(1)} aria-label={t("reporteria.buscar.siguiente")} title={t("reporteria.buscar.siguiente")} data-testid="coincidencia-siguiente"><ChevronDown /></Button>
            </InputGroupAddon>
          )}
        </InputGroup>
        {/* Juntos: si no entran al lado, bajan todos. */}
        <div className="flex items-center gap-1">
        {(["agente", "cliente"] as const).map((x) => (
          <Filtro key={x} icono={x === "agente" ? Headset : User} rotulo={t(`reporteria.buscar.${x}`)} puesto={persona === x} onClick={() => { setPersona(persona === x ? null : x); setNro(0); }} id={`buscar-${x}`} />
        ))}
        {frases && mensajes && !sinTranscripcion && (
          <>
            <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-border" />
            {(["voz", "chat"] as const).map((o) => (
              <Filtro key={o} icono={ORIGEN[o]} rotulo={t(`reporteria.ver.${o}`)} puesto={ver === o} onClick={() => { setVer(ver === o ? "todo" : o); setNro(0); }} id={`ver-${o}`} />
            ))}
          </>
        )}
        </div>
      </div>
      {/* Aviso fijo arriba: sin transcripción, lo que se ve es solo lo escrito, las marcas y las esperas. */}
      {sinTranscripcion && lineas.length > 0 && <p role="status" className="rounded-md bg-muted px-3 py-1.5 text-xs text-muted-foreground" data-testid="sin-transcripcion">{t(`reporteria.int.sinTranscripcion.${sinTranscripcion}`)}</p>}
      <div className="relative flex min-h-0 flex-1 flex-col">
      <ol ref={caja} className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1" onWheel={() => setSigue(false)} onTouchMove={() => setSigue(false)} data-testid="conversacion">
        {lineas.length === 0 && (sinTranscripcion
          ? <li className="m-auto max-w-72 text-center text-sm text-muted-foreground" data-testid="sin-transcripcion">{t(`reporteria.int.sinTranscripcion.${sinTranscripcion}`)}</li>
          : <li className="text-sm text-muted-foreground">{t(frases ? "reporteria.int.esperandoTexto" : "reporteria.chat.vacio")}</li>)}
        {lineas.map((l, k) => {
          const { quien } = l;
          const anterior = lineas[k - 1];
          // Seguidos de la misma persona: el nombre va una sola vez.
          const sigueHablando = !!quien && anterior?.quien === quien && !anterior.privado && !l.privado;
          const apagado = persona && quien !== persona && "opacity-40";
          if (l.clase === "marca" || l.clase === "espera") {
            const Icono = l.clase === "marca" ? Bookmark : Hourglass;
            return (
              <li key={`${l.clase}-${l.seg}-${k}`} data-clase={l.clase} className={cn("flex max-w-[88%] items-start gap-1.5 self-center rounded-lg border px-2.5 py-1 text-xs", l.clase === "espera" ? "border-warning bg-warning-tint text-foreground" : "bg-card text-card-foreground", apagado)}>
                <Icono aria-hidden className="mt-0.5 size-3 shrink-0" />
                <span className="min-w-0 break-words"><span className="font-medium">{t(l.clase === "marca" ? "reporteria.baja.marca" : "reporteria.int.espera")}:</span> {resaltado(l, "texto")}</span>
                {hora(l.seg)}
              </li>
            );
          }
          if (quien === "sistema") return <li key={`${l.clase}-${l.seg}-${k}`} data-clase="aviso" className={cn("self-center rounded-full bg-muted px-3 py-0.5 text-xs text-muted-foreground", apagado)}>{resaltado(l, "texto")} · {hora(l.seg)}</li>;
          return (
            <li
              key={`${l.clase}-${l.seg}-${k}`} data-clase={l.clase} data-quien={quien} aria-current={k === actual || undefined}
              className={cn(
                "max-w-[88%] rounded-lg px-3 py-2 text-sm", sigueHablando && "-mt-1",
                quien === "cliente" ? "self-start bg-muted dark:bg-background" : "self-end bg-accent text-accent-foreground",
                l.privado && "border border-dashed border-warning bg-warning-tint text-foreground",
                k === actual && "ring-2 ring-primary ring-inset", apagado
              )}
            >
              {/* Seguido del mismo, el nombre queda solo para lectores de pantalla. */}
              <span className={cn("flex items-center gap-2 text-xs", sigueHablando && "sr-only")}>
                {quien === "cliente" || quien === "agente" ? <Rol quien={quien} className="font-medium">{nombre[quien]}</Rol> : <span className="font-medium">{quien && nombre[quien]}</span>}
                {l.privado && <span className="inline-flex items-center gap-1 text-muted-foreground"><EyeOff className="size-3" />{t("reporteria.chat.privado", { nombre: agente })}</span>}
              </span>
              <span className="break-words">{resaltado(l, "texto")}</span>
              {l.archivo && <Adjunto archivo={l.archivo}>{resaltado(l, "archivo")}</Adjunto>}
              {/* Al pie y a la derecha: comparte renglón con el final del texto si entra. */}
              <span className="float-right mt-1 ml-3 flex items-center gap-1.5">{frases && mensajes && <Origen de={l.clase} />}{hora(l.seg)}</span>
            </li>
          );
        })}
      </ol>
      {/* Flota sobre el texto: no le saca lugar ni lo corre al aparecer. */}
      {!sigue && !q && sigueSolo && <Button size="xs" variant="outline" className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-card shadow-md dark:bg-card" onClick={() => setSigue(true)}><ArrowDown />{t(frases ? "reporteria.int.seguir" : "reporteria.chat.ultimo")}</Button>}
      </div>
      {escribir && onEnviar && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!texto.trim()) return;
            onEnviar(texto.trim());
            setTexto("");
          }}
        >
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus placeholder={t(escribir === "susurrar" ? "reporteria.chat.susurrar" : "reporteria.chat.intervenir", { nombre: agente })} aria-label={t(escribir === "susurrar" ? "reporteria.chat.susurrar" : "reporteria.chat.intervenir", { nombre: agente })} data-testid="chat-escribir" />
          <Button type="submit" size="icon" disabled={!texto.trim()} aria-label={t("reporteria.chat.enviar")}><SendHorizontal /></Button>
        </form>
      )}
    </div>
  );
}
