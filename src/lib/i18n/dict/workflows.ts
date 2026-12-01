// MOCK: textos de la sección Workflows (catálogo, versiones y borradores).
// REAL: igual; viven en el diccionario de i18n del front, no hay endpoint.

import type { NamespaceDict } from "@/lib/i18n/dict/types";

// Catálogo de workflows del tenant. El rótulo de sección sale de
// `common.nav.workflows`; los nombres de los macroestados y el aviso de partes
// sin conectar siguen en `cuentas.flujo.*` (los usa el editor). Portugués y
// catalán caen a español hasta que se traduzcan.
export const workflows: NamespaceDict = {
  es: {
    descripcion:
      "Armá los flujos de atención y elegí en cada cuenta cuál usa. Cada flujo tiene una versión publicada, que es la que atiende, y borradores para preparar cambios.",
    nuevo: "Nuevo flujo",
    crear: "Crear flujo",
    datos: "Datos del flujo",
    nombrePlaceholder: "Ej: Atención cobranzas",
    canalPlaceholder: "Elegí el canal…",
    canalAyuda: "El canal no se puede cambiar después: los macroestados se adaptan a él.",
    noExiste: "El flujo no existe",
    soloLectura: "Solo lectura",
    version: "v{n}",
    guardado: "Guardado · {hora}",
    sinCuentas: "Sin cuentas",

    "col.canal": "Canal",
    "col.cuentas": "Cuentas que lo usan",
    "col.ultimaPublicacion": "Última publicación",
    "col.creadoPor": "Creado por",

    "estado.publicado": "Publicado v{n}",
    "estado.sinPublicar": "Sin publicar",
    "estado.borradores": "{n} borrador(es)",

    "accion.ver": "Ver",
    "accion.abrir": "Abrir",
    "accion.renombrar": "Renombrar",

    "duplicar.titulo": "Duplicar flujo",
    "duplicar.descripcion": "La copia arranca con la versión publicada del original, sin historial, sin borradores y sin cuentas.",
    "renombrar.titulo": "Renombrar flujo",

    "eliminar.descripcion": "Se borra el flujo con sus versiones y borradores.",
    "eliminar.bloqueado.titulo": "No se puede borrar",
    "eliminar.bloqueado.descripcion":
      "El flujo está asignado a {n} cuenta(s). Asigná otro flujo a esas cuentas y después borralo.",

    "publicada.titulo": "Versión publicada",
    "publicada.detalle": "v{n} · publicada por {usuario} el {fecha}",
    "publicada.ninguna": "Todavía no tiene una versión publicada.",
    "cuentas.descripcion": "Publicar una versión cambia lo que atienden todas.",

    "borradores.titulo": "Borradores",
    "borradores.descripcion":
      "Cada usuario prepara cambios en sus borradores. Los de otros se ven en solo lectura y se pueden mergear al tuyo.",
    "borradores.ninguno": "No hay borradores.",
    "borradores.nuevo": "Nuevo borrador",
    "borradores.dueno": "Dueño",
    "borradores.origen": "Sale de",
    "borradores.edicion": "Última edición",
    "borradores.sinVersion": "sin versión publicada",
    "borradores.desactualizado": "Hay una versión más nueva",
    "borradores.renombrar": "Renombrar borrador",
    "borradores.eliminar": "Se borra el borrador. La versión publicada no cambia.",
    "borradores.noExiste": "El borrador ya no existe (se publicó, se mergeó o se borró)",
    "borrador.de": "Borrador de {usuario}, sale de {version}",

    "historial.titulo": "Historial de versiones",
    "historial.descripcion": "Las últimas 10 versiones publicadas. Restaurar copia la versión a un borrador nuevo: después se revisa y se publica.",
    "historial.version": "Versión",
    "historial.publicadaPor": "Publicada por",
    "historial.fecha": "Fecha",
    "historial.vigente": "Publicada",
    "historial.restaurar": "Restaurar",

    publicar: "Publicar",
    "publicar.desactualizado.titulo": "Hay una versión publicada más nueva",
    "publicar.desactualizado.descripcion":
      "Este borrador sale de la v{base} y {usuario} publicó la v{version}. Traé esos cambios antes de publicar.",
    "publicar.traerCambios": "Traer cambios de la versión publicada",
    "publicar.sinConectar":
      "{n} nodo(s) tienen una salida sin conectar o no les llega ninguna conexión; quedaron marcados en rojo. Podés publicar igual y terminar de conectarlos después: mientras tanto, una interacción que llegue a una salida sin conectar termina ahí.",
    "publicar.igual": "Publicar igual",
    "publicar.cuentas.titulo": "Esta publicación cambia lo que atienden {n} cuenta(s)",
    "publicar.cuentas.descripcion": "Las interacciones nuevas de estas cuentas usan la versión nueva; las que están en curso terminan con la anterior.",
    "publicar.confirmar": "Publicar",

    "mergear.titulo": "Mergear en mi borrador",
    "mergear.descripcion": "Se une «{nombre}» de {usuario} en tu borrador. Lo que no choca se une solo; si los dos tocaron el mismo nodo, elegís cuál queda. Al mergearse, el borrador de origen se borra.",
    "mergear.destino": "Tu borrador",
    "mergear.nuevo": "Un borrador nuevo",
    "mergear.accion": "Mergear",

    "conflictos.titulo": "{n} nodo(s) en conflicto",
    "conflictos.descripcion":
      "Tu borrador y el de {usuario} cambiaron los mismos nodos. Elegí cuál queda en cada uno; si tenés dudas, hablalo con {usuario}.",
    "conflictos.descripcionPublicada":
      "Tu borrador y la versión que publicó {usuario} cambiaron los mismos nodos. Elegí cuál queda en cada uno; si tenés dudas, hablalo con {usuario}.",
    "conflictos.mio": "El tuyo",
    "conflictos.suyo": "El de {usuario}",
    "conflictos.publicada": "la versión publicada ({usuario})",
    "conflictos.borrado": "Borrado en este lado",
    "conflictos.campania": "Campaña: {nombre}",
    "conflictos.confirmar": "Aplicar",
  },
  en: {
    descripcion:
      "Build the attention flows and pick in each account which one it uses. Each flow has a published version, the one that serves, and drafts to prepare changes.",
    nuevo: "New flow",
    crear: "Create flow",
    datos: "Flow details",
    nombrePlaceholder: "E.g.: Collections attention",
    canalPlaceholder: "Pick the channel…",
    canalAyuda: "The channel cannot be changed later: the macro-states adapt to it.",
    noExiste: "The flow does not exist",
    soloLectura: "Read only",
    version: "v{n}",
    guardado: "Saved · {hora}",
    sinCuentas: "No accounts",

    "col.canal": "Channel",
    "col.cuentas": "Accounts using it",
    "col.ultimaPublicacion": "Last published",
    "col.creadoPor": "Created by",

    "estado.publicado": "Published v{n}",
    "estado.sinPublicar": "Not published",
    "estado.borradores": "{n} draft(s)",

    "accion.ver": "View",
    "accion.abrir": "Open",
    "accion.renombrar": "Rename",

    "duplicar.titulo": "Duplicate flow",
    "duplicar.descripcion": "The copy starts with the original's published version, without history, drafts or accounts.",
    "renombrar.titulo": "Rename flow",

    "eliminar.descripcion": "The flow is deleted with its versions and drafts.",
    "eliminar.bloqueado.titulo": "It cannot be deleted",
    "eliminar.bloqueado.descripcion":
      "The flow is assigned to {n} account(s). Assign another flow to those accounts and then delete it.",

    "publicada.titulo": "Published version",
    "publicada.detalle": "v{n} · published by {usuario} on {fecha}",
    "publicada.ninguna": "It has no published version yet.",
    "cuentas.descripcion": "Publishing a version changes what all of them serve.",

    "borradores.titulo": "Drafts",
    "borradores.descripcion":
      "Each user prepares changes in their drafts. Other users' drafts are read only and can be merged into yours.",
    "borradores.ninguno": "There are no drafts.",
    "borradores.nuevo": "New draft",
    "borradores.dueno": "Owner",
    "borradores.origen": "Based on",
    "borradores.edicion": "Last edited",
    "borradores.sinVersion": "no published version",
    "borradores.desactualizado": "There is a newer version",
    "borradores.renombrar": "Rename draft",
    "borradores.eliminar": "The draft is deleted. The published version does not change.",
    "borradores.noExiste": "The draft no longer exists (it was published, merged or deleted)",
    "borrador.de": "Draft by {usuario}, based on {version}",

    "historial.titulo": "Version history",
    "historial.descripcion": "The last 10 published versions. Restore copies the version into a new draft: then you review it and publish.",
    "historial.version": "Version",
    "historial.publicadaPor": "Published by",
    "historial.fecha": "Date",
    "historial.vigente": "Published",
    "historial.restaurar": "Restore",

    publicar: "Publish",
    "publicar.desactualizado.titulo": "There is a newer published version",
    "publicar.desactualizado.descripcion":
      "This draft is based on v{base} and {usuario} published v{version}. Bring in those changes before publishing.",
    "publicar.traerCambios": "Bring in changes from the published version",
    "publicar.sinConectar":
      "{n} node(s) have an unconnected exit or no connection reaches them; they are outlined in red. You can publish anyway and finish connecting them later: meanwhile, an interaction that reaches an unconnected exit ends there.",
    "publicar.igual": "Publish anyway",
    "publicar.cuentas.titulo": "This publication changes what {n} account(s) serve",
    "publicar.cuentas.descripcion": "New interactions of these accounts use the new version; those in progress finish with the previous one.",
    "publicar.confirmar": "Publish",

    "mergear.titulo": "Merge into my draft",
    "mergear.descripcion": "«{nombre}» by {usuario} is merged into your draft. What does not clash is merged automatically; if both changed the same node, you pick which one stays. Once merged, the source draft is deleted.",
    "mergear.destino": "Your draft",
    "mergear.nuevo": "A new draft",
    "mergear.accion": "Merge",

    "conflictos.titulo": "{n} node(s) in conflict",
    "conflictos.descripcion":
      "Your draft and {usuario}'s changed the same nodes. Pick which one stays for each; if in doubt, talk to {usuario}.",
    "conflictos.descripcionPublicada":
      "Your draft and the version {usuario} published changed the same nodes. Pick which one stays for each; if in doubt, talk to {usuario}.",
    "conflictos.mio": "Yours",
    "conflictos.suyo": "{usuario}'s",
    "conflictos.publicada": "the published version ({usuario})",
    "conflictos.borrado": "Deleted on this side",
    "conflictos.campania": "Campaign: {nombre}",
    "conflictos.confirmar": "Apply",
  },
  pt: {},
  ca: {},
};
