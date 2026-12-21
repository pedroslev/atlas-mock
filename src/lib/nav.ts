import type { LucideIcon } from "lucide-react";
import {
  Eye,
  Megaphone,
  Landmark,
  Tags,
  Bookmark,
  MessageSquareText,
  CalendarDays,
  ShieldOff,
  Users,
  UsersRound,
  CircleDot,
  Contact,
  Settings,
  KeyRound,
  AtSign,
  BookOpen,
  Sparkles,
  Workflow,
  ChartColumn,
} from "lucide-react";
import { puedeClaves, puedeConectarIa, puedeModulo } from "@/lib/mock-claves-api";

export type NavItem = {
  href: string;
  /** Clave de traducción del rótulo (ver src/lib/i18n/dict/common.ts). */
  labelKey: string;
  icon: LucideIcon;
  /** Si el ítem depende de un permiso: se muestra solo si lo tiene. */
  visible?: () => boolean;
};

/** El ítem del menú (y del buscador) se ve si no pide permiso o si lo tiene. */
export const navItemVisible = (item: NavItem) => item.visible?.() ?? true;

// Orden por frecuencia de uso — igual al contrato de fronted/README.md,
// con Proyectos antes que Campañas porque las campañas dependen del proyecto.
// "Listas de contactos" no tiene pantalla propia: una lista de contactos
// siempre pertenece a una campaña puntual, se crea y se ve desde la solapa
// "Listas de contactos" de esa campaña (feedback de producto, 2026-07-16).
// "Criterios de rellamada" queda fuera de fase 0 (feedback de producto).
// "Proyectos" tampoco tiene entrada propia: la pantalla de Campañas agrupa
// las campañas por proyecto y desde ahí se gestiona el proyecto (feedback
// de producto 2026-07-16). Las rutas /proyectos/* siguen existiendo.
export const navItems: NavItem[] = [
  // Reportería (ATLAS-1585), primera: es por donde empieza el día un supervisor. Abre en su primer
  // tablero favorito. Buscar interacciones es un tablero de sistema más, no un ítem del menú.
  { href: "/reporteria", labelKey: "common.nav.reporteria", icon: ChartColumn },
  { href: "/campanias", labelKey: "common.nav.campanias", icon: Megaphone },
  // Clientes (propuesta 2026-10-05, relevamiento/clientes-y-contactaciones):
  // base de clientes por proyecto, compartible con otros proyectos.
  { href: "/clientes", labelKey: "common.nav.clientes", icon: Contact },
  { href: "/cuentas", labelKey: "common.nav.cuentas", icon: Landmark },
  // Workflows: catálogo propio del tenant (análisis «Workflows como catálogo
  // propio»). Cada cuenta elige uno publicado de su canal.
  // Solo con Flujos.lectura (menú y buscador).
  { href: "/flujos", labelKey: "common.nav.workflows", icon: Workflow, visible: () => puedeModulo("Flujos", "lectura") },
  { href: "/clasificaciones", labelKey: "common.nav.clasificaciones", icon: Tags },
  { href: "/marcadores", labelKey: "common.nav.marcas", icon: Bookmark },
  // Plantillas de mensajes (ATLAS-1191): catálogo + grupos, como Marcas.
  { href: "/plantillas", labelKey: "common.nav.plantillas", icon: MessageSquareText },
  { href: "/feriados", labelKey: "common.nav.feriados", icon: CalendarDays },
  { href: "/listas-de-exclusion", labelKey: "common.nav.listasExclusion", icon: ShieldOff },
  { href: "/agentes", labelKey: "common.nav.usuarios", icon: Users },
  { href: "/grupos-de-trabajo", labelKey: "common.nav.gruposRoles", icon: UsersRound },
  // La supervisión se asigna en una sola pantalla del menú (ATLAS-1620).
  { href: "/supervision", labelKey: "supervision.titulo", icon: Eye, visible: () => puedeModulo("Supervisión", "lectura") },
  { href: "/estados-auxiliares", labelKey: "common.nav.estadosAuxiliares", icon: CircleDot },
];

// Configuración del tenant: lo que es del tenant entero. Va al pie del menú
// lateral y adentro tiene su propio submenú. Hoy solo tiene las claves de
// acceso API, así que /configuracion abre directo ahí.
export const configuracionNav: NavItem = {
  href: "/configuracion",
  labelKey: "common.nav.configuracion",
  icon: Settings,
};

// Documentación de la app: cómo usar el editor de workflows y sus
// macroestados. Va al pie, junto a Configuración.
export const documentacionNav: NavItem = {
  href: "/documentacion",
  labelKey: "common.nav.documentacion",
  icon: BookOpen,
};

export type ConfigItem = NavItem & {
  /** Si el usuario tiene el permiso del ítem (y de la pantalla). */
  visible: () => boolean;
};

/** El ítem de Configuración se ve si el usuario tiene su permiso. */
export function configItemVisible(item: ConfigItem) {
  return item.visible();
}

export const configuracionItems: ConfigItem[] = [
  {
    href: "/configuracion/claves-api",
    labelKey: "common.nav.clavesApi",
    icon: KeyRound,
    visible: () => puedeClaves("ver"),
  },
  {
    // Dominios de envío de las cuentas de email: solo con Dominios de email.lectura.
    href: "/configuracion/dominios-email",
    labelKey: "common.nav.dominiosEmail",
    icon: AtSign,
    visible: () => puedeModulo("Dominios de email", "lectura"),
  },
  {
    href: "/configuracion/conectar-ia",
    labelKey: "common.nav.conectarIa",
    icon: Sparkles,
    visible: puedeConectarIa,
  },
];
