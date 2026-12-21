"use client";

// Atajos de la pantalla de una interacción (ATLAS-1585), con las reglas de Olimpo (ATLAS-1294):
// Ctrl/⌘+Alt+tecla, visibles en el tooltip, y hacen lo mismo que el botón.
// Cuando ATLAS-1294 llegue a main, esta lista pasa a src/lib/atajos.ts y esto se borra.
// Quedan afuera B, C, D, F, H, I, J, M, U y W, que usa el navegador, y los del encabezado de
// Olimpo: 3, 4, L, O, P, Q y Z.

import { useEffect, type ReactElement, type ReactNode } from "react";
import { Kbd } from "@/components/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";

const letra = (tecla: string, code = /^\d$/.test(tecla) ? `Digit${tecla}` : `Key${tecla}`) => ({ code, alt: true, shift: false, tecla });
const conShift = (tecla: string, code: string) => ({ code, alt: false, shift: true, tecla });

const ATAJOS = {
  susurrar: letra("S"),
  intervenir: letra("V"),
  tomar: letra("T"),
  // Mismo tipo que eliminar o revocar: siempre pide confirmación.
  desloguear: conShift("⌫", "Backspace"),
  notificar: letra("N"),
  marcar: letra("K"),
  // No convive con Susurrar: una es de las que están en curso y la otra, de las terminadas.
  descargar: letra("S"),
  irAlAgente: letra("9"),
  anterior: conShift("←", "ArrowLeft"),
  siguiente: conShift("→", "ArrowRight"),
  cerrarTerminadas: letra("7"),
  cerrarSolas: letra("8"),
  otraPestania: letra("E"),
  // Del 1 al 4 son las solapas.
  reproducir: letra("5"),
  atras: letra(",", "Comma"),
  adelante: letra(".", "Period"),
  vivo: letra("0"),
  silenciar: letra("A"),
  acercar: letra("G"),
  ocultar: letra("6"),
  pip: letra("R"),
  pantallaCompleta: letra("X"),
} as const;
export type AtajoMonitoreo = keyof typeof ATAJOS;

function etiqueta(a: { alt: boolean; shift: boolean; tecla: string }, isMac: boolean) {
  if (isMac) return `⌘${a.alt ? "⌥" : ""}${a.shift ? "⇧" : ""}${a.tecla}`;
  return ["Ctrl", a.alt && "Alt", a.shift && "Shift", a.tecla === "⌫" ? "Backspace" : a.tecla].filter(Boolean).join("+");
}
/** Alt+1, Alt+2…: la misma que en Hermes para pasar entre interacciones. */
export const useEtiquetaFicha = () => {
  const isMac = useIsMac();
  return (n: number) => (n > 9 ? "" : isMac ? `⌥${n}` : `Alt+${n}`);
};
/** Ctrl/⌘+Alt+1, 2…: la misma que en Hermes para las solapas. */
export const useEtiquetaSolapa = () => {
  const isMac = useIsMac();
  return (n: number) => etiqueta(letra(String(n)), isMac);
};

export const useEtiquetaAtajo = () => {
  const isMac = useIsMac();
  return (a: AtajoMonitoreo) => etiqueta(ATAJOS[a], isMac);
};

/** El nombre de un control y su atajo al pasar el mouse. Con `atajo`, además responde a él. */
export function ConAtajo({ atajo, texto, children }: { atajo?: AtajoMonitoreo; texto: ReactNode; children: ReactElement }) {
  const isMac = useIsMac();
  return (
    <Tooltip>
      <TooltipTrigger asChild {...(atajo ? { "data-atajo-monitoreo": atajo } : {})}>{children}</TooltipTrigger>
      <TooltipContent side="bottom">{texto}{atajo && <Kbd>{etiqueta(ATAJOS[atajo], isMac)}</Kbd>}</TooltipContent>
    </Tooltip>
  );
}

const esCampo = (el: Element | null) => !!el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || (el as HTMLElement).isContentEditable) && (el as HTMLInputElement).type !== "range";
const seVe = (el: HTMLElement) => el.getClientRects().length > 0;

function activar(b: HTMLElement) {
  if (b.hasAttribute("disabled") || b.getAttribute("aria-disabled") === "true") return;
  // Los menús abren con pointerdown y las solapas cambian con mousedown, no con un clic.
  if (b.getAttribute("aria-haspopup") === "menu") b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }));
  else if (b.getAttribute("role") === "tab") {
    b.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
    b.focus();
  }
  else b.click();
}

/** Un solo escucha para la pantalla: busca el botón que declaró el atajo y lo activa. */
export function useAtajosDeMonitoreo(activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.defaultPrevented) return;
      const capas = document.querySelectorAll<HTMLElement>('[role="menu"], [role="listbox"], [role="dialog"][data-state="open"], [role="alertdialog"], .driver-popover');
      if ([...capas].some(seVe)) return;
      const foco = document.activeElement;
      // Escribiendo, las teclas son del texto. Esc sale del campo para poder usarlas.
      if (esCampo(foco)) {
        if (e.key === "Escape") (foco as HTMLElement).blur();
        return;
      }
      const usar = (b: HTMLElement | null | undefined) => {
        if (!b) return;
        e.preventDefault();
        activar(b);
      };
      const mod = e.ctrlKey || e.metaKey;
      const numero = /^Digit([1-9])$/.exec(e.code)?.[1];
      if (!mod && e.altKey && !e.shiftKey && numero) return usar(document.querySelectorAll<HTMLElement>("[data-ficha]")[Number(numero) - 1]);
      if (!mod) return;
      if (e.altKey && !e.shiftKey && numero) {
        const solapa = document.querySelectorAll<HTMLElement>('[data-testid="pantalla-interaccion"] [role="tab"]')[Number(numero) - 1];
        if (solapa) return usar(solapa);
      }
      for (const [nombre, a] of Object.entries(ATAJOS)) {
        if (a.code !== e.code || a.alt !== e.altKey || a.shift !== e.shiftKey) continue;
        const b = [...document.querySelectorAll<HTMLElement>(`[data-atajo-monitoreo="${nombre}"]`)].find(seVe);
        if (b) return usar(b);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activo]);
}
