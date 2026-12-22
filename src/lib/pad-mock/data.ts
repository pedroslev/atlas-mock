// Datos de ejemplo para el wireframe conceptual del pad omnicanal (ver
// relevamiento/pad-competencia/brief-mock-pad.md). Separado a propósito de
// mock-pad.ts: ese archivo alimenta el pad REAL de Hermes (llamada, con su
// propia máquina de estados); esto es una exploración de layout para discutir
// el lunes, no un reemplazo. No compartir tipos entre los dos.

import type { LucideIcon } from "lucide-react";
import {
  Phone,
  Headset,
  Video,
  MessageCircle,
  MessageSquareText,
  Smartphone,
  Mail,
  CircleCheck,
  CircleSlash,
  PowerOff,
  Utensils,
  GraduationCap,
  Coffee,
  Loader,
  PhoneCall,
  ClipboardCheck,
} from "lucide-react";

// whatsapp y sms todavía no tienen pantalla de interacción activa: aparecen
// en historial. "chat" tiene su pantalla (conversation-panel.tsx) y "mail" la
// suya (conversacion-mail.tsx): el hilo entrante y el mail nuevo saliente.
export type CanalMock = "llamada" | "webcall" | "videollamada" | "chat" | "whatsapp" | "mail" | "sms";

export const CANAL_ICON: Record<CanalMock, LucideIcon> = {
  llamada: Phone,
  webcall: Headset,
  videollamada: Video,
  chat: MessageCircle,
  whatsapp: Smartphone,
  mail: Mail,
  sms: MessageSquareText,
};

export const CANAL_LABEL: Record<CanalMock, string> = {
  llamada: "Llamada",
  webcall: "Webcall",
  videollamada: "Videollamada",
  chat: "Chat",
  whatsapp: "WhatsApp",
  mail: "Mail",
  sms: "SMS",
};

// --- Campañas salientes (modal "Nueva interacción" de la cola) ------------
// Nombres a propósito parecidos a los de mock-data.ts de Olimpo, para que se
// sienta el mismo tenant — pero es un mock propio, no un import real
// (mismo criterio que el resto de pad-mock: separado del pad real). Cada
// campaña trae sus propias cuentas salientes; el modal las filtra según la
// campaña elegida, no muestra todas las cuentas del tenant.
export type CuentaSaliente = {
  id: string;
  nombre: string;
  canal: CanalMock;
  identificador: string;
  /** Mail: motivo por el que la cuenta no puede enviar (ej. dominio sin verificar). */
  errorEnvio?: string;
};
export type CampaniaSaliente = { id: string; nombre: string; cuentas: CuentaSaliente[] };

// Cuentas de llamada y de email: los canales en los que el agente inicia la
// interacción (el chat siempre lo inicia el cliente — ver entrantesMock). camp-4 (Soporte técnico) solo atiende chats, así que
// no figura acá — sigue en campaniasAgenteMock ("Mi turno").
export const campaniasSalientesMock: CampaniaSaliente[] = [
  {
    id: "camp-1",
    nombre: "Cobranzas Activa PCP",
    cuentas: [
      { id: "acc-1", nombre: "Línea Cobranzas AR", canal: "llamada", identificador: "+54 11 4000-1000" },
    ],
  },
  {
    id: "camp-6",
    nombre: "Lanzamiento Tarjeta Plus",
    cuentas: [
      { id: "acc-3", nombre: "Línea Ventas", canal: "llamada", identificador: "+54 11 4900-3000" },
      // Cuenta de email como saliente manual de la campaña: el asesor escribe un mail nuevo.
      { id: "acc-email-ventas", nombre: "Email Ventas", canal: "mail", identificador: "ventas@bancosur.com" },
      // Dominio todavía sin verificar: el envío falla y el hilo lo muestra.
      {
        id: "acc-email-promos",
        nombre: "Email Promociones",
        canal: "mail",
        identificador: "novedades@promos.bancosur.com",
        errorEnvio: "El dominio promos.bancosur.com todavía no está verificado.",
      },
    ],
  },
];

// --- Campañas del agente (nav "Mi turno") ----------------------------------
// A qué campañas está asociado el agente logueado en este turno — a
// propósito, dataset separado de campaniasSalientesMock: esas son TODAS las
// campañas con marcado saliente disponibles en el tenant, estas son solo las
// que le tocan a esta agente hoy (ids repetidos donde coinciden, mismo
// tenant, misma convención de nombres que Olimpo).
export type CampaniaAgente = { id: string; nombre: string; canales: CanalMock[]; horario: string };

// 8 campañas de ejemplo (a pedido, para ver cómo queda el grid de la
// sección "Campañas" de InicioPanel con más de 3 asignadas).
export const campaniasAgenteMock: CampaniaAgente[] = [
  { id: "camp-1", nombre: "Cobranzas Activa PCP", canales: ["llamada", "whatsapp"], horario: "09:00 – 18:00" },
  { id: "camp-4", nombre: "Soporte técnico Nivel 1", canales: ["chat", "whatsapp"], horario: "09:00 – 18:00" },
  { id: "camp-6", nombre: "Lanzamiento Tarjeta Plus", canales: ["llamada", "sms"], horario: "13:00 – 18:00" },
  { id: "camp-7", nombre: "Renovación de Seguros", canales: ["llamada"], horario: "09:00 – 17:00" },
  { id: "camp-12", nombre: "Ventas Online", canales: ["chat"], horario: "09:00 – 21:00" },
  { id: "camp-8", nombre: "Encuesta de Satisfacción", canales: ["sms", "whatsapp"], horario: "10:00 – 16:00" },
  { id: "camp-9", nombre: "Recupero Mora Temprana", canales: ["llamada", "whatsapp"], horario: "09:00 – 18:00" },
  { id: "camp-10", nombre: "Onboarding Cuenta Sueldo", canales: ["mail", "whatsapp"], horario: "09:00 – 18:00" },
  { id: "camp-11", nombre: "Venta Cruzada Tarjetas", canales: ["llamada"], horario: "11:00 – 19:00" },
];

