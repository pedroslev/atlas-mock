"use client";

// Catálogo de workflows del tenant (análisis remoto «Workflows como catálogo
// propio, asignables a cuentas»). El workflow deja de vivir en la cuenta: es
// una entidad propia con canal fijo, versión publicada (la que atiende),
// historial de hasta 10 versiones y borradores tipo branch de git.
//
// MOCK: todo vive en localStorage (createMockStore), así lo que se crea en
// /flujos se ve en /cuentas y en otra pestaña sin backend. La asignación
// cuenta → workflow sale de `cuentas` (mock-data) y no se guarda: el detalle
// de la cuenta no persiste, igual que el resto de sus campos.
// REAL: API de workflows en olimpo-api (catálogo, versiones, borradores,
// merge, publicar) sobre workflows-api; la cuenta guarda `workflow_id`.

import { useSyncExternalStore } from "react";
import { agentes, cuentas, plantillas, type Workflow, type WorkflowNode, type WorkflowEdge } from "@/lib/mock-data";
import { createMockStore } from "@/lib/mock-store";
import { seRepite } from "@/lib/campos-unicos";
import { puedeModulo, usuarioActual } from "@/lib/mock-claves-api";

// Canal del workflow, con los nombres de la base (`sipcall` = telefonía).
// Se elige al crear el workflow y no cambia: los nodos se adaptan a él.
export type CanalWorkflow = "sipcall" | "chat" | "videocall" | "webcall" | "email";
export const CANALES_WORKFLOW: CanalWorkflow[] = ["sipcall", "chat", "videocall", "webcall", "email"];

// Historial: se guardan hasta 10 versiones publicadas; al entrar la 11ª se
// descarta la más vieja.
export const MAX_VERSIONES = 10;

/** Una versión publicada. La última de `versiones` es la que atiende. */
export type VersionWorkflow = {
  // Número interno, creciente: identifica la versión en la URL (`?version=<n>`).
  numero: number;
  // Número que se muestra. Sin valor, el interno. Una restauración directa
  // muestra el de la versión que restauró, con «*» (`restaurada`).
  etiqueta?: number;
  restaurada?: boolean;
  workflow: Workflow;
  publicadaPor: string; // id de usuario
  publicadaEl: string; // ISO
  descripcion?: string; // opcional, se escribe al publicar
};

/** Borrador: una copia de la versión publicada que edita un usuario. */
export type Borrador = {
  id: string;
  nombre: string;
  duenoId: string;
  // Versión de la que salió (0 = el workflow todavía no tenía versión publicada)
  // y su contenido: es la base para mergear y para traer cambios.
  baseVersion: number;
  base: Workflow;
  workflow: Workflow;
  editadoEl: string; // ISO, se actualiza con el autoguardado
  // Sube cuando el contenido cambia desde afuera del editor (merge o traer
  // cambios): el editor se rearma con el contenido nuevo.
  revision: number;
};

export type WorkflowCatalogo = {
  id: string;
  nombre: string;
  descripcion?: string;
  canal: CanalWorkflow;
  creadoPor: string;
  creadoEl: string;
  versiones: VersionWorkflow[];
  borradores: Borrador[];
  // Última etiqueta usada por una publicación: no se pierde al recortar el historial.
  ultimaEtiqueta?: number;
};

// ---------------------------------------------------------------------------
// Utilidades

export const nombreUsuario = (id: string) => agentes.find((a) => a.id === id)?.nombre ?? id;

const dosDigitos = (n: number) => String(n).padStart(2, "0");

/** «dd/mm hh:mm», el formato del nombre automático de los borradores. */
export function fechaCorta(iso: string) {
  const d = new Date(iso);
  return `${dosDigitos(d.getDate())}/${dosDigitos(d.getMonth() + 1)} ${dosDigitos(d.getHours())}:${dosDigitos(d.getMinutes())}`;
}

/** «Borrador de <usuario> · <dd/mm hh:mm>». */
export const nombreBorrador = (usuarioId: string, iso: string) =>
  `Borrador de ${nombreUsuario(usuarioId)} · ${fechaCorta(iso)}`;

export const publicada = (wf: WorkflowCatalogo): VersionWorkflow | undefined => wf.versiones.at(-1);

/** Lo que se muestra después de la «v»: «2», o «2*» si restauró directo la v2. */
export const nombreVersion = (v: VersionWorkflow) => `${v.etiqueta ?? v.numero}${v.restaurada ? "*" : ""}`;

/** Nombre de la versión con ese número interno (la base de un borrador); si ya salió del historial, el número. */
export const nombreDeNumero = (wf: WorkflowCatalogo, numero: number) => {
  const v = wf.versiones.find((x) => x.numero === numero);
  return v ? nombreVersion(v) : String(numero);
};

/** Etiqueta de la próxima publicación: cuenta publicaciones, no restauraciones. */
export const siguienteEtiqueta = (wf: WorkflowCatalogo) =>
  (wf.ultimaEtiqueta ??
    Math.max(0, ...wf.versiones.filter((v) => !v.restaurada).map((v) => v.etiqueta ?? v.numero))) + 1;

// Número interno de la próxima versión, publicada o restaurada.
const siguienteNumero = (wf: WorkflowCatalogo) => (publicada(wf)?.numero ?? 0) + 1;

