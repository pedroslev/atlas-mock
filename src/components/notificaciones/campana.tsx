"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, Bell, BellOff, CalendarClock, CheckCheck, CircleCheck, Clock, Mail, Paperclip, Pencil, Search, SlidersHorizontal, X } from "lucide-react";
import { IconoAdjunto } from "@/components/notificaciones/adjuntos";
import { AvisosFlotantes, textoPlano, type Flotante } from "@/components/notificaciones/aviso-flotante";
import { Atender, EstadoSituacion, Recorrido, SimularSituacion } from "@/components/notificaciones/situacion";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { MensajeEnriquecido } from "@/components/notificaciones/editor-enriquecido";
import { editarNotificacion, EVENTO_ENVIADA, useEnvioEnCurso, type EnvioHecho } from "@/components/notificaciones/enviar-notificacion";
import { VisorAdjunto } from "@/components/pad-mock/visor-adjunto";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  avanzarAutomaticas,
  cancelarProgramada,
  confirmarLectura,
  CRITICIDADES,
  estadoPropio,
  estaProgramada,
  estaFinalizada,
  estaVencida,
  esIngreso,
  huboCambioDeHora,
  leerNotificaciones,
  marcarLeidas,
  nombreDe,
  notificacionesDelServidor,
  recibidas,
  recordarLuego,
  sinAtender,
  suscribirNotificaciones,
  USUARIO_ACTUAL_ID,
  usePuedeNotificar,
  type AdjuntoNotificacion,
  type Criticidad,
  type Notificacion,
} from "@/lib/notificaciones";
import { useLocale, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Vista = "recibidas" | "enviadas";
type Orden = "recientes" | "criticidad";
type Estado = "vigentes" | "sinLeer" | "sinAtender" | "programadas" | "finalizadas";

// --- Aviso del navegador y sonido -------------------------------------------
// MOCK: la pestaña que se está mirando lo anota en localStorage, para que otra
// pestaña de Atlas en segundo plano no avise de lo mismo.
// REAL: con una sesión de Atlas a la vista (Olimpo o Hermes) no sale el aviso
// del navegador.
const CLAVE_VISTAS = "atlas-mock-notificaciones-vistas";
function vistas(): string[] {
  try {
    return JSON.parse(window.localStorage.getItem(CLAVE_VISTAS) ?? "[]") as string[];
  } catch {
    return [];
  }
}
function anotarVista(id: string) {
  window.localStorage.setItem(CLAVE_VISTAS, JSON.stringify([...vistas(), id].slice(-20)));
}
/** Por cuándo salió, no por cuándo se escribió. */
const masNuevaPrimero = (a: Notificacion, b: Notificacion) => Date.parse(b.enviada) - Date.parse(a.enviada);
/** Nadie tiene que ocuparse más: finalizó o alguien la atendió. */
const dejoDeAvisar = (n: Notificacion, ahora?: number) => estaFinalizada(n, ahora) || !!n.situacion?.atendida;
function mirandoAtlas() {
  return document.visibilityState === "visible" && document.hasFocus();
}

// Un sonido por criticidad, para reconocerla sin mirar: cuanto más grave, más
// notas, más fuerte y más agudo.
type Nota = { hz: number; en: number; dura: number };
const SONIDOS: Record<Criticidad, { volumen: number; notas: Nota[] }> = {
  // Una nota suave.
  informativa: { volumen: 0.07, notas: [{ hz: 523, en: 0, dura: 0.35 }] },
  // Dos notas que suben.
  importante: { volumen: 0.12, notas: [{ hz: 587, en: 0, dura: 0.2 }, { hz: 784, en: 0.18, dura: 0.35 }] },
  // Tres golpes cortos, dos veces.
  critica: {
    volumen: 0.2,
    notas: [0, 0.14, 0.28, 0.7, 0.84, 0.98].map((en) => ({ hz: 988, en, dura: 0.11 })),
  },
};

function sonar(criticidad: Criticidad) {
  try {
    const { volumen: pico, notas } = SONIDOS[criticidad];
    const ctx = new AudioContext();
    for (const { hz, en, dura } of notas) {
      const inicio = ctx.currentTime + en;
      const tono = ctx.createOscillator();
      const volumen = ctx.createGain();
      tono.frequency.value = hz;
      volumen.gain.setValueAtTime(pico, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.001, inicio + dura);
      tono.connect(volumen).connect(ctx.destination);
      tono.start(inicio);
      tono.stop(inicio + dura);
    }
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    // Sin audio disponible, el aviso se ve igual.
  }
}

/**
 * La campana de la barra superior, con el panel lateral y los avisos
 * flotantes. Es la misma en Olimpo y en Hermes. Con el permiso Notificar suma
 * la solapa de las que mandó el usuario.
 */
export function CampanaNotificaciones() {
  const t = useT();
  const conEnviadas = usePuedeNotificar();
  const todas = useSyncExternalStore(suscribirNotificaciones, leerNotificaciones, notificacionesDelServidor);
  const [abierto, setAbierto] = useState(false);
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const [vistaElegida, setVista] = useState<Vista>("recibidas");
  const vista = conEnviadas ? vistaElegida : "recibidas";
  const [flotantes, setFlotantes] = useState<Flotante[]>([]);
  const [permiso, setPermiso] = useState<NotificationPermission | "no-soportado">("granted");
  const abiertoRef = useRef(false);

  // Se actualiza cuando cambia la bandeja y cuando sale o vence alguna.
  const [ahora, setAhora] = useState(() => Date.now());

  const propias = recibidas(todas, ahora);
  const sinLeer = propias.filter((n) => !estadoPropio(n)?.leida && !dejoDeAvisar(n, ahora)).length;
  // Las críticas salen de la bandeja misma, no de lo que fue llegando: están en
  // pantalla mientras falte confirmarlas y no venzan, también al entrar o al
  // recargar.
  const criticas = propias
    .filter((n) => n.criticidad === "critica" && !estadoPropio(n)?.confirmada && !dejoDeAvisar(n, ahora))
    .sort(masNuevaPrimero);
  // Los avisos van fuera del árbol de la página: solo en el navegador.
  const enNavegador = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const cambiarAbierto = useCallback((o: boolean) => {
    abiertoRef.current = o;
    setAbierto(o);
    if (o) {
      // Con el panel abierto las nuevas se ven en la lista.
      setFlotantes([]);
      setPermiso("Notification" in window ? Notification.permission : "no-soportado");
    } else setDetalleId(null);
  }, []);

  const abrir = useCallback(
    (n: Notificacion) => {
      cambiarAbierto(true);
      setVista("recibidas");
      setDetalleId(n.id);
      marcarLeidas([n.id]);
    },
    [cambiarAbierto]
  );

  const cerrarFlotante = useCallback((id: string) => setFlotantes((f) => f.filter((x) => x.id !== id)), []);

  // Las que llegan con el aplicativo abierto y, al entrar, las que llegaron
  // mientras la persona estaba desconectada.
  useEffect(() => {
    // Una automática vuelve a llegar cuando insiste, o si ya se había atendido y
    // aparece un caso nuevo.
    const llegada = ({ id, situacion: s }: Notificacion) =>
      s ? `${id}-${s.anteriores.length}${s.insistio ? "-insistio" : ""}` : id;
    const conocidas = new Set(recibidas(leerNotificaciones()).map(llegada));
    // Las automáticas sin atender, con la criticidad con la que estaban en pantalla.
    let pendientesDeAtender = new Map(
      recibidas(leerNotificaciones()).filter(sinAtender).map((n) => [n.id, n.criticidad])
    );

    // `clave` distingue la llegada de cada recordatorio de la misma notificación.
    const avisar = (n: Notificacion, clave = n.id) => {
      if (mirandoAtlas()) {
        anotarVista(clave);
        sonar(n.criticidad);
        return;
      }
      // Espera por si la está mirando en la otra pestaña de Atlas.
      setTimeout(() => {
        if (vistas().includes(clave)) return;
        anotarVista(clave);
        sonar(n.criticidad);
        if (!("Notification" in window) || Notification.permission !== "granted") return;
        // El mismo tag en las dos pestañas: el sistema muestra uno solo.
        const aviso = new Notification(n.asunto, {
          body: `${nombreDe(n.remitenteId)}: ${textoPlano(n.html).slice(0, 140)}`,
          tag: clave,
          // La crítica tampoco se va sola del escritorio.
          requireInteraction: n.criticidad === "critica",
          // Ya sonó el de su criticidad: que el sistema no sume el suyo.
          silent: true,
          icon: "/brand/logo-mitrol-aguila-roja.png",
        });
        aviso.onclick = () => {
          window.focus();
          abrir(n);
          aviso.close();
        };
      }, 300 + Math.random() * 300);
    };

    // Recordatorios pedidos con "Recordar luego". Se guardan también acá para
    // que aparezcan en las dos pestañas aunque la otra ya lo haya borrado.
    const pendientes = new Map<string, number>();
    let reloj: ReturnType<typeof setTimeout> | undefined;
    const revisarRecordatorios = () => {
      clearTimeout(reloj);
      // Leerla cancela el recordatorio. Una leída lo tiene solo si se la volvió a
      // postergar, porque le falta la confirmación.
      const sinVer = recibidas(leerNotificaciones()).filter((n) => {
        const propio = estadoPropio(n);
        return (!propio?.leida || propio.recordar) && !dejoDeAvisar(n);
      });
      for (const n of sinVer) {
        const cuando = estadoPropio(n)?.recordar;
        if (cuando) pendientes.set(n.id, Date.parse(cuando));
      }
      for (const [id, cuando] of pendientes) {
        const n = sinVer.find((x) => x.id === id);
        if (!n) pendientes.delete(id);
        else if (cuando <= Date.now()) {
          pendientes.delete(id);
          avisar(n, `${id}-${cuando}`);
          if (!abiertoRef.current)
            setFlotantes((f) => [
              { tipo: "recibida", id, notificacion: n, recordatorio: true, pendiente: !!estadoPropio(n)?.leida },
              ...f.filter((x) => x.id !== id),
            ]);
          // Deja un margen para que la otra pestaña también lo tome.
          setTimeout(() => {
            const actual = leerNotificaciones().find((x) => x.id === id);
            if (actual && estadoPropio(actual)?.recordar === new Date(cuando).toISOString()) recordarLuego(id);
          }, 2000);
        }
      }
      if (pendientes.size > 0)
        reloj = setTimeout(revisarRecordatorios, Math.max(0, Math.min(...pendientes.values()) - Date.now()));
    };

    const alCambiar = () => {
      setAhora(Date.now());
      const actuales = recibidas(leerNotificaciones());
      const nuevas = actuales.filter((n) => !conocidas.has(llegada(n)) && !dejoDeAvisar(n));
      nuevas.forEach((n) => {
        conocidas.add(llegada(n));
        // Ya está otra vez en pantalla: lo postergado antes no hace falta.
        pendientes.delete(n.id);
        avisar(n, llegada(n));
      });
      const cerradas = actuales.filter((n) => pendientesDeAtender.has(n.id) && !sinAtender(n));
      const eranCriticas = cerradas.filter((n) => pendientesDeAtender.get(n.id) === "critica").map((n) => n.id);
      pendientesDeAtender = new Map(actuales.filter(sinAtender).map((n) => [n.id, n.criticidad]));
      const ahora = Date.now();
      const fuera = (x: Flotante) => {
        const n = x.tipo === "recibida" && actuales.find((a) => a.id === x.id);
        if (!n) return false;
        const propio = estadoPropio(n);
        return (
          dejoDeAvisar(n) ||
          // La que insiste vuelve a entrar, o subió a crítica y queda fija.
          nuevas.includes(n) ||
          // La que volvió al ingresar ya podía estar leída: sale al confirmarla.
          !!(x.tipo === "recibida" && x.pendiente ? propio?.confirmada : propio?.leida) ||
          (!!propio?.recordar && Date.parse(propio.recordar) > ahora)
        );
      };
      setFlotantes((f) => [
        ...(abiertoRef.current
          ? []
          : nuevas
              .filter((n) => n.criticidad !== "critica")
              .map((n) => ({ tipo: "recibida" as const, id: n.id, notificacion: n }))),
        // Vencida, o leída o postergada en el otro aplicativo: acá también deja de flotar.
        ...(abiertoRef.current
          ? []
          : cerradas
              .filter((n) => eranCriticas.includes(n.id) || f.some((x) => x.id === n.id))
              .map((n) => ({ tipo: "cierre" as const, id: `cierre-${n.id}`, notificacion: n }))),
        // Con el texto al día: se le pueden haber sumado casos.
        ...f
          .filter((x) => !fuera(x))
          .map((x) => (x.tipo === "recibida" ? { ...x, notificacion: actuales.find((a) => a.id === x.id) ?? x.notificacion } : x)),
      ]);
      revisarRecordatorios();
    };
    const alEnviar = (e: Event) =>
      setFlotantes((f) => [
        { tipo: "enviada", id: `envio-${Date.now()}`, ...(e as CustomEvent<EnvioHecho>).detail },
        ...f,
      ]);

    // Las programadas que salen y las que vencen no cambian la bandeja: hay que
    // mirar la hora.
    let ultima = Date.now();
    const cadaSegundo = setInterval(() => {
      const desde = ultima;
      ultima = Date.now();
      avanzarAutomaticas();
      // Para que «hace 4 min» avance.
      if (Math.floor(ultima / 30_000) !== Math.floor(desde / 30_000)) setAhora(ultima);
      if (huboCambioDeHora(leerNotificaciones(), desde, ultima)) alCambiar();
    }, 1000);

    const dejar = suscribirNotificaciones(alCambiar);
    window.addEventListener(EVENTO_ENVIADA, alEnviar);
    // Al entrar: lo que llegó y los recordatorios que vencieron con Atlas
    // cerrado. Cada una se muestra una sola vez; si ya se mostró y quedó sin
    // leer, la cuenta la campana. Las que piden confirmación vuelven en cada
    // ingreso hasta confirmarlas. Una postergada espera a su hora.
    const inicio = setTimeout(() => {
      const yaMostradas = vistas();
      const ingreso = esIngreso();
      const vuelve = (n: Notificacion) => ingreso && n.pideConfirmacion && !estadoPropio(n)?.confirmada;
      const pendientesDeVer = recibidas(leerNotificaciones()).filter((n) => {
        const propio = estadoPropio(n);
        return (
          n.criticidad !== "critica" &&
          !dejoDeAvisar(n) &&
          !propio?.recordar &&
          (vuelve(n) || (!propio?.leida && !yaMostradas.includes(llegada(n))))
        );
      });
      pendientesDeVer.sort(masNuevaPrimero).forEach((n) => anotarVista(llegada(n)));
      setFlotantes((f) => [
        ...f,
        ...pendientesDeVer.map((n) => ({
          tipo: "recibida" as const,
          id: n.id,
          notificacion: n,
          pendiente: !!estadoPropio(n)?.leida,
        })),
      ]);
      revisarRecordatorios();
    });
    return () => {
      dejar();
      clearInterval(cadaSegundo);
      clearTimeout(inicio);
      clearTimeout(reloj);
      window.removeEventListener(EVENTO_ENVIADA, alEnviar);
    };
  }, [abrir]);

  const etiqueta =
    sinLeer > 0 ? t("notificaciones.campana.conNuevas", { n: sinLeer }) : t("notificaciones.campana.titulo");
  const detalle = propias.find((n) => n.id === detalleId) ?? todas.find((n) => n.id === detalleId);

  return (
    <>
      <ActionTooltip label={etiqueta}>
        <button
          type="button"
          onClick={() => cambiarAbierto(!abierto)}
          // El clic en la campana con el panel abierto lo cierra; sin esto, el
          // panel se cerraría por "clic afuera" y volvería a abrirse.
          onPointerDown={(e) => abierto && e.stopPropagation()}
          aria-label={etiqueta}
          aria-expanded={abierto}
          className="relative flex size-8 items-center justify-center rounded-lg hover:bg-white/10"
          data-campana
          data-testid="notif-campana"
        >
          <Bell className="size-4.5" />
          {sinLeer > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-white"
              data-testid="notif-contador"
            >
              {sinLeer > 99 ? "99+" : sinLeer}
            </span>
          )}
        </button>
      </ActionTooltip>

      {/* Sin fondo oscuro ni bloqueo: en Hermes la atención sigue por detrás. */}
      <Sheet open={abierto} onOpenChange={cambiarAbierto} modal={false}>
        <SheetContent
          className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
          onInteractOutside={(e) => {
            if ((e.target as Element).closest?.("[data-campana]")) e.preventDefault();
          }}
          data-testid="notif-panel"
        >
          {detalle && (
            <Detalle n={detalle} ahora={ahora} enviada={vista === "enviadas"}
              onVolver={() => setDetalleId(null)}
              onCerrar={() => cambiarAbierto(false)}
              onEditar={() => {
                cambiarAbierto(false);
                editarNotificacion(detalle);
              }}
            />
          )}
          {/* Queda montada detrás del detalle: al volver, la búsqueda, el filtro,
              el orden y la posición siguen como estaban. */}
          <div className={cn("flex min-h-0 flex-1 flex-col", detalle && "hidden")}>
            <Lista
              notificaciones={vista === "recibidas" ? propias : todas.filter((n) => n.remitenteId === USUARIO_ACTUAL_ID)}
              ahora={ahora}
              vista={vista}
              conEnviadas={conEnviadas}
              onVista={setVista}
              permiso={permiso}
              onActivar={() => void Notification.requestPermission().then(setPermiso)}
              onAbrir={(n) => {
                setDetalleId(n.id);
                if (vista === "recibidas") marcarLeidas([n.id]);
              }}
            />
          </div>
        </SheetContent>
      </Sheet>

      {enNavegador && (
        <AvisosFlotantes
          // Con el panel abierto se confirma ahí; si se cierra sin confirmar, vuelve.
          criticas={abierto ? [] : criticas}
          flotantes={flotantes}
          onAbrir={abrir}
          onCerrar={cerrarFlotante}
          onRecordar={(id, minutos) => recordarLuego(id, new Date(Date.now() + minutos * 60_000))}
        />
      )}
    </>
  );
}

