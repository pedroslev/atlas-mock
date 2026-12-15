import type { ContenidoPagina } from "@/lib/docs/tipos";

// Listas de exclusión: listas de contactos que no deben ser contactados.
// ATLAS-1444: sin tipo de lista; canal y sentido por contacto; importar y quitar
// por archivo; "Dónde se usa".
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Listas de exclusión",
    resumen:
      "Cómo administrar los contactos que no deben ser contactados en tus campañas, ya sea por decisión propia o por registros oficiales de no-llame.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una lista de exclusión",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una lista de exclusión reúne teléfonos, WhatsApp o mails a los que no se debe contactar. Las listas no tienen tipo: todas funcionan igual, sean de un registro oficial o propias.",
          },
          {
            tipo: "p",
            texto:
              "Se asigna en «Proyectos» y en «Campañas»: una lista en cada uno. La campaña usa la del proyecto si no tiene una propia.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "El listado",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Nombre — Nombre de la lista. Al hacer click se abre su detalle.",
              "Descripción — Para qué se usa la lista.",
              "Contactos — Cantidad de contactos excluidos.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Arriba de la tabla hay un buscador, y los encabezados permiten ordenar y filtrar. El botón «Nueva lista» está arriba a la derecha. El menú de cada fila (los tres puntos) ofrece «Editar», «Duplicar», «Descargar» y «Eliminar» (en rojo, con confirmación).",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Crear y editar una lista",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Tocá «Nueva lista». Para editar una existente, tocá su nombre o «Editar».",
              "En «Datos de la lista», escribí el «Nombre» y, si querés, la «Descripción».",
              "Tocá «Crear lista» (o «Confirmar» si estás editando). «Cancelar» sale sin guardar.",
              "Cargá los contactos desde el detalle de la lista (ver la sección siguiente).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio y único. Ej: «Excluidos Cobranzas Q4». Es lo que vas a elegir después en el proyecto o la campaña.",
              "Descripción — Opcional. Se edita también desde el detalle.",
              "Duplicar — Abre el alta con los datos de la lista original y copia sus contactos con su canal y su sentido. La fecha y el usuario de alta son los de la copia.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En el detalle, la tarjeta «Dónde se usa» muestra los proyectos y las campañas que tienen la lista, con un enlace a cada uno. Las campañas que la heredan del proyecto llevan la marca «Heredada del proyecto». Si no está asignada a ninguno, dice que no excluye a nadie.",
          },
        ],
      },
      {
        id: "contactos",
        titulo: "Los contactos excluidos",
        bloques: [
          {
            tipo: "p",
            texto:
              "La tarjeta «Contactos excluidos» muestra cuántos hay y una tabla paginada, ordenada por fecha de alta (lo más nuevo primero). El buscador busca en toda la lista y el filtro (el embudo) permite filtrar por «Canal» y por «Sentido». Con el selector de columnas se enciende «Usuario de alta», que viene oculta.",
          },
          {
            tipo: "lista",
            items: [
              "Contacto — El número (solo dígitos) o el email (en minúsculas).",
              "Canal — «Llamada», «WhatsApp» o «Email».",
              "Sentido — «Saliente» (no se lo contacta desde Atlas), «Entrante» (cuando inicia una interacción, el workflow puede desviarla) o «Bidireccional» (las dos cosas).",
              "Fecha de alta y Usuario de alta — Cuándo y quién lo cargó. Los contactos cargados antes de que se registraran estos datos muestran «—».",
            ],
          },
          {
            tipo: "pasos",
            items: [
              "Tocá «Agregar contactos».",
              "Elegí el «Tipo de contacto»: «Número» o «Email».",
              "Para números, marcá los «Canales»: «Llamada», «WhatsApp» o los dos (por defecto, «Llamada»). Cada número se carga una vez por canal marcado. Para mails, el canal es «Email».",
              "Elegí el «Sentido» (por defecto, «Saliente»). Se aplica a todo lo cargado.",
              "En «Contactos», escribí o pegá uno por línea. Mientras escribís, debajo se ve cuántos son válidos y cuáles no, con su motivo.",
              "Tocá «Agregar {n}»: se cargan solo los válidos.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Validación — Los números quedan solo con dígitos (sin el + inicial, espacios, guiones ni paréntesis) y tienen que tener entre 8 y 15. Los mails tienen que tener formato texto@dominio, con un punto en el dominio (ana@mail.com). Cada línea se valida con el formato del tipo elegido.",
              "Líneas no válidas — Se marcan mientras se escribe (Línea, valor y motivo). Al agregar, lo válido se carga y lo que no queda en el cuadro para corregirlo. «Cerrar» se queda con lo agregado.",
              "Repetidos — Si el contacto ya está con ese canal, no se duplica. Si está con otro sentido, un aviso lista esos contactos con su sentido actual y elegís: dejarlos con el sentido nuevo o pasarlos a Bidireccional. El diálogo informa cuántos se agregaron, cuántos cambiaron de sentido y cuántos ya estaban.",
              "Editar — El lápiz de cada fila abre un diálogo con el canal, el sentido y el contacto cargados; el contacto se valida mientras se escribe. Si el resultado queda igual a otro contacto de la lista con ese canal, avisa «Ese contacto ya está en la lista.» y no guarda. Para achicar un sentido (de Bidireccional a Saliente), se edita el contacto, o se lo vuelve a cargar con el sentido nuevo y se elige dejarlo así.",
              "Quitar — La cruz roja de cada fila lo saca de la lista, sin pedir confirmación.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Agregar, Editar y Quitar quedan pendientes hasta tocar «Confirmar» arriba a la derecha. Salir antes muestra el aviso de cambios sin guardar.",
          },
        ],
      },
      {
        id: "archivo",
        titulo: "Importar y quitar por archivo",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Importar archivo» y, en el menú de los tres puntos, «Quitar por archivo» abren el mismo asistente de tres pasos. Se guardan en el momento, al terminar. Si hay cambios pendientes, antes pregunta: «Confirmar y seguir» los guarda y deja en el detalle; «Descartar y seguir» los descarta.",
          },
          {
            tipo: "pasos",
            items: [
              "Archivo — .txt (uno por línea), .csv, .xlsx o .xls (primera hoja). Con una sola columna se toma como Contacto, sin fila de títulos. Con varias, la primera fila lleva los títulos: se usan Contacto, Canal y Sentido, y el resto se ignora. Si el archivo no trae Canal o Sentido, se elige un valor para todo el archivo; el canal puede ser «Llamada y WhatsApp» (cada número queda una vez por canal). Antes de cargarlo, «Cómo tiene que ser el archivo» lo explica y «Descargar archivo de ejemplo» baja un .csv con los títulos.",
              "Limpieza (y Modo, al importar) — Reglas opcionales para números: reemplazar prefijos (solo al comienzo del número) y «Caracteres a quitar»: se escriben todos juntos (por ejemplo .#*), cada uno queda como una etiqueta que se puede borrar y un ejemplo muestra el efecto en un número. La lista recuerda las reglas de su última importación. Modo «Agregar» suma lo del archivo; si alguno ya estaba con otro sentido, la vista previa lo marca y elegís si queda con el sentido del archivo o pasa a Bidireccional; «Reemplazar la lista» deja la lista igual al archivo solo para las combinaciones de canal y sentido que trae, y a los que ya estaban les deja el sentido del archivo.",
              "Vista previa — Contadores que también filtran (Total, Válidos, Repetidos en el archivo y No válidos; al quitar, Están y No están en la lista en lugar de Válidos) y una tabla con el valor original, el valor después de limpiar y el estado. Lo no válido y lo repetido aparece primero. Si hay no válidos, un aviso dice que no se cargan y «Descargar no válidos» los baja con su motivo para corregirlos; el motivo también se ve al pasar el mouse por el estado.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Canal y Sentido en el archivo — Aceptan los nombres sin importar mayúsculas (llamada, WHATSAPP, Saliente…). Un valor que no se reconoce marca la fila como no válida.",
              "Reemplazar — Pide confirmación y avisa qué combinaciones de canal y sentido se van a vaciar de lo que no viene en el archivo.",
              "Quitar por archivo — Quita el contacto del canal indicado; el sentido no importa. Un número que está como Llamada y como WhatsApp, quitado de Llamada, sigue como WhatsApp.",
              "Al confirmar — Barra de progreso, cancelable: lo procesado hasta el momento queda guardado. El resultado muestra Agregados, Ya estaban, Actualizados (cambió el sentido), Quitados y No válidos, con descarga de los no válidos. Si se sumaron contactos de clientes en curso en campañas que usan la lista, muestra cuántos de esos clientes no se contactan por esos contactos y en cuántas campañas: mientras sigan en la lista, la campaña los saltea por ese contacto y sigue con los otros. Lo mismo se avisa en el listado al tocar «Confirmar». Si se quita un contacto de la lista y el cliente sigue en curso, la campaña lo vuelve a intentar.",
            ],
          },
        ],
      },
      {
        id: "masivas",
        titulo: "Descargar y quitar todos",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Descargar — En el menú de los tres puntos del detalle (y en el del listado). Baja un .csv con Contacto, Canal, Sentido, Fecha de alta y Usuario de alta, con los mismos títulos que la importación. Desde el detalle baja lo que se ve, con los cambios sin confirmar incluidos.",
              "Quitar todos — En el mismo menú, en rojo. Pide confirmación y se guarda en el momento.",
            ],
          },
        ],
      },
      {
        id: "como-se-aplica",
        titulo: "Cómo se aplica la lista",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Campañas — Una lista se asigna a un proyecto o a una campaña; la campaña usa la propia o, si no tiene, la del proyecto.",
              "Salientes — La campaña no intenta un contacto que está en su lista como Saliente o Bidireccional, en el mismo canal: lo saltea y sigue con los otros contactos del cliente. El cliente sigue en curso. Si se quita el contacto de la lista y el cliente sigue en curso, la campaña lo vuelve a intentar.",
              "Cargar en campaña — Los clientes se cargan igual. El resumen avisa cuántos contactos no se van a contactar mientras estén en la lista.",
              "Al guardar cambios — Si se suman contactos de clientes en curso, se avisa cuántos de esos clientes no se van a contactar por esos contactos y en cuántas campañas.",
              "Entrantes — En los flujos de llamada, la Derivación a una campaña con lista suma la salida «En lista de exclusión», obligatoria. No se puede conectar a una Derivación a la misma campaña.",
              "Hermes — Nueva interacción no deja llamar ni escribir a un contacto que está en la lista de la campaña elegida, en el canal de la cuenta.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Exclusion lists",
    resumen:
      "How to manage the contacts that must not be reached in your campaigns, whether by your own decision or because of official do-not-call registries.",
    secciones: [
      {
        id: "que-es",
        titulo: "What an exclusion list is",
        bloques: [
          {
            tipo: "p",
            texto:
              "An exclusion list gathers phones, WhatsApp numbers or emails that must not be contacted. Lists have no type: they all work the same, whether they come from an official registry or are your own.",
          },
          {
            tipo: "p",
            texto:
              "It is assigned in «Projects» and «Campaigns»: one list in each. A campaign uses the project's list if it has none of its own.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "The list",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Name — Name of the list. Click it to open its detail.",
              "Description — What the list is for.",
              "Contacts — Number of excluded contacts.",
            ],
          },
          {
            tipo: "p",
            texto:
              "There is a search box above the table, and the headers let you sort and filter. The «New list» button is at the top right. Each row's menu offers «Edit», «Duplicate», «Download» and «Delete» (in red, with confirmation).",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Creating and editing a list",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Click «New list». To edit an existing one, click its name or «Edit».",
              "In «List details», type the «Name» and, optionally, the «Description».",
              "Click «Create list» (or «Confirm» if you are editing). «Cancel» leaves without saving.",
              "Load the contacts from the list's detail (see the next section).",
            ],
          },
          {
            tipo: "p",
            texto:
              "In the detail, the «Where it is used» card lists the projects and campaigns that have the list, with a link to each. Campaigns that inherit it from the project are marked «Inherited from the project».",
          },
        ],
      },
      {
        id: "contactos",
        titulo: "Excluded contacts",
        bloques: [
          {
            tipo: "p",
            texto:
              "The «Excluded contacts» card shows a paginated table sorted by date added. Search looks through the whole list, and the filter lets you filter by «Channel» and «Direction». «Added by» is hidden and can be turned on from the column selector.",
          },
          {
            tipo: "lista",
            items: [
              "Add contacts — One per line, with a Channel and a Direction for all of them. Invalid lines stay in the box to fix. If a contact is already there with another direction, you choose whether it keeps the new direction or becomes Bidirectional.",
              "Edit — Opens the same dialog with the contact loaded. If it ends up equal to another contact with that channel, it says «That contact is already in the list.» and does not save.",
              "Remove — The red cross removes it, without confirmation.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Adding, editing and removing stay pending until you click «Confirm». Import, Remove from file and Remove all are saved right away.",
          },
        ],
      },
      {
        id: "archivo",
        titulo: "Import and remove from a file",
        bloques: [
          {
            tipo: "p",
            texto:
              "A three-step wizard: File, Cleanup (and Mode, when importing), Preview. «Add» mode lets you choose, in the preview, how contacts already on the list with another direction end up; «Replace the list» leaves the list equal to the file for the channel and direction combinations it contains. Processing shows a cancellable progress bar and a result summary.",
          },
        ],
      },
      {
        id: "como-se-aplica",
        titulo: "How the list is applied",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Campaigns — A list is assigned to a project or a campaign; the campaign uses its own or, if it has none, the project's.",
              "Outbound — The campaign does not try a contact that is in its list as Outbound or Both ways, on the same channel: it skips it and goes on with the customer's other contacts. The customer stays in progress. If the contact is removed from the list and the customer is still in progress, the campaign tries it again.",
              "Load into campaign — Customers are loaded anyway. The summary says how many contacts will not be contacted while they are in the list.",
              "On save — If contacts of customers in progress are added, it says how many of those customers will not be contacted through those contacts and in how many campaigns.",
              "Inbound — In call flows, a Route to a campaign with a list adds the required «In exclusion list» exit. It cannot be connected to a Route to the same campaign.",
              "Hermes — New interaction does not let you call or write to a contact that is in the chosen campaign's list, on the account's channel.",
            ],
          },
        ],
      },
    ],
  },
};