/** Cuentas que usan el workflow (la asignación vive en la cuenta). */
export const cuentasDe = (workflowId: string) => cuentas.filter((c) => c.workflowId === workflowId);

/** Flujo vacío: solo el inicio de interacción. */
export const flujoVacio = (): Workflow => ({
  nodes: [{ id: "inicio", type: "inicio", position: { x: 40, y: 120 } }],
  edges: [],
});

const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const nuevoId = (prefijo: string) => `${prefijo}-${Math.random().toString(36).slice(2, 8)}`;

// ---------------------------------------------------------------------------
// Merge a nivel nodo (como git, pero por id de nodo): contra la base, cada lado
// pudo agregar, borrar o modificar un nodo. Lo que tocó un solo lado se toma
// de ese lado; si los dos lo tocaron distinto, es conflicto y elige el usuario.
// Mover un nodo no cuenta como modificación (si no, todo sería conflicto): la
// posición se toma de "mío". Las conexiones se mergean por salida (nodo +
// salida), porque cada salida va a un solo destino.

/** Lo que define a un nodo para el merge: tipo y propiedades, sin posición. */
function firmaNodo(n?: WorkflowNode) {
  if (!n) return "∅";
  // Contraer un nodo es de la vista, no del flujo.
  const datos = { ...(n.data ?? {}) };
  delete datos.colapsado;
  return JSON.stringify([n.type, n.campaniaId ?? null, datos]);
}

const salida = (e: WorkflowEdge) => `${e.source}|${e.sourceHandle ?? ""}`;
const firmaConexion = (e?: WorkflowEdge) => (e ? e.target : "∅");

export type ConflictoNodo = {
  nodoId: string;
  mio?: WorkflowNode; // undefined = lo borré
  suyo?: WorkflowNode; // undefined = lo borró el otro lado
};
export type Lado = "mio" | "suyo";

// Marca de cada nodo en el modo merge, contra "mío": agregado (N), modificado
// (M) o borrado (D) por el otro lado, o en conflicto.
export type MarcaMerge = "N" | "M" | "D" | "conflicto";

/**
 * Merge de tres vías. Los conflictos sin elección quedan con "mío". Devuelve
 * también qué trajo el otro lado (`marcas`) y los nodos míos que el otro borró
 * (`borrados`), para mostrarlos en el lienzo.
 */
export function mergear(
  base: Workflow,
  mio: Workflow,
  suyo: Workflow,
  elecciones: Record<string, Lado> = {},
): { resultado: Workflow; conflictos: ConflictoNodo[]; marcas: Record<string, MarcaMerge>; borrados: WorkflowNode[] } {
  const porId = (w: Workflow) => new Map(w.nodes.map((n) => [n.id, n]));
  const [b, m, s] = [porId(base), porId(mio), porId(suyo)];
  const ids = [...new Set([...m.keys(), ...s.keys(), ...b.keys()])];

  const conflictos: ConflictoNodo[] = [];
  const nodos: WorkflowNode[] = [];
  // Lado que ganó cada nodo en conflicto: sus conexiones salen de ese lado.
  const ganador = new Map<string, Lado>();
  const marcas: Record<string, MarcaMerge> = {};
  const borrados: WorkflowNode[] = [];

  for (const id of ids) {
    const [fb, fm, fs] = [firmaNodo(b.get(id)), firmaNodo(m.get(id)), firmaNodo(s.get(id))];
    let elegido: WorkflowNode | undefined;
    if (fm === fs || fs === fb) elegido = m.get(id) ?? (fm === "∅" ? undefined : s.get(id));
    else if (fm === fb) {
      // Solo cambió el otro lado.
      elegido = s.get(id) && { ...s.get(id)!, position: m.get(id)?.position ?? s.get(id)!.position };
      marcas[id] = !m.get(id) ? "N" : !s.get(id) ? "D" : "M";
      if (!s.get(id)) borrados.push(m.get(id)!);
    } else {
      marcas[id] = "conflicto";
      conflictos.push({ nodoId: id, mio: m.get(id), suyo: s.get(id) });
      const lado = elecciones[id] ?? "mio";
      ganador.set(id, lado);
      elegido = lado === "mio" ? m.get(id) : s.get(id);
    }
    if (elegido) nodos.push(elegido);
  }

  // Conexiones, por salida.
  const porSalida = (w: Workflow) => new Map(w.edges.map((e) => [salida(e), e]));
  const [cb, cm, cs] = [porSalida(base), porSalida(mio), porSalida(suyo)];
  const quedan = new Set(nodos.map((n) => n.id));
  const conexiones: WorkflowEdge[] = [];
  for (const clave of new Set([...cm.keys(), ...cs.keys()])) {
    const [eb, em, es] = [cb.get(clave), cm.get(clave), cs.get(clave)];
    const origen = clave.split("|")[0];
    let elegida: WorkflowEdge | undefined;
    if (ganador.has(origen)) elegida = ganador.get(origen) === "mio" ? em : es;
    else if (firmaConexion(em) === firmaConexion(eb)) elegida = es; // solo cambió el otro lado
    else elegida = em; // cambié yo (o los dos: se queda la mía)
    if (elegida && quedan.has(elegida.source) && quedan.has(elegida.target)) conexiones.push(elegida);
  }

  return { resultado: { nodes: nodos, edges: conexiones }, conflictos, marcas, borrados };
}