// A pedido, la cola YA NO arranca precargada: nace vacía en
// pad-mock-shell.tsx y se llena con lo que el agente contacta desde el "+"
// o desde InicioPanel (ver iniciarInteraccion ahí). Ya no hace
// falta el ida-y-vuelta "datasetId" que distinguía escenario A (llamada) de
// B (chat) — sacado el chat, todo mapea al único cliente/guion que queda
// (clienteMock, tipificaciones), así que se sacó la indirección.
/** Consulta que otro asesor le hace a este (ATLAS-1639): el cliente sigue siendo
 *  de quien consulta. */
export type ConsultaDe = {
  nombre: string;
  fase: "esperando" | "consulta" | "conferencia";
  /** Chat y mail: lo escrito con quien consulta ("cliente" es el otro lado) y
   *  cuántos mensajes ya se vieron. */
  mensajes: MensajeChat[];
  vistos: number;
};

export type FilaCola = {
  id: string;
  numeroCliente: string;
  canal: CanalMock;
  esperaSeg: number;
  /** Llamada interna a otro agente: numeroCliente lleva el nombre del agente. */
  interno?: boolean;
  /** Llamada interna saliente que todavía no atendió el otro agente. */
  sonando?: boolean;
  /** Chat interno con otro agente (va junto con interno y canal "chat"). No
   *  ocupa al asesor: no cambia su estado ni frena lo que le llega, y se
   *  puede iniciar y recibir en cualquier estado. */
  chatInterno?: boolean;
  /** Chat interno que otro agente le inició y el asesor todavía no abrió: la
   *  fila titila hasta que la toca (no se le abre la ventana sola). */
  chatSinVer?: boolean;
  /** Chat interno abierto desde una llamada: de qué lado va la ventana. */
  chatJunto?: "izquierda" | "derecha";
  /** Chat interno que el otro agente ya finalizó: queda de solo lectura. */
  finalizadoPorElOtro?: boolean;
  /** Momento en que la llamada interna quedó en espera sin estar activa
   *  (la puso en Hold una entrante con atención forzada). */
  retenidaDesde?: number;
  /** Momento en que arrancó — para la duración que queda en el historial. */
  iniciadaEn?: number;
  /** Chat, webcall, videollamada o mail entrante: id en entrantesMock. */
  entranteId?: string;
  /** Mail saliente manual: cuenta de email de la campaña desde la que se escribe. */
  cuentaSaliente?: CuentaSaliente;
  /** Consulta recibida de otro asesor: va entre las interacciones, con su
   *  etiqueta. Sin esto, el cliente es de este asesor. */
  consultaDe?: ConsultaDe;
  /** Se la pasó otro asesor: sin saludo precargado en el chat. */
  recibidaDeOtro?: boolean;
  /** Entrante sin atención forzada que el agente todavía no aceptó/atendió. */
  porAceptar?: boolean;
};

// --- Cliente activo (reclamo por facturación) ------------------------------
// A pedido, se sacaron mail/segmento/antigüedad, y ahora también N° cliente
// y nombre de lo que se MUESTRA en la sección Cliente del contexto (queda
// solo teléfono y campaña) — numeroCliente se mantiene en el dato porque
// pad-mock-shell.tsx lo sigue usando como clave para buscar el historial de
// contacto en historialPorCliente.
export const clienteMock = {
  numeroCliente: "3345789",
  telefono: "+54 11 4589-2231",
  campania: "Cobranzas Activa PCP",
};

// --- Chat (pantalla de chat) -----------------------------------------------
// "hora" en formato hora:minuto:segundo.
export type AdjuntoChat = {
  nombre: string;
  /** Ya formateado, ej. "1,2 MB". */
  tamano: string;
  esImagen: boolean;
  /** Nota de voz o archivo de audio: se escucha en la burbuja, sin abrir el visor. */
  esAudio?: boolean;
  /** Para verlo en el visor (imagen o PDF; en el mock, dirección local del archivo). */
  url?: string;
};

export type MensajeChat = {
  /** sistema: aviso de quién entró o salió del chat (ATLAS-1639). */
  autor: "cliente" | "agente" | "sistema";
  /** Otro asesor sumado a la conversación: quién escribió (ATLAS-1639). */
  nombreAgente?: string;
  texto: string;
  hora: string;
  adjuntos?: AdjuntoChat[];
};

// Archivos que se pueden mandar por chat: por ahora los comunes (imágenes,
// documentos, planillas, texto y audios); nada ejecutable. Qué tipos y qué
// pesos permite cada campaña se define después, en su parametrización.
export const ADJUNTOS_CHAT = {
  imagen: { extensiones: ["jpg", "jpeg", "png", "gif", "webp"], maxMB: 5 },
  archivo: { extensiones: ["pdf", "doc", "docx", "xls", "xlsx", "csv", "txt"], maxMB: 100 },
  audio: { extensiones: ["mp3", "wav", "ogg", "m4a", "aac", "webm"], maxMB: 100 },
};

// Interacciones que el sistema le deriva al agente: chats, webcalls y
// videollamadas (las inicia siempre el cliente). Cada una viene de una campaña, y su
// "Atención forzada" (Olimpo → Config. operativa) decide cómo llega:
// activada, entra directo a las interacciones en curso; desactivada, se
// ofrece para aceptar (chat) o atender (webcall y videollamada).
// En la ficha del cliente no hay teléfono: se muestra el nombre que dejó al
// iniciar el chat o la llamada web.
// Webcall: se maneja como una llamada (mismos controles). Si su cuenta tiene
// "Chat durante la llamada" (Olimpo → Cuentas), la solapa de la llamada
// muestra además el chat, igual que la pantalla de chat.
// Videollamada: mismos controles que la webcall, más los de video. El video
// va en su solapa y, si la cuenta tiene "Chat durante la llamada", el chat en
// otra solapa al lado.
// Un mail del hilo. `automatica`: la respuesta automática del flujo de la cuenta.
export type MensajeMail = {
  autor: "cliente" | "agente";
  de: string;
  para: string;
  asunto: string;
  texto: string;
  fecha: string;
  adjuntos?: AdjuntoChat[];
  automatica?: boolean;
  /** Saliente que no se pudo enviar: el motivo. */
  fallido?: string;
  /** Direcciones en copia, separadas por coma. */
  cc?: string;
  /** Copia oculta: solo en los salientes del asesor. */
  cco?: string;
  /** Reenvío del asesor: un mail aparte, fuera de la conversación del cliente. */
  reenviado?: boolean;
};

