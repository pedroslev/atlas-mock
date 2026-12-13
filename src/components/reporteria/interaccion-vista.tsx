"use client";

// Una interacción, en curso o terminada, en la misma pantalla (ATLAS-1585), con dirección propia.
// Inspirada en el detalle de la grabación de Analytics.
// MOCK: las que están en curso terminan solas cuando se acaba el guion, para ver el paso a
// «Procesando» y después al reproductor. No hay audio ni video reales.
// REAL: el estado cambia con los eventos de la interacción. En curso pide el permiso Monitorear;
// terminada, Revisar historial y grabaciones. La transcripción en vivo de voz hoy no existe en Atlas.

import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ChevronLeft, ChevronRight, Download, ExternalLink, FastForward, GripHorizontal, Headset, ListX, Loader2, Maximize2, Mic, Pause, MessageSquare, MessageSquareLock, PhoneForwarded, PictureInPicture2, Play, Rewind, Search, SlidersHorizontal, Tags, UserCheck, UserPlus, Volume2, VolumeX, X,
} from "lucide-react";
import { IconoEnCurso, IndicadorHabla, Vumetro } from "@/components/pad-mock/vumetro";
import { PageHeader } from "@/components/layout/page-header";
import { AccionesAgente, ConfirmarAccion } from "@/components/reporteria/acciones-agente";
import { ConAtajo, useAtajosDeMonitoreo, useEtiquetaFicha, useEtiquetaSolapa } from "@/components/reporteria/atajos";
import { Rol } from "@/components/reporteria/rol";
import { ICONO_CANAL, PuntoEnVivo, useAviso, useMontado, useSegundos } from "@/components/reporteria/comunes";
import { DescargaDialog } from "@/components/reporteria/descarga-dialog";
import { DatosCliente, Filas, Seccion, veCampo } from "@/components/reporteria/datos-cliente";
import { Adjunto, Conversacion } from "@/components/reporteria/conversacion";
import { useMantener, VaRapido, type Mantener } from "@/components/reporteria/mantener";
import { ControlesVisor, Imagen, useVisor, VisorVideo, type Encuadre, type Nombres, type Visor } from "@/components/reporteria/visor-video";
import { NoEsta } from "@/components/reporteria/no-esta";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/lib/i18n";
import { enCursoDe, fichaDe, fuentesDe, getInteraccion, nombreAgente, nombreCampania, pantallasDe, SEG_PROCESO, type FaseInteraccion, type Frase, type Interaccion, type Mensaje } from "@/lib/mock-interacciones";
import { campanias } from "@/lib/mock-data";
import { reloj, YO } from "@/lib/mock-reporteria";
import { createMockStore } from "@/lib/mock-store";
import { cn } from "@/lib/utils";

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

// --- Interacción abierta ------------------------------------------------------
// Vive en el layout de Olimpo, no en el tablero: así sigue en Picture-in-Picture mientras la
// persona navega (mismo comportamiento que el del video en Hermes).

/** Cómo quedó una interacción al pasar a otra del mismo agente o a Picture-in-Picture: al volver, sigue igual. */
type Foto = {
  id: string;
  accion: string | null; pos: number; andando: boolean; atras: boolean; visor: Encuadre; enMonitor: boolean; mudo: boolean; vol: Vol; solapa: string; borrador: string;
  propios: Mensaje[]; marcas: { seg: number; texto: string }[];
  /** Hasta qué segundo se vio: lo que llegó después es nuevo. */
  visto: number;
};
/** `seg` son los segundos que ya pasaron en el guion; `fotos`, las que ya se miraron. */
type Sesion = {
  id: string; seg: number; fotos: Record<string, Foto>;
  /** Cómo se estaba mirando la pantalla del agente: es la misma al pasar de una interacción a otra. */
  pantalla?: Encuadre;
};
const AbrirContext = createContext<(id: string) => void>(() => {});
export const useAbrirInteraccion = () => useContext(AbrirContext);

/** Guion del mock: en curso hasta la última frase, unos segundos procesando y después terminada. */
function estadoDe(i: Interaccion, seg: number) {
  const viva = i.fase === "curso";
  const fin = viva ? (i.frases.at(-1)?.seg ?? 0) + 4 : i.duracion;
  const ahora = i.duracion + seg - (i.llega ?? 0);
  // Un chat no tiene grabación: al terminar ya está completo.
  const proceso = i.canal === "chat" ? 0 : SEG_PROCESO;
  const fase: FaseInteraccion = !viva ? i.fase : ahora < fin ? "curso" : ahora < fin + proceso ? "procesando" : "terminada";
  return { ahora, fase, duracion: fase === "curso" ? ahora : fin };
}

/**
 * Las alertas que la campaña tiene en Visualización: las mismas que ve el agente en Hermes. Apagada,
 * tampoco se ve acá.
 */
function alertasDe(i: Interaccion) {
  const p = campanias.find((c) => c.id === i.campaniaId)?.parametros;
  const d = p?.displaySettings;
  return {
    duracion: d?.durationAlert.enabled ? d.durationAlert.valor : 0,
    espera: d?.holdAlert.enabled && p?.agentControls.allowHold ? d.holdAlert.valor : 0,
    respuesta: d?.noReplyAlert.enabled ? d.noReplyAlert.valor : 0,
  };
}

/** Lo que se pierde al irse. En un chat un susurro es un mensaje suelto: solo se pierde lo que falta enviar. */
const loQueCorta = (i: Interaccion, accion: string | null, borrador: string) => (i.canal === "chat" && accion === "susurrar" ? (borrador.trim() ? "borrador" : null) : accion);

/**
 * En cuál de sus interacciones está parado el agente: la que tiene abierta en Hermes.
 * MOCK: pasa de una a otra cada 20 segundos, y arranca en la primera.
 * REAL: lo tiene que informar Hermes; hoy Atlas no lo registra.
 */
function dondeEsta(agenteId: string, seg: number, tomadas: string[]): Interaccion | undefined {
  const abiertas = enCursoDe(agenteId, seg).filter((x) => estadoDe(x, seg).fase === "curso" && !tomadas.includes(x.id));
  return abiertas[Math.floor(seg / 20) % abiertas.length];
}

/** Si las terminadas se cierran solas. Se recuerda para cada persona. */
const cerrarSolasStore = createMockStore("atlas-mock-reporteria-cerrar-solas", false);

/** Minutos y segundos, y las horas solo si hay. */
const corto = (s: number) => reloj(s).replace(/^00:/, "");

/** Qué pasa en una interacción que no se está mirando. */
function novedades(i: Interaccion, seg: number, foto?: Foto, respondida = -1) {
  const { ahora, fase, duracion } = estadoDe(i, seg);
  const mensajes = (i.chat ?? []).filter((m) => m.seg <= ahora && m.quien !== "sistema");
  const ultimo = mensajes.at(-1);
  const alertas = alertasDe(i);
  const curso = fase === "curso";
  // Si contestó el supervisor, el cliente ya no está esperando.
  const sinResponder = i.canal === "chat" && curso && ultimo?.quien === "cliente" && ultimo.seg > respondida ? ahora - ultimo.seg : 0;
  const hold = curso ? i.esperas.find((e) => e.desde <= ahora && ahora < e.hasta) : undefined;
  const enEspera = hold ? ahora - hold.desde : 0;
  return {
    fase, duracion,
    nuevos: mensajes.filter((m) => m.seg > (foto?.visto ?? (i.llega ? -1 : i.duracion))).length,
    alertas, enEspera,
    sinResponder: alertas.respuesta && sinResponder >= alertas.respuesta ? sinResponder : 0,
    pasoDuracion: curso && alertas.duracion > 0 && duracion >= alertas.duracion * 60,
    pasoEspera: alertas.espera > 0 && enEspera >= alertas.espera,
    accion: foto?.accion === "tomar" ? "tomar" : curso ? loQueCorta(i, foto?.accion ?? null, foto?.borrador ?? "") : null,
  };
}