// ---------------------------------------------------------------------------
// Errores que bloquean publicar (los de «Errores» de macroestados): derivación
// sin campaña, mensaje sin texto, opción sin título y variable inválida. Las
// partes sin conectar no son error: avisan pero no bloquean.

export type ErrorNodo =
  | "campania"
  | "texto"
  | "opcion"
  | "variable"
  | "plantilla"
  | "plantillaInactiva"
  | "destino"
  | "sipHeaders";

// ---------------------------------------------------------------------------
// SIP headers de la transferencia exterior y ciega: un objeto JSON plano
// `{"X-Nombre": "valor"}`. Se mandan tal cual en el INVITE (exterior) o en el
// REFER (ciega). Solo encabezados propios (`X-`), hasta 10, cada valor texto
// de hasta 256 caracteres sin saltos de línea. Los `{{…}}` del valor se
// reemplazan al ejecutar; acá se validan como texto. `X-Atlas-` es de la
// plataforma (Kamailio lee de ahí el carrier y el token): no se acepta.
export const MAX_SIP_HEADERS = 10;
const NOMBRE_SIP_HEADER = /^X-[A-Za-z0-9-]{1,62}$/;
export type ErrorSipHeaders = "json" | "objeto" | "nombre" | "valor" | "cantidad";

/** Parsea el JSON de SIP headers: la lista `[nombre, valor]` o el motivo por el que no vale. */
export function parsearSipHeaders(texto: string): { headers: [string, string][] } | { error: ErrorSipHeaders } {
  if (!texto.trim()) return { headers: [] };
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    return { error: "json" };
  }
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return { error: "objeto" };
  const headers = Object.entries(valor as Record<string, unknown>);
  if (headers.length > MAX_SIP_HEADERS) return { error: "cantidad" };
  for (const [nombre, v] of headers) {
    if (!NOMBRE_SIP_HEADER.test(nombre) || /^x-atlas-/i.test(nombre)) return { error: "nombre" };
    if (typeof v !== "string" || v.length > 256 || /[\r\n]/.test(v)) return { error: "valor" };
  }
  return { headers: headers as [string, string][] };
}

// Destino escrito a mano o con variables: un número (solo dígitos, con `+`
// opcional) o una casilla. Con `{{…}}` no se puede validar hasta ejecutar.
const CON_VARIABLE = /\{\{.+?\}\}/;
export const destinoValido = (destino: string, email: boolean) =>
  CON_VARIABLE.test(destino) ||
  (email ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destino.trim()) : /^\+?\d{3,20}$/.test(destino.trim()));
const VARIABLE_VALIDA = /^[A-Za-z_][A-Za-z0-9_]*$/;
const sinTitulo = (opciones?: { titulo?: string }[]) => (opciones ?? []).some((o) => !o.titulo?.trim());
// La plantilla elegida ya no está activa en el canal (se desactivó o se eliminó). Sin permiso
// para ver Plantillas no se puede saber: no se marca.
const plantillaInactiva = (id: string, canal: "email") => {
  if (!puedeModulo("Plantillas", "lectura")) return false;
  const p = plantillas.find((x) => x.id === id);
  return !(p?.activa && p.canales.includes(canal));
};

/** Errores de cada nodo del flujo; `soloTexto` = canal de texto (chat, videollamada, webcall, email). */
export function erroresDeFlujo(flujo: Workflow, soloTexto: boolean, email = false): { nodo: WorkflowNode; errores: ErrorNodo[] }[] {
  return flujo.nodes
    .map((nodo) => {
      const d = (nodo.data ?? {}) as Record<string, unknown>;
      const errores: ErrorNodo[] = [];
      // Transferencia: a campaña pide la campaña; exterior y ciega, el destino
      // (y en telefonía, SIP headers válidos).
      if (nodo.type === "derivacion") {
        const modo = (d.modo as string | undefined) ?? "campania";
        if (modo === "campania") {
          if (!nodo.campaniaId) errores.push("campania");
        } else {
          if (!destinoValido(String(d.destino ?? ""), email)) errores.push("destino");
          if (!email && "error" in parsearSipHeaders(String(d.sipHeaders ?? ""))) errores.push("sipHeaders");
        }
      }
      // Responder email: cuerpo escrito o una plantilla elegida.
      if (nodo.type === "play" && email) {
        if (d.emailContenido === "plantilla") {
          if (!d.plantillaId) errores.push("plantilla");
          else if (plantillaInactiva(String(d.plantillaId), "email")) errores.push("plantillaInactiva");
        } else if (!String(d.texto ?? "").trim()) errores.push("texto");
      } else if (nodo.type === "play" && (soloTexto || d.fuente === "texto")) {
        const tipo = (d.tipoMensaje as string | undefined) ?? "texto";
        if (tipo === "plantilla") {
          if (!d.plantillaId) errores.push("plantilla");
        } else if (tipo !== "adjunto" && tipo !== "carrusel" && !String(d.texto ?? "").trim()) errores.push("texto");
        const tarjetas = (d.tarjetas as { botones?: { titulo?: string }[] }[] | undefined) ?? [];
        if (
          (tipo === "botones" && sinTitulo(d.botones as { titulo?: string }[])) ||
          (tipo === "lista" && sinTitulo(d.opciones as { titulo?: string }[])) ||
          (tipo === "carrusel" && tarjetas.some((c) => sinTitulo(c.botones)))
        )
          errores.push("opcion");
      }
      if (nodo.type === "collect" && soloTexto && !VARIABLE_VALIDA.test(String(d.variable ?? ""))) errores.push("variable");
      return { nodo, errores };
    })
    .filter((e) => e.errores.length > 0);
}

