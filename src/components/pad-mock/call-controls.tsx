"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Mic,
  MicOff,
  Pause,
  Play,
  PhoneOff,
  CircleX,
  Bookmark,
  Check,
  ChevronsUpDown,
  Tag,
  Grid3x3,
  Delete,
  X,
  ScreenShare,
  ScreenShareOff,
  Camera,
  PictureInPicture2,
  UserPlus,
  Forward,
  ArrowRightLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { OpcionSalir } from "@/components/pad-mock/conferencia";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { InfoHint } from "@/components/pad-mock/info-hint";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { formatEspera, marcasDisponibles, type Tipificacion } from "@/lib/pad-mock/data";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";

type ActionTone = "success" | "destructive" | "neutral" | "active";

const TONE_CLASS: Record<ActionTone, string> = {
  success: "bg-success text-white hover:bg-success/90",
  destructive: "bg-destructive text-white hover:bg-destructive/90",
  neutral: "bg-muted text-foreground hover:bg-muted/60 border border-border",
  active: "bg-warning text-white hover:bg-warning/90",
};

const SHORTCUTS = {
  espera: "H",
  silenciar: "M",
  marcar: "B",
  cerrar: "E",
  dialpad: "D",
  // Con Shift: Ctrl+S es "Cambiar estado" en hermes-front (decisión ATLAS-1329).
  compartir: "S",
  captura: "I",
  pip: "P",
  // Con Shift (ATLAS-1639): Agregar participante.
  participante: "P",
  // Con Shift (ATLAS-1639): Transferir. No Ctrl+Shift+T: el navegador lo usa
  // para reabrir pestañas y no se puede pisar.
  transferir: "X",
} as const;

const TECLAS_DIALPAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

// Ícono solo + tooltip con el nombre y el atajo (en vez de label+Kbd fijo
// debajo de cada botón) — mismo patrón que los íconos del header real
// (ActionTooltip), pensado para una barra que ahora está siempre visible y
// tiene que ser compacta.
function ControlButton({
  icon: Icon,
  label,
  shortcutKey,
  isMac,
  tone,
  onClick,
  pressed,
  disabled,
  shift = false,
}: {
  icon: LucideIcon;
  label: string;
  /** Sin atajo, el tooltip muestra solo el nombre. */
  shortcutKey?: string;
  isMac: boolean;
  tone: ActionTone;
  onClick?: () => void;
  pressed?: boolean;
  disabled?: boolean;
  /** El atajo lleva Shift además del modificador. */
  shift?: boolean;
}) {
  return (
    <ActionTooltip
      label={label}
      shortcut={!shortcutKey ? undefined : shift ? [isMac ? "⌘" : "Ctrl", "Shift", shortcutKey] : [isMac ? "⌘" : "Ctrl", shortcutKey]}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-keyshortcuts={shortcutKey ? `${isMac ? "Meta" : "Control"}+${shift ? "Shift+" : ""}${shortcutKey}` : undefined}
        aria-pressed={pressed}
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40",
          TONE_CLASS[tone]
        )}
      >
        <Icon className="size-[1.15rem]" />
      </button>
    </ActionTooltip>
  );
}

