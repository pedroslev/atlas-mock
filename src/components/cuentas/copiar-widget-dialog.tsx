"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Send, X } from "lucide-react";
import { TIPOS_CUENTA } from "@/components/cuentas/tipos";
import { EtiquetaAlternada } from "@/components/layout/etiqueta-alternada";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import type { Cuenta } from "@/lib/mock-data";
import {
  estaVencida,
  puedeClaves,
  useClavesApi,
  useUrlBase,
  type CapacidadClaveApi,
} from "@/lib/mock-claves-api";

// «Copiar widget» de una cuenta de chat, webcall o videollamada. El widget es
// uno solo para todos los tenants: un script público que sirve el Gateway de
// la región (`{urlBase}/gateway/widget/v1.js`, mismo esquema de versión que el
// SDK, ADR-FUNDAMENTOS-014) y que se configura entero con atributos `data-*`
// del <script>. Este diálogo arma ese <script> con la clave pública, la
// cuenta y los parámetros que se ajustan acá, mostrando cómo queda; el
// integrador lo pega en su HTML y puede seguir cambiando cualquier atributo
// ahí mismo. Nada de esto se guarda en Atlas: la configuración vive en el HTML.
// MOCK: la preview es una maqueta del widget, no el widget real.
// REAL: olimpo-front arma el mismo texto; no hay endpoint nuevo.

/** Tipo de cuenta que tiene widget. */
export type TipoCuentaWidget = Extract<Cuenta["tipo"], "Chat" | "Videollamada" | "Webcall">;

export const TIPOS_CON_WIDGET: TipoCuentaWidget[] = ["Chat", "Videollamada", "Webcall"];

// Capacidad de clave que pide cada tipo de cuenta (la misma que valida el Gateway).
const CAPACIDAD_DE_TIPO: Record<TipoCuentaWidget, CapacidadClaveApi> = {
  Chat: "chat",
  Videollamada: "videollamada",
  Webcall: "webcall",
};

type PosicionWidget = "bottom-right" | "bottom-left";
type IdiomaWidget = "es" | "en" | "pt" | "ca";

/** Parámetros del widget. Cada uno es un atributo `data-*` del <script>. */
type ConfigWidget = {
  title: string;
  subtitle: string;
  launcherImage: string;
  launcherColor: string;
  avatar: string;
  headerColor: string;
  headerTextColor: string;
  backgroundColor: string;
  borderColor: string;
  borderRadius: string;
  visitorBubbleColor: string;
  visitorTextColor: string;
  agentBubbleColor: string;
  agentTextColor: string;
  position: PosicionWidget;
  welcomeMessage: string;
  placeholder: string;
  locale: IdiomaWidget;
  open: boolean;
  callButtonLabel: string;
};

// Atributo `data-*` de cada parámetro, en el orden en que salen en el script.
const ATRIBUTOS: [keyof ConfigWidget, string][] = [
  ["title", "data-title"],
  ["subtitle", "data-subtitle"],
  ["launcherImage", "data-launcher-image"],
  ["launcherColor", "data-launcher-color"],
  ["avatar", "data-avatar"],
  ["headerColor", "data-header-color"],
  ["headerTextColor", "data-header-text-color"],
  ["backgroundColor", "data-background-color"],
  ["borderColor", "data-border-color"],
  ["borderRadius", "data-border-radius"],
  ["visitorBubbleColor", "data-visitor-bubble-color"],
  ["visitorTextColor", "data-visitor-text-color"],
  ["agentBubbleColor", "data-agent-bubble-color"],
  ["agentTextColor", "data-agent-text-color"],
  ["position", "data-position"],
  ["welcomeMessage", "data-welcome-message"],
  ["placeholder", "data-placeholder"],
  ["locale", "data-locale"],
  ["open", "data-open"],
  ["callButtonLabel", "data-call-button-label"],
];

