"use client";

import Link from "next/link";
import { Compass, Globe, LogOut, Moon, Sun, User } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { OpcionesDeIdioma } from "@/components/layout/language-menu";
import { useTema } from "@/components/layout/theme-toggle";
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
import { LOCALE_META, useLocale, useT } from "@/lib/i18n";

// Menú del usuario (sus iniciales), el mismo en Olimpo y en Hermes. Reúne lo
// que es de la persona y se cambia cada tanto: perfil, idioma, modo claro u
// oscuro y, en Olimpo, el tour. Así la barra queda para lo del día a día.
export function MenuUsuario({
  nombre,
  iniciales,
  onTour,
}: {
  nombre: string;
  iniciales: string;
  /** Inicia el tour guiado. Sin esto, la opción no aparece. */
  onTour?: () => void;
}) {
  const t = useT();
  const { locale } = useLocale();
  const { oscuro, alternar } = useTema();

  return (
    <DropdownMenu>
      <ActionTooltip label={nombre}>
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
        <DropdownMenuItem
          // No cierra el menú: se ve el cambio y se puede volver atrás.
          onSelect={(e) => {
            e.preventDefault();
            alternar();
          }}
          data-testid="menu-usuario-tema"
        >
          {oscuro ? <Sun /> : <Moon />}
          {oscuro ? t("common.header.temaClaro") : t("common.header.temaOscuro")}
        </DropdownMenuItem>
        {onTour && (
          // Espera a que el menú se cierre, para no taparle el primer paso.
          <DropdownMenuItem onSelect={() => setTimeout(onTour, 200)} data-testid="menu-usuario-tour">
            <Compass />
            {t("tour.orientacion.boton.tooltip")}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/login">
            <LogOut />
            {t("common.header.cerrarSesion")}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