// ---------------------------------------------------------------------------
// Datos de ejemplo

// Grafo lineal inicio → pasos → [derivación]. Cada paso lleva su título y su
// texto, así un merge entre borradores tiene algo para comparar.
type Paso = { id: string; type: "play" | "collect"; titulo: string; texto?: string; variable?: string };
const SALIDA_PRINCIPAL: Partial<Record<WorkflowNode["type"], string>> = { play: "next", collect: "complete" };
function grafo(pasos: Paso[], derivarA?: string): Workflow {
  const nodes: WorkflowNode[] = [
    { id: "inicio", type: "inicio", position: { x: 40, y: 120 } },
    ...pasos.map((p, i) => ({
      id: p.id,
      type: p.type,
      position: { x: 300 + i * 260, y: 120 },
      data: { titulo: p.titulo, ...(p.texto ? { texto: p.texto } : {}), ...(p.variable ? { variable: p.variable } : {}) },
    })),
    ...(derivarA
      ? [{ id: "derivar", type: "derivacion" as const, position: { x: 300 + pasos.length * 260, y: 120 }, campaniaId: derivarA }]
      : []),
  ];
  // Cada conexión sale de la salida principal del nodo (`next` en PLAY,
  // `complete` en COLLECT; el inicio tiene una sola salida, sin id). Sin el id
  // de la salida, el editor la cuenta como sin conectar.
  const edges = nodes.slice(1).map((n, i) => ({
    id: `e-${nodes[i].id}`,
    source: nodes[i].id,
    target: n.id,
    ...(SALIDA_PRINCIPAL[nodes[i].type] ? { sourceHandle: SALIDA_PRINCIPAL[nodes[i].type] } : {}),
  }));
  return { nodes, edges };
}

const bienvenida = (texto: string): Paso => ({ id: "bienvenida", type: "play", titulo: "Bienvenida", texto });
const menu: Paso = { id: "menu", type: "collect", titulo: "Menú principal", variable: "opcion" };

function versiones(lista: [Workflow, string, string, string?][]): VersionWorkflow[] {
  return lista.map(([workflow, publicadaPor, publicadaEl, descripcion], i) => ({
    numero: i + 1,
    workflow,
    publicadaPor,
    publicadaEl,
    ...(descripcion ? { descripcion } : {}),
  }));
}

const cobranzasV1 = grafo([bienvenida("Bienvenido a Banco Sur.")], "camp-1");
const cobranzasV2 = grafo([bienvenida("Bienvenido a Banco Sur, área de cobranzas."), menu], "camp-1");
const cobranzasV3 = grafo([bienvenida("Bienvenido a Banco Sur, área de cobranzas. Esta llamada puede ser grabada."), menu], "camp-1");

// Borrador de Julián que modificó la bienvenida y el de Marina también: al
// mergear el de Julián en el de Marina aparece un conflicto en ese nodo.
const cobranzasJulian = grafo(
  [bienvenida("Hola, te comunicaste con cobranzas de Banco Sur."), menu, { id: "dni", type: "collect", titulo: "Pedir DNI", variable: "dni" }],
  "camp-1",
);
// Borrador con los tres modos de la Transferencia: según la opción del menú
// deriva a la campaña, llama a un estudio externo esperando que atienda
// (con SIP headers) o transfiere en ciego a la línea de reclamos.
const cobranzasTransferencias: Workflow = (() => {
  const base = grafo([bienvenida("Bienvenido a Banco Sur. 1 cobranzas, 2 estudio de abogados, 3 reclamos."), menu]);
  const nodos: WorkflowNode[] = [
    { id: "segun-opcion", type: "case", position: { x: 820, y: 120 }, data: { titulo: "Según opción", variable: "opcion", opciones: [{ id: "1", valor: "1" }, { id: "2", valor: "2" }, { id: "3", valor: "3" }] } },
    { id: "a-campania", type: "derivacion", position: { x: 1100, y: -80 }, campaniaId: "camp-1" },
    {
      id: "a-estudio",
      type: "derivacion",
      position: { x: 1100, y: 140 },
      data: {
        titulo: "Estudio de abogados",
        modo: "exterior",
        destino: "541148001234",
        esperaSeg: 30,
        sipHeaders: '{\n  "X-Cliente-Documento": "{{cliente.documento}}",\n  "X-Motivo": "mora"\n}',
      },
    },
    { id: "a-reclamos", type: "derivacion", position: { x: 1100, y: 520 }, data: { titulo: "Línea de reclamos", modo: "ciega", destino: "08001234567", sipHeaders: '{"X-Motivo": "reclamo"}' } },
  ];
  const conexiones = [
    { id: "e-menu", source: "menu", target: "segun-opcion", sourceHandle: "complete" },
    { id: "e-op1", source: "segun-opcion", target: "a-campania", sourceHandle: "case_1" },
    { id: "e-op2", source: "segun-opcion", target: "a-estudio", sourceHandle: "case_2" },
    { id: "e-op3", source: "segun-opcion", target: "a-reclamos", sourceHandle: "case_3" },
    { id: "e-sin-atender", source: "a-estudio", target: "a-campania", sourceHandle: "no_answer" },
  ];
  return { nodes: [...base.nodes, ...nodos], edges: [...base.edges, ...conexiones] };
})();