/** Valores por defecto: los mismos que aplica el widget si falta el atributo. */
function configInicial(cuenta: Cuenta, tipo: TipoCuentaWidget): ConfigWidget {
  return {
    title: cuenta.nombre,
    subtitle: "Respondemos en minutos",
    launcherImage: "",
    launcherColor: "#084AF3",
    avatar: "",
    headerColor: "#084AF3",
    headerTextColor: "#FFFFFF",
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
    borderRadius: "16",
    visitorBubbleColor: "#084AF3",
    visitorTextColor: "#FFFFFF",
    agentBubbleColor: "#F1F5F9",
    agentTextColor: "#1E293B",
    position: "bottom-right",
    welcomeMessage: "¡Hola! ¿En qué te podemos ayudar?",
    placeholder: "Escribí tu mensaje…",
    locale: "es",
    open: false,
    callButtonLabel: tipo === "Webcall" ? "Llamar" : tipo === "Videollamada" ? "Iniciar videollamada" : "",
  };
}

/** Escapa un valor para ponerlo entre comillas dobles en un atributo HTML. */
function escaparAtributo(valor: string) {
  return valor.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** Arma el <script> que se copia: clave, cuenta y todos los parámetros. */
function armarScript(urlBase: string, clavePublica: string, cuentaId: string, tipo: TipoCuentaWidget, c: ConfigWidget) {
  const lineas = [
    `  src="${urlBase}/gateway/widget/v1.js"`,
    `  data-api-key="${escaparAtributo(clavePublica)}"`,
    `  data-account-id="${escaparAtributo(cuentaId)}"`,
    ...ATRIBUTOS
      // El botón de llamada solo existe en webcall y videollamada.
      .filter(([k]) => k !== "callButtonLabel" || tipo !== "Chat")
      .map(([k, attr]) => `  ${attr}="${escaparAtributo(String(c[k]))}"`),
    "  async",
  ];
  return `<script\n${lineas.join("\n")}\n></script>`;
}

/** Solo URLs https se usan como imagen (el resto se ignora, como en el widget). */
function esUrlImagen(url: string) {
  try {
    return new URL(url.trim()).protocol === "https:";
  } catch {
    return false;
  }
}

/** Hex de 3 o 6 dígitos: lo único que acepta el widget como color. */
const esColorValido = (v: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

// Claves de color de la configuración: un valor inválido se ve con su valor
// por defecto en la vista previa (como hace el widget) y el campo se marca.
type ClaveColor =
  | "launcherColor" | "headerColor" | "headerTextColor" | "backgroundColor" | "borderColor"
  | "visitorBubbleColor" | "visitorTextColor" | "agentBubbleColor" | "agentTextColor";

/** Configuración con cada color inválido reemplazado por su defecto. */
function coloresEfectivos(c: ConfigWidget, defecto: ConfigWidget): ConfigWidget {
  const r = { ...c };
  (Object.keys(c) as (keyof ConfigWidget)[])
    .filter((k): k is ClaveColor => k.endsWith("Color"))
    .forEach((k) => {
      if (!esColorValido(c[k])) r[k] = defecto[k];
    });
  return r;
}

export function CopiarWidgetDialog({
  cuenta,
  onOpenChange,
}: {
  /** Cuenta de chat, webcall o videollamada; null cierra el diálogo. */
  cuenta: Cuenta | null;
  onOpenChange: (abierto: boolean) => void;
}) {
  return (
    <Dialog open={cuenta !== null} onOpenChange={onOpenChange}>
      {cuenta && (
        // key: al abrir otra cuenta arranca con sus valores por defecto.
        <ContenidoWidget key={cuenta.id} cuenta={cuenta} tipo={cuenta.tipo as TipoCuentaWidget} />
      )}
    </Dialog>
  );
}

function ContenidoWidget({ cuenta, tipo }: { cuenta: Cuenta; tipo: TipoCuentaWidget }) {
  const t = useT();
  const urlBase = useUrlBase();
  const { claves } = useClavesApi();
  // Solo claves vigentes con la capacidad del canal de la cuenta.
  const clavesUsables = claves.filter(
    (c) => !c.revocada && !estaVencida(c) && c.capacidades.includes(CAPACIDAD_DE_TIPO[tipo])
  );
  const [claveId, setClaveId] = useState(clavesUsables[0]?.id ?? "");
  const clave = clavesUsables.find((c) => c.id === claveId);
  const [config, setConfig] = useState(() => configInicial(cuenta, tipo));
  const defecto = configInicial(cuenta, tipo);
  const [previewAbierto, setPreviewAbierto] = useState(true);
  const [copiado, setCopiado] = useState(false);

  // Cambia un parámetro de la configuración.
  const cambiar = <K extends keyof ConfigWidget>(k: K, v: ConfigWidget[K]) =>
    setConfig((c) => ({ ...c, [k]: v }));

  const script = clave ? armarScript(urlBase, clave.clavePublica, cuenta.id, tipo, config) : "";

  // Copia el <script> al portapapeles y avisa en el botón.
  async function copiar() {
    await navigator.clipboard.writeText(script);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  return (
    // Alto fijo solo con configuración y vista previa; el aviso sin clave va compacto.
    <DialogContent
      className={cn("flex max-h-[90vh] flex-col sm:max-w-6xl", puedeClaves("ver") && clavesUsables.length > 0 && "h-[90vh]")}
      data-testid="copiar-widget-dialog"
    >
      <DialogHeader>
        <DialogTitle>{t("cuentas.widget.titulo", { cuenta: cuenta.nombre })}</DialogTitle>
        <DialogDescription>{t("cuentas.widget.descripcion")}</DialogDescription>
      </DialogHeader>

      {!puedeClaves("ver") ? (
        // Sin permiso para ver claves no hay de dónde elegir la pública:
        // la acción pide solo lectura de Cuentas, así que el aviso va acá.
        <p className="rounded-lg border border-dashed p-6 text-sm" data-testid="widget-sin-permiso-ver-claves">
          {t("cuentas.widget.sinPermisoVerClaves")}
        </p>
      ) : clavesUsables.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6 text-sm" data-testid="widget-sin-clave">
          <p>{t("cuentas.widget.sinClave", { capacidad: CAPACIDAD_DE_TIPO[tipo] })}</p>
          {/* Lleva al alta de claves solo con permiso de crear (como «Nueva
              clave» en Claves de acceso API); sin permiso, dice a quién pedirla. */}
          {puedeClaves("crear") ? (
            <ActionTooltip label={t("cuentas.widget.crearClave")} atajo="nuevo">
              <Button asChild size="sm" data-testid="widget-crear-clave">
                <Link href="/configuracion/claves-api/nueva">{t("cuentas.widget.crearClave")}</Link>
              </Button>
            </ActionTooltip>
          ) : (
            <p className="text-muted-foreground" data-testid="widget-sin-permiso-clave">
              {t("cuentas.widget.sinPermisoClave")}
            </p>
          )}
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:overflow-hidden">
          {/* Configuración: cada campo es un atributo data-* del script. */}
          <div className="flex min-w-0 flex-col gap-5 overflow-x-hidden lg:overflow-y-auto lg:pr-2">
            <Campo label={t("cuentas.widget.clave")} ayuda={t("cuentas.widget.claveAyuda")}>
              <Select value={claveId} onValueChange={setClaveId}>
                <SelectTrigger className="w-full" data-testid="widget-clave">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {clavesUsables.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {clave && clave.dominiosPermitidos.length === 0 && (
                <p className="text-xs text-warning" data-testid="widget-clave-sin-dominios">
                  {t("cuentas.widget.claveSinDominios")}
                </p>
              )}
            </Campo>

            <Grupo titulo={t("cuentas.widget.grupo.textos")}>
              <Campo label={t("cuentas.widget.campo.title")}>
                <Input value={config.title} onChange={(e) => cambiar("title", e.target.value)} data-testid="widget-title" />
              </Campo>
              <Campo label={t("cuentas.widget.campo.subtitle")}>
                <Input value={config.subtitle} onChange={(e) => cambiar("subtitle", e.target.value)} data-testid="widget-subtitle" />
              </Campo>
              <Campo label={t("cuentas.widget.campo.welcomeMessage")}>
                <Input value={config.welcomeMessage} onChange={(e) => cambiar("welcomeMessage", e.target.value)} data-testid="widget-welcome" />
              </Campo>
              <Campo label={t("cuentas.widget.campo.placeholder")}>
                <Input value={config.placeholder} onChange={(e) => cambiar("placeholder", e.target.value)} data-testid="widget-placeholder" />
              </Campo>
              {tipo !== "Chat" && (
                <Campo label={t("cuentas.widget.campo.callButtonLabel")}>
                  <Input value={config.callButtonLabel} onChange={(e) => cambiar("callButtonLabel", e.target.value)} data-testid="widget-call-label" />
                </Campo>
              )}
            </Grupo>

            <Grupo titulo={t("cuentas.widget.grupo.imagenes")}>
              <Campo label={t("cuentas.widget.campo.launcherImage")} ayuda={t("cuentas.widget.urlAyuda")}>
                <Input value={config.launcherImage} placeholder="https://…" onChange={(e) => cambiar("launcherImage", e.target.value)} data-testid="widget-launcher-image" />
              </Campo>
              <Campo label={t("cuentas.widget.campo.avatar")} ayuda={t("cuentas.widget.urlAyuda")}>
                <Input value={config.avatar} placeholder="https://…" onChange={(e) => cambiar("avatar", e.target.value)} data-testid="widget-avatar" />
              </Campo>
            </Grupo>

            <Grupo titulo={t("cuentas.widget.grupo.colores")}>
              <div className="grid grid-cols-2 gap-3">
                <Color label={t("cuentas.widget.campo.launcherColor")} valor={config.launcherColor} onChange={(v) => cambiar("launcherColor", v)} testId="widget-launcher-color" />
                <Color label={t("cuentas.widget.campo.headerColor")} valor={config.headerColor} onChange={(v) => cambiar("headerColor", v)} testId="widget-header-color" />
                <Color label={t("cuentas.widget.campo.headerTextColor")} valor={config.headerTextColor} onChange={(v) => cambiar("headerTextColor", v)} testId="widget-header-text-color" />
                <Color label={t("cuentas.widget.campo.backgroundColor")} valor={config.backgroundColor} onChange={(v) => cambiar("backgroundColor", v)} testId="widget-background-color" />
                <Color label={t("cuentas.widget.campo.borderColor")} valor={config.borderColor} onChange={(v) => cambiar("borderColor", v)} testId="widget-border-color" />
                <Color label={t("cuentas.widget.campo.visitorBubbleColor")} valor={config.visitorBubbleColor} onChange={(v) => cambiar("visitorBubbleColor", v)} testId="widget-visitor-bubble" />
                <Color label={t("cuentas.widget.campo.visitorTextColor")} valor={config.visitorTextColor} onChange={(v) => cambiar("visitorTextColor", v)} testId="widget-visitor-text" />
                <Color label={t("cuentas.widget.campo.agentBubbleColor")} valor={config.agentBubbleColor} onChange={(v) => cambiar("agentBubbleColor", v)} testId="widget-agent-bubble" />
                <Color label={t("cuentas.widget.campo.agentTextColor")} valor={config.agentTextColor} onChange={(v) => cambiar("agentTextColor", v)} testId="widget-agent-text" />
              </div>
            </Grupo>

            <Grupo titulo={t("cuentas.widget.grupo.comportamiento")}>
              <div className="grid grid-cols-2 gap-3">
                <Campo label={t("cuentas.widget.campo.position")}>
                  <Select value={config.position} onValueChange={(v) => cambiar("position", v as PosicionWidget)}>
                    <SelectTrigger className="w-full" data-testid="widget-position"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-right">{t("cuentas.widget.posicion.derecha")}</SelectItem>
                      <SelectItem value="bottom-left">{t("cuentas.widget.posicion.izquierda")}</SelectItem>
                    </SelectContent>
                  </Select>
                </Campo>
                <Campo label={t("cuentas.widget.campo.borderRadius")}>
                  <Input type="number" min={0} max={32} value={config.borderRadius} onChange={(e) => cambiar("borderRadius", e.target.value)} data-testid="widget-border-radius" />
                </Campo>
                <Campo label={t("cuentas.widget.campo.locale")}>
                  <Select value={config.locale} onValueChange={(v) => cambiar("locale", v as IdiomaWidget)}>
                    <SelectTrigger className="w-full" data-testid="widget-locale"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="pt">Português</SelectItem>
                      <SelectItem value="ca">Català</SelectItem>
                    </SelectContent>
                  </Select>
                </Campo>
              </div>
              <label className="flex items-center justify-between gap-3 text-sm">
                {t("cuentas.widget.campo.open")}
                <Switch checked={config.open} onCheckedChange={(v) => cambiar("open", v)} data-testid="widget-open" />
              </label>
            </Grupo>
          </div>

          {/* Preview + script: se actualizan con cada cambio. */}
          <div className="flex min-w-0 flex-col gap-3 lg:overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t("cuentas.widget.preview")}</span>
              <div className="flex items-center gap-1 rounded-md bg-muted p-0.5 text-xs">
                {[true, false].map((abierto) => (
                  <button
                    key={String(abierto)}
                    type="button"
                    onClick={() => setPreviewAbierto(abierto)}
                    data-testid={abierto ? "widget-preview-abierto" : "widget-preview-cerrado"}
                    className={cn("rounded px-2 py-1", previewAbierto === abierto && "bg-background font-medium shadow-sm")}
                  >
                    {t(abierto ? "cuentas.widget.abierto" : "cuentas.widget.cerrado")}
                  </button>
                ))}
              </div>
            </div>
            <PreviewWidget config={coloresEfectivos(config, defecto)} tipo={tipo} abierto={previewAbierto} onAlternar={() => setPreviewAbierto((a) => !a)} />

            <span className="text-sm font-medium">{t("cuentas.widget.script")}</span>
            <pre className="max-h-56 shrink-0 overflow-auto rounded-lg bg-muted p-3 font-mono text-[0.7rem] leading-relaxed" data-testid="widget-script">
              {script}
            </pre>
            <p className="text-xs text-muted-foreground">{t("cuentas.widget.scriptAyuda")}</p>
          </div>
        </div>
      )}

      <DialogFooter>
        {clave && puedeClaves("ver") && (
          <Button atajo="copiar" onClick={copiar} data-testid="widget-copiar">
            {copiado ? <Check /> : <Copy />}
            {/* Ancho fijo al pasar a "Copiado" (ver EtiquetaAlternada). */}
            <EtiquetaAlternada
              activa={copiado}
              si={t("cuentas.widget.copiado")}
              no={t("cuentas.widget.copiar")}
            />
          </Button>
        )}
      </DialogFooter>
    </DialogContent>
  );
}

/** Bloque con título dentro de la configuración. */
function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{titulo}</legend>
      {children}
    </fieldset>
  );
}

/** Campo con etiqueta y ayuda opcional. */
function Campo({ label, ayuda, children }: { label: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
    </div>
  );
}

/** Selector de color con el hex editable al lado. */
function Color({ label, valor, onChange, testId }: { label: string; valor: string; onChange: (v: string) => void; testId: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs">{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          // El selector nativo solo entiende #RRGGBB: con otro valor queda en negro.
          value={/^#[0-9a-f]{6}$/i.test(valor) ? valor : "#000000"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="size-8 shrink-0 cursor-pointer rounded-md border bg-transparent p-0.5"
          data-testid={testId}
        />
        <Input
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!esColorValido(valor)}
          className="h-8 font-mono text-xs"
        />
      </div>
    </div>
  );
}

// Maqueta del widget sobre una página de ejemplo: el lanzador cerrado (foto o
// burbuja de color) y, abierto, la ventana con header, mensajes y redactor.
function PreviewWidget({
  config: c,
  tipo,
  abierto,
  onAlternar,
}: {
  config: ConfigWidget;
  tipo: TipoCuentaWidget;
  abierto: boolean;
  onAlternar: () => void;
}) {
  const t = useT();
  const radio = `${Math.min(32, Math.max(0, Number(c.borderRadius) || 0))}px`;
  const lado = c.position === "bottom-left" ? "left-4" : "right-4";
  // Ícono del canal (el mismo del tipo de cuenta en Olimpo): va en el botón
  // cerrado y en el header cuando no hay foto, y en el botón de llamada.
  const IconoCanal = TIPOS_CUENTA.find((x) => x.value === tipo)!.icon;
  return (
    <div className="relative h-[26rem] shrink-0 overflow-hidden rounded-xl border bg-muted/40" data-testid="widget-preview">
      {/* Página de ejemplo detrás del widget. */}
      <div className="flex flex-col gap-2 p-5 opacity-60" aria-hidden>
        <div className="h-4 w-1/3 rounded bg-muted-foreground/20" />
        <div className="h-3 w-2/3 rounded bg-muted-foreground/15" />
        <div className="h-3 w-1/2 rounded bg-muted-foreground/15" />
        <div className="mt-3 h-24 w-full rounded bg-muted-foreground/10" />
      </div>

      {abierto && (
        <div
          className={cn("absolute bottom-20 flex w-72 flex-col overflow-hidden shadow-xl", lado)}
          style={{ backgroundColor: c.backgroundColor, border: `1px solid ${c.borderColor}`, borderRadius: radio }}
        >
          <div className="flex items-center gap-2 px-3 py-2.5" style={{ backgroundColor: c.headerColor, color: c.headerTextColor }}>
            {esUrlImagen(c.avatar) ? (
              // eslint-disable-next-line @next/next/no-img-element -- URL externa del integrador
              <img src={c.avatar} alt="" className="size-8 rounded-full object-cover" />
            ) : (
              <span className="flex size-8 items-center justify-center rounded-full bg-white/20">
                <IconoCanal className="size-4" />
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-sm font-semibold">{c.title || "—"}</span>
              {c.subtitle && <span className="truncate text-[0.7rem] opacity-80">{c.subtitle}</span>}
            </span>
            <X className="size-4 opacity-80" />
          </div>
          <div className="flex flex-col gap-2 p-3 text-xs">
            <span className="max-w-[85%] self-start rounded-2xl rounded-bl-sm px-3 py-2" style={{ backgroundColor: c.agentBubbleColor, color: c.agentTextColor }}>
              {c.welcomeMessage || "—"}
            </span>
            <span className="max-w-[85%] self-end rounded-2xl rounded-br-sm px-3 py-2" style={{ backgroundColor: c.visitorBubbleColor, color: c.visitorTextColor }}>
              {t("cuentas.widget.ejemploVisitante")}
            </span>
            <span className="max-w-[85%] self-start rounded-2xl rounded-bl-sm px-3 py-2" style={{ backgroundColor: c.agentBubbleColor, color: c.agentTextColor }}>
              {t("cuentas.widget.ejemploAsesor")}
            </span>
            {tipo !== "Chat" && (
              <span
                className="mt-1 flex items-center justify-center gap-1.5 self-center rounded-full px-3 py-1.5 font-medium"
                style={{ backgroundColor: c.headerColor, color: c.headerTextColor }}
              >
                <IconoCanal className="size-3.5" />
                {c.callButtonLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 border-t px-3 py-2" style={{ borderColor: c.borderColor }}>
            <span className="flex-1 truncate text-xs text-muted-foreground">{c.placeholder}</span>
            <Send className="size-4" style={{ color: c.headerColor }} />
          </div>
        </div>
      )}

      {/* Lanzador: la foto cerrada si hay URL, si no la burbuja de color. */}
      <button
        type="button"
        onClick={onAlternar}
        aria-label={t(abierto ? "cuentas.widget.cerrado" : "cuentas.widget.abierto")}
        className={cn("absolute bottom-4 flex size-14 items-center justify-center overflow-hidden rounded-full shadow-lg", lado)}
        style={{ backgroundColor: c.launcherColor, color: "#FFFFFF" }}
        data-testid="widget-preview-lanzador"
      >
        {abierto ? (
          <X className="size-6" />
        ) : esUrlImagen(c.launcherImage) ? (
          // eslint-disable-next-line @next/next/no-img-element -- URL externa del integrador
          <img src={c.launcherImage} alt="" className="size-full object-cover" />
        ) : (
          <IconoCanal className="size-6" />
        )}
      </button>
    </div>
  );
}
