import type { NamespaceDict } from "@/lib/i18n/dict/types";

// Estados auxiliares: catálogo de estados de no-atención (pausa, capacitación,
// reunión…). El rótulo de sección sale de `common.nav.estadosAuxiliares`.
export const estados: NamespaceDict = {
  es: {
    descripcion:
      "Definí los estados que un asesor puede seleccionar cuando no está atendiendo, como pausa, capacitación o reunión.",

    crear: "Crear estado auxiliar",
    crearEstado: "Crear estado",

    "col.estado": "Estado",
    "col.color": "Color",
    "col.icono": "Ícono",

    "dialogo.editar": "Editar {nombre}",
    "dialogo.nuevo": "Nuevo estado auxiliar",
    "dialogo.descripcion":
      "Nombre, color e ícono con los que el asesor ve este estado en su pantalla de trabajo.",
    "dialogo.placeholderNombre": "Ej: Capacitación",
    "dialogo.iconoAria": "Ícono del estado auxiliar",
    "col.productivo": "Productivo",
    "productivo.si": "Sí",
    "productivo.no": "No",
    "col.admiteTransferencias": "Admite transferencias",
    "dialogo.admiteTransferencias": "Admite transferencias y conferencias",
    "dialogo.admiteTransferenciasAyuda":
      "Otro asesor puede transferirle una interacción o agregarlo como participante mientras está en este estado. El sistema sigue sin derivarle interacciones.",
    "dialogo.productivo": "Estado productivo",
    "dialogo.productivoAyuda":
      "Marcalo si la persona sigue trabajando mientras está en este estado, por ejemplo en una capacitación o atendiendo desde otra herramienta. Qué pasa si bloquea la computadora en un estado productivo se define en cada grupo, en «Grupos y roles».",
  },
  en: {
    descripcion:
      "Define the states an agent can select while not handling interactions, such as break, training or meeting.",

    crear: "Create auxiliary state",
    crearEstado: "Create state",

    "col.estado": "State",
    "col.color": "Color",
    "col.icono": "Icon",

    "dialogo.editar": "Edit {nombre}",
    "dialogo.nuevo": "New auxiliary state",
    "dialogo.descripcion":
      "Name, color and icon the agent sees for this state on their work screen.",
    "dialogo.placeholderNombre": "E.g.: Training",
    "dialogo.iconoAria": "Auxiliary state icon",
    "col.productivo": "Productive",
    "productivo.si": "Yes",
    "productivo.no": "No",
    "col.admiteTransferencias": "Accepts transfers",
    "dialogo.admiteTransferencias": "Accepts transfers and conferences",
    "dialogo.admiteTransferenciasAyuda":
      "Another agent can transfer an interaction to them or add them as a participant while they are in this state. The system still does not route interactions to them.",
    "dialogo.productivo": "Productive state",
    "dialogo.productivoAyuda":
      "Check it if the person keeps working while in this state, for example in a training session or handling customers from another tool. What happens if they lock the computer in a productive state is set per group, in “Groups and roles”.",
  },
  pt: {
    descripcion:
      "Defina os estados que um atendente pode selecionar quando não está em atendimento, como pausa, treinamento ou reunião.",

    crear: "Criar estado auxiliar",
    crearEstado: "Criar estado",

    "col.estado": "Estado",
    "col.color": "Cor",
    "col.icono": "Ícone",

    "dialogo.editar": "Editar {nombre}",
    "dialogo.nuevo": "Novo estado auxiliar",
    "dialogo.descripcion":
      "Nome, cor e ícone com que o atendente vê este estado na tela de trabalho.",
    "dialogo.placeholderNombre": "Ex.: Treinamento",
    "dialogo.iconoAria": "Ícone do estado auxiliar",
    "col.productivo": "Produtivo",
    "productivo.si": "Sim",
    "productivo.no": "Não",
    "col.admiteTransferencias": "Aceita transferências",
    "dialogo.admiteTransferencias": "Aceita transferências e conferências",
    "dialogo.admiteTransferenciasAyuda":
      "Outro agente pode transferir uma interação ou adicioná-lo como participante enquanto estiver neste estado. O sistema continua sem encaminhar interações.",
    "dialogo.productivo": "Estado produtivo",
    "dialogo.productivoAyuda":
      "Marque se a pessoa continua trabalhando enquanto está neste estado, por exemplo em um treinamento ou atendendo por outra ferramenta. O que acontece se ela bloquear o computador em um estado produtivo é definido em cada grupo, em «Grupos e funções».",
  },
  ca: {
    descripcion:
      "Defineix els estats que un agent pot seleccionar quan no està atenent, com ara pausa, formació o reunió.",

    crear: "Crea un estat auxiliar",
    crearEstado: "Crea l'estat",

    "col.estado": "Estat",
    "col.color": "Color",
    "col.icono": "Icona",

    "dialogo.editar": "Edita {nombre}",
    "dialogo.nuevo": "Nou estat auxiliar",
    "dialogo.descripcion":
      "Nom, color i icona amb què l'agent veu aquest estat a la seva pantalla de treball.",
    "dialogo.placeholderNombre": "Ex.: Formació",
    "dialogo.iconoAria": "Icona de l'estat auxiliar",
    "col.productivo": "Productiu",
    "productivo.si": "Sí",
    "productivo.no": "No",
    "col.admiteTransferencias": "Admet transferències",
    "dialogo.admiteTransferencias": "Admet transferències i conferències",
    "dialogo.admiteTransferenciasAyuda":
      "Un altre agent pot transferir-li una interacció o afegir-lo com a participant mentre és en aquest estat. El sistema continua sense derivar-li interaccions.",
    "dialogo.productivo": "Estat productiu",
    "dialogo.productivoAyuda":
      "Marca'l si la persona continua treballant mentre és en aquest estat, per exemple en una formació o atenent des d'una altra eina. Què passa si bloqueja l'ordinador en un estat productiu es defineix a cada grup, a «Grups i rols».",
  },
};