// Controles de mail de la campaña de la interacción (Controles del agente).
// MOCK: los tres prendidos para mostrarlos; una campaña nueva los trae apagados.
// REAL: allow_email_cc, allow_email_bcc y allow_email_forward de la campaña.
export type ControlesMail = { cc: boolean; cco: boolean; reenviar: boolean };
export const controlesMailMock: ControlesMail = { cc: true, cco: true, reenviar: true };

// Lo propio de una interacción de email: la casilla de la cuenta, el
// remitente y la firma (Olimpo → Cuentas) y el hilo hasta que llega al asesor.
export type DatosMail = {
  casilla: string;
  remitente: string;
  firma: string;
  hilo: MensajeMail[];
  /** Motivo por el que la cuenta no puede enviar; cada envío queda fallido. */
  errorEnvio?: string;
};

export type InteraccionEntrante = {
  id: string;
  canal: "llamada" | "chat" | "webcall" | "videollamada" | "mail";
  nombre: string;
  campania: string;
  /** Cuenta por la que entra (Olimpo → Cuentas). */
  cuenta: string;
  atencionForzada: boolean;
  /** Webcall o videollamada: la cuenta suma chat durante la llamada. */
  chatEnLlamada?: boolean;
  /** La campaña no exige tipificar para cerrar (badge "Opcional" en la barra). */
  tipificacionOpcional?: boolean;
  /** Clave en historialPorCliente. */
  claveHistorial: string;
  // MOCK: los datos del cliente están escritos en cada entrante de ejemplo.
  // REAL: los obtiene olimpo-api con GetCustomer, filtrados por el permiso Ver de la ficha del
  // grupo de trabajo del agente, y llegan al front vía hermes-worker; este campo desaparece.
  /**
   * Datos conocidos del cliente, con las claves de las variables de plantilla
   * (cliente.nombre…). Lo que no está acá no se puede resolver y el redactor
   * lo marca como [NOMBRE]; vacío (o sin definir) si el cliente no está identificado.
   */
  datosCliente?: Record<string, string>;
  /** Lo conversado por chat hasta que llega al agente. */
  mensajes: MensajeChat[];
  /** Solo mail. */
  mail?: DatosMail;
};

/** Firma de ejemplo de las cuentas de email de Banco Sur (HTML saneado). */
export const FIRMA_MAIL_EJEMPLO =
  '<p><strong>Equipo de Atención</strong><br>Banco Sur · <a href="https://www.bancosur.com">bancosur.com</a></p>';