/** Antes de cortar un susurro o una intervención, se avisa. */
function AvisoDeCorte({ accion, nombre, seguir, onQuedarme, onSeguir }: { accion: string | null; nombre: string; seguir: string; onQuedarme: () => void; onSeguir: () => void }) {
  const t = useT();
  return (
    <AlertDialog open={accion !== null} onOpenChange={(v) => !v && onQuedarme()}>
      {accion && (
        <AlertDialogContent data-testid="aviso-corte">
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`reporteria.corte.${accion}.titulo`, { nombre })}</AlertDialogTitle>
            <AlertDialogDescription>{t(`reporteria.corte.${accion}.desc`)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction variant="outline" onClick={onSeguir}>{seguir}</AlertDialogAction>
            <AlertDialogCancel variant="default">{t("reporteria.corte.quedarme")}</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}

const direccion = (id: string) => `/reporteria/interacciones/${id}`;
/** Es la misma, u otra de las que atiende ahora el mismo agente. */
function delMismoAgente(a: string, b: string) {
  const x = getInteraccion(a);
  const y = getInteraccion(b);
  return !!x && !!y && (x.id === y.id || (x.fase === "curso" && y.fase === "curso" && x.agenteId === y.agenteId));
}

/** Desde dónde se abrió, para volver igual. */
const CLAVE_VUELTA = "atlas-mock-reporteria-vuelta";
type Vuelta = { direccion: string; scroll: number };
// En la pestaña y no en memoria: tiene que sobrevivir a una recarga.
const leerVuelta = (): Vuelta | null => {
  try {
    return JSON.parse(window.sessionStorage.getItem(CLAVE_VUELTA) ?? "null");
  } catch {
    return null;
  }
};
const anotarVuelta = (v: Vuelta) => window.sessionStorage.setItem(CLAVE_VUELTA, JSON.stringify(v));
/** Por un link directo no hay de dónde volver: va al tablero donde está ese tipo de interacción. */
const adondeVolver = (i?: Interaccion) => leerVuelta()?.direccion ?? `/reporteria/tableros/${i?.fase === "curso" ? "supervision-en-vivo" : "interacciones"}`;
export const ultimoPunto = () => [...document.querySelectorAll("main")].at(-1);
/** Al volver a la pantalla de origen, queda a la altura en la que estaba. */
export function useVolverAlPunto() {
  useEffect(() => {
    const v = leerVuelta();
    if (v?.direccion !== window.location.pathname || !v.scroll) return;
    const id = setTimeout(() => {
      ultimoPunto()?.scrollTo({ top: v.scroll });
      anotarVuelta({ ...v, scroll: 0 });
    }, 50);
    return () => clearTimeout(id);
  }, []);
}

type Lugar = { entrar: (id: string, hueco: HTMLElement) => void; salir: () => void };
const LugarContext = createContext<Lugar>({ entrar: () => {}, salir: () => {} });

/**
 * La interacción abierta vive acá, en el layout de Olimpo. Su pantalla le presta un lugar donde
 * dibujarse; si la persona se va a otra, sigue sola en Picture-in-Picture.
 */
export function InteraccionProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const router = useRouter();
  const [abierta, setAbierta] = useState<(Sesion & { n: number; pip: boolean }) | null>(null);
  const [hueco, setHueco] = useState<HTMLElement | null>(null);
  // Con qué participa en lo que está abierto, y lo que quiso abrir mientras tanto.
  const participando = useRef<string | null>(null);
  const lectorRef = useRef<Lector | null>(null);
  const pidioPip = useRef(false);
  const [pendiente, setPendiente] = useState<{ id: string; accion: string } | null>(null);
  const i = abierta && getInteraccion(abierta.id);

  function nueva(id: string, n: number) {
    return { id, seg: getInteraccion(id)?.llega ?? 0, fotos: {}, pip: false, n };
  }
  function abrirYa(id: string) {
    lectorRef.current = null;
    setAbierta(nueva(id, (abierta?.n ?? 0) + 1));
    router.push(direccion(id));
  }
  function abrir(id: string) {
    if (!window.location.pathname.startsWith("/reporteria/interacciones/")) {
      anotarVuelta({ direccion: window.location.pathname, scroll: ultimoPunto()?.scrollTop ?? 0 });
    }
    // Otra del mismo agente no reemplaza: se pasa a esa sin cortar nada.
    if (abierta && delMismoAgente(abierta.id, id)) router.push(direccion(id));
    else if (participando.current) setPendiente({ id, accion: participando.current });
    else abrirYa(id);
  }
  function cambiar(id: string) {
    const foto = lectorRef.current?.();
    setAbierta((x) => x && { ...x, ...guardar(x, foto), id });
    // La dirección es la de la que se está mirando.
    window.history.replaceState(null, "", direccion(id));
  }
  function cerrar() {
    lectorRef.current = null;
    setAbierta(null);
    if (hueco) router.push(adondeVolver(i ?? undefined));
  }
  const lugar: Lugar = {
    entrar: (id, donde) => {
      const foto = lectorRef.current?.();
      setHueco(donde);
      setAbierta((x) => (x && delMismoAgente(x.id, id) ? { ...x, ...guardar(x, foto), id, pip: false } : nueva(id, (x?.n ?? 0) + 1)));
    },
    salir: () => {
      const foto = lectorRef.current?.();
      const aPip = pidioPip.current;
      pidioPip.current = false;
      setHueco(null);
      setAbierta((x) => {
        if (!x) return null;
        // Una terminada que no se está reproduciendo no tiene nada para seguir.
        const sigue = aPip || getInteraccion(x.id)?.fase === "curso" || !!foto?.andando;
        return sigue ? { ...x, ...guardar(x, foto), pip: true } : null;
      });
    },
  };
  return (
    <AbrirContext.Provider value={abrir}>
      <LugarContext.Provider value={lugar}>
        {children}
        {abierta && i && (
          <SesionVista
            key={abierta.n} sesion={abierta} modo={hueco ? "pagina" : abierta.pip ? "pip" : "espera"} hueco={hueco} lectorRef={lectorRef}
            onCambiar={cambiar} onVolver={() => router.push(direccion(abierta.id))} onCerrar={cerrar}
            onPip={() => {
              pidioPip.current = true;
              router.push(adondeVolver(i));
            }}
            onParticipar={(x) => { participando.current = x; }}
          />
        )}
        <AvisoDeCorte
          accion={pendiente?.accion ?? null} nombre={i ? nombreAgente(i.agenteId) : ""} seguir={t("reporteria.corte.abrir")}
          onQuedarme={() => setPendiente(null)}
          onSeguir={() => {
            const p = pendiente;
            setPendiente(null);
            if (p) abrirYa(p.id);
          }}
        />
      </LugarContext.Provider>
    </AbrirContext.Provider>
  );
}

type Lector = () => Foto;
function guardar(s: Sesion, foto?: Foto): Pick<Sesion, "fotos" | "pantalla"> {
  if (!foto) return { fotos: s.fotos, pantalla: s.pantalla };
  return { fotos: { ...s.fotos, [foto.id]: foto }, pantalla: foto.enMonitor ? foto.visor : s.pantalla };
}

/** La pantalla de una interacción. Solo presta el lugar: lo que se ve lo dibuja InteraccionProvider. */
export function InteraccionPagina({ id }: { id: string }) {
  const t = useT();
  const montado = useMontado();
  if (!montado) return null;
  if (!getInteraccion(id)) return <NoEsta texto={t("reporteria.int.noEsta")} />;
  return <Hueco key={id} id={id} />;
}

function Hueco({ id }: { id: string }) {
  const { entrar, salir } = useContext(LugarContext);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (caja.current) entrar(id, caja.current);
    return salir;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al entrar y al salir de la pantalla
  }, [id]);
  return <div ref={caja} data-testid="pantalla-interaccion" />;
}

/**
 * Lo que se está mirando de un agente: una interacción o, si atiende varias a la vez, todas. Pasar
 * de una a otra no corta la escucha ni la participación. Las que le ingresan se suman solas.
 */
