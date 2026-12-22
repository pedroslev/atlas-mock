"use client";

// MOCK: las variables salen del catálogo local filtrado por el grupo de trabajo del usuario de ejemplo.
// REAL: olimpo-api entrega las variables de cliente ya filtradas por el permiso Ver del grupo de
// trabajo (campos de la ficha). El front guarda SIEMPRE el marcador canónico {{cliente.<clave>}}
// aunque el usuario haya escrito el prefijo del idioma (client., cliente.); el servidor resuelve
// los marcadores al enviar.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  coordenadasEnTextarea,
  detectarDisparo,
  type DisparoVariable,
} from "@/lib/autocompletar-variables";
import {
  PREFIJO_CLIENTE, PREFIJO_EMAIL,
  nombreDeVariable,
  type VariablePlantilla,
} from "@/lib/plantillas";

type Campo = HTMLTextAreaElement | HTMLInputElement;

const ANCHO_LISTA = 288;

/**
 * Autocompletado de variables para un campo de texto (textarea o input).
 * - El prefijo del cliente al comienzo de una palabra (con "{{" opcional)
 *   despliega las variables de cliente de `variables`.
 * - Con `conLlaves` (por defecto), "{{" al comienzo de una palabra despliega
 *   todas las `variables`, filtradas por clave o nombre mientras se escribe.
 * Al elegir una, lo escrito se reemplaza por el marcador `{{<clave>}}`.
 *
 * El campo usa `evaluar` (en onChange/onSelect), `onKeyDown` y `cerrar` (en
 * onBlur); `lista` se dibuja dentro de un contenedor `relative` que envuelve
 * al campo.
 */