export const entrantesMock: InteraccionEntrante[] = [
  // Llamadas de cliente (para probar el mock desde Inicio).
  {
    id: "ll-1",
    canal: "llamada",
    nombre: "Carolina Paz",
    campania: "Cobranzas Activa PCP",
    cuenta: "Línea Cobranzas AR",
    atencionForzada: true,
    claveHistorial: "carolina-paz",
    mensajes: [],
  },
  {
    id: "ll-2",
    canal: "llamada",
    nombre: "Federico Luna",
    campania: "Lanzamiento Tarjeta Plus",
    cuenta: "Línea Ventas",
    atencionForzada: false,
    claveHistorial: "federico-luna",
    mensajes: [],
  },
  {
    id: "ce-1",
    canal: "chat",
    nombre: "Nicolás Aguirre",
    campania: "Soporte técnico Nivel 1",
    cuenta: "Chat web Soporte",
    atencionForzada: true,
    claveHistorial: "nicolas-aguirre",
    // Identificado, pero sin email ni documento cargados.
    datosCliente: { "cliente.nombre": "Nicolás", "cliente.apellido": "Aguirre", "cliente.telefono": "+54 9 11 5000-1234" },
    mensajes: [
      { autor: "cliente", texto: "Hola, buenas tardes 👋 Quería consultar por el envío de mi pedido, todavía no me llegó.", hora: "14:02:11" },
      { autor: "agente", texto: "¡Hola Nicolás! Ya te ayudo. ¿Me pasás el número de pedido, por favor?", hora: "14:02:38" },
      { autor: "cliente", texto: "Sí, es el #48213.", hora: "14:03:05" },
      {
        autor: "cliente",
        texto: "Te paso el comprobante y una foto de la etiqueta del paquete.",
        hora: "14:03:12",
        adjuntos: [
          { nombre: "etiqueta-envio.jpg", tamano: "820 KB", esImagen: true, url: "/pad-mock/etiqueta-envio.svg" },
          { nombre: "Nota-de-voz-14:03.webm", tamano: "48 KB", esImagen: false, esAudio: true },
          { nombre: "comprobante-48213.pdf", tamano: "64 KB", esImagen: false, url: "/pad-mock/comprobante-48213.pdf" },
          { nombre: "detalle-pedido.xlsx", tamano: "18 KB", esImagen: false },
        ],
      },
      { autor: "agente", texto: "Genial, dejame revisarlo un segundo...", hora: "14:03:19" },
    ],
  },
  {
    id: "ce-2",
    canal: "chat",
    nombre: "Sofía Medina",
    campania: "Ventas Online",
    cuenta: "Chat web Ventas",
    atencionForzada: false,
    claveHistorial: "sofia-medina",
    datosCliente: { "cliente.nombre": "Sofía", "cliente.apellido": "Medina", "cliente.email": "sofia.medina@mail.com" },
    mensajes: [
      { autor: "cliente", texto: "Hola! Quería saber si la tarjeta Plus tiene costo de mantenimiento.", hora: "15:10:04" },
    ],
  },
  {
    id: "wc-1",
    canal: "webcall",
    nombre: "Lucía Fernández",
    campania: "Ventas Online",
    cuenta: "Webcall Ventas",
    atencionForzada: false,
    chatEnLlamada: true,
    claveHistorial: "lucia-fernandez",
    datosCliente: { "cliente.nombre": "Lucía", "cliente.apellido": "Fernández", "cliente.email": "lucia.fernandez@mail.com" },
    mensajes: [
      { autor: "cliente", texto: "Hola, los llamo desde la tienda. Les escribo acá el número de pedido: #50771.", hora: "16:21:40" },
    ],
  },
  {
    id: "wc-2",
    // Ejemplo de campaña que no exige tipificar: la barra muestra "Opcional".
    tipificacionOpcional: true,
    canal: "webcall",
    nombre: "Martín Sosa",
    campania: "Soporte técnico Nivel 1",
    cuenta: "Webcall Soporte",
    atencionForzada: true,
    chatEnLlamada: false,
    claveHistorial: "martin-sosa",
    mensajes: [],
  },
  {
    id: "vc-1",
    canal: "videollamada",
    nombre: "Valentina Ruiz",
    campania: "Ventas Online",
    cuenta: "Videollamada Ventas",
    atencionForzada: false,
    chatEnLlamada: true,
    claveHistorial: "valentina-ruiz",
    datosCliente: { "cliente.nombre": "Valentina", "cliente.apellido": "Ruiz" },
    mensajes: [
      { autor: "cliente", texto: "Hola! Quiero ver el modelo de heladera que tienen en promoción.", hora: "17:05:12" },
    ],
  },
  {
    id: "vc-2",
    canal: "videollamada",
    nombre: "Diego Romero",
    campania: "Soporte técnico Nivel 1",
    cuenta: "Videollamada Asesoría",
    atencionForzada: true,
    chatEnLlamada: false,
    claveHistorial: "diego-romero",
    mensajes: [],
  },
  {
    id: "ce-3",
    canal: "chat",
    nombre: "Visitante web",
    campania: "Soporte técnico Nivel 1",
    cuenta: "Chat web Soporte",
    atencionForzada: false,
    claveHistorial: "visitante-web",
    // Cliente sin identificar: ningún dato del cliente se puede resolver.
    datosCliente: {},
    mensajes: [
      { autor: "cliente", texto: "Buenas, ¿alguien me puede ayudar con una consulta?", hora: "15:40:21" },
    ],
  },
  {
    // Mail entrante: entró por el reenvío de soporte@bancosur.com, el flujo
    // de la cuenta mandó la respuesta automática y lo derivó a la campaña.
    // El segundo mail del cliente es del mismo hilo: se sumó a la
    // interacción sin otra respuesta automática.
    id: "ml-1",
    canal: "mail",
    nombre: "Juan García",
    campania: "Soporte técnico Nivel 1",
    cuenta: "Email Soporte",
    atencionForzada: true,
    claveHistorial: "juan-garcia",
    datosCliente: { "cliente.nombre": "Juan", "cliente.apellido": "García", "cliente.email": "juan.garcia@empresa.com" },
    mensajes: [],
    mail: {
      casilla: "soporte@bancosur.com",
      remitente: "Soporte Banco Sur",
      firma: FIRMA_MAIL_EJEMPLO,
      hilo: [
        {
          autor: "cliente",
          de: "Juan García <juan.garcia@empresa.com>",
          para: "soporte@bancosur.com",
          asunto: "Consulta sobre mi factura de noviembre",
          texto:
            "Buen día,\n\nEn la factura de noviembre me aparece un cargo de mantenimiento que no reconozco. Les adjunto el comprobante.\n\n¿Me pueden explicar de qué se trata?\n\nGracias,\nJuan",
          fecha: "10/12 09:12",
          adjuntos: [{ nombre: "comprobante-48213.pdf", tamano: "64 KB", esImagen: false, url: "/pad-mock/comprobante-48213.pdf" }],
        },
        {
          autor: "agente",
          automatica: true,
          de: "Soporte Banco Sur <soporte@bancosur.com>",
          para: "juan.garcia@empresa.com",
          asunto: "Consulta sobre mi factura de noviembre",
          texto: "Hola Juan, recibimos tu mail y en breve te responde un asesor.",
          fecha: "10/12 09:12",
        },
        {
          autor: "cliente",
          de: "Juan García <juan.garcia@empresa.com>",
          para: "soporte@bancosur.com",
          asunto: "Re: Consulta sobre mi factura de noviembre",
          texto: "Les agrego mi número de cliente: 3345789.",
          fecha: "10/12 09:20",
        },
      ],
    },
  },
];

// Llamada, webcall y videollamada ocupan al asesor entero (Olimpo → Cuentas).
// El mail, como el chat, no.
export function ocupaAlAsesorEntero(canal: CanalMock) {
  return canal === "llamada" || canal === "webcall" || canal === "videollamada";
}

// Plantillas de mensajes del redactor. "descripcion" alimenta el ícono "i"
// de ayuda del selector (hover).
export type PlantillaMensaje = { id: string; nombre: string; texto: string; descripcion: string };

export const plantillasMensaje: PlantillaMensaje[] = [
  {
    id: "pl-1",
    nombre: "Saludo inicial",
    texto: "¡Hola! Gracias por escribirnos. ¿En qué te puedo ayudar hoy?",
    descripcion: "Para abrir la conversación cuando todavía no se sabe el motivo de contacto.",
  },
  {
    id: "pl-2",
    nombre: "Pedir más datos",
    texto: "Para poder ayudarte mejor, ¿me confirmás tu número de pedido?",
    descripcion: "Cuando falta un dato puntual (pedido, DNI, número de cliente) para seguir la gestión.",
  },
  {
    id: "pl-3",
    nombre: "Cierre de conversación",
    texto: "Perfecto, quedó todo resuelto. ¡Gracias por tu paciencia! Cualquier cosa, escribinos.",
    descripcion: "Para cerrar de forma prolija una vez resuelta la consulta, antes de tipificar.",
  },
];

