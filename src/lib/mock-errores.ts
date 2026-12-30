// Logs de ejemplo para la pantalla Errores de Zeus (/admin/errores, ATLAS-1864).
// En el real Zeus los lee del Loki de cada región (el mismo que lee Grafana),
// con los campos del logging estructurado de Atlas (ADR-OBSERVABILIDAD-001):
// service_name, level, msg, tenant_id, user_id, request_id, status/grpc_code.
// Un reporte de usuario es una línea más de log, con su descripción. El
// contexto de cada línea se ve en Grafana ("Ver en observabilidad"), no acá.
// MOCK: horas fijas contra AHORA_MOCK para que los períodos den siempre igual.

export type TipoEntrada = "reporte" | "log";
export type NivelLog = "error" | "warn" | "info";

export type EntradaLog = {
  id: string;
  regionId: string;
  tenantId: string;
  /** Momento de la línea (ISO, UTC). */
  hora: string;
  tipo: TipoEntrada;
  /** service_name: la app o el servicio que escribió la línea. */
  servicio: string;
  nivel: NivelLog;
  requestId: string;
  usuario?: string;
  /** msg del log (en un reporte, el msg fijo "user report"). */
  msg?: string;
  /** Lo que escribió el usuario (solo reporte). */
  descripcion?: string;
  status?: number;
  grpcCode?: string;
  // Contexto que manda el diálogo "Reportar un problema" (solo reporte).
  pantalla?: string;
  interaccion?: string;
  navegador?: string;
  idioma?: string;
  /** Código HTTP del error reportado, si el reporte salió de un Fallido. */
  errorStatus?: number;
};

/** "Ahora" del mock: los períodos (última hora, 24 h, 7 días) se miden contra esto. */
export const AHORA_MOCK = new Date("2026-12-27T18:00:00Z").getTime();

/** Región cuyo Loki "no responde" en el mock, para ver el aviso no bloqueante. */
export const REGION_SIN_RESPUESTA = "region-cl";

const R1 = "3f9c2d1e-7a4b-4c2e-9b1a-5d6e7f809a1b";
const R2 = "a81b44c0-2d3e-4f5a-8b6c-7d8e9f0a1b2c";
const R3 = "5c2e9a7f-1b3d-4e6f-a8c0-b2d4f6a8c0e2";
const R4 = "e07d3b19-4c5a-4b6d-9e8f-0a1b2c3d4e5f";
const R5 = "9d4f1a2b-6c7e-4d8f-b0a1-c2d3e4f5a6b7";
const R6 = "b3c5d7e9-0f1a-4b2c-8d3e-4f5a6b7c8d9e";
const R7 = "7e1a6c3d-8b9f-4a0b-9c1d-2e3f4a5b6c7d";
const R8 = "c4d6e8f0-1a2b-4c3d-8e4f-5a6b7c8d9e0f";
const R9 = "2a4c6e8a-0b1c-4d2e-9f3a-4b5c6d7e8f9a";
const R10 = "f1e2d3c4-b5a6-4978-8a9b-0c1d2e3f4a5b";

const CHROME = "Chrome 131 · macOS";
const EDGE = "Edge 131 · Windows";

