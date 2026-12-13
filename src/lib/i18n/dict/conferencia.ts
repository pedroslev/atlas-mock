import type { NamespaceDict } from "@/lib/i18n/dict/types";

// ATLAS-1639: conferencia — "Agregar participante" y "Transferir" en
// Hermes. Por ahora solo en español: los demás idiomas
// caen al español (ver translate en dictionary.ts) hasta que se acuerde el
// alcance con Pedro.
export const conferencia: NamespaceDict = {
  es: {
    // Hermes — sumar a alguien
    "hermes.sumar": "Agregar participante",
    "hermes.sumarDeshabilitadoConsulta": "Hay una consulta en curso. Al terminarla se puede agregar a otra persona.",
    "hermes.dialogTitulo": "Agregar participante",
    "hermes.dialogDesc": "Elegir a una persona o una campaña, o escribir un número externo.",
    "hermes.dialogDescSinNumero": "Buscar por nombre.",
    "hermes.buscar": "Buscar por nombre…",
    "hermes.buscarConNumero": "Nombre o número de teléfono…",
    "hermes.grupo.agentes": "Asesores",
    "hermes.grupo.supervisores": "Supervisores",
    "hermes.grupo.colas": "Campañas",
    "hermes.grupo.numero": "Número externo",
    "hermes.llamarNumero": "Llamar al {numero}",
    "hermes.sinResultados": "Sin resultados.",
    "hermes.atajoElegir": "elegir",
    "hermes.atajoConsultar": "consultar",
    "hermes.atajoDirecto": "sin consultar",
    "hermes.atajoCerrar": "cerrar",
    "hermes.esperaEnCola": "{n} en espera",
    "hermes.cancelar": "Cancelar",
    "hermes.confirmarConsultar": "Consultar",
    "hermes.confirmarDirecto": "Agregar sin consultar",

    // Hermes — consulta en curso
    "hermes.consultaTitulo": "Consulta con {nombre}",
    "hermes.llamando": "Llamando…",
    "hermes.enCola": "En cola…",
    "hermes.hablando": "Hablando",
    "hermes.esperando": "Esperando que acepte…",
    "hermes.enLinea": "En línea",
    "hermes.noAtendio": "No atendió",
    "hermes.rechazo": "Rechazó la consulta",
    "hermes.clienteEnEspera": "en espera",
    "hermes.clienteSigue": "sigue en la conversación",
    "hermes.conVos": "en línea",
    "hermes.hablarConCliente": "Hablar con el cliente",
    "hermes.hablarConTercero": "Volver a la consulta",
    "hermes.unir": "Unir",
    "hermes.unirDigital": "Agregar a la conversación",
    "hermes.transferir": "Transferir",
    "hermes.volverCliente": "Volver con el cliente",
    "hermes.cerrarConsulta": "Cerrar consulta",
    "hermes.chatConsultaPlaceholder": "Mensaje para {nombre} (el cliente no lo ve)",
    "hermes.enviar": "Enviar",
    "hermes.transferirConfirma": "Se transfirió a {nombre}. Falta tipificar para cerrar.",

    // Hermes — conferencia en curso
    "hermes.conferenciaTitulo": "Conferencia",
    "hermes.participantes": "{n} participantes",
    "hermes.tu": "Usted",
    "hermes.cliente": "Cliente",
    "hermes.sacar": "Sacar de la conferencia",
    "hermes.retirarme": "Retirarme",
    "hermes.retirarmeDesc": "Al retirarse, los demás siguen hablando.",
    "hermes.retirado": "Se retiró de la conferencia. Falta tipificar para cerrar.",
    "hermes.sumado": "{nombre} se unió a la conversación",
    "hermes.salio": "{nombre} salió de la conversación",
    "hermes.sacado": "{nombre} ya no está en la conferencia.",
    "hermes.directoNoAtendio": "{nombre} no atendió. La llamada con el cliente sigue igual.",

    // Hermes — transferir
    "hermes.transferirBoton": "Transferir",
    "hermes.transferirDeshabilitadoConsulta": "Hay una consulta en curso. Al terminarla se puede transferir.",
    "hermes.transferirTitulo": "Transferir",
    "hermes.transferirDirecto": "Transferir sin consultar",
    "hermes.atajoTransferirDirecto": "transferir sin consultar",
    "hermes.motivo.enLlamada": "Está en una llamada y solo puede atender una a la vez.",
    "hermes.motivo.sinCapacidad": "Ya atiende todas las interacciones que puede tener a la vez.",
    "hermes.motivo.auxiliarNoAdmite": "{estado} no admite transferencias ni conferencias.",
    "hermes.motivo.estadoNoPermite": "No se puede elegir en este estado: {estado}.",
    "hermes.consultaTransferirTitulo": "Consulta para transferir a {nombre}",
    "hermes.retirarmeNoTransferencia": "Esta campaña no permite transferir, y retirarse deja al cliente con otra persona.",

    // Solo para probar el mock
    "simular.titulo": "Simular conferencia:",
    "simular.atiende": "el tercero atiende",
    "simular.noAtiende": "el tercero no atiende",
    "simular.responde": "el tercero responde",
  },
  en: {},
  pt: {},
  ca: {},
};