function SesionVista({
  sesion, modo, hueco, lectorRef, onCambiar, onPip, onVolver, onCerrar, onParticipar,
}: {
  sesion: Sesion;
  /** `espera`: mientras se abre su pantalla. */
  modo: "pagina" | "pip" | "espera";
  hueco: HTMLElement | null;
  lectorRef: RefObject<Lector | null>;
  onCambiar: (id: string) => void;
  onPip: () => void;
  onVolver: () => void;
  onCerrar: () => void;
  onParticipar: (accion: string | null) => void;
}) {
  const t = useT();
  const i = getInteraccion(sesion.id)!;
  const viva = i.fase === "curso";
  const seg = useSegundos(viva) + useState(sesion.seg)[0];
  const [accionActual, setAccionActual] = useState<string | null>(null);
  const [cerrando, setCerrando] = useState(false);
  const { avisar, nodo } = useAviso();
  // Cuándo le contestó el supervisor al cliente, en cada chat.
  const [respondidas, setRespondidas] = useState<Record<string, number>>({});
  const agente = nombreAgente(i.agenteId);
  const solas = useSyncExternalStore(cerrarSolasStore.subscribe, cerrarSolasStore.read, cerrarSolasStore.serverSnapshot);
  const [cerradas, setCerradas] = useState<string[]>([]);
  const atendidas = viva ? enCursoDe(i.agenteId, seg) : [i];
  // Las que tomó el supervisor ya no son del agente: siguen en su Hermes.
  const tomadas = atendidas.filter((x) => (x.id === i.id ? accionActual : sesion.fotos[x.id]?.accion) === "tomar").map((x) => x.id);
  const terminadas = atendidas.filter((x) => (estadoDe(x, seg).fase !== "curso" || tomadas.includes(x.id)) && !cerradas.includes(x.id));
  // La que se está mirando no se cierra sola: se va al pasar a otra.
  const todas = atendidas.filter((x) => x.id === i.id || !(cerradas.includes(x.id) || (solas && terminadas.includes(x))));
  const donde = viva ? dondeEsta(i.agenteId, seg, tomadas) : undefined;
  function cerrarTerminadas() {
    setCerradas([...cerradas, ...terminadas.map((x) => x.id)]);
    if (!terminadas.includes(i)) return;
    const sigue = todas.find((x) => !terminadas.includes(x));
    if (sigue) onCambiar(sigue.id);
    else onCerrar();
  }
  function cambiarSolas(v: boolean) {
    // Las que ya se cerraron solas no vuelven a aparecer al apagarlo.
    if (!v) setCerradas([...cerradas, ...terminadas.filter((x) => x.id !== i.id).map((x) => x.id)]);
    cerrarSolasStore.write(v);
  }
  const otras = todas.filter((x) => x.id !== i.id).map((x) => novedades(x, seg, sesion.fotos[x.id], respondidas[x.id]));
  // Irse no corta lo que tomó: lo atiende en Hermes.
  const enOtra = otras.find((x) => x.accion && x.accion !== "tomar")?.accion ?? null;
  const participando = (accionActual === "tomar" ? null : accionActual) ?? enOtra;
  useEffect(() => {
    onParticipar(participando);
    return () => onParticipar(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuando cambia con qué participa
  }, [participando]);
  const cerrar = () => (participando ? setCerrando(true) : onCerrar());

  useAtajosDeMonitoreo(modo === "pagina");
  if (modo === "espera") return null;
  const contenido = (
    <Contenido
      key={i.id} i={i} modo={modo} seg={seg} foto={sesion.fotos[i.id]} pantalla={sesion.pantalla} lectorRef={lectorRef} nuevosEnOtras={otras.reduce((n, x) => n + x.nuevos, 0)} accionEnOtra={enOtra}
      viva={viva} agenteEn={donde && donde.id !== i.id ? donde : undefined} onIrAlAgente={() => donde && onCambiar(donde.id)}
      onPip={onPip} onVolver={onVolver} onCerrar={cerrar} onParticipar={setAccionActual} onResponder={(s) => setRespondidas((r) => ({ ...r, [i.id]: s }))}
    />
  );
  // Lo que está pasando se titula con el agente; una terminada, con la interacción (en Contenido).
  const titulo = <span className="inline-flex items-center gap-2"><Headset aria-hidden className="size-5 shrink-0 text-chart-1" />{t("reporteria.varias.monitoreando", { nombre: agente })}</span>;
  const fila = viva && (
      <FilaDeInteracciones todas={todas} actual={i.id} donde={donde?.id} accionActual={accionActual} seg={seg} fotos={sesion.fotos} respondidas={respondidas} agente={agente} onCambiar={onCambiar} />
  );
  // Siempre en el mismo lugar: sin nada para cerrar, deshabilitado. Los dos llevan el mismo ícono,
  // y el automático se distingue por la A.
  const hayParaCerrar = !solas && terminadas.length > 0;
  const textoCerrar = hayParaCerrar ? t("reporteria.varias.cerrarTerminadas", { n: terminadas.length }) : t("reporteria.varias.sinTerminadas");
  const cierre = viva && atendidas.length > 1 && (
    <>
      <ConAtajo atajo="cerrarTerminadas" texto={textoCerrar}>
        <Button variant="ghost" size="icon-sm" className="relative" disabled={!hayParaCerrar} aria-label={textoCerrar} onClick={cerrarTerminadas} data-testid="cerrar-terminadas">
          <ListX />
          {hayParaCerrar && <span aria-hidden className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[0.6rem] leading-none font-medium text-background tabular-nums">{terminadas.length}</span>}
        </Button>
      </ConAtajo>
      {/* Se elige una vez y se recuerda: alcanza con un ícono, marcado cuando está activo. */}
      <ConAtajo atajo="cerrarSolas" texto={t(solas ? "reporteria.varias.cerrarSolasSi" : "reporteria.varias.cerrarSolas")}>
        <Button variant="ghost" size="icon-sm" aria-pressed={solas} aria-label={t("reporteria.varias.cerrarSolas")} onClick={() => cambiarSolas(!solas)} data-testid="cerrar-solas" className={cn("relative", solas && "bg-accent text-primary ring-1 ring-primary hover:bg-accent hover:text-primary")}>
          <ListX />
          <span aria-hidden className="absolute right-0.5 bottom-0.5 rounded-[2px] bg-background px-px text-[0.5rem] leading-none font-bold in-aria-pressed:bg-accent">A</span>
        </Button>
      </ConAtajo>
    </>
  );
  const avisoCierre = (
    <AvisoDeCorte accion={cerrando ? participando : null} nombre={agente} seguir={t("reporteria.corte.cerrar")} onQuedarme={() => setCerrando(false)} onSeguir={() => { setCerrando(false); onCerrar(); }} />
  );
  if (modo === "pip" || !hueco) return <>{contenido}{avisoCierre}</>;
  return createPortal(
    <div className="@container flex flex-col gap-4">
      {viva && <PageHeader onBack={cerrar} title={titulo} actions={
        <div className="flex items-center gap-2">
          {/* Sobre el agente, a la izquierda; cómo se ve esta pantalla, a la derecha. */}
          <AccionesAgente agente={{ id: i.agenteId, nombre: agente, yo: false, enCurso: [] }} avisar={avisar} />
          <span aria-hidden className="h-5 w-px bg-border" />
          <div role="group" aria-label={t("reporteria.varias.controles")} className="flex items-center gap-0.5">{cierre}<OtraPestania id={i.id} /></div>
        </div>
      } />}
      {fila}
      {contenido}
      {avisoCierre}
      {nodo}
    </div>,
    hueco
  );
}

/** Para mirar dos agentes a la vez: en Olimpo hay uno por pestaña. */
function OtraPestania({ id }: { id: string }) {
  const t = useT();
  return (
    <ConAtajo atajo="otraPestania" texto={t("reporteria.int.otraPestania")}>
      <a href={direccion(id)} target="_blank" rel="noreferrer" aria-label={t("reporteria.int.otraPestania")} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}><ExternalLink /></a>
    </ConAtajo>
  );
}

/** Todo lo que atiende el agente, con lo que pasa en cada una aunque no se la esté mirando. */
function FilaDeInteracciones({
  todas, actual, donde, accionActual, seg, fotos, respondidas, agente, onCambiar,
}: {
  todas: Interaccion[]; actual: string; donde?: string; accionActual: string | null; seg: number; fotos: Record<string, Foto>; respondidas: Record<string, number>; agente: string; onCambiar: (id: string) => void;
}) {
  const t = useT();
  const enCurso = todas.filter((x) => estadoDe(x, seg).fase === "curso").length;
  const titulo = t(`reporteria.varias.titulo.${enCurso === 0 ? "cero" : enCurso === 1 ? "uno" : "otros"}`, { nombre: agente, n: enCurso });
  const caja = useRef<HTMLDivElement>(null);
  const tira = useRef<HTMLDivElement>(null);
  // Las que no entran, de cada lado.
  const [fuera, setFuera] = useState<{ antes: string[]; despues: string[] }>({ antes: [], despues: [] });
  function medir() {
    const c = caja.current;
    if (!c || !tira.current) return;
    const fichas = [...tira.current.children] as HTMLElement[];
    const ids = (f: (x: HTMLElement) => boolean) => fichas.filter(f).map((x) => x.dataset.id ?? "");
    setFuera({
      antes: ids((x) => x.offsetLeft < c.scrollLeft - 4),
      despues: ids((x) => x.offsetLeft + x.offsetWidth > c.scrollLeft + c.clientWidth + 4),
    });
  }
  useEffect(() => {
    const ro = new ResizeObserver(medir);
    if (caja.current) ro.observe(caja.current);
    if (tira.current) ro.observe(tira.current);
    return () => ro.disconnect();
  }, []);
  // La que se está mirando siempre queda a la vista.
  useEffect(() => {
    const c = caja.current;
    const x = tira.current?.querySelector<HTMLElement>(`[data-id="${actual}"]`);
    if (!c || !x) return;
    if (x.offsetLeft < c.scrollLeft) c.scrollTo({ left: x.offsetLeft });
    else if (x.offsetLeft + x.offsetWidth > c.scrollLeft + c.clientWidth) c.scrollTo({ left: x.offsetLeft + x.offsetWidth - c.clientWidth });
  }, [actual]);
  const esNueva = (x: Interaccion) => !!x.llega && x.id !== actual && !fotos[x.id];
  const conNovedades = (ids: string[]) =>
    todas.some((x) => {
      if (!ids.includes(x.id) || x.id === actual) return false;
      const n = novedades(x, seg, fotos[x.id], respondidas[x.id]);
      if (n.fase !== "curso") return false;
      return esNueva(x) || n.nuevos > 0 || (n.accion !== "tomar" && (n.sinResponder > 0 || n.pasoEspera));
    });
  const flecha = (lado: "antes" | "despues") => {
    const avisa = conNovedades(fuera[lado]);
    const texto = `${t(lado === "antes" ? "reporteria.varias.anteriores" : "reporteria.varias.siguientes")}${avisa ? `. ${t("reporteria.varias.conNovedades")}` : ""}`;
    if (fuera.antes.length + fuera.despues.length === 0) return null;
    return (
      <Button
        variant="outline" size="icon" className="relative shrink-0" disabled={fuera[lado].length === 0} aria-label={texto} title={texto} data-testid={`fila-${lado}`}
        onClick={() => caja.current?.scrollBy({ left: (lado === "antes" ? -0.8 : 0.8) * caja.current.clientWidth, behavior: "smooth" })}
      >
        {lado === "antes" ? <ChevronLeft /> : <ChevronRight />}
        {avisa && <span aria-hidden className="absolute -top-1 -right-1 size-2.5 rounded-full bg-primary" data-testid={`novedad-${lado}`} />}
      </Button>
    );
  };
  const etiquetaFicha = useEtiquetaFicha();
  const pos = todas.findIndex((x) => x.id === actual);
  const saltar = (a: "anterior" | "siguiente") => {
    const otra = todas[pos + (a === "anterior" ? -1 : 1)];
    return <button key={a} type="button" tabIndex={-1} aria-hidden className="absolute size-px opacity-0" disabled={!otra} data-atajo-monitoreo={a} onClick={() => otra && onCambiar(otra.id)} />;
  };
  const ultimaNueva = todas.filter((x) => x.llega).at(-1);
  return (
    <nav aria-label={titulo} className="relative flex min-w-0 items-center gap-2" data-testid="varias-interacciones">
      <span className="sr-only" role="status">{ultimaNueva ? t("reporteria.varias.ingreso", { cliente: ultimaNueva.cliente }) : ""}</span>
      {saltar("anterior")}
      {saltar("siguiente")}
      {flecha("antes")}
      <div ref={caja} onScroll={medir} className="relative min-w-0 flex-1 overflow-x-auto pt-2 [scrollbar-width:none]" data-testid="fila-caja">
        <div ref={tira} className="flex w-max gap-2">
        {todas.map((x, orden) => {
          const Icono = ICONO_CANAL[x.canal];
          const aca = x.id === actual;
          const foto = fotos[x.id];
          const n = novedades(x, seg, foto, respondidas[x.id]);
          const accion = aca ? accionActual : n.accion;
          const nuevos = aca ? 0 : n.nuevos;
          const escuchando = !aca && x.canal !== "chat" && n.fase === "curso" && !!foto && !foto.mudo && !foto.atras;
          // Un círculo: vacío si es nueva, y con la cantidad cuando hay mensajes. En una terminada no hay a qué llegar.
          const terminada = n.fase !== "curso";
          const avisoNuevos = [esNueva(x) && t("reporteria.varias.nueva"), nuevos > 0 && t(nuevos === 1 ? "reporteria.varias.nuevos.uno" : "reporteria.varias.nuevos.otros", { n: nuevos })].filter(Boolean).join(" · ");
          return (
            <ConAtajo key={x.id} texto={<>{nombreCampania(x.campaniaId)} · {x.cliente}{orden < 9 && <Kbd>{etiquetaFicha(orden + 1)}</Kbd>}</>}>
            <button
              type="button" aria-current={aca || undefined} onClick={() => !aca && onCambiar(x.id)} data-ficha data-id={x.id} data-testid={`ir-${x.id}`}
              className={cn("relative flex w-64 shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm", aca ? "border-primary bg-accent text-accent-foreground" : "border-border hover:bg-muted", terminada && !aca && "border-dashed text-muted-foreground")}
            >
              {x.id === donde && todas.length > 1 && (
                <span title={t("reporteria.varias.acaAyuda")} className="absolute -top-2 right-3 inline-flex items-center gap-1 rounded-full bg-chart-1 px-1.5 text-[0.65rem] leading-4 font-medium text-white" data-testid="agente-aca"><Headset className="size-2.5" />{t("reporteria.varias.aca")}</span>
              )}
              <Icono aria-label={t(`reporteria.int.canal.${x.canal}`)} className="size-4 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{nombreCampania(x.campaniaId)}</span>
                <span className="flex min-w-0 items-baseline text-xs text-muted-foreground tabular-nums">
                  <span className="truncate">{x.cliente}</span>
                  <span className="shrink-0 whitespace-pre"> · </span>
                  <span className="shrink-0">
                  {/* Entra un solo dato: lo que hace el supervisor, después lo que pide atención y, si no, el tiempo. */}
                  {accion ? (
                    <span className="font-medium text-foreground">{t(`reporteria.pip.${accion}`)}</span>
                  ) : terminada ? (
                    t(`reporteria.int.fase.${n.fase}`)
                  ) : n.sinResponder > 0 ? (
                    <span className="font-medium text-destructive" title={t("reporteria.varias.pasoRespuesta", { n: n.alertas.respuesta })} data-testid="sin-responder">{t("reporteria.varias.sinResponder", { tiempo: corto(n.sinResponder) })}</span>
                  ) : n.enEspera > 0 ? (
                    <span className={cn("font-medium", n.pasoEspera && "text-destructive")} title={n.pasoEspera ? t("reporteria.varias.pasoEspera", { n: n.alertas.espera }) : undefined} data-testid="en-espera">{t("reporteria.varias.enEspera", { tiempo: corto(n.enEspera) })}</span>
                  ) : (
                    <span className={cn(n.pasoDuracion && "font-medium text-destructive")} title={n.pasoDuracion ? t("reporteria.varias.pasoDuracion", { n: n.alertas.duracion }) : undefined} data-testid={n.pasoDuracion ? "paso-duracion" : undefined}>{corto(n.duracion)}</span>
                  )}
                  </span>
                </span>
              </span>
              {escuchando && <Volume2 aria-label={t("reporteria.varias.escuchando")} className="size-4 shrink-0 text-muted-foreground" />}
              {avisoNuevos && !terminada && (
                <span role="img" aria-label={avisoNuevos} title={avisoNuevos} data-testid="nuevos" className={cn("flex shrink-0 items-center justify-center rounded-full bg-primary text-[0.7rem] leading-none font-medium text-primary-foreground tabular-nums", nuevos > 0 ? "h-5 min-w-5 px-1" : "size-3")}>{nuevos > 0 ? nuevos : ""}</span>
              )}
            </button>
            </ConAtajo>
          );
        })}
        </div>
      </div>
      {flecha("despues")}
    </nav>
  );
}

function Contenido({
  i, modo, seg, foto, pantalla, lectorRef, nuevosEnOtras, accionEnOtra, viva, agenteEn, onIrAlAgente, onPip, onVolver, onCerrar, onParticipar, onResponder,
}: {
  i: Interaccion;
  modo: "pagina" | "pip";
  seg: number;
  /** Cómo estaba la última vez que se la miró. */
  foto?: Foto;
  pantalla?: Encuadre;
  lectorRef: RefObject<Lector | null>;
  nuevosEnOtras: number;
  /** Con qué participa en otra interacción del mismo agente. */
  accionEnOtra: string | null;
  /** Es lo que el agente está atendiendo, y no una terminada que se abrió desde el historial. */
  viva: boolean;
  /** En qué otra interacción está parado el agente. */
  agenteEn?: Interaccion;
  onIrAlAgente: () => void;
  onPip: () => void;
  onVolver: () => void;
  onCerrar: () => void;
  onParticipar: (accion: string | null) => void;
  /** Le escribió al cliente de un chat, en este segundo. */
  onResponder: (seg: number) => void;
}) {
  const t = useT();
  const agente = nombreAgente(i.agenteId);
  const enCursoAlAbrir = i.fase === "curso";
  const { ahora, fase, duracion } = estadoDe(i, seg);
  const frases = fase === "curso" ? i.frases.filter((f) => f.seg <= ahora) : i.frases;

  const [participacion, setParticipacion] = useState<string | null>(foto?.accion ?? null);
  const conAudio = i.canal !== "chat";
  // En un chat en curso se ve la pantalla del agente, en vivo. No queda grabada con el chat.
  const fuentes = !conAudio && enCursoAlAbrir ? pantallasDe(i.agenteId) : fuentesDe(i);
  const chatConPantalla = !conAudio && fuentes.length > 0;
  const [propios, setPropios] = useState<Mensaje[]>(foto?.propios ?? []);
  const desdeToma = propios.find((m) => m.toma)?.seg ?? Infinity;
  const mensajes = [...(i.chat ?? []).filter((m) => (fase !== "curso" || m.seg <= ahora) && !(m.quien === "agente" && m.seg > desdeToma)), ...propios].sort((a, b) => a.seg - b.seg);
  const rep = useReproductor(conAudio, duracion, foto);
  // En curso se puede retroceder: `vivo` dice si va con el vivo o atrás.
  const [vivo, setVivo] = useState(enCursoAlAbrir && !foto?.atras);
  const curso = fase === "curso";
  if (curso && !vivo && rep.pos >= ahora - 0.5 && rep.quiere) {
    // Alcanzó el vivo.
    setVivo(true);
    rep.parar(0);
  }
  const sigueVivo = curso && vivo;
  const momento = sigueVivo ? ahora : rep.pos;
  const visor = useVisor(fuentes, momento, (i.canal !== "videollamada" && pantalla) || foto?.visor);
  const nombres = { cliente: i.cliente, agente };
  const [vol, setVol] = useState<Vol>(foto?.vol ?? { cliente: 100, agente: 100 });
  const [mudo, setMudo] = useState(foto?.mudo ?? false);
  const [borrador, setBorrador] = useState(foto?.borrador ?? "");
  const [solapa, setSolapa] = useState(foto?.solapa ?? (conAudio ? "texto" : chatConPantalla ? "chat" : "datos"));
  const seccion = useRef<HTMLElement>(null);
  const suena = !mudo && (sigueVivo || rep.andando);
  const habla = frases.reduce<Frase | undefined>((a, f) => (f.seg <= momento ? f : a), undefined)?.quien;

  const tomada = participacion === "tomar";
  const participando = curso || tomada ? participacion : null;
  const etiquetaSolapa = useEtiquetaSolapa();
  const campoMarca = useRef<HTMLInputElement>(null);
  const corta = loQueCorta(i, participando, borrador);
  useEffect(() => {
    onParticipar(corta);
  }, [corta, onParticipar]);

  function volverAlVivo() {
    setVivo(true);
    rep.parar(0);
  }
  /** Participar es siempre en vivo. */
  function participar(a: string | null) {
    if (a) volverAlVivo();
    // La sigue escuchando en Hermes, no acá.
    if (a === "tomar") setMudo(true);
    if (!conAudio) {
      // En un chat el cliente ve quién entra y quién sale de la conversación.
      const yo = nombreAgente(YO);
      const aviso = (texto: string, toma?: boolean): Mensaje => ({ seg: ahora, quien: "sistema", texto, toma });
      const entra = a === "intervenir" || (a === "tomar" && participacion !== "intervenir") ? [aviso(t("reporteria.chat.seSumo", { nombre: yo }))] : [];
      const sale = a === "tomar" ? [aviso(t("reporteria.chat.salio", { nombre: agente }), true)] : participacion === "intervenir" ? [aviso(t("reporteria.chat.salio", { nombre: yo }))] : [];
      if (entra.length + sale.length > 0) setPropios((m) => [...m, ...entra, ...sale]);
      setBorrador("");
    }
    setParticipacion(a);
  }
  // Mover la reproducción. En curso, moverse hacia atrás se despega del vivo.
  const puedeMover = !participando || tomada;
  function ir(s: number) {
    if (!puedeMover) return;
    if (!curso) return rep.ir(s);
    if (s >= ahora - 0.5) return volverAlVivo();
    rep.ir(s);
    if (vivo) {
      setVivo(false);
      rep.andar();
    }
  }
  function alternar() {
    if (!sigueVivo) return rep.alternar();
    // Pausar el vivo lo deja quieto en este momento.
    rep.parar(ahora - 0.6);
    setVivo(false);
  }
  // En el vivo no hay nada más adelante, y participando no se mueve.
  const mantener = useMantener(rep.acelerar, conAudio && puedeMover && !sigueVivo, conAudio && puedeMover ? alternar : undefined);
  const pausado = conAudio && !sigueVivo && !rep.andando;
  const mando = { ir, alternar, andando: sigueVivo || rep.andando, velocidad: rep.velocidad, setVelocidad: rep.setVelocidad, mantener };
  // Quien venía mirando atrás no pierde lo que le falta ver mientras se prepara la grabación.
  const esperando = fase === "procesando" && vivo;

  function pantallaCompleta() {
    if (document.fullscreenElement) document.exitFullscreen();
    else seccion.current?.requestFullscreen().catch(() => {});
  }
  const [marcas, setMarcas] = useState(foto?.marcas ?? i.marcas);
  useEffect(() => {
    lectorRef.current = () => ({
      id: i.id, accion: participando, pos: rep.pos, andando: rep.andando, atras: curso && !vivo, mudo, vol, solapa, borrador, propios, marcas, visto: ahora,
      visor: { fijada: visor.fijada, ocultos: visor.ocultos, zoom: visor.zoom, ...visor.lugarRef.current }, enMonitor: visor.principal?.tipo === "monitor",
    });
  });
  const [nota, setNota] = useState("");
  const [bajando, setBajando] = useState(false);
  const { avisar, nodo } = useAviso();
  const [confirmar, setConfirmar] = useState<"intervenir" | "tomar" | null>(null);

  function agregarMarca() {
    if (!nota.trim()) return;
    // En un chat ya terminado queda al final.
    const cuando = conAudio || curso ? Math.floor(momento) : Math.floor(duracion);
    setMarcas((m) => [...m, { seg: cuando, texto: nota.trim() }].sort((a, b) => a.seg - b.seg));
    setNota("");
  }
  if (modo === "pip") {
    return (
      <>
        <PipInteraccion
          i={i} fase={fase} visor={visor} nombres={nombres} duracion={duracion} momento={momento} sigueVivo={sigueVivo} mando={mando} suena={suena}
          ultimo={mensajes.at(-1)?.texto} participacion={corta} accionEnOtra={accionEnOtra} nuevosEnOtras={nuevosEnOtras}
          onVolver={onVolver} onCerrar={onCerrar}
        />
      </>
    );
  }

  const solapas = [conAudio && "texto", chatConPantalla && "chat", "marcas", "datos"].filter(Boolean);
  const solapaN = (cual: string) => etiquetaSolapa(solapas.indexOf(cual) + 1);
  const IconoCanal = ICONO_CANAL[i.canal];
  const controles = <ControlesVisor visor={visor} onPip={onPip} pantallaCompleta={pantallaCompleta} />;
  const charla = (
    <Conversacion
      className="flex-1" mensajes={mensajes} inicio={i.inicio} cliente={i.cliente} agente={agente} vivo={fase === "curso"}
      escribir={fase === "curso" ? (tomada ? null : (participacion as "susurrar" | "intervenir" | null)) : null}
      borrador={borrador} setBorrador={setBorrador}
      onEnviar={(x) => {
        setPropios((m) => [...m, { seg: ahora, quien: "supervisor", texto: x, privado: participacion === "susurrar" }]);
        if (participacion !== "susurrar") onResponder(ahora);
      }}
    />
  );
  const estado = (
    <>
      {/* En vivo, el estado, el tiempo, el canal y el cliente y la campaña ya están en la fila de interacciones, y el agente en el título. */}
      {!viva && <FaseBadge fase={fase} />}
      {!viva && <span className="tabular-nums">{reloj(duracion)}</span>}
      {!viva && <Rol quien="agente">{agente}</Rol>}
      {!viva && <span className="min-w-0 truncate">{nombreCampania(i.campaniaId)}</span>}
      {(i.clasificacion || fase === "terminada") && <Badge variant="outline" title={t("reporteria.tabla.clasificacion")} data-testid="clasificacion"><Tags />{i.clasificacion ?? t("reporteria.int.sinClasificar")}</Badge>}
    </>
  );
  const botones = (
    <>
      {!conAudio && !chatConPantalla && <ConAtajo atajo="pip" texto={t("reporteria.pip.ir")}><Button variant="ghost" size="icon" aria-label={t("reporteria.pip.ir")} onClick={onPip}><PictureInPicture2 /></Button></ConAtajo>}
      {fase === "curso" ? (
        <>
          {([
            ["susurrar", conAudio ? <Mic key="i" /> : <MessageSquareLock key="i" />, () => participar(participacion === "susurrar" ? null : "susurrar")],
            ["intervenir", <UserPlus key="i" />, () => (participacion === "intervenir" ? participar(null) : setConfirmar("intervenir"))],
            ["tomar", conAudio ? <PhoneForwarded key="i" /> : <UserCheck key="i" />, () => setConfirmar("tomar")],
          ] as const).map(([a, icono, hacer]) => (
            // Participa un supervisor por vez, y después de tomarla ya no hay a quién susurrarle.
            <ConAtajo key={a} atajo={a} texto={t(`reporteria.sup.ayuda.${a}${conAudio ? "" : "Chat"}`)}>
            <Button
              size={viva ? "sm" : "default"} variant={participacion === a ? "default" : "outline"} aria-pressed={a === "tomar" ? undefined : participacion === a}
              disabled={!!i.otroSupervisor || participacion === "tomar"} onClick={hacer}
            >
              {icono}{t(`reporteria.sup.${a}`)}
            </Button>
            </ConAtajo>
          ))}
        </>
      ) : fase === "terminada" ? (
        <ConAtajo atajo="descargar" texto={t("reporteria.int.descargar")}><Button size={viva ? "sm" : "default"} variant="outline" onClick={() => setBajando(true)} data-testid="descargar"><Download />{t("reporteria.int.descargar")}</Button></ConAtajo>
      ) : null}
    </>
  );
  // La pantalla es una sola: si el agente está en otra interacción, lo que se ve no es de esta.
  const IconoOtra = agenteEn && ICONO_CANAL[agenteEn.canal];
  const avisoOtra = agenteEn && IconoOtra && visor.principal?.tipo === "monitor" && (sigueVivo || chatConPantalla) && (
    <ConAtajo atajo="irAlAgente" texto={t("reporteria.varias.irAhi")}>
    <button type="button" onClick={onIrAlAgente} data-testid="agente-en-otra" className="flex max-w-full items-center gap-1.5 rounded-md bg-warning px-2 py-1 text-xs font-medium text-black hover:brightness-95">
      <IconoOtra className="size-3.5 shrink-0" /><span className="truncate">{t("reporteria.varias.enOtra", { cliente: agenteEn.cliente })}</span>
    </button>
    </ConAtajo>
  );
  return (
    <div className="flex flex-col gap-4">
      {!viva && <PageHeader
        onBack={onCerrar}
        title={<span className="inline-flex items-center gap-2"><IconoCanal aria-hidden className="size-5 shrink-0 text-secondary dark:text-muted-foreground" />{t("reporteria.int.de", { canal: t(`reporteria.int.canal.${i.canal}`), cliente: i.cliente })}</span>}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">{estado}</span>
        }
        actions={
          <>
          <OtraPestania id={i.id} />
          {botones}
          </>
        }
      />}

      <div className={cn("grid gap-4", "@2xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]", conAudio || chatConPantalla ? "@5xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]" : "@5xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]")}>
        {conAudio || chatConPantalla ? (
          <section ref={seccion} className={cn("flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10", fuentes.length > 0 && "self-start", "fullscreen:justify-center fullscreen:overflow-y-auto fullscreen:rounded-none")}>
            {esperando ? (
              <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-muted p-6 text-center" role="status">
                <Loader2 className="size-6 text-muted-foreground motion-safe:animate-spin" />
                <p className="font-medium">{t("reporteria.int.procesando")}</p>
                <p className="text-sm text-muted-foreground">{t("reporteria.int.procesandoAyuda")}</p>
              </div>
            ) : fuentes.length > 0 ? (
              <VisorVideo visor={visor} nombres={nombres} aviso={avisoOtra} mantener={mantener} rapida={rep.rapida} pausado={pausado} />
            ) : (
              <SoloAudio mantener={mantener} rapida={rep.rapida} pausado={pausado} canal={i.canal} curso={curso} tiempo={reloj(momento)} suena={suena} habla={suena ? habla : undefined} nombres={nombres} momento={momento} />
            )}
            {chatConPantalla && (
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2" data-testid="pantalla-en-vivo"><PuntoEnVivo />{t("reporteria.vivo.pantalla", { nombre: agente })}</span>
                {controles}
              </div>
            )}
            {conAudio && !esperando && (
              <Reproductor
                i={i} nombres={nombres} frases={frases} duracion={duracion} momento={momento} mando={mando} marcas={marcas} controles={controles}
                vol={vol} setVol={setVol} mudo={mudo} setMudo={setMudo} bloqueado={!puedeMover}
                vivo={curso ? { sigue: sigueVivo, volver: volverAlVivo } : undefined}
              />
            )}
          </section>
        ) : (
          <section aria-label={t("reporteria.int.conversacion")} className="flex h-[max(26rem,min(44rem,100dvh-17rem))] min-w-0 flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10">
            {charla}
          </section>
        )}

        {/* El aviso va de este lado para no mover la pantalla del agente. */}
        <div className="flex h-[max(26rem,min(44rem,100dvh-17rem))] min-w-0 flex-col gap-3">
        {viva && (
          <div className={cn("flex items-center justify-between gap-2", curso && "flex-wrap")} data-testid="detalle-vivo">
            <div className="flex min-w-0 items-center gap-x-3 text-sm text-muted-foreground empty:hidden">{estado}</div>
            <div className="flex shrink-0 flex-wrap gap-2">{botones}</div>
          </div>
        )}
        {fase === "curso" && i.otroSupervisor && <p role="status" className="rounded-lg bg-warning-tint px-3 py-2 text-sm" data-testid="otro-supervisor">{t(`reporteria.sup.otro.${i.otroSupervisor.accion}`, { nombre: i.otroSupervisor.nombre })}</p>}
        {participando && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-lg bg-info-tint px-3 py-2 text-sm">
            <span>{t(`reporteria.sup.hecho.${participando}${conAudio ? "" : "Chat"}`, { nombre: agente })}</span>
            {/* MOCK: abre Hermes, sin la interacción. REAL: se la pasa a su Hermes, donde la atiende, la clasifica y la cierra. */}
            {tomada && <Button size="sm" variant="outline" asChild><a href="/pad" target="hermes">{t("reporteria.sup.irHermes")}</a></Button>}
          </div>
        )}
        <Tabs value={solapa} onValueChange={setSolapa} className="relative min-h-0 min-w-0 flex-1 gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          {/* Lleva al campo de la marca desde cualquier solapa. Sin botón a la vista: lo hace la solapa Marcas. */}
          <button type="button" tabIndex={-1} aria-label={t("reporteria.int.irAMarcar")} className="absolute size-px opacity-0" data-atajo-monitoreo="marcar" onClick={() => { setSolapa("marcas"); setTimeout(() => campoMarca.current?.focus(), 50); }} />
          <TabsList className="w-full">
            {conAudio && <TabsTrigger value="texto" title={solapaN("texto")}>{t(i.chat ? "reporteria.int.conversacion" : "reporteria.int.transcripcion")}</TabsTrigger>}
            {chatConPantalla && <TabsTrigger value="chat" title={solapaN("chat")}>{t("reporteria.panel.chat")}</TabsTrigger>}
            <TabsTrigger value="marcas" title={solapaN("marcas")}>{t("reporteria.int.marcasCorto")} ({marcas.length})</TabsTrigger>
            <TabsTrigger value="datos" title={solapaN("datos")}>{t("reporteria.panel.datos")}</TabsTrigger>
          </TabsList>
          {conAudio && (
            <TabsContent value="texto" className="flex min-h-0 flex-col">
              <Transcripcion i={i} agente={agente} frases={frases} mensajes={i.chat ? mensajes : undefined} vivo={sigueVivo} pos={sigueVivo || esperando ? null : rep.pos} onIr={esperando || !puedeMover ? undefined : ir} />
            </TabsContent>
          )}
          {chatConPantalla && <TabsContent value="chat" className="flex min-h-0 flex-col">{charla}</TabsContent>}
          <TabsContent value="marcas" className="flex min-h-0 flex-col gap-3">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); agregarMarca(); }}>
              <Input ref={campoMarca} value={nota} maxLength={200} onChange={(e) => setNota(e.target.value)} placeholder={t("reporteria.int.comentario")} aria-label={t("reporteria.int.comentario")} />
              <Button type="submit" variant="outline" disabled={!nota.trim()}>{t("reporteria.int.agregarMarca")}</Button>
            </form>
            {marcas.length === 0 && <p className="text-sm text-muted-foreground">{t("reporteria.int.sinMarcas")}</p>}
            <ul className="flex min-h-0 flex-col gap-1.5 overflow-y-auto">
              {marcas.map((m, n) => (
                <li key={`${m.seg}-${n}`} className="flex items-baseline gap-3 text-sm">
                  {conAudio && <Hora seg={m.seg} onIr={esperando || !puedeMover ? undefined : ir} />}
                  <span className="min-w-0 break-words">{m.texto}</span>
                </li>
              ))}
            </ul>
          </TabsContent>
          <TabsContent value="datos" className="min-h-0 overflow-y-auto">
            <div className="flex flex-col gap-4">
              <DatosCliente cliente={fichaDe(i)} />
              <Seccion titulo={t("reporteria.datos.interaccion")}>
                <Filas
                  filas={[
                    ["ID", i.id],
                    // Solo si no es una de las formas de contacto de la ficha, que ya están arriba.
                    ...(veCampo(i.contacto.startsWith("+") ? "telefono" : "email") && !fichaDe(i)?.formasContacto.some((f) => f.valor === i.contacto) ? [[t("reporteria.int.contacto"), i.contacto] as [string, ReactNode]] : []),
                    [t("reporteria.datos.sentido"), t(`reporteria.int.sentido.${i.sentido}`)],
                    [t("reporteria.tabla.inicio"), `${i.inicio.slice(8, 10)}/${i.inicio.slice(5, 7)}/${i.inicio.slice(0, 4)} ${i.inicio.slice(11, 16)}`],
                  ]}
                />
              </Seccion>
            </div>
          </TabsContent>
        </Tabs>
        </div>
      </div>

      <DescargaDialog abierto={bajando} onCerrar={() => setBajando(false)} avisar={avisar} i={i} agente={agente} duracion={duracion} frases={i.frases} mensajes={mensajes} marcas={marcas} />
      {nodo}
      <ConfirmarAccion
        accion={confirmar && fase === "curso" ? confirmar : null} enChat={!conAudio}
        nombre={agente}
        onCancelar={() => setConfirmar(null)}
        onConfirmar={(a) => {
          setConfirmar(null);
          participar(a);
        }}
      />
    </div>
  );
}