// Botón rojo con más de dos personas: retirarse (o terminar la consulta) y
// cortar para todos, una al lado de la otra y con lo que pasa en cada caso. Sin
// opciones, el botón hace lo de siempre.
function MenuSalir({
  opciones,
  abierto,
  onAbierto,
  children,
}: {
  opciones?: OpcionSalir[];
  abierto: boolean;
  onAbierto: (v: boolean) => void;
  children: ReactNode;
}) {
  if (!opciones) return children;
  return (
    <DropdownMenu open={abierto} onOpenChange={onAbierto}>
      {/* El clic lo toma el menú: el botón de adentro no llega a cortar. */}
      <DropdownMenuTrigger asChild>
        <div className="rounded-full" onClickCapture={(e) => e.stopPropagation()}>
          {children}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-72">
        {opciones.map((o) => (
          <DropdownMenuItem
            key={o.id}
            disabled={o.disabled}
            variant={o.destructiva ? "destructive" : "default"}
            onSelect={o.onClick}
            className="flex-col items-start gap-0.5 py-2"
          >
            <span className="font-medium">{o.label}</span>
            <span className="text-xs text-muted-foreground">{o.desc}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Combobox con buscador para tipificación — mismo patrón que EntityCombobox
// de Olimpo. Ancho acotado (w-44): no hace falta que ocupe media barra.
function TipificacionSelector({
  tipificaciones,
  value,
  onChange,
}: {
  tipificaciones: Tipificacion[];
  value: string | undefined;
  onChange: (id: string) => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const seleccionada = tipificaciones.find((tip) => tip.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-48 min-w-0 shrink-0 justify-between font-normal"
        >
          <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
            <Tag className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{seleccionada?.nombre ?? t("padMock.callControls.tipificacionPlaceholder")}</span>
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder={t("padMock.callControls.buscarTipificacion")} />
          <CommandList>
            <CommandEmpty>{t("padMock.callControls.sinResultados")}</CommandEmpty>
            <CommandGroup>
              {tipificaciones.map((tip) => (
                <CommandItem
                  key={tip.id}
                  value={tip.nombre}
                  onSelect={() => {
                    onChange(tip.id);
                    setOpen(false);
                  }}
                >
                  <Check className={cn(value === tip.id ? "opacity-100" : "opacity-0")} />
                  <span className="flex-1">{tip.nombre}</span>
                  <InfoHint>{tip.descripcion}</InfoHint>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// `segundo`: momento de la interacción en que se puso la marca (tomado de
// hermes-front: "si pongo un bookmark tiene que aparecer con el timestamp").
// Después la revisa calidad sobre la grabación.
type MarcaAgregada = { marca: string; comentario?: string; segundo: number };

// Barra de controles de la interacción activa — vive en CenterColumn, FUERA
// del Tabs, para quedar visible sin importar qué solapa esté mirando el
// agente. Una sola fila, compacta: chips a la izquierda, tipificación +
// botones a la derecha. El cronómetro se sacó de acá (a pedido) — ahora vive
// en CenterColumn, al lado del título de la solapa fija.
//
// El estado de Hold (enEspera) NO es local: lo maneja pad-mock-shell.tsx
// para poder reflejar el mismo tiempo en espera en la fila de la cola del
// menú izquierdo (LeftNav) y en el cronómetro de arriba mientras dura.
//
// Chat: sin espera, silenciar, teclado numérico (son de la voz) ni
// "Compartir pantalla" (el chat no tiene Room); el primer paso del botón de la derecha es
// "Finalizar chat".
//
// Webcall y videollamada (llamadaWeb): sin teclado numérico — del otro lado
// hay una persona en una página web, no un menú de tonos — y con "Compartir
// pantalla". Videollamada (video), además: "Captura de imagen" (foto del
// video del cliente, queda en la interacción) y "Picture-in-Picture" (el video
// del cliente en la ventana flotante del navegador, encima de todo, también
// fuera del pad). El estado de estos controles vive en
// CenterColumn, porque también lo muestra la solapa del video.
//
// Llamada interna (interno): solo espera, silenciar y cortar — sin
// tipificación, teclado ni marcas. Cortar la cierra de una (no hay
// tipificación que cargar). Mientras suena (sonando), cortar la cancela.
export function InteractionControls({
  tipificaciones,
  tipificacionObligatoria = true,
  enEspera,
  enConsulta = false,
  etiquetaEspera,
  alSalir,
  onToggleEspera,
  onCerrarInteraccion,
  chat = false,
  mail = false,
  llamadaWeb = false,
  video,
  interno = false,
  sonando = false,
  silenciado: silenciadoProp,
  onToggleSilenciado,
  cortada: cortadaProp,
  onCortar,
  sumar,
  transferir,
}: {
  tipificaciones: Tipificacion[];
  /** La campaña exige tipificar para cerrar. Si no, Cerrar interacción se
   *  habilita sin tipificación y la barra lo muestra como "Opcional". */
  tipificacionObligatoria?: boolean;
  enEspera: boolean;
  /** ATLAS-1639: la espera es por una consulta; se muestra y se cuenta aparte. */
  enConsulta?: boolean;
  /** Consulta en curso: la espera cambia con quién se habla, y el botón lo
   *  dice ("Hablar con …") en lugar de Espera o Retomar. */
  etiquetaEspera?: string;
  /** Consulta o conferencia: el botón rojo abre estas opciones en lugar de
   *  cortar, para no terminar la llamada del cliente queriendo retirarse. */
  alSalir?: OpcionSalir[];
  onToggleEspera: () => void;
  onCerrarInteraccion: () => void;
  chat?: boolean;
  /** Mail: se maneja como el chat; el primer paso del botón es «Finalizar mail». */
  mail?: boolean;
  /** Webcall o videollamada. */
  llamadaWeb?: boolean;
  /** Compartir pantalla (webcall y videollamada) y, solo en videollamada,
   *  Picture-in-Picture y — si la cuenta suma chat — captura de imagen. */
  video?: {
    compartiendo: boolean;
    onToggleCompartir: () => void;
    onCaptura?: () => void;
    pip?: boolean;
    onTogglePip?: () => void;
  };
  interno?: boolean;
  sonando?: boolean;
  /** Silenciar controlado desde afuera (CenterColumn lo usa para mostrar
   *  que el asesor está silenciado al lado de quién habla). Sin esto, es
   *  local. */
  silenciado?: boolean;
  onToggleSilenciado?: () => void;
  /** Cortada controlada desde afuera (pad-mock-shell.tsx la usa para que la
   *  pantalla muestre que terminó y se apaguen la ventanita y el
   *  Picture-in-Picture). Sin esto, es local. */
  cortada?: boolean;
  onCortar?: () => void;
  /** ATLAS-1639: "Agregar participante" (conferencia). Sin esto, la campaña no
   *  permite conferencia en este tipo de contacto y el botón no aparece.
   *  Deshabilitado con motivo (consulta en curso). */
  sumar?: { onClick: () => void; disabledReason?: string; atajo?: () => void };
  /** ATLAS-1639: "Transferir". Abre el mismo modal que Agregar participante.
   *  Sin esto, la campaña no permite transferir y el botón no aparece. */
  transferir?: { onClick: () => void; disabledReason?: string; atajo?: () => void };
}) {
  const t = useT();
  const isMac = useIsMac();
  const [silenciadoLocal, setSilenciadoLocal] = useState(false);
  const silenciado = silenciadoProp ?? silenciadoLocal;
  const alternarSilencioLocal = useCallback(() => setSilenciadoLocal((v) => !v), []);
  const alternarSilencio = onToggleSilenciado ?? alternarSilencioLocal;
  const [salirAbierto, setSalirAbierto] = useState(false);
  const [marcas, setMarcas] = useState<MarcaAgregada[]>([]);
  // Inicio de la interacción, para el segundo de cada marca (montaje ≈ inicio).
  const [inicioMs] = useState(() => Date.now());
  const [marcarAbierto, setMarcarAbierto] = useState(false);
  const [marcaSeleccionada, setMarcaSeleccionada] = useState<string | null>(null);
  const [comentarioMarca, setComentarioMarca] = useState("");
  const [dialpadAbierto, setDialpadAbierto] = useState(false);
  const [digitosMarcados, setDigitosMarcados] = useState("");
  // Flujo a pedido: Corto → (tipificación elegida antes o ahora) → Cerrar
  // interacción. El botón de la derecha es el mismo, cambia
  // de rol según "cortada".
  const [cortadaLocal, setCortadaLocal] = useState(false);
  const cortada = cortadaProp ?? cortadaLocal;
  const setCortada = useCallback(
    (v: boolean) => (onCortar && v ? onCortar() : setCortadaLocal(v)),
    [onCortar]
  );
  // Sin preselección. Se puede elegir durante la interacción, pero queda solo
  // en el PAD: se envía al cerrar la interacción, en ACW (el worker toma la
  // tipificación en ACW, no durante la llamada).
  const [tipSeleccionada, setTipSeleccionada] = useState<string | undefined>(undefined);
  // Con tipificación opcional se puede cerrar sin elegir ninguna.
  const puedeCerrar = !tipificacionObligatoria || !!tipSeleccionada;

  function cerrarMarcar(next: boolean) {
    setMarcarAbierto(next);
    if (!next) {
      setMarcaSeleccionada(null);
      setComentarioMarca("");
    }
  }

  function agregarMarca() {
    const marca = marcasDisponibles.find((m) => m.id === marcaSeleccionada);
    if (!marca) return;
    setMarcas((cur) => [
      ...cur,
      {
        marca: marca.nombre,
        comentario: comentarioMarca.trim() || undefined,
        segundo: Math.max(0, Math.floor((Date.now() - inicioMs) / 1000)),
      },
    ]);
    cerrarMarcar(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.isContentEditable ||
          el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT")
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      // Con Shift solo existe Compartir pantalla (Ctrl+Shift+S); el resto de
      // los atajos van sin Shift.
      if (e.shiftKey) {
        if (key === SHORTCUTS.compartir.toLowerCase() && !cortada && video) {
          e.preventDefault();
          video.onToggleCompartir();
        } else if (key === SHORTCUTS.participante.toLowerCase() && !cortada && sumar && (sumar.atajo || !sumar.disabledReason)) {
          e.preventDefault();
          (sumar.atajo ?? sumar.onClick)();
        } else if (key === SHORTCUTS.transferir.toLowerCase() && !cortada && transferir && (transferir.atajo || !transferir.disabledReason)) {
          e.preventDefault();
          (transferir.atajo ?? transferir.onClick)();
        }
        return;
      }
      // Con más gente en la llamada, el atajo de cortar abre las opciones.
      if (alSalir && !cortada && key === SHORTCUTS.cerrar.toLowerCase()) {
        e.preventDefault();
        setSalirAbierto(true);
        return;
      }
      if (interno) {
        if (key === SHORTCUTS.cerrar.toLowerCase()) {
          e.preventDefault();
          onCerrarInteraccion();
        } else if (!sonando && key === SHORTCUTS.espera.toLowerCase()) {
          e.preventDefault();
          onToggleEspera();
        } else if (!sonando && key === SHORTCUTS.silenciar.toLowerCase()) {
          e.preventDefault();
          alternarSilencio();
        }
        return;
      }
      switch (key) {
        case SHORTCUTS.espera.toLowerCase():
          // Ninguno de estos controles aplica una vez cortada.
          if (!cortada && !chat) {
            e.preventDefault();
            onToggleEspera();
          }
          break;
        case SHORTCUTS.silenciar.toLowerCase():
          if (!cortada && !chat) {
            e.preventDefault();
            alternarSilencio();
          }
          break;
        case SHORTCUTS.captura.toLowerCase():
          if (!cortada && video?.onCaptura) {
            e.preventDefault();
            video.onCaptura();
          }
          break;
        case SHORTCUTS.pip.toLowerCase():
          if (!cortada && video?.onTogglePip) {
            e.preventDefault();
            video.onTogglePip();
          }
          break;
        case SHORTCUTS.marcar.toLowerCase():
          if (!cortada) {
            e.preventDefault();
            setMarcarAbierto(true);
          }
          break;
        case SHORTCUTS.dialpad.toLowerCase():
          if (!cortada && !chat && !llamadaWeb) {
            e.preventDefault();
            setDialpadAbierto(true);
          }
          break;
        case SHORTCUTS.cerrar.toLowerCase():
          e.preventDefault();
          // Primer paso: cortar. Segundo paso: recién con tipificación
          // elegida, cerrar de verdad la interacción.
          if (!cortada) {
            setCortada(true);
          } else if (puedeCerrar) {
            onCerrarInteraccion();
          }
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cortada, setCortada, puedeCerrar, onToggleEspera, onCerrarInteraccion, chat, llamadaWeb, video, interno, sonando, alternarSilencio, sumar, transferir, alSalir]);

  if (interno) {
    return (
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-border px-4 py-2.5">
        {enEspera && (
          <Badge variant="warning" className="shrink-0 gap-1">
            <Pause className="size-2.5" />
            {enConsulta ? t("conferencia.hermes.enConsulta") : t("padMock.callControls.espera")}
          </Badge>
        )}
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <ControlButton
            icon={etiquetaEspera ? ArrowRightLeft : enEspera ? Play : Pause}
            label={etiquetaEspera ?? (enEspera ? t("padMock.callControls.retomar") : t("padMock.callControls.espera"))}
            shortcutKey={SHORTCUTS.espera}
            isMac={isMac}
            tone={enEspera ? "active" : "neutral"}
            pressed={enEspera}
            disabled={sonando}
            onClick={onToggleEspera}
          />
          <ControlButton
            icon={silenciado ? MicOff : Mic}
            label={silenciado ? t("padMock.callControls.reactivar") : t("padMock.callControls.silenciar")}
            shortcutKey={SHORTCUTS.silenciar}
            isMac={isMac}
            tone={silenciado ? "active" : "neutral"}
            pressed={silenciado}
            disabled={sonando}
            onClick={alternarSilencio}
          />
{sumar && (
            <ControlButton
              icon={UserPlus}
              label={sumar.disabledReason ?? t("conferencia.hermes.sumar")}
              shortcutKey={sumar.disabledReason ? undefined : SHORTCUTS.participante}
              shift
              isMac={isMac}
              tone="neutral"
              disabled={!!sumar.disabledReason}
              onClick={sumar.onClick}
            />
          )}
          <MenuSalir opciones={alSalir} abierto={salirAbierto} onAbierto={setSalirAbierto}>
          <ControlButton
            icon={PhoneOff}
            label={t("padMock.callControls.cortar")}
            shortcutKey={SHORTCUTS.cerrar}
            isMac={isMac}
            tone="destructive"
            onClick={onCerrarInteraccion}
          />
          </MenuSalir>
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-border px-4 py-2.5">
      <TipificacionSelector
        tipificaciones={tipificaciones}
        value={tipSeleccionada}
        onChange={setTipSeleccionada}
      />
      {/* Si la campaña exige tipificar (tomado de hermes-front, acw-panel). */}
      <Badge variant={tipificacionObligatoria ? "warning" : "neutral"} className="shrink-0">
        {tipificacionObligatoria ? t("padMock.callControls.tipificacionObligatoria") : t("padMock.callControls.tipificacionOpcional")}
      </Badge>

      {enEspera && (
        <Badge variant="warning" className="shrink-0 gap-1">
          <Pause className="size-2.5" />
          {enConsulta ? t("conferencia.hermes.enConsulta") : t("padMock.callControls.espera")}
        </Badge>
      )}
      {marcas.map((m, i) => {
        const badge = (
          <Badge variant="neutral" className="shrink-0 gap-1">
            <Bookmark className="size-2.5" />
            <span className="font-mono tabular-nums">{formatEspera(m.segundo)}</span>
            {m.marca}
          </Badge>
        );
        return m.comentario ? (
          <ActionTooltip key={`${m.marca}-${i}`} label={m.comentario}>
            <span>{badge}</span>
          </ActionTooltip>
        ) : (
          <span key={`${m.marca}-${i}`}>{badge}</span>
        );
      })}
      <div className="ml-auto flex min-w-0 items-center gap-2">
        {!chat && (
          <>
            <ControlButton
              icon={etiquetaEspera ? ArrowRightLeft : enEspera ? Play : Pause}
              label={etiquetaEspera ?? (enEspera ? t("padMock.callControls.retomar") : t("padMock.callControls.espera"))}
              shortcutKey={SHORTCUTS.espera}
              isMac={isMac}
              tone={enEspera ? "active" : "neutral"}
              pressed={enEspera}
              disabled={cortada}
              onClick={onToggleEspera}
            />
            <ControlButton
              icon={silenciado ? MicOff : Mic}
              label={silenciado ? t("padMock.callControls.reactivar") : t("padMock.callControls.silenciar")}
              shortcutKey={SHORTCUTS.silenciar}
              isMac={isMac}
              tone={silenciado ? "active" : "neutral"}
              pressed={silenciado}
              disabled={cortada}
              onClick={alternarSilencio}
            />
            {!llamadaWeb && (
              <Popover open={dialpadAbierto} onOpenChange={setDialpadAbierto}>
                <PopoverTrigger asChild>
                  <div>
                    <ControlButton
                      icon={Grid3x3}
                      label={t("padMock.callControls.tecladoNumerico")}
                      shortcutKey={SHORTCUTS.dialpad}
                      isMac={isMac}
                      tone="neutral"
                      disabled={cortada}
                      onClick={() => setDialpadAbierto(true)}
                    />
                  </div>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-52 p-2">
                  <p className="px-1 py-1 text-xs font-medium text-muted-foreground">
                    {t("padMock.callControls.enviarTonos")}
                  </p>
                  <div className="mb-2 flex h-8 items-center rounded-md border border-border bg-muted/40 px-2 font-mono text-sm tabular-nums">
                    {digitosMarcados || <span className="text-muted-foreground">{t("padMock.callControls.sinDigitos")}</span>}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TECLAS_DIALPAD.map((tecla) => (
                      <button
                        key={tecla}
                        type="button"
                        onClick={() => setDigitosMarcados((cur) => cur + tecla)}
                        className="flex h-9 items-center justify-center rounded-md border border-border text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                      >
                        {tecla}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={!digitosMarcados}
                    onClick={() => setDigitosMarcados((cur) => cur.slice(0, -1))}
                    className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                  >
                    <Delete className="size-3.5" />
                    {t("padMock.callControls.borrar")}
                  </button>
                </PopoverContent>
              </Popover>
            )}
          </>
        )}

        {video && (
          <ControlButton
            icon={video.compartiendo ? ScreenShareOff : ScreenShare}
            label={video.compartiendo ? t("padMock.callControls.dejarDeCompartir") : t("padMock.callControls.compartirPantalla")}
            shortcutKey={SHORTCUTS.compartir}
            shift
            isMac={isMac}
            tone={video.compartiendo ? "active" : "neutral"}
            pressed={video.compartiendo}
            disabled={cortada}
            onClick={video.onToggleCompartir}
          />
        )}
        {video?.onCaptura && (
          <ControlButton
            icon={Camera}
            label={t("padMock.callControls.captura")}
            shortcutKey={SHORTCUTS.captura}
            isMac={isMac}
            tone="neutral"
            disabled={cortada}
            onClick={video.onCaptura}
          />
        )}
        {video?.onTogglePip && (
          <ControlButton
            icon={PictureInPicture2}
            label={
              video.pip
                ? t("padMock.callControls.cerrarPip")
                : t("padMock.callControls.pip")
            }
            shortcutKey={SHORTCUTS.pip}
            isMac={isMac}
            tone={video.pip ? "active" : "neutral"}
            pressed={video.pip}
            disabled={cortada}
            onClick={video.onTogglePip}
          />
        )}

{sumar && (
          <ControlButton
            icon={UserPlus}
            label={sumar.disabledReason ?? t("conferencia.hermes.sumar")}
            shortcutKey={sumar.disabledReason ? undefined : SHORTCUTS.participante}
            shift
            isMac={isMac}
            tone="neutral"
            disabled={cortada || !!sumar.disabledReason}
            onClick={sumar.onClick}
          />
        )}
{transferir && (
          <ControlButton
            icon={Forward}
            label={transferir.disabledReason ?? t("conferencia.hermes.transferirBoton")}
            shortcutKey={transferir.disabledReason ? undefined : SHORTCUTS.transferir}
            shift
            isMac={isMac}
            tone="neutral"
            disabled={cortada || !!transferir.disabledReason}
            onClick={transferir.onClick}
          />
        )}
                <Popover open={marcarAbierto} onOpenChange={cerrarMarcar}>
          <PopoverTrigger asChild>
            <div>
              <ControlButton
                icon={Bookmark}
                label={t("padMock.callControls.marcar")}
                shortcutKey={SHORTCUTS.marcar}
                isMac={isMac}
                tone="neutral"
                disabled={cortada}
                onClick={() => setMarcarAbierto(true)}
              />
            </div>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-64 p-0">
            {/* Mismo patrón que TipificacionSelector: buscador + ítem con
                ícono "i" de descripción — a pedido, también acá. */}
            <Command>
              <CommandInput placeholder={t("padMock.callControls.buscarMarca")} />
              <CommandList>
                <CommandEmpty>{t("padMock.callControls.sinResultados")}</CommandEmpty>
                <CommandGroup>
                  {marcasDisponibles.map((m) => (
                    <CommandItem
                      key={m.id}
                      value={m.nombre}
                      onSelect={() => setMarcaSeleccionada(m.id)}
                    >
                      <Check className={cn(marcaSeleccionada === m.id ? "opacity-100" : "opacity-0")} />
                      <span className="flex-1">{m.nombre}</span>
                      <InfoHint>{m.descripcion}</InfoHint>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
            <div className="border-t border-border p-1.5">
              <Textarea
                value={comentarioMarca}
                onChange={(e) => setComentarioMarca(e.target.value)}
                placeholder={t("padMock.callControls.comentarioPlaceholder")}
                rows={2}
                className="resize-none text-xs"
              />
              <Button
                size="sm"
                className="mt-1.5 w-full"
                disabled={!marcaSeleccionada}
                onClick={agregarMarca}
              >
                {t("padMock.callControls.agregarMarca")}
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* Flujo de dos pasos a pedido: primero cortar y recién ahí el mismo
            botón cierra la interacción de verdad, enviando la tipificación
            (deshabilitado hasta que haya una elegida, antes o después de cortar). */}
        <MenuSalir opciones={alSalir} abierto={salirAbierto} onAbierto={setSalirAbierto}>
        <ControlButton
          icon={cortada ? X : chat ? CircleX : PhoneOff}
          label={
            cortada
              ? t("padMock.callControls.cerrarInteraccion")
              : mail
                ? t("padMock.callControls.finalizarMail")
                : chat
                ? t("padMock.callControls.finalizarChat")
                : t("padMock.callControls.cortar")
          }
          shortcutKey={SHORTCUTS.cerrar}
          isMac={isMac}
          tone="destructive"
          disabled={cortada && !puedeCerrar}
          onClick={() => {
            if (!cortada) {
              setCortada(true);
              return;
            }
            if (puedeCerrar) onCerrarInteraccion();
          }}
        />
        </MenuSalir>
      </div>
    </div>
  );
}
