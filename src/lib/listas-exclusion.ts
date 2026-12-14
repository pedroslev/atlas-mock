import type {
  CanalExclusion,
  ContactoExcluido,
  SentidoExclusion,
} from "@/lib/mock-data";

// Reglas de los contactos de una lista de exclusión (ATLAS-1444). Las usan la
// carga manual, la edición y la importación, para que sean una sola regla.
// MOCK: se validan en el navegador.
// REAL: las valida el servicio; la pantalla muestra lo que devuelve.

export const CANALES: CanalExclusion[] = ["calline", "wsp", "email"];
export const SENTIDOS: SentidoExclusion[] = ["saliente", "entrante", "bidireccional"];

// Tipo de contacto (ATLAS-1444): un número puede ir a Llamada y WhatsApp a la
// vez (una carga, un contacto por canal); un email solo a Email.
export type TipoContacto = "numero" | "email";
export const CANALES_NUMERO: CanalExclusion[] = ["calline", "wsp"];
export const tipoDeCanal = (c: CanalExclusion): TipoContacto => (c === "email" ? "email" : "numero");

export type Limpieza = {
  prefijos: { id: string; prefijo: string; reemplazo: string }[];
  caracteres: string;
};

export const SIN_LIMPIEZA: Limpieza = { prefijos: [], caracteres: "" };

export type Validacion =
  | { ok: true; valor: string }
  | { ok: false; motivo: "numero" | "email" };

/** Normaliza y valida un contacto para su canal. */
export function validarContacto(
  crudo: string,
  canal: CanalExclusion,
  limpieza: Limpieza = SIN_LIMPIEZA
): Validacion {
  const texto = crudo.trim();
  if (canal === "email") {
    const email = texto.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? { ok: true, valor: email }
      : { ok: false, motivo: "email" };
  }
  let numero = texto;
  for (const c of limpieza.caracteres.replace(/\s/g, "")) {
    numero = numero.split(c).join("");
  }
  // Siempre: + inicial, espacios, guiones y paréntesis.
  numero = numero.replace(/^\+/, "").replace(/[\s\-()]/g, "");
  for (const r of limpieza.prefijos) {
    if (r.prefijo && numero.startsWith(r.prefijo)) {
      numero = r.reemplazo + numero.slice(r.prefijo.length);
      break;
    }
  }
  return /^\d{8,15}$/.test(numero)
    ? { ok: true, valor: numero }
    : { ok: false, motivo: "numero" };
}

/** Pasar a Bidireccional un contacto que ya está con otro sentido (cuando el usuario lo elige; ver eleccion-sentido.tsx). */
export function combinarSentido(
  actual: SentidoExclusion,
  nuevo: SentidoExclusion
): SentidoExclusion {
  if (actual === nuevo) return actual;
  return "bidireccional";
}

export const clave = (c: Pick<ContactoExcluido, "contacto" | "canal">) =>
  `${c.canal}|${c.contacto}`;

export const excluyeSalientes = (s?: SentidoExclusion) => s === "saliente" || s === "bidireccional";

/**
 * Clientes en curso en las campañas que usan la lista que quedan sin contactar
 * por un contacto al guardar un cambio (ATLAS-1444): los de contactos que
 * quedaron excluidos para salientes (nuevos como Saliente o Bidireccional, o que
 * pasaron de Entrante a uno de esos). La campaña los saltea por ese contacto
 * mientras siga en la lista; si se lo quita y el cliente sigue en curso, se lo
 * vuelve a intentar.
 * MOCK: inventa la cantidad a partir de los contactos que cambiaron.
 * REAL: la calcula el servicio al guardar.
 */
export function clientesSinContactar(
  antes: ContactoExcluido[],
  despues: ContactoExcluido[],
  campanias: number
): number {
  if (campanias === 0) return 0;
  const previos = new Map(antes.map((c) => [clave(c), c.sentido]));
  const nuevos = despues.filter(
    (c) => excluyeSalientes(c.sentido) && !excluyeSalientes(previos.get(clave(c)))
  ).length;
  return Math.ceil(nuevos / 2);
}

// MOCK: clave de sessionStorage con el aviso de clientes sin contactar al Confirmar.
export const AVISO_SIN_CONTACTAR = "listas.clientesSinContactar";

/** Texto del aviso según cuántos clientes (n) y campañas (k): singular si es uno. */
export function claveSinContactar(base: "listas.sinContactar.mensaje" | "listas.sinContactar.aviso", n: number, k: number) {
  return n === 1 ? `${base}UnCliente` : k === 1 ? `${base}UnaCampania` : base;
}

/** Baja un .csv de ejemplo para importar, con los títulos que lee la importación. */
export function descargarEjemplo() {
  const csv = [
    "Contacto;Canal;Sentido",
    "+54 11 4222-3344;Llamada;Saliente",
    "+54 9 11 6011-2233;WhatsApp;Bidireccional",
    "reclamos@ejemplo.com;Email;Saliente",
  ].join("\n");
  descargarCsv("ejemplo-lista-de-exclusion.csv", csv);
}

export function descargarCsv(nombre: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatearFecha(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Baja la lista en un .csv (separado por «;») con los mismos títulos que lee
 * la importación, así se puede volver a importar. Canal y Sentido salen en el
 * idioma de la pantalla; la importación los reconoce en cualquier idioma.
 * MOCK: arma el archivo en el navegador.
 * REAL: lo arma el servicio y registra la descarga (quién, qué lista, cuántos).
 */
export function descargarLista(
  nombre: string,
  contactos: ContactoExcluido[],
  t: (k: string) => string
) {
  const filas = [
    ["Contacto", "Canal", "Sentido", "Fecha de alta", "Usuario de alta"],
    ...contactos.map((c) => [
      c.contacto,
      t(`listas.canal.${c.canal}`),
      t(`listas.sentido.${c.sentido}`),
      formatearFecha(c.fechaAlta),
      c.usuarioAlta ?? "",
    ]),
  ];
  const csv = filas.map((f) => f.map((v) => `"${v.replace(/"/g, '""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${nombre}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// MOCK: usuario de la sesión.
export const USUARIO_ACTUAL = "Marina Acosta";

let secuencia = 0;
export const nuevoId = () => `dnc-nuevo-${++secuencia}`;