export const entradasLog: EntradaLog[] = [
  // --- Banco Sur (AR): falla la lectura de contactos y el usuario la reporta.
  { id: "l02", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-27T17:42:13.130Z", tipo: "log", servicio: "olimpo-api", nivel: "error", requestId: R1, usuario: "marina.acosta", msg: "query timeout after 3000ms", status: 500 },
  { id: "l03", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-27T17:42:13.180Z", tipo: "log", servicio: "olimpo-front", nivel: "error", requestId: R1, usuario: "marina.acosta", msg: "GET /api/campanias/12/contactos failed", status: 500 },
  { id: "l04", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-27T17:43:05.400Z", tipo: "reporte", servicio: "olimpo-front", nivel: "warn", requestId: R1, usuario: "marina.acosta", msg: "user report", descripcion: "Quise abrir los contactos de la campaña Cobranza Diciembre y me salió un error. Lo intenté dos veces.", pantalla: "/campanias/12", navegador: CHROME, idioma: "es", errorStatus: 500 },
  { id: "l05", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-27T17:45:30.010Z", tipo: "log", servicio: "olimpo-api", nivel: "error", requestId: R5, usuario: "diego.ramirez", msg: "redis connection reset by peer", status: 500 },
  // Reporte sin error asociado: el código es el del propio envío.
  { id: "l06", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-27T16:05:44.000Z", tipo: "reporte", servicio: "olimpo-front", nivel: "warn", requestId: R3, usuario: "diego.ramirez", msg: "user report", descripcion: "El tablero de supervisión tardó más de un minuto en cargar.", pantalla: "/supervision", navegador: EDGE, idioma: "es" },
  { id: "l07", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-25T13:12:00.000Z", tipo: "log", servicio: "media-api", nivel: "error", requestId: R10, msg: "egress start failed: no recorder available", grpcCode: "RESOURCE_EXHAUSTED" },

  // --- Telco Norte (AR): falla una transferencia en Hermes durante una llamada.
  { id: "l09", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-27T17:20:02.300Z", tipo: "log", servicio: "media-api", nivel: "error", requestId: R2, msg: "StartOutboundCall failed: sip trunk unavailable", grpcCode: "UNAVAILABLE" },
  { id: "l10", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-27T17:20:02.350Z", tipo: "log", servicio: "hermes-worker", nivel: "error", requestId: R2, usuario: "juan.perez", msg: "transfer failed", status: 503, grpcCode: "UNAVAILABLE" },
  { id: "l11", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-27T17:21:10.900Z", tipo: "reporte", servicio: "hermes-front", nivel: "warn", requestId: R2, usuario: "juan.perez", msg: "user report", descripcion: "Intenté transferir la llamada a otro asesor y se cortó. El cliente tuvo que volver a llamar.", pantalla: "/pad", interaccion: "Llamada · +54 11 4567-8901", navegador: CHROME, idioma: "es", errorStatus: 503 },
  { id: "l12", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-27T17:23:40.000Z", tipo: "log", servicio: "atlas-acd", nivel: "error", requestId: "6b8d0f2a-3c4e-4f6a-8b0c-1d2e3f4a5b6c", msg: "offer timeout, agent unreachable" },
  { id: "l13", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-27T15:30:12.000Z", tipo: "reporte", servicio: "hermes-front", nivel: "warn", requestId: R4, usuario: "carla.gomez", msg: "user report", descripcion: "No me llegó el chat que me avisaron que tenía asignado.", pantalla: "/pad", navegador: EDGE, idioma: "es" },
  { id: "l14", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-26T12:10:05.000Z", tipo: "log", servicio: "workflows-api", nivel: "error", requestId: R6, msg: "workflow not found for account 4471", status: 404 },
  { id: "l15", regionId: "region-ar", tenantId: "org-telco-norte", hora: "2026-12-26T12:10:05.200Z", tipo: "log", servicio: "atlas-roomagent", nivel: "error", requestId: R6, msg: "cannot resolve workflow, hanging up" },

  // --- Salud Integral (MX): falla una descarga y el usuario la reporta.
  { id: "l17", regionId: "region-mx", tenantId: "org-salud-integral", hora: "2026-12-27T17:50:21.500Z", tipo: "log", servicio: "olimpo-api", nivel: "error", requestId: R7, usuario: "sofia.lara", msg: "storage bucket unreachable", status: 503 },
  { id: "l18", regionId: "region-mx", tenantId: "org-salud-integral", hora: "2026-12-27T17:51:02.000Z", tipo: "reporte", servicio: "olimpo-front", nivel: "warn", requestId: R7, usuario: "sofia.lara", msg: "user report", descripcion: "No puedo descargar la grabación de la llamada de las 11.", pantalla: "/reporteria", navegador: CHROME, idioma: "es", errorStatus: 503 },
  { id: "l19", regionId: "region-mx", tenantId: "org-salud-integral", hora: "2026-12-26T22:00:40.000Z", tipo: "log", servicio: "hermes-worker", nivel: "error", requestId: R8, usuario: "pablo.ruiz", msg: "websocket closed unexpectedly", status: 500 },
  { id: "l20", regionId: "region-mx", tenantId: "org-salud-integral", hora: "2026-12-24T09:15:00.000Z", tipo: "log", servicio: "interactions-api", nivel: "error", requestId: R9, msg: "projection update failed: version conflict", grpcCode: "ABORTED" },
  { id: "l21", regionId: "region-mx", tenantId: "org-salud-integral", hora: "2026-12-24T09:16:30.000Z", tipo: "reporte", servicio: "hermes-front", nivel: "warn", requestId: "0d2f4b6c-8e0a-4c2d-9e4f-6a8b0c2d4e6f", usuario: "pablo.ruiz", msg: "user report", descripcion: "La interacción quedó abierta aunque ya la había cerrado.", pantalla: "/pad", interaccion: "Chat · Laura Méndez", navegador: EDGE, idioma: "es" },
  { id: "l22", regionId: "region-ar", tenantId: "org-banco-sur", hora: "2026-12-27T11:02:18.000Z", tipo: "log", servicio: "identity-api", nivel: "error", requestId: "8c0e2a4b-6d8f-4a0b-9c2d-4e6f8a0b2c4d", usuario: "lucas.vera", msg: "keycloak admin api timeout", status: 504 },
  { id: "l23", regionId: "region-ar", tenantId: "org-cobranzas-plata", hora: "2026-12-27T17:35:50.000Z", tipo: "reporte", servicio: "hermes-front", nivel: "warn", requestId: "4e6a8c0d-2f4b-4d6e-8a0c-2e4a6c8e0a2c", usuario: "martin.sosa", msg: "user report", descripcion: "El audio del cliente se escuchó entrecortado unos segundos.", pantalla: "/pad", interaccion: "Llamada · +54 351 555-0192", navegador: CHROME, idioma: "es" },
];

/** Código de referencia de una línea: los primeros 8 caracteres del request_id. */
export function codigoDeEntrada(e: EntradaLog): string {
  return e.requestId.slice(0, 8).toUpperCase();
}

const CINCO_MINUTOS = 5 * 60 * 1000;

/**
 * Ventana que abre "Ver en observabilidad": 5 minutos antes y 5 después de la
 * línea. Con el tenant, son los filtros que van en la URL de la Grafana de la región.
 */
export function ventanaDe(e: EntradaLog): { desde: Date; hasta: Date } {
  const t = Date.parse(e.hora);
  return { desde: new Date(t - CINCO_MINUTOS), hasta: new Date(t + CINCO_MINUTOS) };
}

/**
 * Tipo de cada fila de la pantalla:
 * - "error": línea de error del sistema que nadie reportó.
 * - "reportado": reporte sin cartel ni código de error (botón del header).
 * - "errorReportado": reporte que salió del cartel de error, con su código.
 *   Absorbe las líneas de error de ese mismo request_id, que no se listan aparte.
 */
export type TipoFila = "error" | "reportado" | "errorReportado";

export type Fila = EntradaLog & {
  tipoFila: TipoFila;
  /** Líneas de error del mismo request_id (solo "errorReportado"), de la más vieja a la más nueva. */
  errores: EntradaLog[];
};

/**
 * Arma las filas a partir de las líneas: el reporte con código de error se
 * queda con las líneas de error de ese request_id. En el real lo hace zeus-api
 * con las líneas del período consultado.
 */
export function armarFilas(entradas: EntradaLog[]): Fila[] {
  // request_id de los reportes que salieron de un cartel de error.
  const reportados = new Set(
    entradas.filter((e) => e.tipo === "reporte" && e.errorStatus !== undefined).map((e) => e.requestId)
  );
  const filas: Fila[] = [];
  for (const e of entradas) {
    if (e.tipo === "log") {
      // Un error reportado no se lista dos veces: va dentro de su reporte.
      if (!reportados.has(e.requestId)) filas.push({ ...e, tipoFila: "error", errores: [] });
    } else if (reportados.has(e.requestId)) {
      const errores = entradas
        .filter((l) => l.tipo === "log" && l.requestId === e.requestId)
        .sort((a, b) => a.hora.localeCompare(b.hora));
      filas.push({ ...e, tipoFila: "errorReportado", errores });
    } else {
      filas.push({ ...e, tipoFila: "reportado", errores: [] });
    }
  }
  return filas;
}