// Controles de llamada — Marcar (bookmarks de calidad).
// "descripcion" alimenta el ícono "i" del selector (hover) — mismo patrón
// que Tipificacion, a pedido: buscador + descripción también en Marcar.
export type MarcaDisponible = { id: string; nombre: string; descripcion: string };

export const marcasDisponibles: MarcaDisponible[] = [
  {
    id: "mk-1",
    nombre: "Cliente VIP",
    descripcion: "Cliente de segmento preferencial o con acuerdos comerciales especiales — priorizar en derivaciones.",
  },
  {
    id: "mk-2",
    nombre: "Reclamo activo",
    descripcion: "Hay un reclamo abierto sin resolver relacionado con esta interacción.",
  },
  {
    id: "mk-3",
    nombre: "Promesa de pago",
    descripcion: "El cliente se comprometió a pagar en una fecha determinada — anotar el seguimiento.",
  },
  {
    id: "mk-4",
    nombre: "Requiere seguimiento",
    descripcion: "Esta interacción necesita que alguien la retome más adelante, no quedó resuelta del todo.",
  },
];

// --- Historial DE CONTACTO por cliente (vive DENTRO de la interacción, en el
// acordeón de contexto — brief §5.2). Distinto del historial del agente
// (abajo): acá es "qué pasó con este cliente", no "qué gestionó el agente".
// Cada entrada tiene el detalle completo para el modal "Ver más": el hilo
// (transcripción o conversación, según el canal), tipificación, bookmarks,
// el agente que la atendió y un resumen generado por IA.
export type HistorialEntrada = {
  id: string;
  fecha: string;
  canal: CanalMock;
  estado: "Resuelto" | "Derivado a nivel 2" | "Sin resolución";
  resumen: string;
  agente: string;
  tipificacion: string;
  // Descripción propia de este historial — a propósito no busca la
  // tipificación en el catálogo vigente (tipificaciones): un contacto
  // viejo puede referenciar un código que ya no existe o cambió de texto.
  tipificacionDescripcion: string;
  bookmarks: string[];
  resumenIA: string;
  duracion: string;
  hilo: { autor: "cliente" | "agente"; texto: string }[];
  /** Chat: lo conversado, para el modal "Ver conversación". */
  conversacion?: MensajeChat[];
  /** Mail: la conversación completa (todas sus interacciones, por conversation_ref). */
  hiloMail?: MensajeMail[];
};

export const historialPorCliente: Record<string, HistorialEntrada[]> = {
  "3345789": [
    {
      id: "h-a0",
      fecha: "10/08/2026",
      canal: "chat",
      estado: "Resuelto",
      resumen: "Consulta por el débito automático de la factura.",
      agente: "Marina Acosta",
      tipificacion: "Consulta resuelta",
      tipificacionDescripcion: "La consulta del cliente se respondió por completo en esta gestión.",
      bookmarks: [],
      resumenIA:
        "La clienta preguntó cómo adherir la factura al débito automático. Se le explicaron los pasos desde home banking.",
      duracion: "4:20",
      hilo: [],
      conversacion: [
        { autor: "cliente", texto: "Hola, ¿puedo pagar la factura con débito automático?", hora: "10:14:02" },
        { autor: "agente", texto: "¡Hola! Sí, claro. Lo adherís desde home banking, en Pagos > Débito automático.", hora: "10:14:40" },
        { autor: "cliente", texto: "¿Y desde cuándo empieza a debitar?", hora: "10:15:12" },
        { autor: "agente", texto: "Desde la próxima factura que se emita después de la adhesión.", hora: "10:15:51" },
        { autor: "cliente", texto: "Perfecto, gracias.", hora: "10:16:05" },
      ],
    },
    {
      id: "h-a1",
      fecha: "22/07/2026",
      canal: "llamada",
      estado: "Resuelto",
      resumen: "Consulta por vencimiento de factura.",
      agente: "Rocío Benítez",
      tipificacion: "Consulta resuelta",
      tipificacionDescripcion: "La consulta del cliente se respondió por completo en esta gestión.",
      bookmarks: ["Cliente VIP"],
      resumenIA:
        "La clienta consultó la fecha de vencimiento de su factura de julio. Se le informó el vencimiento (28/07) y las formas de pago disponibles. Quedó conforme.",
      duracion: "2:14",
      hilo: [
        { autor: "cliente", texto: "Hola, quería saber cuándo vence mi factura de este mes." },
        { autor: "agente", texto: "Hola, vence el 28/07. La podés pagar por home banking o en cualquier sucursal." },
        { autor: "cliente", texto: "Perfecto, gracias." },
      ],
    },
    {
      id: "h-a2",
      fecha: "03/06/2026",
      canal: "mail",
      estado: "Sin resolución",
      resumen: "Reclamo por cargo duplicado — sin respuesta del cliente.",
      agente: "Julián Ferreyra",
      tipificacion: "Sin resolución",
      tipificacionDescripcion: "Se agotaron las opciones disponibles en esta gestión y no se llegó a una resolución.",
      bookmarks: ["Reclamo activo", "Requiere seguimiento"],
      resumenIA:
        "La clienta reportó por mail un cobro duplicado del servicio adicional. Se le pidió el número de comprobante para investigar y no volvió a responder. Reclamo quedó abierto.",
      duracion: "—",
      hiloMail: [
        { autor: "cliente", de: "Laura Gómez <laura.gomez@mail.com>", para: "soporte@bancosur.com", asunto: "Cobro duplicado", texto: "Me cobraron dos veces el mismo servicio este mes, adjunto el resumen.", fecha: "03/06 10:02" },
        { autor: "agente", automatica: true, de: "Soporte Banco Sur <soporte@bancosur.com>", para: "laura.gomez@mail.com", asunto: "Cobro duplicado", texto: "Hola Laura, recibimos tu mail y en breve te responde un asesor.", fecha: "03/06 10:02" },
        { autor: "agente", de: "Soporte Banco Sur <soporte@bancosur.com>", para: "laura.gomez@mail.com", asunto: "Cobro duplicado", texto: "Gracias por avisar. ¿Me podés pasar el número de comprobante de cada cobro para investigar?", fecha: "03/06 11:15" },
      ],
      hilo: [
        { autor: "cliente", texto: "Me cobraron dos veces el mismo servicio este mes, adjunto el resumen." },
        { autor: "agente", texto: "Gracias por avisar. ¿Me podés pasar el número de comprobante de cada cobro para investigar?" },
      ],
    },
    {
      id: "h-a3",
      fecha: "19/04/2026",
      canal: "llamada",
      estado: "Derivado a nivel 2",
      resumen: "Solicitud de baja de servicio adicional.",
      agente: "Marina Acosta",
      tipificacion: "Deriva a Facturación",
      tipificacionDescripcion: "El caso requiere una autorización que solo puede procesar el equipo de Facturación.",
      bookmarks: [],
      resumenIA:
        "La clienta pidió dar de baja el 'Servicio adicional Premium'. No se pudo procesar en primera línea por requerir autorización de Facturación; se derivó el caso a nivel 2.",
      duracion: "1:47",
      hilo: [
        { autor: "cliente", texto: "Quiero dar de baja el servicio adicional que tengo contratado." },
        { autor: "agente", texto: "Entiendo. Esa baja la tiene que procesar Facturación — te derivo el caso ahora." },
      ],
    },
  ],
  // Los clientes de entrantesMock (llamada, chat, webcall y videollamada) no tienen
  // historial por ahora, a pedido del PO: su sección queda vacía.
};

