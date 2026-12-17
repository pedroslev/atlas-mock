"use client";

import { useState, type ComponentProps, type KeyboardEvent } from "react";
import { TriangleAlert, Volume2 } from "lucide-react";
import { PanelAudio } from "@/components/pad-mock/panel-audio";
import {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";
import { LIMITES, useAudioDelAsesor } from "@/lib/pad-mock/audio";

type Submenu = { open: boolean; onOpenChange: (abrir: boolean) => void };

/**
 * Para un menú que lleva la opción Audio: `menu` va en el DropdownMenu y
 * `audio` en OpcionAudio. Audio tiene controles, no una lista, y por eso el
 * menú se cierra un poco distinto.
 */
export function useMenuConAudio(): { menu: ComponentProps<typeof DropdownMenu>; audio: Submenu } {
  const [abierto, setAbierto] = useState(false);
  const [audioAbierto, setAudioAbierto] = useState(false);
  return {
    menu: {
      // No bloquea el resto de la pantalla: con Audio desplegado se puede
      // atender o cortar con un solo clic.
      modal: false,
      open: abierto,
      onOpenChange: (abrir) => {
        // Un menú se cierra cuando la ventana pierde el foco. Con Audio abierto
        // no: pasa al aceptar el permiso del micrófono o al ir a otra ventana.
        if (!abrir && audioAbierto && !document.hasFocus()) return;
        setAbierto(abrir);
        if (!abrir) setAudioAbierto(false);
      },
    },
    audio: { open: audioAbierto, onOpenChange: setAudioAbierto },
  };
}

// Dentro de un menú, el teclado sirve para recorrer opciones: Tab no hace nada,
// la flecha izquierda cierra el submenú y las letras buscan. Audio tiene
// controles, así que esas teclas no llegan al menú. El resto sigue: Esc, los
// atajos para atender y, fuera del volumen, la flecha izquierda para volver.
function teclasDeLosControles(e: KeyboardEvent<HTMLDivElement>) {
  const enVolumen = (e.target as HTMLElement).getAttribute("role") === "slider";
  const letra = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
  if (e.key === "Tab" || letra || (e.key === "ArrowLeft" && enVolumen)) e.stopPropagation();
}

// Recién desplegado con el teclado, Tab entra al primer control.
function entrarConTab(e: KeyboardEvent<HTMLDivElement>) {
  if (e.target !== e.currentTarget || e.key !== "Tab" || e.shiftKey) return;
  e.preventDefault();
  e.currentTarget.querySelector<HTMLElement>("[role=slider]")?.focus();
}

/**
 * La opción Audio del menú del usuario (ATLAS-1713): se despliega al costado.
 * En Olimpo va con `soloAvisos`.
 */
export function OpcionAudio({ soloAvisos = false, ...submenu }: Submenu & { soloAvisos?: boolean }) {
  const t = useT();
  const { preferencias } = useAudioDelAsesor(soloAvisos ? "olimpo" : "hermes");
  const visibles = soloAvisos ? (["avisos"] as const) : (["llamadas", "avisos", "microfono"] as const);
  const bajo = visibles.some((de) => preferencias[de].volumen <= LIMITES[de].bajo);
  // En una ventana angosta no entra al costado: va encima del menú.
  const encima = submenu.open && window.innerWidth < 640;
  return (
    <DropdownMenuSub {...submenu}>
      <DropdownMenuSubTrigger data-testid="menu-usuario-audio">
        <Volume2 />
        <span className="flex-1">{t("audio.titulo")}</span>
        {bajo && (
          <span className="flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
            <TriangleAlert className="size-3.5 text-warning" />
            {t("audio.volumenBajo")}
          </span>
        )}
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent
          role="dialog"
          aria-label={t("audio.titulo")}
          collisionPadding={8}
          sideOffset={encima ? -200 : undefined}
          onKeyDown={entrarConTab}
          // Se cierra al pasar a otra opción, como cualquier submenú, pero no
          // porque el mouse salga del menú sin elegir nada.
          onFocusOutside={(e) => {
            if ((e.target as HTMLElement).getAttribute("role") === "menu") e.preventDefault();
          }}
          className="max-h-(--radix-dropdown-menu-content-available-height) w-96 max-w-[calc(100vw-1rem)] overflow-y-auto p-4"
        >
          <div onKeyDown={teclasDeLosControles}>
            <PanelAudio soloAvisos={soloAvisos} />
          </div>
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
}
