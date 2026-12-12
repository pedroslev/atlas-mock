"use client";

// Una interacción, en curso o terminada, en la misma pantalla (ATLAS-1585). Se abre en una
// ventana sobre el tablero, y también tiene dirección propia.
// Inspirada en el detalle de la grabación de Analytics.
// MOCK: las que están en curso terminan solas cuando se acaba el guion, para ver el paso a
// «Procesando» y después al reproductor. No hay audio ni video reales.
// REAL: el estado cambia con los eventos de la interacción. En curso pide el permiso Monitorear;
// terminada, Revisar historial y grabaciones. La transcripción en vivo de voz hoy no existe en Atlas.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown, ExternalLink, FastForward, GripHorizontal, Loader2, Maximize2, Mic, Pause, Phone, PhoneForwarded, PictureInPicture2, Play, Rewind, Search, SlidersHorizontal, UserPlus, Volume2, VolumeX, X,
} from "lucide-react";
import { IconoEnCurso, IndicadorHabla, Vumetro } from "@/components/pad-mock/vumetro";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmarAccion } from "@/components/reporteria/acciones-agente";
import { PuntoEnVivo, useAviso, useMontado, useSegundos } from "@/components/reporteria/comunes";
import { Conversacion } from "@/components/reporteria/conversacion";
import { ControlesVisor, Imagen, useVisor, VisorVideo, type Nombres, type Visor } from "@/components/reporteria/visor-video";
import { NoEsta } from "@/components/reporteria/no-esta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/lib/i18n";
import { fuentesDe, getInteraccion, nombreAgente, nombreCampania, SEG_PROCESO, type FaseInteraccion, type Frase, type Interaccion, type Mensaje } from "@/lib/mock-interacciones";
import { bajarArchivo, reloj } from "@/lib/mock-reporteria";
import { cn } from "@/lib/utils";

/** Acciones con las que la persona participa, y no solo mira. */
const PARTICIPA = ["susurrar", "intervenir", "tomar"];

export function FaseBadge({ fase }: { fase: FaseInteraccion }) {
  const t = useT();
  return (
    <Badge variant="outline" data-testid="fase">
      {fase === "curso" && <PuntoEnVivo />}
      {fase === "procesando" && <Loader2 className="motion-safe:animate-spin" />}
      {t(`reporteria.int.fase.${fase}`)}
    </Badge>
  );
}

/** Con dirección propia: para abrirla en otra pestaña o pasar el link. */
export function InteraccionPagina({ id }: { id: string }) {
  const t = useT();
  const montado = useMontado();
  const i = getInteraccion(id);
  if (!montado) return null;
  if (!i) return <NoEsta texto={t("reporteria.int.noEsta")} />;
  return <Contenido key={id} i={i} modo="pagina" />;
}

// --- Interacción abierta ------------------------------------------------------
// Vive en el layout de Olimpo, no en el tablero: así sigue en una ventanita mientras la persona
// navega (mismo comportamiento que la ventanita del video de Hermes).

type Apertura = { id: string; accion?: string; ventanita?: boolean; seg?: number; pos?: number; andando?: boolean; fijada?: string | null };
const AbrirContext = createContext<(a: Apertura) => void>(() => {});
export const useAbrirInteraccion = () => useContext(AbrirContext);

export function InteraccionProvider({ children }: { children: ReactNode }) {
  const [abierta, setAbierta] = useState<(Apertura & { n: number }) | null>(null);
  const [ventanita, setVentanita] = useState(false);
  const abrir = useCallback((a: Apertura) => {
    // Hay una sola a la vez: abrir otra reemplaza a la que estaba. La misma vuelve, salvo que se pida participar.
    setAbierta((x) => (x && x.id === a.id && !(a.accion && PARTICIPA.includes(a.accion)) ? x : { ...a, n: (x?.n ?? 0) + 1 }));
    setVentanita(!!a.ventanita);
  }, []);
  const i = abierta && getInteraccion(abierta.id);
  return (
    <AbrirContext.Provider value={abrir}>
      {children}
      {i && (
        <Contenido
          key={abierta.n} i={i} modo={ventanita ? "ventanita" : "ventana"} inicial={abierta}
          onVentanita={() => setVentanita(true)} onVolver={() => setVentanita(false)} onCerrar={() => setAbierta(null)}
        />
      )}
    </AbrirContext.Provider>
  );
}

