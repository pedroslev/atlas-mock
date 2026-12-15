"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { configItemVisible, configuracionItems, configuracionNav, documentacionNav, navItemVisible, navItems } from "@/lib/nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";
import { puedeVer, useReporteria } from "@/lib/mock-reporteria";

export function AppSidebar() {
  const pathname = usePathname();
  const t = useT();
  const { state } = useSidebar();
  const reporteria = useInicioReporteria();

  return (
    <Sidebar collapsible="icon" className="shadow-[2px_0_10px_-4px_rgb(0,0,0,0.12)]">
      <SidebarHeader>
        <div className="flex items-center justify-end px-1 py-1 group-data-[collapsible=icon]:justify-center">
          <ActionTooltip
            label={
              state === "expanded"
                ? t("common.header.sidebarContraer")
                : t("common.header.sidebarExpandir")
            }
          >
            <SidebarTrigger data-tour="sidebar-toggle" />
          </ActionTooltip>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.filter(navItemVisible).map((item) => {
                const label = t(item.labelKey);
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`) ||
                  // Los proyectos se gestionan desde Campañas (agrupadas por
                  // proyecto), así que sus rutas iluminan esa sección.
                  (item.href === "/campanias" &&
                    pathname.startsWith("/proyectos"));
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={label}
                      data-tour={`nav-${item.href.slice(1)}`}
                    >
                      <Link href={item.href === "/reporteria" ? reporteria : item.href}>
                        <item.icon />
                        <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.href === "/reporteria" && <TablerosFavoritos />}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {/* Documentación y Configuración van al pie, separadas de las
          secciones operativas. Configuración es del tenant entero y solo
          aparece si el usuario puede ver alguno de sus ítems. */}
      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith("/documentacion")}
              tooltip={t(documentacionNav.labelKey)}
              data-testid="nav-documentacion"
            >
              <Link href={documentacionNav.href}>
                <documentacionNav.icon />
                <span>{t(documentacionNav.labelKey)}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {/* Configuración abre un desplegable con sus pantallas, cada una según su permiso. */}
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  isActive={pathname.startsWith(configuracionNav.href)}
                  tooltip={t(configuracionNav.labelKey)}
                  data-testid="nav-configuracion"
                >
                  <configuracionNav.icon />
                  <span>{t(configuracionNav.labelKey)}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="end">
                {configuracionItems
                  .filter(configItemVisible)
                  .map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        href={item.href}
                        className="whitespace-nowrap"
                        data-testid={`nav-${item.href.split("/").pop()}`}
                      >
                        <item.icon />
                        {t(item.labelKey)}
                      </Link>
                    </DropdownMenuItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

// Los tableros favoritos quedan a un clic, debajo de Reportería (ATLAS-1585). Arranca contraído; lo
// que cada persona elige se recuerda en el navegador.
const CLAVE_ABIERTO = "atlas-nav-reporteria";
const EVENTO_ABIERTO = "atlas-nav-reporteria-change";
const abiertoStore = {
  subscribe: (cb: () => void) => {
    window.addEventListener(EVENTO_ABIERTO, cb);
    return () => window.removeEventListener(EVENTO_ABIERTO, cb);
  },
  read: () => window.localStorage.getItem(CLAVE_ABIERTO) === "1",
  alternar: () => {
    window.localStorage.setItem(CLAVE_ABIERTO, abiertoStore.read() ? "0" : "1");
    window.dispatchEvent(new Event(EVENTO_ABIERTO));
  },
};

/** Reportería abre en el primer favorito que la persona puede ver; sin favoritos, en la Biblioteca. */
export function useInicioReporteria() {
  const { tableros, favoritos } = useReporteria();
  const primero = favoritos.find((id) => tableros.some((x) => x.id === id && puedeVer(x)));
  return primero ? `/reporteria/tableros/${primero}` : "/reporteria";
}

function TablerosFavoritos() {
  const t = useT();
  const pathname = usePathname();
  const { tableros, favoritos } = useReporteria();
  const abierto = useSyncExternalStore(abiertoStore.subscribe, abiertoStore.read, () => false);
  const lista = tableros.filter((x) => favoritos.includes(x.id) && puedeVer(x));
  if (lista.length === 0) return null;
  return (
    <>
      <SidebarMenuAction
        onClick={abiertoStore.alternar}
        aria-expanded={abierto}
        aria-label={t(abierto ? "reporteria.menu.contraer" : "reporteria.menu.expandir")}
        title={t(abierto ? "reporteria.menu.contraer" : "reporteria.menu.expandir")}
        data-testid="nav-reporteria-expandir"
      >
        <ChevronRight className={abierto ? "rotate-90 transition-transform" : "transition-transform"} />
      </SidebarMenuAction>
      {abierto && (
        <SidebarMenuSub data-testid="nav-favoritos">
          {/* Reportería abre en un favorito: la Biblioteca queda a mano acá. */}
          <SidebarMenuSubItem>
            <SidebarMenuSubButton asChild isActive={pathname === "/reporteria"}>
              <Link href="/reporteria"><span>{t("reporteria.menu.biblioteca")}</span></Link>
            </SidebarMenuSubButton>
          </SidebarMenuSubItem>
          {lista.map((x) => {
            const href = `/reporteria/tableros/${x.id}`;
            return (
              <SidebarMenuSubItem key={x.id}>
                <SidebarMenuSubButton asChild isActive={pathname.startsWith(href)}>
                  <Link href={href} title={x.nombre}>
                    <span>{x.nombre}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            );
          })}
        </SidebarMenuSub>
      )}
    </>
  );
}
