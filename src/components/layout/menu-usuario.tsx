"use client";

import Link from "next/link";
import { Globe, LogOut, Moon, Sun, User } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { OpcionesDeIdioma } from "@/components/layout/language-menu";
import { OpcionesDeTema, TEMAS, useTema } from "@/components/layout/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { olvidarIngreso } from "@/lib/notificaciones";
import { OpcionAudio, useMenuConAudio } from "@/components/pad-mock/menu-audio";
import { LOCALE_META, useLocale, useT } from "@/lib/i18n";
import type { NombreAtajo } from "@/lib/atajos";

// Menú del usuario (sus iniciales), el mismo en Olimpo y en Hermes. Reúne lo
// que es de la persona y se cambia cada tanto: perfil, idioma y
// tema. Así la barra queda para lo del día a día. Suma la opción Audio
// (ATLAS-1713): en Olimpo va con `soloAvisos`.
export function MenuUsuario({
  nombre,
  iniciales,
  soloAvisos = false,
  atajo,
}: {
  nombre: string;
  iniciales: string;
  soloAvisos?: boolean;
  // Atajo del botón (solo Olimpo; Hermes no tiene atajos en la barra).
  atajo?: NombreAtajo;
}) {
  const t = useT();
  const { locale } = useLocale();
  const { tema, oscuro } = useTema();
  const { menu, audio } = useMenuConAudio();

  return (
    <DropdownMenu {...menu}>
      <ActionTooltip label={nombre} atajo={atajo}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-tour="user-menu"
            className="ml-1 flex size-8 items-center justify-center rounded-full"
            aria-label={t("common.header.cuenta")}
            data-testid="menu-usuario"
          >
            <Avatar className="size-8">
              <AvatarFallback className="bg-white/15 text-sm font-medium text-header-foreground">
                {iniciales}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
      </ActionTooltip>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel>{nombre}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/perfil">
            <User />
            {t("common.header.miPerfil")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger data-testid="menu-usuario-idioma">
            <Globe />
            <span className="flex-1">{t("common.header.idioma")}</span>
            <span className="text-xs text-muted-foreground">{LOCALE_META[locale].label}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="min-w-44">
              <OpcionesDeIdioma />
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger data-testid="menu-usuario-tema">
            {oscuro ? <Moon /> : <Sun />}
            <span className="flex-1">{t("perfil.preferencias.tema")}</span>
            <span className="text-xs text-muted-foreground">{t(TEMAS.find((x) => x.id === tema)!.clave)}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="min-w-44">
              <OpcionesDeTema />
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <OpcionAudio soloAvisos={soloAvisos} {...audio} />
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/login" onClick={olvidarIngreso}>
            <LogOut />
            {t("common.header.cerrarSesion")}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