// --- Tipificación -----------------------------------------------------------
// "descripcion" alimenta el ícono "i" de ayuda de cada opción (hover). Ya no
// tiene "sugerida" — a pedido, se sacó la tipificación sugerida por el
// copiloto del selector.
export type Tipificacion = { id: string; nombre: string; descripcion: string };

// Renombrada de tipificacionesA (ya no hace falta el sufijo — al sacar el
// escenario B de chat, solo queda este único catálogo).
export const tipificaciones: Tipificacion[] = [
  {
    id: "t-1",
    nombre: "Reclamo resuelto",
    descripcion: "El reclamo se resolvió en esta misma gestión, sin necesidad de derivar ni hacer seguimiento.",
  },
  {
    id: "t-2",
    nombre: "Cargo a revisar por Facturación",
    descripcion: "El cliente reclama un cargo que no reconoce y que hay que validar contra el plan contratado.",
  },
  {
    id: "t-3",
    nombre: "Cliente solicita rellamado",
    descripcion: "El cliente pidió que lo vuelvan a contactar en otro momento — no se resolvió ni se derivó.",
  },
  {
    id: "t-4",
    nombre: "Sin resolución",
    descripcion: "Se agotaron las opciones disponibles en esta gestión y no se llegó a una resolución.",
  },
];

// --- Páginas externas ---------------------------------------------------
// "url" apunta a /sistema-externo (mock de un sistema de terceros — ver
// sistema-externo-data.ts): en modo "embebido" ("frame", entra en un
// <iframe>) y en modo "pestana" ("blank", se abre con target=_blank) — a
// pedido, ambos casos necesitan un destino real para poder mockear cómo
// funcionaría, no solo un cartel de "acá iría contenido". Ya no tiene
// "icon" propio — a pedido, todos estos botones (acá y en accesosRapidos)
// comparten un mismo ícono genérico por ahora, no es configurable por
// ítem todavía (ver ICONO_ACCESO_RAPIDO en left-nav.tsx/center-column.tsx).
export type PaginaExterna = {
  id: string;
  nombre: string;
  modo: "embebido" | "pestana";
  url: string;
};

export const paginasExternas: PaginaExterna[] = [
  { id: "ext-tickets", nombre: "Sistema de tickets", modo: "embebido", url: "/sistema-externo?id=ext-tickets" },
  { id: "ext-crm", nombre: "CRM comercial", modo: "embebido", url: "/sistema-externo?id=ext-crm" },
  { id: "ext-facturacion", nombre: "Portal de facturación", modo: "pestana", url: "/sistema-externo?id=ext-facturacion" },
  { id: "ext-buro", nombre: "Buró de crédito", modo: "pestana", url: "/sistema-externo?id=ext-buro" },
  { id: "ext-scoring", nombre: "Scoring de riesgo", modo: "embebido", url: "/sistema-externo?id=ext-scoring" },
  { id: "ext-legales", nombre: "Portal de Legales", modo: "pestana", url: "/sistema-externo?id=ext-legales" },
  { id: "ext-refinanciacion", nombre: "Simulador de refinanciación", modo: "embebido", url: "/sistema-externo?id=ext-refinanciacion" },
];

// --- Accesos rápidos (menú izquierdo, arriba de Mi turno) ------------------
// "Shortcut buttons": no pertenecen a ninguna interacción puntual — el
// agente los usa igual esté en cola vacía o en medio de una llamada. Mismo
// tipo y mismo componente de contenido que las páginas externas (embebido o
// pestaña aparte); a diferencia de esas, se abren sobre toda la pantalla del
// pad (menos el menú y el navbar), no en una solapa.
export const accesosRapidosMock: PaginaExterna[] = [
  { id: "ar-manual", nombre: "Manual del agente", modo: "embebido", url: "/sistema-externo?id=ar-manual" },
  { id: "ar-calculadora", nombre: "Calculadora de cuotas", modo: "embebido", url: "/sistema-externo?id=ar-calculadora" },
  { id: "ar-rrhh", nombre: "Portal de RRHH", modo: "pestana", url: "/sistema-externo?id=ar-rrhh" },
  { id: "ar-conocimiento", nombre: "Base de conocimientos", modo: "embebido", url: "/sistema-externo?id=ar-conocimiento" },
  { id: "ar-directorio", nombre: "Directorio interno", modo: "pestana", url: "/sistema-externo?id=ar-directorio" },
  { id: "ar-beneficios", nombre: "Portal de beneficios", modo: "pestana", url: "/sistema-externo?id=ar-beneficios" },
  { id: "ar-mesaayuda", nombre: "Mesa de ayuda IT", modo: "embebido", url: "/sistema-externo?id=ar-mesaayuda" },
];