function useFecha() {
  const { locale } = useLocale();
  return (iso: string) => {
    const d = new Date(iso);
    const hoy = d.toDateString() === new Date().toDateString();
    const esteAnio = d.getFullYear() === new Date().getFullYear();
    return new Intl.DateTimeFormat(locale, {
      ...(hoy ? {} : { day: "2-digit", month: "2-digit" }),
      ...(esteAnio ? {} : { year: "numeric" }),
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  };
}

function useDestino() {
  const t = useT();
  return (n: Notificacion) =>
    n.destino.tipo === "todos" ? t("notificaciones.destino.todos") : n.destino.nombres.join(", ");
}

/** Para elegir varias cosas sin que el menú se cierre. */
const noCerrar = (e: Event) => e.preventDefault();

function Lista({
  notificaciones,
  ahora,
  vista,
  conEnviadas,
  onVista,
  permiso,
  onActivar,
  onAbrir,
}: {
  notificaciones: Notificacion[];
  ahora: number;
  vista: Vista;
  conEnviadas: boolean;
  onVista: (v: Vista) => void;
  permiso: NotificationPermission | "no-soportado";
  onActivar: () => void;
  onAbrir: (n: Notificacion) => void;
}) {
  const t = useT();
  const fecha = useFecha();
  const destino = useDestino();
  const [consulta, setConsulta] = useState("");
  // Siempre abre en vigentes: nadie deja de ver algo por un filtro olvidado.
  const [estado, setEstado] = useState<Estado>("vigentes");
  const [elegidas, setElegidas] = useState<Criticidad[]>([]);
  const [orden, setOrden] = useState<Orden>("recientes");

  const esRecibida = vista === "recibidas";
  // Una vencida ya no reclama atención: no se marca como nueva.
  const leida = (n: Notificacion) => !esRecibida || !!estadoPropio(n)?.leida || dejoDeAvisar(n, ahora);
  const q = consulta.trim().toLowerCase();
  const visibles = notificaciones
    .filter((n) => {
      // Las finalizadas salen de la lista: se ven solo con su filtro.
      if (estaFinalizada(n, ahora) !== (estado === "finalizadas")) return false;
      if (elegidas.length > 0 && !elegidas.includes(n.criticidad)) return false;
      if (estado === "sinLeer") return !leida(n);
      if (estado === "sinAtender") return sinAtender(n);
      if (estado === "programadas") return estaProgramada(n, ahora);
      return true;
    })
    .filter((n) =>
      [n.asunto, textoPlano(n.html), esRecibida ? nombreDe(n.remitenteId) : destino(n)].some((x) =>
        x.toLowerCase().includes(q)
      )
    )
    .sort(
      (a, b) =>
        (orden === "criticidad" ? CRITICIDADES.indexOf(b.criticidad) - CRITICIDADES.indexOf(a.criticidad) : 0) ||
        new Date(b.enviada).getTime() - new Date(a.enviada).getTime()
    );
  const puestos = [
    ...(estado === "vigentes" ? [] : [{ texto: t(`notificaciones.panel.${estado}`), quitar: () => setEstado("vigentes") }]),
    ...elegidas.map((c) => ({
      texto: t(`notificaciones.criticidad.${c}`),
      quitar: () => setElegidas((x) => x.filter((y) => y !== c)),
    })),
    ...(orden === "recientes" ? [] : [{ texto: t("notificaciones.panel.porCriticidad"), quitar: () => setOrden("recientes") }]),
  ];
  // Las que piden confirmación (todas las críticas) no se marcan en grupo: quien
  // la envió vería «Leyó» sin que nadie la haya abierto.
  const marcables = notificaciones.filter((n) => !leida(n) && !n.pideConfirmacion && n.criticidad !== "critica").map((n) => n.id);

  return (
    <>
      <SheetHeader className="gap-3 border-b">
        <SheetTitle>{t("notificaciones.campana.titulo")}</SheetTitle>
        <SheetDescription className="sr-only">{t("notificaciones.panel.descripcion")}</SheetDescription>
        {conEnviadas && (
          <Tabs
            value={vista}
            onValueChange={(v) => {
              onVista(v as Vista);
              setEstado("vigentes");
            }}
          >
            <TabsList className="w-full">
              <TabsTrigger value="recibidas">{t("notificaciones.panel.recibidas")}</TabsTrigger>
              <TabsTrigger value="enviadas" data-testid="notif-enviadas">
                {t("notificaciones.panel.enviadas")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder={t("notificaciones.panel.buscar")}
              aria-label={t("notificaciones.panel.buscar")}
              className="pl-8"
              data-testid="notif-buscar"
            />
          </div>
          {/* Un solo botón: lo que se elige queda escrito debajo mientras esté puesto. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="notif-filtrar">
                <SlidersHorizontal />
                {t("notificaciones.panel.filtrar")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>{t("notificaciones.panel.mostrar")}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={estado} onValueChange={(v) => setEstado(v as Estado)}>
                {(esRecibida
                  ? (["vigentes", "sinLeer", "sinAtender", "finalizadas"] as const)
                  : (["vigentes", "programadas", "finalizadas"] as const)
                ).map((e) => (
                  <DropdownMenuRadioItem key={e} value={e} onSelect={noCerrar} data-testid={`notif-filtro-${e}`}>
                    {t(`notificaciones.panel.${e}`)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>{t("notificaciones.panel.criticidad")}</DropdownMenuLabel>
              {[...CRITICIDADES].reverse().map((c) => (
                <DropdownMenuCheckboxItem
                  key={c}
                  checked={elegidas.includes(c)}
                  onCheckedChange={(v) => setElegidas((x) => (v ? [...x, c] : x.filter((y) => y !== c)))}
                  onSelect={noCerrar}
                  data-testid={`notif-filtro-${c}`}
                >
                  {t(`notificaciones.criticidad.${c}`)}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>{t("notificaciones.panel.ordenar")}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={orden} onValueChange={(v) => setOrden(v as Orden)}>
                <DropdownMenuRadioItem value="recientes" onSelect={noCerrar}>
                  {t("notificaciones.panel.porFecha")}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="criticidad" onSelect={noCerrar} data-testid="notif-orden-criticidad">
                  {t("notificaciones.panel.porCriticidad")}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {puestos.length > 0 && (
          <div className="flex flex-wrap gap-1.5" data-testid="notif-filtros-puestos">
            {puestos.map(({ texto, quitar }) => (
              <Button
                key={texto}
                variant="secondary"
                size="sm"
                className="h-6 rounded-full px-2.5 text-xs font-normal"
                onClick={quitar}
                aria-label={t("notificaciones.panel.quitarFiltro", { nombre: texto })}
              >
                {texto}
                <X className="size-3" />
              </Button>
            ))}
          </div>
        )}
        {marcables.length > 0 && estado !== "finalizadas" && (
          <Button
            variant="ghost"
            size="sm"
            className="w-fit self-end"
            onClick={() => marcarLeidas(marcables)}
            data-testid="notif-marcar-todas"
          >
            <CheckCheck />
            {t("notificaciones.panel.marcarTodas", { n: marcables.length })}
          </Button>
        )}
      </SheetHeader>

      {permiso === "default" && (
        <div className="flex items-center gap-3 border-b bg-muted/50 px-4 py-3 text-sm">
          <Bell className="size-4 shrink-0 text-muted-foreground" />
          <span className="flex-1">{t("notificaciones.permiso.ofrecer")}</span>
          <Button size="sm" variant="outline" onClick={onActivar}>
            {t("notificaciones.permiso.activar")}
          </Button>
        </div>
      )}
      {permiso === "denied" && (
        <p className="flex items-center gap-3 border-b bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
          <BellOff className="size-4 shrink-0" />
          {t("notificaciones.permiso.bloqueado")}
        </p>
      )}

      <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
        {visibles.length === 0 && (
          <li className="p-8 text-center text-sm text-muted-foreground">
            {t(
              notificaciones.length === 0
                ? `notificaciones.panel.vacio.${vista}`
                : estado === "vigentes" && elegidas.length === 0 && !q
                  ? "notificaciones.panel.todasVencidas"
                  : "notificaciones.panel.sinResultados"
            )}
          </li>
        )}
        {visibles.map((n) => {
          const propio = estadoPropio(n);
          const nueva = !leida(n);
          const vencida = estaVencida(n, ahora);
          const finalizada = estaFinalizada(n, ahora);
          const programada = estaProgramada(n, ahora);
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => onAbrir(n)}
                className={cn(
                  "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted",
                  nueva && "bg-accent/50"
                )}
                data-testid="notif-fila"
              >
                <IconoCriticidad criticidad={n.criticidad} className="mt-0.5" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-baseline gap-2">
                    <span className={cn("min-w-0 flex-1 truncate text-sm", nueva ? "font-semibold" : "font-medium")}>
                      {n.asunto}
                    </span>
                    {!programada && (
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{fecha(n.enviada)}</span>
                    )}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    <span className="sr-only">{t(`notificaciones.criticidad.${n.criticidad}`)}. </span>
                    {esRecibida ? nombreDe(n.remitenteId) : t("notificaciones.panel.para", { destino: destino(n) })}
                    {" · "}
                    {textoPlano(n.html)}
                  </span>
                  <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground empty:hidden">
                    {n.adjuntos.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Paperclip className="size-3" />
                        {n.adjuntos.length}
                      </span>
                    )}
                    <EstadoSituacion n={n} ahora={ahora} />
                    {vencida && <Badge variant="outline" className="text-muted-foreground">{t("notificaciones.panel.vencida")}</Badge>}
                    {esRecibida && n.pideConfirmacion && !propio?.confirmada && !vencida && (
                      <Badge variant="outline">{t("notificaciones.panel.faltaConfirmar")}</Badge>
                    )}
                    {esRecibida && propio?.recordar && !finalizada && (
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {t("notificaciones.recordar.alas", { hora: fecha(propio.recordar) })}
                      </span>
                    )}
                    {programada && (
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <CalendarClock className="size-3" />
                        {t("notificaciones.panel.programada", { fecha: fecha(n.enviada) })}
                      </span>
                    )}
                    {!esRecibida && !programada && <Conteo n={n} />}
                  </span>
                </span>
                {nueva && (
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                    <span className="sr-only">{t("notificaciones.panel.nueva")}</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Conteo({ n }: { n: Notificacion }) {
  const t = useT();
  const total = n.destinatarios.length;
  return (
    <>
      <span>{t("notificaciones.panel.leyeron", { n: n.destinatarios.filter((d) => d.leida).length, total })}</span>
      {n.pideConfirmacion && (
        <span>
          {t("notificaciones.panel.confirmaron", { n: n.destinatarios.filter((d) => d.confirmada).length, total })}
        </span>
      )}
    </>
  );
}

function Detalle({
  n,
  ahora,
  enviada,
  onVolver,
  onCerrar,
  onEditar,
}: {
  n: Notificacion;
  ahora: number;
  enviada: boolean;
  onVolver: () => void;
  onCerrar: () => void;
  onEditar: () => void;
}) {
  const t = useT();
  const fecha = useFecha();
  const destino = useDestino();
  const [viendo, setViendo] = useState<AdjuntoNotificacion | null>(null);
  const propio = estadoPropio(n);
  const programada = estaProgramada(n, ahora);
  const envioEnCurso = useEnvioEnCurso();

  return (
    <>
      <SheetHeader className="gap-2 border-b">
        <Button variant="ghost" size="sm" className="-ml-2 w-fit" onClick={onVolver} data-testid="notif-volver">
          <ArrowLeft />
          {t("notificaciones.detalle.volver")}
        </Button>
        <SheetTitle className="flex items-start gap-2 break-words">
          <IconoCriticidad criticidad={n.criticidad} className="mt-0.5" />
          <span className="min-w-0 flex-1">{n.asunto}</span>
        </SheetTitle>
        <SheetDescription className="text-xs">
          {t(`notificaciones.criticidad.${n.criticidad}`)}
          {" · "}
          {enviada ? t("notificaciones.panel.para", { destino: destino(n) }) : nombreDe(n.remitenteId)}
          {" · "}
          {programada ? t("notificaciones.panel.programada", { fecha: fecha(n.enviada) }) : fecha(n.enviada)}
          {n.vence && (
            <>
              {" · "}
              {t(estaVencida(n, ahora) ? "notificaciones.detalle.vencio" : "notificaciones.detalle.vence", {
                fecha: fecha(n.vence),
              })}
            </>
          )}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <MensajeEnriquecido html={n.html} />

        {n.situacion && (
          <section className="flex flex-col gap-4 border-t pt-4">
            <Recorrido n={n} />
            <SimularSituacion n={n} onCerrar={onCerrar} />
          </section>
        )}

        {n.adjuntos.length > 0 && (
          <ul className="flex flex-col gap-2">
            {n.adjuntos.map((a, i) => (
              <li key={i}>
                {a.esAudio && a.url ? (
                  <span className="flex flex-col gap-1 rounded-lg border p-2 text-sm">
                    <span className="truncate">{a.nombre}</span>
                    <audio controls src={a.url} className="h-9 w-full" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setViendo(a)}
                    className="flex w-full items-center gap-2 rounded-lg border p-2 text-left text-sm hover:bg-muted"
                    data-testid="notif-adjunto"
                  >
                    <IconoAdjunto adjunto={a} />
                    <span className="min-w-0 flex-1 truncate">{a.nombre}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{a.tamano}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {enviada && (
          <section className="flex flex-col gap-2 border-t pt-4">
            {n.porMail && (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail className="size-3.5" />
                {t(programada ? "notificaciones.detalle.saldraPorMail" : "notificaciones.detalle.porMail")}
              </p>
            )}
            {programada ? (
              <p className="text-sm text-muted-foreground">{t("notificaciones.detalle.programadaAyuda")}</p>
            ) : (
              <>
                <h3 className="flex flex-wrap gap-x-3 text-sm font-medium">
                  <Conteo n={n} />
                </h3>
                <ul className="divide-y rounded-lg border">
                  {[...n.destinatarios]
                    // Primero quien falta: es lo que el supervisor viene a buscar.
                    .sort((a, b) => Number(!!a.leida) + Number(!!a.confirmada) - Number(!!b.leida) - Number(!!b.confirmada))
                    .map((d) => (
                      <li key={d.usuarioId} className="flex items-center gap-2 px-3 py-2 text-sm" data-testid="notif-destinatario">
                        <span className="min-w-0 flex-1 truncate">{nombreDe(d.usuarioId)}</span>
                        <span className={cn("shrink-0 text-xs", d.leida ? "text-muted-foreground" : "font-medium")}>
                          {d.confirmada
                            ? t("notificaciones.detalle.confirmo", { fecha: fecha(d.confirmada) })
                            : d.leida
                              ? t("notificaciones.detalle.leyo", { fecha: fecha(d.leida) })
                              : t("notificaciones.detalle.sinLeer")}
                        </span>
                      </li>
                    ))}
                </ul>
              </>
            )}
          </section>
        )}
      </div>

      {n.situacion && (
        <div className="border-t p-4 empty:hidden">
          <Atender n={n} />
        </div>
      )}

      {!enviada && n.pideConfirmacion && (
        <div className="border-t p-4">
          {propio?.confirmada ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="notif-confirmada">
              <CircleCheck className="size-4 text-success" />
              {t("notificaciones.detalle.confirmaste", { fecha: fecha(propio.confirmada) })}
            </p>
          ) : (
            <Button className="w-full" onClick={() => confirmarLectura(n.id)} data-testid="notif-confirmar">
              <CircleCheck />
              {t("notificaciones.detalle.confirmar")}
            </Button>
          )}
        </div>
      )}

      {programada && (
        <div className="grid grid-cols-2 gap-2 border-t p-4">
          {envioEnCurso && (
            <p className="col-span-2 text-xs text-muted-foreground" data-testid="notif-editar-ocupado">
              {t("notificaciones.detalle.editarOcupado")}
            </p>
          )}
          <Button disabled={envioEnCurso} onClick={onEditar} data-testid="notif-editar-programada">
            <Pencil />
            {t("notificaciones.detalle.editar")}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" data-testid="notif-cancelar-programada">
                {t("notificaciones.cancelar.boton")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("notificaciones.cancelar.titulo")}</AlertDialogTitle>
                <AlertDialogDescription>{t("notificaciones.cancelar.descripcion")}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("notificaciones.cancelar.volver")}</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    cancelarProgramada(n.id);
                    onVolver();
                  }}
                  data-testid="notif-cancelar-confirmar"
                >
                  {t("notificaciones.cancelar.boton")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}

      <VisorAdjunto
        adjunto={viendo}
        deCliente={false}
        origen={enviada ? undefined : t("notificaciones.detalle.enviadoPor", { nombre: nombreDe(n.remitenteId) })}
        onClose={() => setViendo(null)}
      />
    </>
  );
}