const cobranzasMarina = grafo([bienvenida("Bienvenido a Banco Sur. Por tu seguridad, esta llamada se graba."), menu], "camp-2");

const textoChat = (saludo: string) => grafo([bienvenida(saludo)], "camp-4");

const SEMILLA: WorkflowCatalogo[] = [
  {
    id: "wf-cobranzas",
    nombre: "Línea Cobranzas AR",
    descripcion: "Atención de la línea de cobranzas: bienvenida, menú y derivación.",
    canal: "sipcall",
    creadoPor: "ag-1",
    creadoEl: "2026-09-01T10:00:00-03:00",
    versiones: versiones([
      [cobranzasV1, "ag-1", "2026-09-01T10:30:00-03:00"],
      [cobranzasV2, "ag-2", "2026-10-12T15:10:00-03:00"],
      [cobranzasV3, "ag-1", "2026-11-20T09:45:00-03:00", "Aviso de grabación en la bienvenida"],
    ]),
    borradores: [
      {
        id: "br-cob-marina",
        nombre: "Borrador de Marina Acosta · 28/11 10:15",
        duenoId: "ag-1",
        baseVersion: 3,
        base: cobranzasV3,
        workflow: cobranzasMarina,
        editadoEl: "2026-11-28T10:40:00-03:00",
        revision: 0,
      },
      {
        id: "br-cob-julian",
        nombre: "Pedir DNI antes de derivar",
        duenoId: "ag-2",
        baseVersion: 3,
        base: cobranzasV3,
        workflow: cobranzasJulian,
        editadoEl: "2026-11-29T16:05:00-03:00",
        revision: 0,
      },
      {
        id: "br-cob-transferencias",
        nombre: "Transferencias: campaña, estudio externo y reclamos",
        duenoId: "ag-1",
        baseVersion: 3,
        base: cobranzasV3,
        workflow: cobranzasTransferencias,
        editadoEl: "2026-12-27T18:00:00-03:00",
        revision: 0,
      },
      {
        // Saca el menú: al mergearlo en otro borrador, el menú se ve como borrado (D).
        id: "br-cob-rocio",
        nombre: "Sin menú, derivación directa",
        duenoId: "ag-3",
        baseVersion: 3,
        base: cobranzasV3,
        workflow: grafo([bienvenida("Bienvenido a Banco Sur, área de cobranzas. Esta llamada puede ser grabada.")], "camp-1"),
        editadoEl: "2026-11-30T09:10:00-03:00",
        revision: 0,
      },
    ],
  },
  {
    id: "wf-chat-soporte",
    nombre: "Chat Web Soporte",
    canal: "chat",
    creadoPor: "ag-3",
    creadoEl: "2026-08-15T11:00:00-03:00",
    versiones: versiones([[textoChat("¡Hola! Soy el asistente de soporte de Banco Sur."), "ag-3", "2026-08-15T11:20:00-03:00"]]),
    borradores: [],
  },
  {
    id: "wf-chat-app",
    nombre: "Chat App Móvil",
    canal: "chat",
    creadoPor: "ag-3",
    creadoEl: "2026-08-20T09:00:00-03:00",
    versiones: versiones([[textoChat("¡Hola! Escribinos tu consulta desde la app."), "ag-3", "2026-08-20T09:30:00-03:00"]]),
    borradores: [],
  },
  {
    id: "wf-video-asesoria",
    nombre: "Videollamada Asesoría",
    canal: "videocall",
    creadoPor: "ag-1",
    creadoEl: "2026-09-10T10:00:00-03:00",
    versiones: versiones([[grafo([bienvenida("En unos segundos te atiende un asesor.")], "camp-3"), "ag-1", "2026-09-10T10:15:00-03:00"]]),
    borradores: [],
  },
  {
    id: "wf-video-ventas",
    nombre: "Videollamada Ventas",
    canal: "videocall",
    creadoPor: "ag-15",
    creadoEl: "2026-10-01T10:00:00-03:00",
    versiones: versiones([
      [grafo([bienvenida("Gracias por llamar a ventas.")], "camp-6"), "ag-15", "2026-10-01T10:20:00-03:00"],
      [grafo([bienvenida("Gracias por llamar a ventas de Tarjeta Plus.")], "camp-6"), "ag-16", "2026-11-05T14:00:00-03:00"],
    ]),
    // Borrador que salió de la v1: alguien publicó la v2 en el medio, así que
    // antes de publicar hay que traer los cambios de la versión publicada.
    borradores: [
      {
        id: "br-vv-marina",
        nombre: "Borrador de Marina Acosta · 30/10 18:20",
        duenoId: "ag-1",
        baseVersion: 1,
        base: grafo([bienvenida("Gracias por llamar a ventas.")], "camp-6"),
        workflow: grafo([bienvenida("Gracias por llamar a ventas. Te mostramos los productos en vivo.")], "camp-6"),
        editadoEl: "2026-10-30T18:45:00-03:00",
        revision: 0,
      },
    ],
  },
  {
    // Mail entrante a la casilla de ventas: deriva a la campaña de ventas.
    id: "wf-email-ventas",
    nombre: "Email ventas",
    descripcion: "Mails que llegan a ventas@bancosur.com.",
    canal: "email",
    creadoPor: "ag-5",
    creadoEl: "2026-12-02T10:00:00-03:00",
    versiones: versiones([[grafo([bienvenida("Recibimos tu mail, en breve te responde un asesor.")], "camp-6"), "ag-5", "2026-12-02T10:30:00-03:00"]]),
    borradores: [],
  },
  {
    // Asignado a dos cuentas: publicar cambia lo que atienden las dos.
    id: "wf-webcall",
    nombre: "Webcall atención web",
    descripcion: "Llamada desde el portal y la tienda online.",
    canal: "webcall",
    creadoPor: "ag-5",
    creadoEl: "2026-10-20T12:00:00-03:00",
    versiones: versiones([[grafo([bienvenida("Te estamos comunicando con un asesor.")], "camp-4"), "ag-5", "2026-10-20T12:30:00-03:00"]]),
    borradores: [
      {
        id: "br-web-lucia",
        nombre: "Borrador de Lucía Márquez · 25/11 11:00",
        duenoId: "ag-5",
        baseVersion: 1,
        base: grafo([bienvenida("Te estamos comunicando con un asesor.")], "camp-4"),
        workflow: grafo([bienvenida("Te estamos comunicando con un asesor."), menu], "camp-4"),
        editadoEl: "2026-11-25T11:30:00-03:00",
        revision: 0,
      },
    ],
  },
  // Sin cuentas: los flujos de las estrategias de salida (canal sipcall, ver
  // mock-estrategias.ts) y uno de chat que todavía no se publicó.
  {
    id: "flujo-aviso-deuda",
    nombre: "Aviso de deuda",
    descripcion: "Audio corto avisando el motivo del llamado y derivación a Cobranzas.",
    canal: "sipcall",
    creadoPor: "ag-2",
    creadoEl: "2026-10-16T10:00:00-03:00",
    versiones: versiones([[grafo([{ id: "aviso", type: "play", titulo: "Aviso de deuda" }], "camp-1"), "ag-2", "2026-10-16T10:30:00-03:00"]]),
    borradores: [],
  },
  {
    id: "flujo-ultimo-aviso",
    nombre: "Último aviso de deuda",
    descripcion: "Audio de último aviso, pregunta si puede pagar hoy y deriva a Cobranzas.",
    canal: "sipcall",
    creadoPor: "ag-2",
    creadoEl: "2026-10-16T11:00:00-03:00",
    versiones: versiones([
      [grafo([{ id: "aviso", type: "play", titulo: "Último aviso" }, { id: "paga", type: "collect", titulo: "¿Paga hoy?", variable: "paga_hoy" }], "camp-1"), "ag-2", "2026-10-16T11:30:00-03:00"],
    ]),
    borradores: [],
  },
  {
    id: "flujo-recordatorio-turno",
    nombre: "Recordatorio de turno (blaster)",
    descripcion: "Reproduce el recordatorio y junta la confirmación. Sin agente.",
    canal: "sipcall",
    creadoPor: "ag-2",
    creadoEl: "2026-10-17T10:00:00-03:00",
    versiones: versiones([
      [grafo([{ id: "recordatorio", type: "play", titulo: "Recordatorio" }, { id: "confirma", type: "collect", titulo: "Confirmación", variable: "confirma" }]), "ag-2", "2026-10-17T10:20:00-03:00"],
    ]),
    borradores: [],
  },
  {
    id: "wf-encuesta-chat",
    nombre: "Encuesta de satisfacción (chat)",
    canal: "chat",
    creadoPor: "ag-1",
    creadoEl: "2026-11-27T15:00:00-03:00",
    versiones: [],
    borradores: [
      {
        id: "br-enc-marina",
        nombre: "Borrador de Marina Acosta · 27/11 15:00",
        duenoId: "ag-1",
        baseVersion: 0,
        base: flujoVacio(),
        workflow: grafo([{ id: "pregunta", type: "collect", titulo: "¿Cómo te atendimos?", variable: "nota" }]),
        editadoEl: "2026-11-27T15:20:00-03:00",
        revision: 0,
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Store

// La clave lleva versión: al cambiar la semilla, lo guardado con la anterior se descarta.
const store = createMockStore<WorkflowCatalogo[]>("atlas-mock-workflows-v4", SEMILLA);

/** Catálogo completo, reactivo (también a cambios en otra pestaña). */
/**
 * Flujos que usan la plantilla en un nodo (Enviar mensaje con tipo Plantilla o
 * Responder email), en su versión publicada o en un borrador. Una plantilla en
 * uso no se puede eliminar.
 */
export function flujosQueUsanPlantilla(catalogo: WorkflowCatalogo[], plantillaId: string): WorkflowCatalogo[] {
  const usa = (w: Workflow) => w.nodes.some((n) => (n.data as Record<string, unknown> | undefined)?.plantillaId === plantillaId);
  return catalogo.filter((wf) => wf.versiones.some((v) => usa(v.workflow)) || wf.borradores.some((b) => usa(b.workflow)));
}

export function useWorkflows() {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}

const sinSuscripcion = () => () => {};

/**
 * Un workflow por id. `listo` es falso durante la hidratación: en el server
 * solo están los de ejemplo, y uno creado en el navegador todavía no se ve.
 */
export function useWorkflow(id: string) {
  const workflows = useWorkflows();
  const listo = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  return { wf: workflows.find((w) => w.id === id), listo };
}

/** Lectura puntual, fuera de React (lo usa mock-estrategias). */
export const leerWorkflows = () => store.read();

const ahora = () => new Date().toISOString();

// Aplica un cambio a un workflow del catálogo.
function cambiar(id: string, f: (wf: WorkflowCatalogo) => WorkflowCatalogo) {
  store.write(store.read().map((wf) => (wf.id === id ? f(wf) : wf)));
}
function cambiarBorrador(id: string, borradorId: string, f: (b: Borrador) => Borrador) {
  cambiar(id, (wf) => ({ ...wf, borradores: wf.borradores.map((b) => (b.id === borradorId ? f(b) : b)) }));
}

/** Nombre único por tenant (sin distinguir mayúsculas ni espacios de los extremos). */
export function nombreRepetido(nombre: string, exceptoId?: string) {
  return seRepite(nombre, store.read().filter((w) => w.id !== exceptoId).map((w) => w.nombre));
}

/** Borrador nuevo del usuario actual, desde la versión publicada (o vacío si no hay). */
function borradorNuevo(wf: WorkflowCatalogo, contenido?: Workflow): Borrador {
  const v = publicada(wf);
  const el = ahora();
  return {
    id: nuevoId("br"),
    nombre: nombreBorrador(usuarioActual.id, el),
    duenoId: usuarioActual.id,
    baseVersion: v?.numero ?? 0,
    base: copia(v?.workflow ?? flujoVacio()),
    workflow: copia(contenido ?? v?.workflow ?? flujoVacio()),
    editadoEl: el,
    revision: 0,
  };
}

/** Alta: el workflow nace sin versión publicada y con un borrador vacío del usuario. */
export function crearWorkflow(datos: { nombre: string; canal: CanalWorkflow; descripcion?: string }) {
  const wf: WorkflowCatalogo = {
    id: nuevoId("wf"),
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion?.trim() || undefined,
    canal: datos.canal,
    creadoPor: usuarioActual.id,
    creadoEl: ahora(),
    versiones: [],
    borradores: [],
  };
  const borrador = borradorNuevo(wf);
  store.write([...store.read(), { ...wf, borradores: [borrador] }]);
  return { id: wf.id, borradorId: borrador.id };
}

/** Duplicar: la copia arranca con la versión publicada del original como v1 (sin historial ni borradores). */
export function duplicarWorkflow(id: string, nombre: string, numero?: number) {
  const original = store.read().find((w) => w.id === id);
  if (!original) return;
  // Con `numero` se duplica esa versión del historial; si no, la publicada.
  const v = numero ? original.versiones.find((x) => x.numero === numero) : publicada(original);
  const el = ahora();
  const nuevo: WorkflowCatalogo = {
    ...copia(original),
    id: nuevoId("wf"),
    nombre: nombre.trim(),
    creadoPor: usuarioActual.id,
    creadoEl: el,
    versiones: v ? [{ numero: 1, workflow: copia(v.workflow), publicadaPor: usuarioActual.id, publicadaEl: el }] : [],
    borradores: [],
  };
  // Sin versión publicada se copia el primer borrador, para no perder el trabajo.
  if (!v) nuevo.borradores = [borradorNuevo(nuevo, original.borradores[0]?.workflow)];
  store.write([...store.read(), nuevo]);
  return nuevo.id;
}

export const renombrarWorkflow = (id: string, nombre: string) => cambiar(id, (wf) => ({ ...wf, nombre: nombre.trim() }));

/** Borrar: solo sin cuentas asignadas (la pantalla avisa antes). */
export function borrarWorkflow(id: string) {
  if (cuentasDe(id).length > 0) return false;
  store.write(store.read().filter((w) => w.id !== id));
  return true;
}

/** Borrador nuevo del usuario actual; devuelve su id. */
export function crearBorrador(id: string, contenido?: Workflow) {
  const wf = store.read().find((w) => w.id === id);
  if (!wf) return;
  const borrador = borradorNuevo(wf, contenido);
  cambiar(id, (w) => ({ ...w, borradores: [...w.borradores, borrador] }));
  return borrador.id;
}

/** Rollback: copia una versión vieja a un borrador nuevo (no publica). */
export function restaurarVersion(id: string, numero: number) {
  const v = store.read().find((w) => w.id === id)?.versiones.find((x) => x.numero === numero);
  return v ? crearBorrador(id, v.workflow) : undefined;
}

/** Autoguardado del editor. */
export const guardarBorrador = (id: string, borradorId: string, workflow: Workflow) =>
  cambiarBorrador(id, borradorId, (b) => ({ ...b, workflow, editadoEl: ahora() }));

export const renombrarBorrador = (id: string, borradorId: string, nombre: string) =>
  cambiarBorrador(id, borradorId, (b) => ({ ...b, nombre: nombre.trim() || b.nombre }));

export const borrarBorrador = (id: string, borradorId: string) =>
  cambiar(id, (wf) => ({ ...wf, borradores: wf.borradores.filter((b) => b.id !== borradorId) }));

/** ¿El borrador salió de la versión publicada vigente? Si no, hay que traer cambios. */
export const estaAlDia = (wf: WorkflowCatalogo, b: Borrador) => b.baseVersion === (publicada(wf)?.numero ?? 0);

/**
 * Traer cambios de la versión publicada: merge base → borrador ← publicada.
 * Con conflictos sin elegir no cambia nada y los devuelve.
 */
export function traerCambios(id: string, borradorId: string, elecciones?: Record<string, Lado>) {
  const wf = store.read().find((w) => w.id === id);
  const b = wf?.borradores.find((x) => x.id === borradorId);
  const v = wf && publicada(wf);
  if (!wf || !b || !v) return [];
  const { resultado, conflictos } = mergear(b.base, b.workflow, v.workflow, elecciones);
  if (conflictos.length > 0 && !elecciones) return conflictos;
  cambiarBorrador(id, borradorId, (x) => ({
    ...x,
    workflow: resultado,
    base: copia(v.workflow),
    baseVersion: v.numero,
    editadoEl: ahora(),
    revision: x.revision + 1,
  }));
  return [];
}

/**
 * Mergea el borrador `origenId` en `destinoId` (el del usuario). Lo que no
 * choca se une solo; con conflictos sin elegir no cambia nada y los devuelve.
 * Al mergear, el borrador de origen se borra. El destino conserva su base: si
 * el origen salió de una versión más nueva, el destino tendrá que traer cambios.
 */
export function mergearBorradores(id: string, origenId: string, destinoId: string, elecciones?: Record<string, Lado>) {
  const wf = store.read().find((w) => w.id === id);
  const origen = wf?.borradores.find((b) => b.id === origenId);
  const destino = wf?.borradores.find((b) => b.id === destinoId);
  if (!wf || !origen || !destino) return [];
  const { resultado, conflictos } = mergear(destino.base, destino.workflow, origen.workflow, elecciones);
  if (conflictos.length > 0 && !elecciones) return conflictos;
  cambiar(id, (w) => ({
    ...w,
    borradores: w.borradores
      .filter((b) => b.id !== origenId)
      .map((b) => (b.id === destinoId ? { ...b, workflow: resultado, editadoEl: ahora(), revision: b.revision + 1 } : b)),
  }));
  return [];
}

/** Publicar: el borrador pasa a ser la versión nueva y se borra. Exige estar al día. */
export function publicarBorrador(id: string, borradorId: string, descripcion?: string) {
  const wf = store.read().find((w) => w.id === id);
  const b = wf?.borradores.find((x) => x.id === borradorId);
  if (!wf || !b || !estaAlDia(wf, b)) return false;
  const numero = siguienteNumero(wf);
  const etiqueta = siguienteEtiqueta(wf);
  cambiar(id, (w) => ({
    ...w,
    ultimaEtiqueta: etiqueta,
    // Se guardan las últimas MAX_VERSIONES.
    versiones: [...w.versiones, { numero, etiqueta, workflow: copia(b.workflow), publicadaPor: usuarioActual.id, publicadaEl: ahora(), descripcion: descripcion?.trim() || undefined }].slice(-MAX_VERSIONES),
    borradores: w.borradores.filter((x) => x.id !== borradorId),
  }));
  return true;
}

/**
 * Restaurar directo: una versión del historial vuelve a atender sin pasar por
 * un borrador. Crea una versión nueva con su contenido, que se muestra con el
 * número de la restaurada y «*». Los borradores siguen con su base: tendrán
 * que traer cambios antes de publicar.
 */
export function restaurarDirecto(id: string, numero: number, descripcion?: string) {
  const wf = store.read().find((w) => w.id === id);
  const v = wf?.versiones.find((x) => x.numero === numero);
  if (!wf || !v || v === publicada(wf)) return false;
  const nueva: VersionWorkflow = {
    numero: siguienteNumero(wf),
    etiqueta: v.etiqueta ?? v.numero,
    restaurada: true,
    workflow: copia(v.workflow),
    publicadaPor: usuarioActual.id,
    publicadaEl: ahora(),
    descripcion: descripcion?.trim() || undefined,
  };
  cambiar(id, (w) => ({
    ...w,
    // Se fija antes de recortar: la próxima publicación sigue la numeración.
    ultimaEtiqueta: siguienteEtiqueta(w) - 1,
    versiones: [...w.versiones, nueva].slice(-MAX_VERSIONES),
  }));
  return true;
}