export function useAutocompletadoVariables({
  setValor,
  variables,
  alElegir,
  formato,
  conLlaves = true,
}: {
  setValor: (valor: string) => void;
  /** Variables que se ofrecen; las de cliente, ya filtradas por el permiso Ver del grupo de trabajo. */
  variables: VariablePlantilla[];
  /** Si "{{" dispara la lista con todas las variables. Apagado en las expresiones CEL del flujo, que no llevan llaves. */
  conLlaves?: boolean;
  /** Aviso al elegir, con la posición final del cursor (por si el padre la guarda). */
  alElegir?: (cursor: number) => void;
  /**
   * Cómo queda escrita la variable elegida. Por defecto, el marcador
   * `{{cliente.<clave>}}` de las plantillas; el editor del flujo pasa
   * `cliente.<clave>` a secas para las expresiones CEL.
   */
  formato?: (clave: string) => string;
}) {
  const t = useT();
  // El prefijo depende del idioma; el canónico "cliente." vale siempre. Si se ofrecen los datos
  // del mail (flujos de email), "email." también dispara la lista.
  const prefijoLocal = t("plantillas.variables.prefijoCliente");
  const conEmail = variables.some((v) => v.clave.startsWith(PREFIJO_EMAIL));
  const prefijos = useMemo(
    () => Array.from(new Set([prefijoLocal, PREFIJO_CLIENTE, ...(conEmail ? [PREFIJO_EMAIL] : [])])),
    [prefijoLocal, conEmail]
  );
  const [disparo, setDisparo] = useState<DisparoVariable | null>(null);
  const [indice, setIndice] = useState(0);
  const [posicion, setPosicion] = useState({ top: 0, left: 0 });
  const campoRef = useRef<Campo | null>(null);
  const activoRef = useRef<HTMLButtonElement | null>(null);
  const listaRef = useRef<HTMLDivElement | null>(null);

  // Variables que coinciden con lo escrito (por clave o nombre). Por un
  // prefijo, solo las de ese prefijo («email.» o el del cliente) y se compara
  // lo que va después del punto; por "{{", todas y se compara la clave entera.
  const opciones = useMemo(() => {
    if (!disparo) return [];
    const q = disparo.consulta.toLowerCase();
    const base = disparo.prefijo.toLowerCase() === PREFIJO_EMAIL ? PREFIJO_EMAIL : PREFIJO_CLIENTE;
    return variables.filter((v) => {
      if (!disparo.todas && !v.clave.startsWith(base)) return false;
      const clave = disparo.todas ? v.clave : v.clave.slice(base.length);
      return clave.toLowerCase().includes(q) || nombreDeVariable(v, t).toLowerCase().includes(q);
    });
  }, [disparo, variables, t]);
  // Con variables de más de un origen, la lista se agrupa con un título por
  // origen, como "Insertar variable" de plantillas.
  const agrupada = new Set(opciones.map((v) => v.origen)).size > 1;
  const abierta = disparo !== null && opciones.length > 0;

  // La opción activa siempre queda a la vista al navegar con las flechas.
  // Scroll a mano del scrollTop de la lista (no scrollIntoView): así solo se
  // mueve la lista, y no también el <main> ni la página que la contienen.
  // offsetTop es relativo a la lista porque es el ancestro posicionado
  // (absolute) más cercano de cada opción.
  useEffect(() => {
    const lista = listaRef.current;
    const activo = activoRef.current;
    if (!lista || !activo) return;
    const arriba = activo.offsetTop;
    const abajo = arriba + activo.offsetHeight;
    if (arriba < lista.scrollTop) lista.scrollTop = arriba;
    else if (abajo > lista.scrollTop + lista.clientHeight) lista.scrollTop = abajo - lista.clientHeight;
  }, [indice, abierta]);

  /** Revisa lo que hay antes del cursor y abre, actualiza o cierra la lista. */
  function evaluar(el: Campo) {
    campoRef.current = el;
    const cursor = el.selectionStart ?? el.value.length;
    const nuevo = detectarDisparo(el.value, cursor, prefijos, conLlaves);
    setDisparo(nuevo);
    setIndice(0);
    if (!nuevo) return;
    if (el instanceof HTMLTextAreaElement) {
      const c = coordenadasEnTextarea(el, nuevo.inicio);
      // Que la lista no se salga por la derecha del cuadro.
      setPosicion({ top: c.top + 4, left: Math.max(0, Math.min(c.left, el.clientWidth - ANCHO_LISTA)) });
    } else {
      setPosicion({ top: el.offsetHeight + 4, left: 0 });
    }
  }

  function cerrar() {
    setDisparo(null);
  }

  /** Reemplaza lo escrito por el marcador canónico y deja el cursor después. */
  function elegir(v: VariablePlantilla) {
    const el = campoRef.current;
    if (!el || !disparo) return;
    const marca = formato ? formato(v.clave) : `{{${v.clave}}}`;
    const valor = el.value.slice(0, disparo.inicio) + marca + el.value.slice(disparo.fin);
    const cursor = disparo.inicio + marca.length;
    setValor(valor);
    setDisparo(null);
    alElegir?.(cursor);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  }

  function onKeyDown(e: KeyboardEvent<Campo>) {
    if (!abierta) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndice((i) => (i + 1) % opciones.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndice((i) => (i - 1 + opciones.length) % opciones.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      elegir(opciones[Math.min(indice, opciones.length - 1)]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      cerrar();
    }
  }

  const lista = abierta ? (
    <div
      ref={listaRef}
      role="listbox"
      data-testid="plantilla-variables-cliente-sugerencias"
      className="absolute z-50 max-h-56 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
      style={{ top: posicion.top, left: posicion.left, width: ANCHO_LISTA }}
    >
      {opciones.map((v, i) => (
        <div key={v.clave} role="presentation">
        {/* Título del origen: antes de la primera variable de cada uno. */}
        {agrupada && v.origen !== opciones[i - 1]?.origen && (
          <div role="presentation" className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
            {t(`plantillas.origen.${v.origen}`)}
          </div>
        )}
        <button
          ref={i === indice ? activoRef : undefined}
          type="button"
          role="option"
          aria-selected={i === indice}
          data-testid={`plantilla-variable-sugerida-${v.clave}`}
          // mousedown no le saca el foco al campo; la selección se hace en click.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => elegir(v)}
          onMouseEnter={() => setIndice(i)}
          className={cn(
            "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm",
            i === indice && "bg-accent text-accent-foreground"
          )}
        >
          <span className="flex-1 truncate">{nombreDeVariable(v, t)}</span>
          <span className="max-w-[45%] truncate text-xs text-muted-foreground">{v.ejemplo}</span>
        </button>
        </div>
      ))}
    </div>
  ) : null;

  return { evaluar, onKeyDown, cerrar, lista };
}