// --- Historial DEL AGENTE (nav item propio, §"por debajo suma Historial") --
// La totalidad de lo que gestionó el agente, cualquier canal — distinto del
// historial de contacto de arriba, que es por cliente y vive dentro de cada
// interacción.
export type HistorialAgenteEntrada = {
  id: string;
  fecha: string;
  hora: string;
  canal: CanalMock;
  numeroCliente: string;
  nombreCliente?: string;
  duracion: string;
  tipificacion: string;
  /** Campaña por la que entró o salió la interacción; vacía en las internas. */
  campania?: string;
  /** Llamada interna: numeroCliente lleva el nombre del otro agente y no hay
   *  tipificación. */
  interno?: boolean;
  /** Chat: lo conversado, para el modal "Ver conversación". */
  conversacion?: MensajeChat[];
  /** Mail: la conversación completa (todas sus interacciones, por conversation_ref). */
  hiloMail?: MensajeMail[];
};

export const historialAgenteMock: HistorialAgenteEntrada[] = [
  { id: "ha-0", fecha: "18/08/2026", hora: "14:05", canal: "llamada", numeroCliente: "Lucas Ferreyra", duracion: "1:12", tipificacion: "—", interno: true },
  { id: "ha-1", fecha: "18/08/2026", hora: "13:52", canal: "llamada", numeroCliente: "4498812", nombreCliente: "Elena Rivas", campania: "Reclamos facturación", duracion: "3:34", tipificacion: "Reclamo resuelto" },
  {
    id: "ha-chat-1",
    campania: "Atención web",
    fecha: "18/08/2026",
    hora: "13:44",
    canal: "chat",
    numeroCliente: "Chat web",
    nombreCliente: "Sofía Medina",
    duracion: "5:03",
    tipificacion: "Consulta resuelta",
    conversacion: [
      { autor: "cliente", texto: "Hola, ¿hasta qué hora atienden en la sucursal de Palermo?", hora: "13:44:10" },
      { autor: "agente", texto: "¡Hola Sofía! La sucursal de Palermo atiende de lunes a viernes de 10 a 19 hs.", hora: "13:44:52" },
      { autor: "cliente", texto: "¿Y los sábados?", hora: "13:45:20" },
      { autor: "agente", texto: "Los sábados de 10 a 13 hs.", hora: "13:45:41" },
      { autor: "cliente", texto: "Genial, muchas gracias.", hora: "13:46:02" },
    ],
  },
  { id: "ha-2", fecha: "18/08/2026", hora: "13:35", canal: "whatsapp", numeroCliente: "8871023", nombreCliente: "Nicolás Aguirre", campania: "Soporte WhatsApp", duracion: "6:12", tipificacion: "Consulta resuelta" },
  { id: "ha-3", fecha: "18/08/2026", hora: "13:18", canal: "whatsapp", numeroCliente: "5512980", campania: "Soporte WhatsApp", duracion: "4:02", tipificacion: "Deriva a Logística" },
  {
    id: "ha-4", fecha: "18/08/2026", hora: "12:59", canal: "mail", numeroCliente: "6603317", nombreCliente: "Diego Peralta", campania: "Consultas por mail", duracion: "—", tipificacion: "Sin resolución",
    // Dos interacciones de la misma conversación: la segunda empezó cuando el
    // cliente respondió con la primera ya cerrada (sin otra respuesta automática).
    hiloMail: [
      { autor: "cliente", de: "Diego Peralta <diego.peralta@mail.com>", para: "consultas@bancosur.com", asunto: "Consulta por tarjeta adicional", texto: "Hola, ¿cómo pido una tarjeta adicional para mi hija?", fecha: "15/08 09:40" },
      { autor: "agente", automatica: true, de: "Consultas Banco Sur <consultas@bancosur.com>", para: "diego.peralta@mail.com", asunto: "Consulta por tarjeta adicional", texto: "Hola Diego, recibimos tu mail y en breve te responde un asesor.", fecha: "15/08 09:40" },
      { autor: "agente", de: "Consultas Banco Sur <consultas@bancosur.com>", para: "diego.peralta@mail.com", asunto: "Consulta por tarjeta adicional", texto: "Hola Diego, la pedís desde Home Banking → Tarjetas → Adicionales. ¿Necesitás algo más?", fecha: "15/08 10:05" },
      { autor: "cliente", de: "Diego Peralta <diego.peralta@mail.com>", para: "consultas@bancosur.com", asunto: "Consulta por tarjeta adicional", texto: "No me aparece la opción Adicionales.", fecha: "18/08 12:59" },
    ],
  },
  { id: "ha-5", fecha: "18/08/2026", hora: "12:41", canal: "llamada", numeroCliente: "3345789", nombreCliente: "Valentina Ibarra", campania: "Reclamos facturación", duracion: "5:56", tipificacion: "Cargo a revisar por Facturación" },
  { id: "ha-6", fecha: "18/08/2026", hora: "12:20", canal: "llamada", numeroCliente: "7729015", campania: "Cobranzas tempranas", duracion: "1:01", tipificacion: "Cliente solicita rellamado" },
];

// --- Estado del agente (selector del menú izquierdo) ------------------------
export type EstadoAgenteMock = {
  id: string;
  nombre: string;
  grupo: "principal" | "auxiliar";
  icon: LucideIcon;
  dotClass: string;
  /** false: lo pone el sistema (Ausente cuando el asesor no está presente) y
   *  no aparece en el selector. */
  elegible?: false;
};

