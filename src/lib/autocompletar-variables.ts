// MOCK: lógica de UI pura, sin datos.
// REAL: igual en producción; no depende del backend. Los prefijos por idioma salen de i18n y
// el prefijo canónico "cliente." vale siempre.

// Utilidades puras del autocompletado de variables (plantillas, flujos y URLs
// de Hermes): detectar qué se está escribiendo y calcular dónde mostrar la lista.

/** Lo que el usuario está escribiendo y puede completarse como variable. */
export type DisparoVariable = {
  /** Posición donde empieza lo escrito (incluye "{{" si lo había). */
  inicio: number;
  /** Posición del cursor: lo que se reemplaza es [inicio, fin). */
  fin: number;
  /** Lo escrito después del punto del prefijo, o después de "{{" (para filtrar). */
  consulta: string;
  /**
   * true si se disparó por "{{" a secas: se ofrecen todas las variables.
   * false si se disparó por un prefijo: solo las de ese prefijo.
   */
  todas: boolean;
  /** El prefijo escrito ("cliente.", "client." o "email."); vacío si se disparó por "{{". */
  prefijo: string;
};

// Al comienzo de una palabra, un "{{" opcional, el prefijo ("cliente.") y lo
// que se lleva escrito de la clave, todo pegado al cursor.
const RE_DISPARO = /(?:^|[^\w.])(\{\{\s*)?(\w+\.)(\w*)$/;

// "{{" al comienzo de una palabra (no pegado a letras, números, punto u otra
// llave) y lo que se lleva escrito de la clave, con puntos (asesor.no).
const RE_LLAVES = /(?<![\w.{])\{\{\s*([\w.]*)$/;

/**
 * Detecta, justo antes del cursor, lo que se puede completar como variable:
 * 1. un prefijo de cliente (alguno de `prefijos`, sin distinguir mayúsculas)
 *    opcionalmente precedido por "{{" → solo variables de cliente;
 * 2. con `conLlaves`, "{{" al comienzo de una palabra → todas las variables.
 * El prefijo de cliente tiene prioridad. Devuelve null si no hay nada.
 */
export function detectarDisparo(
  texto: string,
  cursor: number,
  prefijos: string[],
  conLlaves = false
): DisparoVariable | null {
  const antes = texto.slice(0, cursor);
  const m = RE_DISPARO.exec(antes);
  if (m && prefijos.some((p) => p.toLowerCase() === m[2].toLowerCase())) {
    const largo = (m[1] ?? "").length + m[2].length + m[3].length;
    return { inicio: cursor - largo, fin: cursor, consulta: m[3], todas: false, prefijo: m[2] };
  }
  if (!conLlaves) return null;
  const l = RE_LLAVES.exec(antes);
  if (!l) return null;
  return { inicio: l.index, fin: cursor, consulta: l[1], todas: true, prefijo: "" };
}

/**
 * Posición (en px, relativa al borde superior izquierdo del textarea) de la
 * línea del caracter `pos`, con la técnica del "mirror div": un div oculto con
 * la misma tipografía y ancho que el textarea, para medir dónde cae el texto.
 */
export function coordenadasEnTextarea(el: HTMLTextAreaElement, pos: number) {
  const estilo = window.getComputedStyle(el);
  const espejo = document.createElement("div");
  for (const prop of [
    "boxSizing", "width", "fontFamily", "fontSize", "fontWeight", "fontStyle",
    "letterSpacing", "lineHeight", "textTransform", "wordSpacing", "textIndent",
    "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
    "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
    "tabSize",
  ] as const) {
    espejo.style[prop] = estilo[prop];
  }
  espejo.style.position = "absolute";
  espejo.style.visibility = "hidden";
  espejo.style.whiteSpace = "pre-wrap";
  espejo.style.overflowWrap = "break-word";
  espejo.textContent = el.value.slice(0, pos);
  const marca = document.createElement("span");
  marca.textContent = "​";
  espejo.appendChild(marca);
  document.body.appendChild(espejo);
  const altoLinea = parseFloat(estilo.lineHeight) || parseFloat(estilo.fontSize) * 1.4;
  const coords = {
    top: marca.offsetTop - el.scrollTop + altoLinea,
    left: marca.offsetLeft - el.scrollLeft,
  };
  document.body.removeChild(espejo);
  return coords;
}