function Contenido({
  i, modo, inicial, onVentanita, onVolver, onCerrar,
}: {
  i: Interaccion;
  modo: "pagina" | "ventana" | "ventanita";
  inicial?: Apertura;
  onVentanita?: () => void;
  onVolver?: () => void;
  onCerrar?: () => void;
}) {
  const t = useT();
  const router = useRouter();
  const abrir = useAbrirInteraccion();
  const enVentana = modo !== "pagina";
  const accion = inicial?.accion;
  const { avisar, nodo } = useAviso();
  const agente = nombreAgente(i.agenteId);
  const enCursoAlAbrir = i.fase === "curso";
  const seg = useSegundos(enCursoAlAbrir) + (inicial?.seg ?? 0);

  // Guion del mock: en curso hasta la última frase, unos segundos procesando y después terminada.
  const fin = enCursoAlAbrir ? (i.frases.at(-1)?.seg ?? 0) + 4 : i.duracion;
  const ahora = i.duracion + seg;
  // Un chat no tiene grabación: al terminar ya está completo.
  const proceso = i.canal === "chat" ? 0 : SEG_PROCESO;
  const fase: FaseInteraccion = !enCursoAlAbrir ? i.fase : ahora < fin ? "curso" : ahora < fin + proceso ? "procesando" : "terminada";
  const duracion = fase === "curso" ? ahora : fin;
  const frases = fase === "curso" ? i.frases.filter((f) => f.seg <= ahora) : i.frases;

  const conAudio = i.canal !== "chat";
  const fuentes = fuentesDe(i);
  const [propios, setPropios] = useState<Mensaje[]>([]);
  const mensajes = [...(i.chat ?? []).filter((m) => fase !== "curso" || m.seg <= ahora), ...propios].sort((a, b) => a.seg - b.seg);
  const rep = useReproductor(fase === "terminada" && conAudio, duracion, inicial);
  const momento = fase === "curso" ? ahora : rep.pos;
  const visor = useVisor(fuentes, momento, inicial?.fijada);
  const nombres = { cliente: i.cliente, agente };
  const [vol, setVol] = useState<Vol>({ cliente: 100, agente: 100 });
  const [mudo, setMudo] = useState(false);
  const [solapa, setSolapa] = useState(conAudio ? "texto" : "datos");
  const seccion = useRef<HTMLElement>(null);
  const suena = fase === "curso" ? !mudo : rep.andando;
  const habla = frases.reduce<Frase | undefined>((a, f) => (f.seg <= momento ? f : a), undefined)?.quien;

  // Desde la página propia, la ventanita sigue en Olimpo, en el mismo punto.
  function irAVentanita() {
    if (onVentanita) return onVentanita();
    abrir({ id: i.id, accion: participacion ?? undefined, ventanita: true, seg, pos: rep.pos, andando: rep.andando, fijada: visor.fijada });
    router.push("/reporteria");
  }
  function pantallaCompleta() {
    if (document.fullscreenElement) document.exitFullscreen();
    else seccion.current?.requestFullscreen().catch(() => {});
  }
  const [marcas, setMarcas] = useState(i.marcas);
  const [nota, setNota] = useState("");
  const [participacion, setParticipacion] = useState<string | null>(accion && PARTICIPA.includes(accion) ? accion : null);
  const [confirmar, setConfirmar] = useState<"intervenir" | "tomar" | null>(null);

  function agregarMarca() {
    if (!nota.trim()) return;
    const cuando = fase === "curso" ? ahora : conAudio ? Math.floor(rep.pos) : 0;
    setMarcas((m) => [...m, { seg: cuando, texto: nota.trim() }].sort((a, b) => a.seg - b.seg));
    setNota("");
  }
  const textoChat = () => mensajes.map((m) => `[${reloj(m.seg)}] ${m.quien === "cliente" ? i.cliente : m.quien === "agente" ? agente : m.quien}: ${m.texto}${m.archivo ? ` [${m.archivo.nombre}]` : ""}`).join("\r\n");
  const texto = () => frases.map((f) => `[${reloj(f.seg)}] ${f.quien === "agente" ? agente : i.cliente}: ${f.texto}`).join("\r\n");

  if (modo === "ventanita") {
    return (
      <>
        <Ventanita
          i={i} fase={fase} visor={visor} nombres={nombres} duracion={duracion} rep={rep} suena={suena}
          ultimo={mensajes.at(-1)?.texto} participacion={fase === "curso" ? participacion : null}
          onVolver={() => onVolver?.()} onCerrar={() => onCerrar?.()}
        />
        {nodo}
      </>
    );
  }

  const controles = <ControlesVisor visor={visor} onVentanita={irAVentanita} pantallaCompleta={pantallaCompleta} />;
  const cuerpo = (
    <div className="flex flex-col gap-4">
      <Encabezado
        enVentana={enVentana}
        title={t("reporteria.int.de", { canal: t(`reporteria.int.canal.${i.canal}`), cliente: i.cliente })}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <FaseBadge fase={fase} />
            <span className="tabular-nums">{reloj(duracion)}</span>
            <span>{agente}</span>
            <span>{nombreCampania(i.campaniaId)}</span>
          </span>
        }
        actions={
          <>
          {enVentana && (
            <Button variant="ghost" asChild><a href={`/reporteria/interacciones/${i.id}`} target="_blank" rel="noreferrer"><ExternalLink />{t("reporteria.int.otraPestania")}</a></Button>
          )}
          {!conAudio && <Button variant="ghost" size="icon" aria-label={t("reporteria.ventanita.ir")} title={t("reporteria.ventanita.ir")} onClick={irAVentanita}><PictureInPicture2 /></Button>}
          {fase === "curso" ? (
            <>
              <Button variant={participacion === "susurrar" ? "default" : "outline"} aria-pressed={participacion === "susurrar"} onClick={() => setParticipacion(participacion === "susurrar" ? null : "susurrar")}><Mic />{t("reporteria.sup.susurrar")}</Button>
              <Button variant={participacion === "intervenir" ? "default" : "outline"} aria-pressed={participacion === "intervenir"} onClick={() => (participacion === "intervenir" ? setParticipacion(null) : setConfirmar("intervenir"))}><UserPlus />{t("reporteria.sup.intervenir")}</Button>
              <Button variant="outline" disabled={participacion === "tomar"} onClick={() => setConfirmar("tomar")}><PhoneForwarded />{t("reporteria.sup.tomar")}</Button>
            </>
          ) : fase === "terminada" ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline">{t("reporteria.int.descargar")}<ChevronDown /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-max">
                {/* MOCK: no hay grabación para bajar. */}
                {conAudio && <DropdownMenuItem disabled>{t("reporteria.int.bajarGrabacion")}</DropdownMenuItem>}
                {conAudio && <DropdownMenuItem onSelect={() => bajarArchivo(`${i.id}-transcripcion.txt`, texto(), "text/plain")}>{t("reporteria.int.bajarTexto")}</DropdownMenuItem>}
                {i.chat && <DropdownMenuItem onSelect={() => bajarArchivo(`${i.id}-chat.txt`, textoChat(), "text/plain")}>{t("reporteria.int.bajarConversacion")}</DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
          </>
        }
      />

      {fase === "curso" && participacion && (
        <p role="status" className="rounded-lg bg-info-tint px-3 py-2 text-sm">{t(`reporteria.sup.hecho.${participacion}${participacion === "susurrar" && !conAudio ? "Chat" : ""}`, { nombre: agente })}</p>
      )}

      <div className={cn("grid gap-4", conAudio ? "lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]")}>
        {conAudio ? (
          <section ref={seccion} className={cn("flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10", fuentes.length > 0 && "self-start", "fullscreen:justify-center fullscreen:overflow-y-auto fullscreen:rounded-none")}>
            {fase === "procesando" ? (
              <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-muted p-6 text-center" role="status">
                <Loader2 className="size-6 text-muted-foreground motion-safe:animate-spin" />
                <p className="font-medium">{t("reporteria.int.procesando")}</p>
                <p className="text-sm text-muted-foreground">{t("reporteria.int.procesandoAyuda")}</p>
              </div>
            ) : fuentes.length > 0 ? (
              <VisorVideo visor={visor} nombres={nombres} />
            ) : (
              <SoloAudio curso={fase === "curso"} tiempo={reloj(momento)} suena={suena} habla={suena ? habla : undefined} nombres={nombres} momento={momento} />
            )}
            {fase === "curso" && (
              <div className="flex items-center gap-2">
                <PuntoEnVivo />
                <span className="flex-1 text-sm text-muted-foreground">{t(fuentes.length > 0 ? "reporteria.int.enVivoVideo" : "reporteria.int.enVivo")}</span>
                {controles}
                <Button variant="ghost" size="icon-sm" aria-pressed={mudo} aria-label={t(mudo ? "reporteria.int.activar" : "reporteria.int.silenciar")} onClick={() => setMudo(!mudo)}>{mudo ? <VolumeX /> : <Volume2 />}</Button>
                <Volumen vol={vol} onChange={setVol} nombres={nombres} />
              </div>
            )}
            {fase === "terminada" && <Reproductor i={i} agente={agente} duracion={duracion} rep={rep} marcas={marcas} controles={controles} vol={vol} setVol={setVol} />}
          </section>
        ) : (
          <section aria-label={t("reporteria.int.conversacion")} className="flex h-[min(38rem,68dvh)] min-w-0 flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10">
            <Conversacion
              className="flex-1" mensajes={mensajes} inicio={i.inicio} cliente={i.cliente} agente={agente} vivo={fase === "curso"}
              escribir={fase === "curso" ? (participacion as "susurrar" | "intervenir" | "tomar" | null) : null}
              onEnviar={(x) => setPropios((m) => [...m, { seg: ahora, quien: "supervisor", texto: x, privado: participacion === "susurrar" }])}
            />
          </section>
        )}

        <Tabs value={solapa} onValueChange={setSolapa} className="h-[min(38rem,68dvh)] min-w-0 gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <TabsList className="w-full">
            {conAudio && <TabsTrigger value="texto">{t("reporteria.int.transcripcion")}</TabsTrigger>}
            {conAudio && i.chat && <TabsTrigger value="chat">{t("reporteria.panel.chat")} ({mensajes.length})</TabsTrigger>}
            <TabsTrigger value="marcas">{t("reporteria.int.marcasCorto")} ({marcas.length})</TabsTrigger>
            <TabsTrigger value="datos">{t("reporteria.panel.datos")}</TabsTrigger>
          </TabsList>
          {conAudio && (
            <TabsContent value="texto" className="flex min-h-0 flex-col">
              <Transcripcion i={i} agente={agente} frases={frases} vivo={fase === "curso"} pos={fase === "terminada" ? rep.pos : null} onIr={fase === "terminada" ? rep.ir : undefined} />
            </TabsContent>
          )}
          {conAudio && i.chat && (
            <TabsContent value="chat" className="flex min-h-0 flex-col">
              <Conversacion
                className="flex-1" mensajes={mensajes} inicio={i.inicio} cliente={i.cliente} agente={agente} vivo={fase === "curso"}
                hasta={fase === "terminada" ? rep.pos : undefined} onIr={fase === "terminada" ? rep.ir : undefined}
              />
            </TabsContent>
          )}
          <TabsContent value="marcas" className="flex min-h-0 flex-col gap-3">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); agregarMarca(); }}>
              <Input value={nota} maxLength={200} onChange={(e) => setNota(e.target.value)} placeholder={t("reporteria.int.comentario")} aria-label={t("reporteria.int.comentario")} />
              <Button type="submit" variant="outline" disabled={!nota.trim()}>{t("reporteria.int.agregarMarca")}</Button>
            </form>
            {marcas.length === 0 && <p className="text-sm text-muted-foreground">{t("reporteria.int.sinMarcas")}</p>}
            <ul className="flex min-h-0 flex-col gap-1.5 overflow-y-auto">
              {marcas.map((m, n) => (
                <li key={`${m.seg}-${n}`} className="flex items-baseline gap-3 text-sm">
                  {conAudio && <Hora seg={m.seg} onIr={fase === "terminada" ? rep.ir : undefined} />}
                  <span className="min-w-0 break-words">{m.texto}</span>
                </li>
              ))}
            </ul>
          </TabsContent>
          <TabsContent value="datos" className="min-h-0 overflow-y-auto">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm">
              {[
                ["ID", i.id],
                [t("reporteria.int.cliente"), i.cliente],
                [t("reporteria.int.contacto"), i.contacto],
                [t("reporteria.int.agente"), agente],
                [t("reporteria.tabla.campania"), nombreCampania(i.campaniaId)],
                [t("reporteria.tabla.canal"), `${t(`reporteria.int.canal.${i.canal}`)} · ${t(`reporteria.int.sentido.${i.sentido}`)}`],
                [t("reporteria.tabla.inicio"), `${i.inicio.slice(8, 10)}/${i.inicio.slice(5, 7)}/${i.inicio.slice(0, 4)} ${i.inicio.slice(11, 16)}`],
                [t("reporteria.tabla.duracion"), reloj(duracion)],
                [t("reporteria.tabla.clasificacion"), i.clasificacion ?? t("reporteria.int.sinClasificar")],
              ].map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="break-words">{v}</dd></div>
              ))}
            </dl>
          </TabsContent>
        </Tabs>
      </div>

      <ConfirmarAccion
        accion={confirmar && fase === "curso" ? confirmar : null}
        nombre={agente}
        onCancelar={() => setConfirmar(null)}
        onConfirmar={(a) => {
          setConfirmar(null);
          setParticipacion(a);
          avisar(t(`reporteria.sup.hecho.${a}`, { nombre: agente }));
        }}
      />
      {nodo}
    </div>
  );
  if (modo === "pagina") return cuerpo;
  return (
    // No se cierra con un clic afuera: cerrarla corta la escucha, el susurro o la intervención.
    <Dialog open onOpenChange={(v) => !v && onCerrar?.()}>
      <DialogContent aria-describedby={undefined} className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[min(90rem,calc(100%-2rem))]" onInteractOutside={(e) => e.preventDefault()} data-testid="ventana-interaccion">
        {cuerpo}
      </DialogContent>
    </Dialog>
  );
}

