import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import type { NamespaceDict } from "@/lib/i18n/dict/types";

import { common } from "@/lib/i18n/dict/common";
import { campanias } from "@/lib/i18n/dict/campanias";
import { cuentas } from "@/lib/i18n/dict/cuentas";
import { clasificaciones } from "@/lib/i18n/dict/clasificaciones";
import { marcas } from "@/lib/i18n/dict/marcas";
import { plantillas } from "@/lib/i18n/dict/plantillas";
import { feriados } from "@/lib/i18n/dict/feriados";
import { listas } from "@/lib/i18n/dict/listas";
import { usuarios } from "@/lib/i18n/dict/usuarios";
import { grupos } from "@/lib/i18n/dict/grupos";
import { grabacion } from "@/lib/i18n/dict/grabacion";
import { estados } from "@/lib/i18n/dict/estados";
import { proyectos } from "@/lib/i18n/dict/proyectos";
import { padMock } from "@/lib/i18n/dict/pad-mock";
import { conferencia } from "@/lib/i18n/dict/conferencia";
import { admin } from "@/lib/i18n/dict/admin";
import { staff } from "@/lib/i18n/dict/staff";
import { perfil } from "@/lib/i18n/dict/perfil";
import { login } from "@/lib/i18n/dict/login";
import { inicio } from "@/lib/i18n/dict/inicio";
import { tour } from "@/lib/i18n/dict/tour";
import { clientes } from "@/lib/i18n/dict/clientes";
import { filtro } from "@/lib/i18n/dict/filtro";
import { clavesApi } from "@/lib/i18n/dict/claves-api";
import { documentacion } from "@/lib/i18n/dict/documentacion";
import { asignacion } from "@/lib/i18n/dict/asignacion";
import { workflows } from "@/lib/i18n/dict/workflows";
import { sdk } from "@/lib/i18n/dict/sdk";
import { notificaciones } from "@/lib/i18n/dict/notificaciones";
import { audio } from "@/lib/i18n/dict/audio";
import { supervision } from "@/lib/i18n/dict/supervision";
import { reporteria } from "@/lib/i18n/dict/reporteria";
import { reporteError } from "@/lib/i18n/dict/reporte-error";
import { errores } from "@/lib/i18n/dict/errores";

// Registro de diccionarios. La clave del objeto es el PREFIJO de la clave de
// traducción: `t("campanias.titulo")` busca "titulo" dentro de `campanias`.
const NAMESPACES: Record<string, NamespaceDict> = {
  common,
  campanias,
  cuentas,
  clasificaciones,
  marcas,
  plantillas,
  feriados,
  listas,
  usuarios,
  grupos,
  grabacion,
  estados,
  proyectos,
  padMock,
  conferencia,
  admin,
  staff,
  perfil,
  login,
  inicio,
  tour,
  clientes,
  filtro,
  clavesApi,
  documentacion,
  asignacion,
  workflows,
  sdk,
  notificaciones,
  audio,
  supervision,
  reporteria,
  reporteError,
  errores,
};

/**
 * Resuelve una clave `"<namespace>.<clave>"` al idioma pedido.
 *
 * Cadena de fallback: idioma pedido → español → la clave misma. Devolver la
 * clave (y no vacío) hace que una traducción faltante se vea en pantalla en vez
 * de dejar un hueco silencioso.
 *
 * Interpolación: los `{placeholder}` del texto se reemplazan con `vars`.
 */
export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>
): string {
  const dot = key.indexOf(".");
  if (dot === -1) return key;
  const ns = NAMESPACES[key.slice(0, dot)];
  if (!ns) return key;
  const rest = key.slice(dot + 1);

  const raw = ns[locale]?.[rest] ?? ns[DEFAULT_LOCALE]?.[rest] ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}