/** Sin video: el mismo indicador de llamada en curso que usa Hermes, con quién habla. */
function SoloAudio({ mantener, rapida, pausado, canal, curso, tiempo, suena, habla, nombres, momento }: { mantener: Mantener; rapida: number | null; pausado: boolean; canal: Interaccion["canal"]; curso: boolean; tiempo: string; suena: boolean; habla?: "cliente" | "agente"; nombres: Nombres; momento: number }) {
  const t = useT();
  return (
    <div {...mantener.eventos} onClick={mantener.onClick} className="relative flex min-h-64 flex-1 flex-col items-center justify-center gap-3 rounded-lg bg-muted/50 text-center select-none" data-testid="solo-audio">
      <VaRapido x={rapida} />
      {pausado && <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-1 text-xs text-white" data-testid="en-pausa"><Pause className="size-3.5" />{t("reporteria.int.pausado")}</span>}
      <IconoEnCurso icono={ICONO_CANAL[canal]} activo={suena} finalizada={!curso && !suena} />
      <p className="text-sm">{t(curso ? "reporteria.audio.curso" : "reporteria.audio.finalizada", { canal: t(`reporteria.int.canal.${canal}`) })}</p>
      <span className="font-mono text-2xl font-bold tabular-nums">{tiempo}</span>
      <Vumetro activo={suena} />
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
        {(["cliente", "agente"] as const).map((q) => (
          <span key={q} className="inline-flex items-center gap-2"><IndicadorHabla nivel={habla === q ? 0.5 + 0.4 * Math.abs(Math.sin(momento * 3)) : 0} /><Rol quien={q}>{nombres[q]}</Rol></span>
        ))}
      </div>
    </div>
  );
}

/**
 * La interacción mientras la persona hace otra cosa en Olimpo. Tocarla vuelve a abrirla.
 * REAL: fuera de Olimpo la cubre el Picture in Picture del navegador, como en Hermes.
 */
function PipInteraccion({
  i, fase, visor, nombres, duracion, momento, sigueVivo, mando, suena, ultimo, participacion, accionEnOtra, nuevosEnOtras, onVolver, onCerrar,
}: {
  i: Interaccion; fase: FaseInteraccion; visor: Visor; nombres: Nombres; duracion: number; momento: number; sigueVivo: boolean; mando: Mando; suena: boolean; ultimo?: string; participacion: string | null; accionEnOtra: string | null; nuevosEnOtras: number; onVolver: () => void; onCerrar: () => void;
}) {
  const t = useT();
  const [pos, setPos] = useState({ right: 24, bottom: 24 });
  const caja = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; y: number; right: number; bottom: number } | null>(null);
  const conVideo = fase !== "procesando" && visor.principal;
  return (
    <div ref={caja} role="dialog" aria-label={t("reporteria.pip.titulo", { nombre: i.cliente })} style={pos} data-testid="pip" className="fixed z-40 w-72 overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xl">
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
        <Rol quien="cliente" className="flex-1 font-medium">{i.cliente}</Rol>
        <Button variant="ghost" size="icon-xs" aria-label={t("reporteria.pip.cerrar")} title={t("reporteria.pip.cerrar")} onClick={onCerrar}><X /></Button>
      </div>
      <button type="button" onClick={onVolver} aria-label={t("reporteria.pip.volver")} data-testid="pip-volver" className={cn("group relative block w-full overflow-hidden text-left", conVideo ? "aspect-video" : "h-28 bg-muted/50")}>
        {conVideo && visor.principal ? (
          <Imagen fuente={visor.principal} nombres={nombres} chica />
        ) : i.canal === "chat" ? (
          <span className="line-clamp-3 px-3 pt-3 text-sm">{ultimo}</span>
        ) : (
          <span className="flex h-20 items-center justify-center">{fase === "procesando" ? <Loader2 className="size-6 text-muted-foreground motion-safe:animate-spin" /> : <Vumetro activo={suena} />}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/60 py-1.5 text-xs font-medium text-white group-hover:bg-black/75"><Maximize2 className="size-3.5" />{t("reporteria.pip.volver")}</span>
      </button>
      {i.canal === "chat" && conVideo && ultimo && <p className="truncate border-b border-border px-3 py-1 text-xs" data-testid="pip-mensaje">{ultimo}</p>}
      {participacion && <p className="bg-warning-tint px-3 py-1 text-xs font-medium">{t(`reporteria.pip.${participacion}`)}</p>}
      {!participacion && accionEnOtra && <p className="bg-warning-tint px-3 py-1 text-xs font-medium" data-testid="pip-en-otra">{t("reporteria.varias.pipEnOtra", { accion: t(`reporteria.pip.${accionEnOtra}`) })}</p>}
      {nuevosEnOtras > 0 && <p className="border-b border-border px-3 py-1 text-xs" data-testid="pip-nuevos">{t("reporteria.varias.enPip", { n: nuevosEnOtras })}</p>}
      <div className="flex items-center gap-2 px-2 py-1 text-xs">
        {i.canal !== "chat" && fase !== "procesando" && <Button variant="ghost" size="icon-xs" disabled={participacion !== null} aria-label={t(mando.andando ? "reporteria.int.pausar" : "reporteria.int.reproducir")} onClick={mando.alternar}>{mando.andando ? <Pause /> : <Play />}</Button>}
        <span className="flex-1 text-muted-foreground tabular-nums">{i.canal === "chat" || sigueVivo ? reloj(duracion) : `${reloj(momento)} / ${reloj(duracion)}`}</span>
        <FaseBadge fase={fase} />
      </div>
    </div>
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
            <span className="flex justify-between"><Rol quien={q}>{nombres[q]}</Rol><span className="text-muted-foreground tabular-nums">{vol[q]} %</span></span>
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
  // Mientras se mantiene apretado va más rápido, y al soltar queda como estaba.
  const [acelerado, setAcelerado] = useState(false);
  const rapida = Number(velocidad) >= 2 ? 3 : 2;
  // En vivo la duración crece cada segundo: si reiniciara el reloj, se perdería parte de cada uno.
  const finRef = useRef(duracion);
  useEffect(() => {
    finRef.current = duracion;
  }, [duracion]);
  useEffect(() => {
    if (!activo || !(andando || acelerado)) return;
    const id = setInterval(() => setPos((p) => Math.min(finRef.current, p + 0.25 * (acelerado ? rapida : Number(velocidad)))), 250);
    return () => clearInterval(id);
  }, [activo, andando, acelerado, rapida, velocidad]);
  const termino = pos >= duracion;
  return {
    pos,
    andando: (andando || acelerado) && !termino,
    /** Está en marcha, aunque haya llegado al final. */
    quiere: andando || acelerado,
    /** A qué velocidad va por mantener apretado. */
    rapida: acelerado ? rapida : null,
    acelerar: setAcelerado,
    velocidad,
    setVelocidad,
    ir: (s: number) => setPos(Math.min(duracion, Math.max(0, s))),
    andar: () => setAndando(true),
    parar: (s: number) => {
      setAcelerado(false);
      setAndando(false);
      setPos(Math.max(0, s));
      setVelocidad("1");
    },
    alternar: () => {
      if (termino) setPos(0);
      setAndando(termino || !andando);
    },
  };
}
type Mando = { ir: (s: number) => void; alternar: () => void; andando: boolean; velocidad: string; setVelocidad: (v: string) => void; mantener: Mantener };

/**
 * El mismo para una interacción en curso y una terminada. En curso las líneas llegan hasta ahora, y se
 * puede retroceder y volver al vivo.
 * REAL: hoy la grabación se sube cuando la interacción termina. Retroceder en vivo necesita tener
 * disponible lo ya grabado, y las líneas de tiempo, quién habla y las esperas mientras pasan: a
 * validar con el Chief Innovation Architect.
 */
function Reproductor({
  i, nombres, frases, duracion, momento, mando, marcas, controles, vol, setVol, mudo, setMudo, bloqueado, vivo,
}: {
  i: Interaccion; nombres: Nombres; frases: Frase[]; duracion: number; momento: number; mando: Mando; marcas: { seg: number; texto: string }[]; controles: ReactNode;
  vol: Vol; setVol: (v: Vol) => void; mudo: boolean; setMudo: (v: boolean) => void; bloqueado: boolean; vivo?: { sigue: boolean; volver: () => void };
}) {
  const t = useT();
  const [sobre, setSobre] = useState<number | null>(null);
  const pct = (s: number) => `${(Math.min(s, duracion) / duracion) * 100}%`;
  const compartidas = (i.compartidas ?? []).filter((c) => (c.desde ?? 0) < duracion);
  const ir = bloqueado ? undefined : mando.ir;
  /** Qué pasaba en ese momento. */
  const queHay = (s: number) => {
    if (i.esperas.some((e) => e.desde <= s && s < e.hasta)) return t("reporteria.int.espera");
    const f = frases.reduce<Frase | undefined>((a, x) => (x.seg <= s ? x : a), undefined);
    return f ? `${nombres[f.quien]}: ${f.texto}` : "";
  };
  return (
    <>
        <div className="flex flex-wrap items-center gap-1">
          <div className="mr-2 flex items-center gap-1">
            <ConAtajo atajo="atras" texto={t("reporteria.int.atras")}><Button variant="ghost" size="icon" disabled={bloqueado} aria-label={t("reporteria.int.atras")} onClick={() => mando.ir(momento - 10)}><Rewind /></Button></ConAtajo>
            <ConAtajo atajo="reproducir" texto={t(mando.andando ? "reporteria.int.pausar" : "reporteria.int.reproducir")}><Button size="icon" disabled={bloqueado} aria-label={t(mando.andando ? "reporteria.int.pausar" : "reporteria.int.reproducir")} onClick={mando.alternar} data-testid="reproducir">{mando.andando ? <Pause /> : <Play />}</Button></ConAtajo>
            <ConAtajo atajo="adelante" texto={t(vivo?.sigue ? "reporteria.int.adelante" : "reporteria.int.adelanteMantener")}><Button variant="ghost" size="icon" disabled={bloqueado || vivo?.sigue} aria-label={t("reporteria.int.adelante")} {...mando.mantener.eventos} onClick={() => !mando.mantener.fueLargo() && mando.ir(momento + 10)}><FastForward /></Button></ConAtajo>
          </div>
          {vivo?.sigue ? (
            <span className="inline-flex items-center gap-2 text-sm" data-testid="en-vivo"><PuntoEnVivo />{t("reporteria.vivo.enVivo")}<span className="text-muted-foreground tabular-nums">{reloj(duracion)}</span></span>
          ) : (
            <span className="text-sm text-muted-foreground tabular-nums">{reloj(momento)}{vivo ? "" : ` / ${reloj(duracion)}`}</span>
          )}
          {vivo && !vivo.sigue && (
            <ConAtajo atajo="vivo" texto={t("reporteria.vivo.atraso", { tiempo: reloj(duracion - momento) })}>
              <Button size="sm" variant="outline" className="ml-1" onClick={vivo.volver} data-testid="volver-vivo"><PuntoEnVivo />{t("reporteria.vivo.volver")}<span className="text-muted-foreground tabular-nums" data-testid="atraso">−{corto(duracion - momento)}</span></Button>
            </ConAtajo>
          )}
          <span className="flex-1" />
          {controles}
          <ConAtajo atajo="silenciar" texto={t(mudo ? "reporteria.int.activar" : "reporteria.int.silenciar")}><Button variant="ghost" size="icon-sm" aria-pressed={mudo} aria-label={t(mudo ? "reporteria.int.activar" : "reporteria.int.silenciar")} onClick={() => setMudo(!mudo)}>{mudo ? <VolumeX /> : <Volume2 />}</Button></ConAtajo>
          <Volumen vol={vol} onChange={setVol} nombres={nombres} />
          {!vivo?.sigue && (
            <Select value={mando.velocidad} onValueChange={mando.setVelocidad}>
              <SelectTrigger size="sm" aria-label={t("reporteria.int.velocidad")}><SelectValue /></SelectTrigger>
              <SelectContent>{["0.25", "0.5", "1", "1.25", "1.5", "2", "3"].map((v) => <SelectItem key={v} value={v}>{v.replace(".", ",")}x</SelectItem>)}</SelectContent>
            </Select>
          )}
        </div>
        {bloqueado && <p className="text-xs text-muted-foreground">{t("reporteria.vivo.bloqueado")}</p>}
      {/* Las líneas son la barra de avance: muestran por dónde va, y se toca o se arrastra en cualquier parte. */}
      <div className="relative pt-3">
        {/* Quién habla: una línea por persona, con lo compartido, las esperas y las marcas. */}
      <div className="flex flex-col gap-1.5" role="group" aria-label={t("reporteria.int.turnos")} data-testid="lineas">
        {(["agente", "cliente"] as const).map((quien) => (
          <Pista key={quien} rotulo={<Rol quien={quien}>{t(`reporteria.int.${quien}`)}</Rol>}>
            {frases.map((f, n) =>
              f.quien !== quien || f.seg >= duracion ? null : (
                <Tramo key={f.seg} desde={f.seg} hasta={finDeFrase(frases, n, duracion)} pct={pct} color={quien === "agente" ? "bg-chart-1" : "bg-chart-5"} />
              )
            )}
          </Pista>
        ))}
        {compartidas.map((c) => (
          <Pista key={c.id} rotulo={t(`reporteria.pista.compartida.${c.de}`)}>
            <Tramo desde={c.desde ?? 0} hasta={Math.min(c.hasta ?? duracion, duracion)} pct={pct} color="bg-chart-3" />
          </Pista>
        ))}
        {i.esperas.some((e) => e.desde < duracion) && (
          <Pista rotulo={t("reporteria.int.espera")}>
            {i.esperas.filter((e) => e.desde < duracion).map((e) => <Tramo key={e.desde} desde={e.desde} hasta={Math.min(e.hasta, duracion)} pct={pct} color="bg-warning" />)}
          </Pista>
        )}
        {marcas.length > 0 && (
          <Pista rotulo={t("reporteria.int.marcasCorto")} />
        )}
      </div>
        <div
          className="absolute inset-y-0 right-0 left-[8rem]" data-testid="avance"
          onPointerMove={(e) => {
            const c = e.currentTarget.getBoundingClientRect();
            setSobre(Math.min(duracion, Math.max(0, ((e.clientX - c.left) / c.width) * duracion)));
          }}
          onPointerLeave={() => setSobre(null)}
        >
          {/* Un control de verdad, invisible: da el arrastre, las flechas del teclado y el lector de pantalla. */}
          <input
            type="range" min={0} max={Math.floor(duracion)} step={1} value={Math.floor(momento)} disabled={bloqueado} onChange={(e) => mando.ir(Number(e.target.value))}
            aria-label={t("reporteria.int.posicion")} aria-valuetext={reloj(momento)} className="peer absolute inset-y-0 -left-2 z-[5] m-0 h-full w-[calc(100%+1rem)] max-w-none cursor-pointer opacity-0 disabled:cursor-default" data-testid="posicion"
          />
          <span aria-hidden className="pointer-events-none absolute top-3 bottom-0 left-0 rounded-l bg-primary/10" style={{ width: pct(momento) }} />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 z-[6] w-0.5 -translate-x-1/2 bg-foreground before:absolute before:top-0 before:left-1/2 before:size-3 before:-translate-x-1/2 before:rounded-full before:bg-primary before:ring-2 before:ring-card peer-focus-visible:before:ring-4 peer-focus-visible:before:ring-ring" style={{ left: pct(momento) }} data-testid="cursor" />
          {/* Las marcas van por encima: tocarlas lleva justo a su momento. */}
          {marcas.length > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[7] h-4">
              {marcas.map((m, n) => <button key={n} type="button" disabled={!ir} onClick={() => ir?.(m.seg)} aria-label={`${m.texto}, ${reloj(m.seg)}`} title={m.texto} className="pointer-events-auto absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={{ left: pct(m.seg) }} data-testid="marca" />)}
            </div>
          )}
          {sobre !== null && (
            <span className="pointer-events-none absolute bottom-full z-10 flex max-w-64 -translate-x-1/2 items-baseline gap-1.5 rounded-md bg-foreground px-2 py-0.5 text-xs whitespace-nowrap text-background" style={{ left: `clamp(4rem, ${pct(sobre)}, calc(100% - 4rem))` }} data-testid="sobre">
              <span className="tabular-nums">{reloj(sobre)}</span><span className="truncate opacity-80">{queHay(sobre)}</span>
            </span>
          )}
        </div>
      </div>
    </>
  );
}

const finDeFrase = (frases: Frase[], n: number, duracion: number) => Math.min(duracion, frases[n + 1]?.seg ?? duracion);

function Tramo({ desde, hasta, pct, color }: { desde: number; hasta: number; pct: (s: number) => string; color: string }) {
  return <span aria-hidden className={cn("absolute inset-y-0.5 rounded-sm", color)} style={{ left: pct(desde), width: `max(2px, calc(${pct(hasta - desde)} - 2px))` }} />;
}

function Pista({ rotulo, children }: { rotulo: ReactNode; children?: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-2">
      <span className="text-xs text-muted-foreground">{rotulo}</span>
      <div className="relative h-4 rounded bg-muted">
        {children}
      </div>
    </div>
  );
}

// --- Transcripción ----------------------------------------------------------

function Hora({ seg, onIr }: { seg: number; onIr?: (s: number) => void }) {
  const t = useT();
  if (!onIr) return <span className="text-xs text-muted-foreground tabular-nums">{reloj(seg)}</span>;
  return <button type="button" onClick={() => onIr(seg)} aria-label={t("reporteria.int.irA", { hora: reloj(seg) })} className="text-xs text-chart-1 tabular-nums hover:underline">{reloj(seg)}</button>;
}

type Dicho = { seg: number; quien: Mensaje["quien"]; texto: string; origen: "voz" | "chat"; archivo?: Mensaje["archivo"] };
const ORIGEN = { voz: Mic, chat: MessageSquare };

/**
 * Lo que se dijo. Si además hubo chat, lo escrito va en el mismo hilo, en el momento en que se mandó:
 * cada mensaje dice de dónde viene y se puede dejar uno solo.
 */
function Transcripcion({ i, agente, frases: habladas, mensajes, vivo, pos, onIr }: { i: Interaccion; agente: string; frases: Frase[]; mensajes?: Mensaje[]; vivo: boolean; pos: number | null; onIr?: (s: number) => void }) {
  const t = useT();
  const [ver, setVer] = useState<"todo" | "voz" | "chat">("todo");
  const frases = useMemo(() => {
    const todo: Dicho[] = [...habladas.map((f): Dicho => ({ ...f, origen: "voz" })), ...(mensajes ?? []).map((m): Dicho => ({ ...m, origen: "chat" }))];
    return todo.filter((d) => ver === "todo" || d.origen === ver).sort((a, b) => a.seg - b.seg);
  }, [habladas, mensajes, ver]);
  const [buscar, setBuscar] = useState("");
  const [sigue, setSigue] = useState(true);
  const caja = useRef<HTMLOListElement>(null);
  const q = buscar.trim().toLowerCase();
  const coincide = useMemo(() => frases.filter((f) => q && `${f.texto} ${f.archivo?.nombre ?? ""}`.toLowerCase().includes(q)), [frases, q]);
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
      {mensajes && (
        <div role="group" aria-label={t("reporteria.origen.ver")} className="flex gap-1">
          {(["todo", "voz", "chat"] as const).map((o) => {
            const Icono = o === "todo" ? null : ORIGEN[o];
            return <Button key={o} size="xs" variant="ghost" aria-pressed={ver === o} className={cn(ver === o && "bg-accent text-accent-foreground hover:bg-accent")} onClick={() => setVer(o)} data-testid={`ver-${o}`}>{Icono && <Icono />}{t(`reporteria.origen.${o}`)}</Button>;
          })}
        </div>
      )}
      {!sigue && (vivo || pos !== null) && <Button size="xs" variant="outline" className="self-center" onClick={() => setSigue(true)}>{t("reporteria.int.seguir")}</Button>}
      <ol ref={caja} className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1" onWheel={() => setSigue(false)} onTouchMove={() => setSigue(false)} data-testid="transcripcion">
        {frases.length === 0 && <li className="text-sm text-muted-foreground">{t("reporteria.int.esperandoTexto")}</li>}
        {frases.map((f, n) => (
          <li
            key={`${f.origen}-${f.seg}`} data-origen={f.origen}
            aria-current={n === actual || undefined}
            className={cn("max-w-[88%] rounded-lg px-3 py-2 text-sm", f.quien === "cliente" ? "self-start bg-muted dark:bg-background" : "self-end bg-accent text-accent-foreground", n === actual && "ring-2 ring-primary", q && !coincide.includes(f) && "opacity-40")}
          >
            <span className="flex items-baseline gap-2">
              {f.quien === "cliente" || f.quien === "agente" ? <Rol quien={f.quien} className="text-xs font-medium">{f.quien === "agente" ? agente : i.cliente}</Rol> : <span className="text-xs font-medium">{f.quien === "bot" ? t("reporteria.chat.bot") : f.quien === "supervisor" ? t("reporteria.chat.supervisor") : ""}</span>}
              <Hora seg={f.seg} onIr={onIr && ((s) => { setSigue(true); onIr(s); })} />
              {mensajes && <Origen de={f.origen} />}
            </span>
            <span className="break-words">{f.texto}</span>
            {f.archivo && <Adjunto archivo={f.archivo} />}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Origen({ de }: { de: "voz" | "chat" }) {
  const t = useT();
  const Icono = ORIGEN[de];
  return <span className={cn("ml-auto inline-flex shrink-0 items-center gap-1 self-center rounded-full px-1.5 text-[0.65rem] leading-4", de === "chat" ? "bg-card font-medium text-card-foreground ring-1 ring-foreground/15" : "text-muted-foreground")}><Icono aria-hidden className="size-3" />{t(`reporteria.origen.${de}`)}</span>;
}