/** Sin video: el mismo indicador de llamada en curso que usa Hermes, con quién habla. */
function SoloAudio({ curso, tiempo, suena, habla, nombres, momento }: { curso: boolean; tiempo: string; suena: boolean; habla?: "cliente" | "agente"; nombres: Nombres; momento: number }) {
  const t = useT();
  return (
    <div className="flex min-h-64 flex-1 flex-col items-center justify-center gap-3 rounded-lg bg-muted/50 text-center" data-testid="solo-audio">
      <IconoEnCurso icono={Phone} activo={suena} finalizada={!curso && !suena} />
      <p className="text-sm">{t(curso ? "reporteria.audio.curso" : "reporteria.audio.finalizada")}</p>
      <span className="font-mono text-2xl font-bold tabular-nums">{tiempo}</span>
      <Vumetro activo={suena} />
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
        {(["cliente", "agente"] as const).map((q) => (
          <span key={q} className="inline-flex items-center gap-2"><IndicadorHabla nivel={habla === q ? 0.5 + 0.4 * Math.abs(Math.sin(momento * 3)) : 0} />{nombres[q]}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * La interacción mientras la persona hace otra cosa en Olimpo. Tocarla vuelve a abrirla.
 * REAL: fuera de Olimpo la cubre el Picture in Picture del navegador, como en Hermes.
 */
function Ventanita({
  i, fase, visor, nombres, duracion, rep, suena, ultimo, participacion, onVolver, onCerrar,
}: {
  i: Interaccion; fase: FaseInteraccion; visor: Visor; nombres: Nombres; duracion: number; rep: Rep; suena: boolean; ultimo?: string; participacion: string | null; onVolver: () => void; onCerrar: () => void;
}) {
  const t = useT();
  const [pos, setPos] = useState({ right: 24, bottom: 24 });
  const caja = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; y: number; right: number; bottom: number } | null>(null);
  const conVideo = fase !== "procesando" && visor.principal;
  return (
    <div ref={caja} role="dialog" aria-label={t("reporteria.ventanita.titulo")} style={pos} data-testid="ventanita" className="fixed z-40 w-72 overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xl">
      <div
        className="flex cursor-grab touch-none items-center select-none gap-1.5 px-2 py-1 text-xs active:cursor-grabbing"
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          arrastre.current = { x: e.clientX, y: e.clientY, ...pos };
        }}
        onPointerMove={(e) => {
          const a = arrastre.current;
          const c = caja.current;
          if (!a || !c) return;
          // Nunca se sale de la pantalla.
          setPos({
            right: Math.min(window.innerWidth - c.offsetWidth, Math.max(0, a.right - (e.clientX - a.x))),
            bottom: Math.min(window.innerHeight - c.offsetHeight, Math.max(0, a.bottom - (e.clientY - a.y))),
          });
        }}
        onPointerUp={() => (arrastre.current = null)}
        onPointerCancel={() => (arrastre.current = null)}
      >
        <GripHorizontal className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate font-medium">{i.cliente}</span>
        <Button variant="ghost" size="icon-xs" aria-label={t("reporteria.ventanita.cerrar")} title={t("reporteria.ventanita.cerrar")} onClick={onCerrar}><X /></Button>
      </div>
      <button type="button" onClick={onVolver} aria-label={t("reporteria.ventanita.volver")} data-testid="ventanita-volver" className={cn("group relative block w-full overflow-hidden text-left", conVideo ? "aspect-video" : "h-28 bg-muted/50")}>
        {conVideo && visor.principal ? (
          <Imagen fuente={visor.principal} nombres={nombres} chica />
        ) : i.canal === "chat" ? (
          <span className="line-clamp-3 px-3 pt-3 text-sm">{ultimo}</span>
        ) : (
          <span className="flex h-20 items-center justify-center">{fase === "procesando" ? <Loader2 className="size-6 text-muted-foreground motion-safe:animate-spin" /> : <Vumetro activo={suena} />}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/60 py-1.5 text-xs font-medium text-white group-hover:bg-black/75"><Maximize2 className="size-3.5" />{t("reporteria.ventanita.volver")}</span>
      </button>
      {participacion && <p className="bg-warning-tint px-3 py-1 text-xs font-medium">{t(`reporteria.ventanita.${participacion}`)}</p>}
      <div className="flex items-center gap-2 px-2 py-1 text-xs">
        {fase === "terminada" && i.canal !== "chat" && <Button variant="ghost" size="icon-xs" aria-label={t(rep.andando ? "reporteria.int.pausar" : "reporteria.int.reproducir")} onClick={rep.alternar}>{rep.andando ? <Pause /> : <Play />}</Button>}
        <span className="flex-1 text-muted-foreground tabular-nums">{fase === "terminada" && i.canal !== "chat" ? `${reloj(rep.pos)} / ${reloj(duracion)}` : reloj(duracion)}</span>
        <FaseBadge fase={fase} />
      </div>
    </div>
  );
}

function Encabezado({ enVentana, title, description, actions }: { enVentana?: boolean; title: string; description: ReactNode; actions: ReactNode }) {
  if (!enVentana) return <PageHeader backHref="/reporteria" title={title} description={description} actions={actions} />;
  return (
    <DialogHeader className="gap-3 pr-8 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
        <div className="text-sm text-muted-foreground">{description}</div>
      </div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </DialogHeader>
  );
}

type Vol = { cliente: number; agente: number };

/** Volumen de cada persona por separado, de 0 a 200 %. */
function Volumen({ vol, onChange, nombres }: { vol: Vol; onChange: (v: Vol) => void; nombres: { cliente: string; agente: string } }) {
  const t = useT();
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={t("reporteria.rep.volumen")} title={t("reporteria.rep.volumen")} data-testid="volumen"><SlidersHorizontal /></Button></PopoverTrigger>
      <PopoverContent align="end" className="flex w-72 flex-col gap-4">
        {(["cliente", "agente"] as const).map((q) => (
          <label key={q} className="flex flex-col gap-1.5 text-sm">
            <span className="flex justify-between"><span>{t("reporteria.rep.volumenDe", { nombre: nombres[q] })}</span><span className="text-muted-foreground tabular-nums">{vol[q]} %</span></span>
            <input type="range" min={0} max={200} step={5} value={vol[q]} onChange={(e) => onChange({ ...vol, [q]: Number(e.target.value) })} className="w-full accent-primary" />
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}

// --- Reproductor ------------------------------------------------------------

function useReproductor(activo: boolean, duracion: number, inicial?: { pos?: number; andando?: boolean }) {
  const [pos, setPos] = useState(inicial?.pos ?? 0);
  const [andando, setAndando] = useState(inicial?.andando ?? false);
  const [velocidad, setVelocidad] = useState("1");
  useEffect(() => {
    if (!activo || !andando) return;
    const id = setInterval(() => setPos((p) => Math.min(duracion, p + 0.25 * Number(velocidad))), 250);
    return () => clearInterval(id);
  }, [activo, andando, velocidad, duracion]);
  const termino = pos >= duracion;
  return {
    pos,
    andando: andando && !termino,
    velocidad,
    setVelocidad,
    ir: (s: number) => setPos(Math.min(duracion, Math.max(0, s))),
    alternar: () => {
      if (termino) setPos(0);
      setAndando(termino || !andando);
    },
  };
}
type Rep = ReturnType<typeof useReproductor>;

function Reproductor({ i, agente, duracion, rep, marcas, controles, vol, setVol }: { i: Interaccion; agente: string; duracion: number; rep: Rep; marcas: { seg: number; texto: string }[]; controles: ReactNode; vol: Vol; setVol: (v: Vol) => void }) {
  const t = useT();
  const [sobre, setSobre] = useState<number | null>(null);
  const pct = (s: number) => `${(s / duracion) * 100}%`;
  return (
    <>
      <div className="flex flex-col gap-1">
        <div
          className="relative"
          onPointerMove={(e) => {
            const c = e.currentTarget.getBoundingClientRect();
            setSobre(Math.min(duracion, Math.max(0, ((e.clientX - c.left) / c.width) * duracion)));
          }}
          onPointerLeave={() => setSobre(null)}
        >
          {sobre !== null && <span className="pointer-events-none absolute bottom-full -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-xs text-background tabular-nums" style={{ left: pct(sobre) }}>{reloj(sobre)}</span>}
          <input
            type="range" min={0} max={duracion} step={1} value={Math.floor(rep.pos)} onChange={(e) => rep.ir(Number(e.target.value))}
            aria-label={t("reporteria.int.posicion")} aria-valuetext={reloj(rep.pos)} className="block w-full accent-primary" data-testid="posicion"
          />
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label={t("reporteria.int.atras")} onClick={() => rep.ir(rep.pos - 10)}><Rewind /></Button>
          <Button size="icon" aria-label={t(rep.andando ? "reporteria.int.pausar" : "reporteria.int.reproducir")} onClick={rep.alternar} data-testid="reproducir">{rep.andando ? <Pause /> : <Play />}</Button>
          <Button variant="ghost" size="icon" aria-label={t("reporteria.int.adelante")} onClick={() => rep.ir(rep.pos + 10)}><FastForward /></Button>
          <span className="ml-2 flex-1 text-sm text-muted-foreground tabular-nums">{reloj(rep.pos)} / {reloj(duracion)}</span>
          {controles}
          <Volumen vol={vol} onChange={setVol} nombres={{ cliente: i.cliente, agente }} />
          <Select value={rep.velocidad} onValueChange={rep.setVelocidad}>
            <SelectTrigger size="sm" aria-label={t("reporteria.int.velocidad")}><SelectValue /></SelectTrigger>
            <SelectContent>{["0.25", "0.5", "1", "1.25", "1.5", "2", "3"].map((v) => <SelectItem key={v} value={v}>{v.replace(".", ",")}x</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      {/* Quién habla: una fila por persona, con las esperas y las marcas. */}
      <div className="flex flex-col gap-1.5" role="group" aria-label={t("reporteria.int.turnos")}>
        {(["agente", "cliente"] as const).map((quien) => (
          <div key={quien} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-2">
            <span className="text-xs text-muted-foreground">{t(`reporteria.int.${quien}`)}</span>
            <div className="relative h-4 rounded bg-muted">
              {i.frases.map((f, n) =>
                f.quien !== quien ? null : (
                  <button
                    key={f.seg} type="button" title={f.texto} aria-label={t("reporteria.int.irA", { hora: reloj(f.seg) })} onClick={() => rep.ir(f.seg)}
                    className={cn("absolute inset-y-0.5 rounded-sm hover:brightness-110", quien === "agente" ? "bg-chart-1" : "bg-chart-5")}
                    style={{ left: pct(f.seg), width: `calc(${pct(finDeFrase(i.frases, n, duracion) - f.seg)} - 2px)` }}
                  />
                )
              )}
              <span aria-hidden className="pointer-events-none absolute -inset-y-0.5 w-0.5 bg-foreground" style={{ left: pct(rep.pos) }} />
            </div>
          </div>
        ))}
        {(i.compartidas ?? []).map((c) => (
          <Pista key={c.id} rotulo={t(`reporteria.pista.compartida.${c.de}`)}>
            <button type="button" onClick={() => rep.ir(c.desde ?? 0)} aria-label={t("reporteria.int.irA", { hora: reloj(c.desde ?? 0) })} title={`${reloj(c.desde ?? 0)} – ${reloj(c.hasta ?? duracion)}`} className="absolute inset-y-0.5 rounded-sm bg-chart-3" style={{ left: pct(c.desde ?? 0), width: pct((c.hasta ?? duracion) - (c.desde ?? 0)) }} />
          </Pista>
        ))}
        {i.esperas.length > 0 && <Pista rotulo={t("reporteria.int.espera")}>{i.esperas.map((e) => <button key={e.desde} type="button" onClick={() => rep.ir(e.desde)} aria-label={t("reporteria.int.irA", { hora: reloj(e.desde) })} title={`${reloj(e.desde)} – ${reloj(e.hasta)}`} className="absolute inset-y-0.5 rounded-sm bg-warning" style={{ left: pct(e.desde), width: pct(e.hasta - e.desde) }} />)}</Pista>}
        {marcas.length > 0 && <Pista rotulo={t("reporteria.int.marcasCorto")}>{marcas.map((m, n) => <button key={n} type="button" onClick={() => rep.ir(m.seg)} aria-label={`${m.texto}, ${reloj(m.seg)}`} title={m.texto} className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={{ left: pct(m.seg) }} />)}</Pista>}
      </div>
    </>
  );
}

const finDeFrase = (frases: Frase[], n: number, duracion: number) => Math.min(duracion, frases[n + 1]?.seg ?? duracion);

function Pista({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-2">
      <span className="text-xs text-muted-foreground">{rotulo}</span>
      <div className="relative h-4 rounded bg-muted">{children}</div>
    </div>
  );
}

// --- Transcripción ----------------------------------------------------------

function Hora({ seg, onIr }: { seg: number; onIr?: (s: number) => void }) {
  const t = useT();
  if (!onIr) return <span className="text-xs text-muted-foreground tabular-nums">{reloj(seg)}</span>;
  return <button type="button" onClick={() => onIr(seg)} aria-label={t("reporteria.int.irA", { hora: reloj(seg) })} className="text-xs text-chart-1 tabular-nums hover:underline">{reloj(seg)}</button>;
}

function Transcripcion({ i, agente, frases, vivo, pos, onIr }: { i: Interaccion; agente: string; frases: Frase[]; vivo: boolean; pos: number | null; onIr?: (s: number) => void }) {
  const t = useT();
  const [buscar, setBuscar] = useState("");
  const [sigue, setSigue] = useState(true);
  const caja = useRef<HTMLOListElement>(null);
  const q = buscar.trim().toLowerCase();
  const coincide = useMemo(() => frases.filter((f) => q && f.texto.toLowerCase().includes(q)), [frases, q]);
  // La frase que se está escuchando: la última que ya empezó.
  const actual = pos === null ? -1 : frases.reduce((a, f, n) => (f.seg <= pos ? n : a), -1);
  const foco = vivo ? frases.length - 1 : actual;

  useEffect(() => {
    const ol = caja.current;
    const el = ol?.children[foco] as HTMLElement | undefined;
    if (!ol || !el || !sigue || q) return;
    // Se mueve solo la caja, no la pantalla.
    ol.scrollTo({ top: el.offsetTop - ol.clientHeight / 2 + el.clientHeight / 2 });
  }, [foco, sigue, q]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-2">
        <InputGroup>
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder={t("reporteria.int.buscar")} aria-label={t("reporteria.int.buscar")} />
        </InputGroup>
        {q && <span className="shrink-0 text-xs text-muted-foreground" role="status">{t("reporteria.int.coincidencias", { n: coincide.length })}</span>}
      </div>
      {!sigue && (vivo || pos !== null) && <Button size="xs" variant="outline" className="self-center" onClick={() => setSigue(true)}>{t("reporteria.int.seguir")}</Button>}
      <ol ref={caja} className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1" onWheel={() => setSigue(false)} onTouchMove={() => setSigue(false)} data-testid="transcripcion">
        {frases.length === 0 && <li className="text-sm text-muted-foreground">{t("reporteria.int.esperandoTexto")}</li>}
        {frases.map((f, n) => (
          <li
            key={f.seg}
            aria-current={n === actual || undefined}
            className={cn("max-w-[88%] rounded-lg px-3 py-2 text-sm", f.quien === "agente" ? "self-end bg-accent text-accent-foreground" : "self-start bg-muted dark:bg-background", n === actual && "ring-2 ring-primary", q && !coincide.includes(f) && "opacity-40")}
          >
            <span className="flex items-baseline gap-2">
              <span className="text-xs font-medium">{f.quien === "agente" ? agente : i.cliente}</span>
              <Hora seg={f.seg} onIr={onIr && ((s) => { setSigue(true); onIr(s); })} />
            </span>
            {f.texto}
          </li>
        ))}
      </ol>
    </div>
  );
}
