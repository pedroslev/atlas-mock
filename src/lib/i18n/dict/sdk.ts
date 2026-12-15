import type { NamespaceDict } from "@/lib/i18n/dict/types";

// Pantallas de Hermes que abre la SDK (/sdk/authorize). {origin} es un
// marcador que la pantalla reemplaza por el dominio en negrita; no se traduce.
// "PAD", "Hermes" y "SDK" son nombres de producto y no se traducen.
export const sdk: NamespaceDict = {
  es: {
    "authorize.sinAcceso":
      "No tenés acceso a Hermes. Pedile a un administrador que habilite el PAD en tu grupo de trabajo.",
    "authorize.kicker": "Autorización",
    "authorize.titulo": "Operar desde otra aplicación",
    "authorize.texto":
      "{origin} quiere atender, cortar, poner en espera, marcar y clasificar tus llamadas y cambiar tu estado desde su pantalla, con tu sesión de Hermes.",
    "authorize.alcance":
      "Solo mientras tengas la sesión de Hermes abierta. Se corta al cerrar sesión.",
    "authorize.cancelar": "Cancelar",
    "authorize.permitir": "Permitir",
    "authorize.autorizando": "Autorizando…",
    "authorize.listo": "Listo. Podés volver a la aplicación; esta pestaña se cierra.",
    "authorize.cancelado": "Cancelado. Podés cerrar esta pestaña.",
    "authorize.sinVentana":
      "Esta pantalla debe abrirse desde la aplicación que solicita operar tu PAD. Cerrá esta pestaña e intentá nuevamente desde allí.",
    "authorize.errorInvalido":
      "La solicitud de autorización no es válida o está incompleta. Cerrá esta pestaña e intentá nuevamente.",
    "authorize.errorNoPermitido":
      "Esta aplicación no está autorizada para iniciar sesión con esta clave. Pedile a un administrador que revise los dominios permitidos.",
    "authorize.errorGenerico":
      "No se pudo completar la autorización. Intentá nuevamente.",
  },
  en: {
    "authorize.sinAcceso":
      "You don't have access to Hermes. Ask an administrator to enable the PAD for your work group.",
    "authorize.kicker": "Authorization",
    "authorize.titulo": "Operate from another application",
    "authorize.texto":
      "{origin} wants to answer, hang up, hold, bookmark and classify your calls and change your status from its own screen, using your Hermes session.",
    "authorize.alcance":
      "Only while your Hermes session is open. It ends when you log out.",
    "authorize.cancelar": "Cancel",
    "authorize.permitir": "Allow",
    "authorize.autorizando": "Authorizing…",
    "authorize.listo": "Done. You can go back to the application; this tab will close.",
    "authorize.cancelado": "Cancelled. You can close this tab.",
    "authorize.sinVentana":
      "This screen must be opened from the application requesting to operate your PAD. Close this tab and try again from there.",
    "authorize.errorInvalido":
      "The authorization request is invalid or incomplete. Close this tab and try again.",
    "authorize.errorNoPermitido":
      "This application is not allowed to sign in with this key. Ask an administrator to review the allowed domains.",
    "authorize.errorGenerico":
      "Could not complete authorization. Please try again.",
  },
  pt: {
    "authorize.sinAcceso":
      "Você não tem acesso ao Hermes. Peça a um administrador que habilite o PAD no seu grupo de trabalho.",
    "authorize.kicker": "Autorização",
    "authorize.titulo": "Operar a partir de outra aplicação",
    "authorize.texto":
      "{origin} quer atender, desligar, colocar em espera, marcar e classificar suas chamadas e mudar seu status pela própria tela, com sua sessão do Hermes.",
    "authorize.alcance":
      "Somente enquanto sua sessão do Hermes estiver aberta. Termina ao encerrar a sessão.",
    "authorize.cancelar": "Cancelar",
    "authorize.permitir": "Permitir",
    "authorize.autorizando": "Autorizando…",
    "authorize.listo":
      "Pronto. Você pode voltar para a aplicação; esta aba será fechada.",
    "authorize.cancelado": "Cancelado. Você pode fechar esta aba.",
    "authorize.sinVentana":
      "Esta tela deve ser aberta a partir da aplicação que solicita operar o seu PAD. Feche esta aba e tente novamente por lá.",
    "authorize.errorInvalido":
      "A solicitação de autorização é inválida ou está incompleta. Feche esta aba e tente novamente.",
    "authorize.errorNoPermitido":
      "Esta aplicação não está autorizada a iniciar sessão com esta chave. Peça a um administrador para revisar os domínios permitidos.",
    "authorize.errorGenerico":
      "Não foi possível concluir a autorização. Tente novamente.",
  },
  ca: {
    "authorize.sinAcceso":
      "No tens accés a Hermes. Demana a un administrador que habiliti el PAD al teu grup de treball.",
    "authorize.kicker": "Autorització",
    "authorize.titulo": "Operar des d'una altra aplicació",
    "authorize.texto":
      "{origin} vol atendre, penjar, posar en espera, marcar i classificar les teves trucades i canviar el teu estat des de la seva pantalla, amb la teva sessió d'Hermes.",
    "authorize.alcance":
      "Només mentre tinguis la sessió d'Hermes oberta. Es talla en tancar la sessió.",
    "authorize.cancelar": "Cancel·lar",
    "authorize.permitir": "Permetre",
    "authorize.autorizando": "Autoritzant…",
    "authorize.listo":
      "Fet. Pots tornar a l'aplicació; aquesta pestanya es tanca.",
    "authorize.cancelado": "Cancel·lat. Pots tancar aquesta pestanya.",
    "authorize.sinVentana":
      "Aquesta pantalla s'ha d'obrir des de l'aplicació que sol·licita operar el teu PAD. Tanca aquesta pestanya i torna-ho a intentar des d'allà.",
    "authorize.errorInvalido":
      "La sol·licitud d'autorització no és vàlida o és incompleta. Tanca aquesta pestanya i torna-ho a intentar.",
    "authorize.errorNoPermitido":
      "Aquesta aplicació no està autoritzada per iniciar sessió amb aquesta clau. Demana a un administrador que revisi els dominis permesos.",
    "authorize.errorGenerico":
      "No s'ha pogut completar l'autorització. Torna-ho a intentar.",
  },
};