export const estadosAgenteDisponibles: EstadoAgenteMock[] = [
  { id: "disponible", nombre: "Disponible", grupo: "principal", icon: CircleCheck, dotClass: "bg-success" },
  { id: "no-disponible", nombre: "No disponible", grupo: "principal", icon: CircleSlash, dotClass: "bg-destructive" },
  { id: "ausente", nombre: "Ausente", grupo: "principal", icon: PowerOff, dotClass: "bg-muted-foreground", elegible: false },
  { id: "almuerzo", nombre: "Almuerzo", grupo: "auxiliar", icon: Utensils, dotClass: "bg-warning" },
  { id: "capacitacion", nombre: "Capacitación", grupo: "auxiliar", icon: GraduationCap, dotClass: "bg-info" },
  { id: "descanso", nombre: "Descanso", grupo: "auxiliar", icon: Coffee, dotClass: "bg-secondary" },
];

// Estados forzados por la interacción (ADR-BD-004 §call_status, ATLAS-736):
// los impone el sistema según lo que la interacción está haciendo. Conectando
// está bloqueado del todo (candado). En Conectado y ACW el selector no cambia
// el estado actual sino el de DESPUÉS de la interacción ("Después: Almuerzo"),
// igual que hermes-front (eligeEstadoSiguiente). Un chat atendido también
// pone Conectado (ADR-IDIGITALES-007: el asesor deja de estar Disponible aunque
// le quede capacidad para otro chat), pero sin llamada que cerrar el selector
// cambia el estado actual, no el de después. Rótulos y colores como el front
// (pad.estado.conectando/conectado/acw).
export type EstadoForzado = {
  nombre: string;
  dotClass: string;
  icon: LucideIcon;
  /** true: el agente no puede elegir nada mientras dura (candado). */
  bloqueado: boolean;
};
export const estadosForzados = {
  /** Interacción sonando o marcando (Ringing/Dialing): transición, LOCKED. */
  conectando: { nombre: "Conectando", dotClass: "bg-info", icon: Loader, bloqueado: true } satisfies EstadoForzado,
  /** Interacción de voz en curso (Connected), también la llamada interna. */
  conectado: { nombre: "Conectado", dotClass: "bg-primary", icon: PhoneCall, bloqueado: false } satisfies EstadoForzado,
  /** After-call work: la interacción terminó y falta tipificar y cerrar. */
  acw: { nombre: "ACW", dotClass: "bg-secondary", icon: ClipboardCheck, bloqueado: false } satisfies EstadoForzado,
  /** Sin micrófono o sin parlante y nada en curso (ATLAS-1713): Ausente forzado,
   *  LOCKED hasta conectar lo que falta; ahí vuelve solo al estado anterior. */
  ausenteSinAudio: { nombre: "Ausente", dotClass: "bg-muted-foreground", icon: PowerOff, bloqueado: true } satisfies EstadoForzado,
} as const;

export const estadoAgenteMock = {
  nombre: "Marina Acosta",
  cronometro: "04:12",
};

// --- Directorio de llamadas internas (modal "Nueva interacción" → Interno) --
// Propuesta opción A (documentacion: relevamiento-legacy/llamadas-internas/
// propuesta-llamadas-internas): el agente ve a los agentes CONECTADOS que le habilita su grupo
// de trabajo (mismo grupo, mismas campañas, mismos proyectos — las reglas se
// suman), cada uno con su estado actual. Solo se puede llamar a los que están
// en Disponible. Los desconectados no vienen en la lista.
export type EstadoDirectorio = {
  nombre: string;
  dotClass: string;
  llamable: boolean;
};

export const ESTADOS_DIRECTORIO: Record<string, EstadoDirectorio> = {
  disponible: { nombre: "Disponible", dotClass: "bg-success", llamable: true },
  "en-interaccion": { nombre: "En interacción", dotClass: "bg-info", llamable: false },
  // Estado propio para distinguir una llamada interna de una llamada productiva.
  "en-llamada-interna": { nombre: "En llamada interna", dotClass: "bg-primary", llamable: false },
  acw: { nombre: "Post-llamada (ACW)", dotClass: "bg-warning", llamable: false },
  "no-disponible": { nombre: "No disponible", dotClass: "bg-destructive", llamable: false },
  almuerzo: { nombre: "Almuerzo", dotClass: "bg-warning", llamable: false },
  descanso: { nombre: "Descanso", dotClass: "bg-secondary", llamable: false },
  gestion: { nombre: "Gestión interna", dotClass: "bg-secondary", llamable: false },
};

export type AgenteDirectorio = {
  id: string;
  nombre: string;
  estadoId: keyof typeof ESTADOS_DIRECTORIO;
  /** Permiso del grupo de quien mira el directorio: llamadas y chats se
   *  configuran por separado, así que un agente puede venir con uno solo.
   *  Ausente = permitido. REAL: can_call / can_chat de GET /api/agent/agents. */
  puedeLlamar?: boolean;
  puedeChatear?: boolean;
};

export const agentesDirectorioMock: AgenteDirectorio[] = [
  { id: "ad-1", nombre: "Lucas Ferreyra", estadoId: "disponible" },
  { id: "ad-2", nombre: "Sofía Martínez", estadoId: "en-interaccion" },
  { id: "ad-3", nombre: "Julián Pereyra", estadoId: "disponible" },
  { id: "ad-4", nombre: "Carla Domínguez", estadoId: "acw" },
  { id: "ad-5", nombre: "Tomás Giménez", estadoId: "almuerzo" },
  { id: "ad-6", nombre: "Florencia Rivas", estadoId: "disponible", puedeLlamar: false },
  { id: "ad-10", nombre: "Diego Acosta", estadoId: "disponible" },
  { id: "ad-7", nombre: "Martín Sosa", estadoId: "no-disponible" },
  { id: "ad-8", nombre: "Agustina López", estadoId: "descanso" },
  { id: "ad-9", nombre: "Paula Herrera", estadoId: "en-llamada-interna", puedeChatear: false },
];

// Quién llama cuando se simula una llamada interna entrante.
export const agenteLlamadaEntrante: AgenteDirectorio = agentesDirectorioMock[2];
// Quién consulta cuando se simula una consulta recibida (ATLAS-1639).
export const agenteQueConsulta: AgenteDirectorio = agentesDirectorioMock[1];

export function formatEspera(seg: number) {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
