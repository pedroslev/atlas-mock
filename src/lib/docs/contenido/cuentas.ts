import type { ContenidoPagina } from "@/lib/docs/tipos";

// Cuentas: tipos de cuenta, listado, alta/edición, capacidad del asesor en chat,
// uso de la línea en telefonía y flujo de la cuenta.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Cuentas",
    resumen:
      "Las cuentas son los canales por los que entran y salen las interacciones: telefonía, chat, videollamada, webcall y email. Acá se crean, se editan y se define cómo se atiende cada una.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una cuenta y para qué sirve",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una cuenta es un canal de contacto de tu empresa. Por ejemplo, la línea telefónica de cobranzas o el chat de la web de soporte. Cada interacción entra (o sale) por una cuenta, y la cuenta define cómo se la atiende.",
          },
          {
            tipo: "p",
            texto:
              "Se relaciona con otras secciones de Olimpo:\n• Flujos: cada cuenta que recibe interacciones elige un flujo publicado de su canal, que decide cómo se atiende y a qué campaña se deriva.\n• Números telefónicos: en las cuentas de telefonía, los números que podés elegir son los que tu empresa tiene disponibles.",
          },
          {
            tipo: "p",
            texto:
              "Depende de que existan campañas (para derivar las interacciones) y, en telefonía, de que haya números cargados para tu empresa.",
          },
        ],
      },
      {
        id: "tipos-de-cuenta",
        titulo: "Tipos de cuenta",
        bloques: [
          {
            tipo: "p",
            texto:
              "El tipo se elige al crear la cuenta y después no se puede cambiar. Son cinco y cada uno pide cosas distintas:",
          },
          {
            tipo: "lista",
            items: [
              "Telefonía SIP — La línea telefónica de siempre, con un número al que llaman tus clientes. Pide definir el «Uso de la línea» (si recibe llamadas, si las origina o ambas), qué número ve el destinatario y el número. Una llamada ocupa al asesor completo. Pide «Flujo» solo si la línea recibe llamadas.",
              "Chat — Conversación de texto. Pide la «Capacidad del asesor»: cuántos chats a la vez atiende cada asesor y qué parte de su capacidad reserva la cuenta. No tiene línea ni uso. Siempre pide «Flujo», porque el cliente es quien inicia el chat.",
              "Videollamada — No tiene línea, uso ni capacidad: ocupa al asesor completo, igual que una llamada. Siempre pide «Flujo». Con «Chat durante la llamada» activado, además del video, el cliente y el asesor se escriben y se mandan archivos durante la videollamada; apagado (por defecto), es solo video y audio.",
              "Webcall (llamada web) — Llamada de voz desde la web, sin línea telefónica. Tampoco tiene línea, uso ni capacidad, y ocupa al asesor completo. Siempre pide «Flujo». Con «Chat durante la llamada» activado, además del audio, el cliente y el asesor se escriben y se mandan archivos en la misma pantalla de la llamada; apagado (por defecto), es solo audio.",
              "Email — La casilla de tu empresa (por ejemplo soporte@tuempresa.com): usuario más uno de tus dominios de email (Configuración → Dominios de email). Pide el nombre del remitente, la firma (con formato, links e imágenes, o el HTML de tu firma) y la «Capacidad del asesor», como el chat. Muestra la dirección de entrada a la que reenviás todos los mails de tu casilla. Siempre pide «Flujo» de canal email. Desde una campaña que la tiene como cuenta saliente manual, el asesor escribe mails nuevos.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Cada asesor tiene 100 de capacidad. Una llamada, una videollamada o una webcall ocupan los 100: mientras el asesor está en una, no recibe un chat, y al revés. Solo el chat y el email reparten esa capacidad entre varias interacciones.",
          },
          {
            tipo: "p",
            texto:
              "En los flujos de chat, videollamada y webcall, los mensajes son siempre de texto: «Reproducir» pasa a llamarse «Enviar mensaje» y «Capturar dígitos» pasa a ser «Capturar texto». En los flujos de email, «Reproducir» es «Responder email» y no hay «Capturar». El detalle está en «Flujos».",
          },
        ],
      },
      {
        id: "dominios-email",
        titulo: "Dominios de email",
        bloques: [
          {
            tipo: "p",
            texto:
              "Las cuentas de email envían siempre con un dominio de tu empresa. Se cargan en Configuración → «Dominios de email» y lo hacés vos, sin pedirle nada a Mitrol.",
          },
          {
            tipo: "lista",
            items: [
              "Agregá el dominio (por ejemplo tuempresa.com). Aparece «Pendiente» con los registros DNS a cargar: tres de firma (DKIM) y, si tu dominio no tiene, uno de política (DMARC).",
              "Pedile a quien administra el DNS de tu dominio que cargue esos registros. La plataforma los verifica sola; con «Verificar ahora» lo hace en el momento. Con todos encontrados, el dominio queda «Verificado».",
              "Creá la cuenta de email con ese dominio y configurá en tu casilla un reenvío de todos los mails a la dirección de entrada de la cuenta. Si usás Gmail, la cuenta te muestra un botón para confirmar el reenvío, con la casilla que lo pide si Gmail la indica; en Microsoft 365, el administrador tiene que permitir el reenvío a direcciones externas.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Una cuenta no envía mails hasta que su dominio está «Verificado». Si se quita un registro del DNS, el dominio pasa a «Con error» y sus cuentas dejan de enviar. Un dominio con cuentas no se puede eliminar.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "El listado",
        bloques: [
          {
            tipo: "p",
            texto:
              "La pantalla «Cuentas» muestra una tabla con todas las cuentas de telefonía, chat, videollamada, webcall y email. WhatsApp y SMS no se administran desde acá.",
          },
          { tipo: "sub", texto: "Columnas" },
          {
            tipo: "lista",
            items: [
              "Nombre — El nombre de la cuenta, con el ícono de su tipo. Es un link que abre la cuenta para editarla.",
              "Tipo — «Telefonía SIP», «Chat», «Videollamada», «Webcall (llamada web)» o «Email».",
              "Línea — El número de la línea en telefonía. En email, la dirección de la casilla. En las demás cuentas muestra el nombre de la cuenta; si no hay dato aparece «—».",
              "Uso — Solo telefonía: «Recibe llamadas», «Origina llamadas» o «Recibe y origina». En el resto aparece «—».",
            ],
          },
          { tipo: "sub", texto: "Búsqueda y acciones" },
          {
            tipo: "lista",
            items: [
              "Buscador — El campo «Buscar» arriba de la tabla filtra las cuentas por lo que escribas.",
              "Orden y filtros — La tabla permite ordenar y filtrar por columna. Todas las filas se ven en una sola lista, que se desplaza dentro de la pantalla: no hay páginas.",
              "«Editar» — Está en el menú de tres puntos de cada fila. Abre la cuenta.",
              "«Copiar widget» — En el menú de la fila de las cuentas de chat, videollamada y webcall. Abre un diálogo para elegir la clave pública, ajustar textos, fotos, colores y posición con vista previa, y copiar el script que se pega en el sitio web. No guarda nada en Olimpo.",
              "«Eliminar» — También en el menú de la fila, en rojo. Pide confirmación («¿Confirmás la eliminación?»).",
              "«Nueva cuenta» — Botón arriba a la derecha. Abre el alta.",
            ],
          },
          {
            tipo: "p",
            texto: "El listado no tiene acciones masivas: las acciones se hacen cuenta por cuenta.",
          },
        ],
      },
      {
        id: "crear-y-editar",
        titulo: "Crear y editar una cuenta",
        bloques: [
          {
            tipo: "p",
            texto:
              "El alta y la edición usan la misma pantalla: los datos de la cuenta y, si la cuenta recibe interacciones, el «Flujo» que la atiende. El flujo no se arma acá: se arma en «Flujos» y la cuenta elige uno.",
          },
          { tipo: "sub", texto: "Cómo crear una cuenta" },
          {
            tipo: "pasos",
            items: [
              "En «Cuentas», tocá «Nueva cuenta».",
              "Escribí el «Nombre» y, si querés, la «Descripción».",
              "Elegí el «Tipo» de cuenta. Mirá bien esta elección: después no se puede cambiar.",
              "Completá lo que pide el tipo: «Capacidad del asesor» en chat, «Uso de la línea» en telefonía y, en webcall y videollamada, si suman «Chat durante la llamada».",
              "Si la cuenta recibe interacciones, elegí el «Flujo». Es obligatorio: sin flujo, «Crear cuenta» no se habilita.",
              "Tocá «Crear cuenta».",
            ],
          },
          { tipo: "sub", texto: "Cómo editar una cuenta" },
          {
            tipo: "pasos",
            items: [
              "En el listado, tocá el nombre de la cuenta, o abrí el menú de la fila y elegí «Editar».",
              "Cambiá lo que necesites, incluido el «Flujo».",
              "Tocá «Confirmar» para guardar, o «Cancelar» para volver sin guardar.",
            ],
          },
          { tipo: "sub", texto: "Datos de la cuenta" },
          {
            tipo: "lista",
            items: [
              "Nombre — Cómo se llama la cuenta en Olimpo. En el alta, el ejemplo es «Ej: Línea Cobranzas AR». Poné un nombre que se entienda a simple vista, porque es el que ves en el listado.",
              "Tipo — «Telefonía SIP», «Chat», «Videollamada», «Webcall (llamada web)» o «Email». Por defecto el alta arranca en «Telefonía SIP». Se elige solo al crear; al editar aparece bloqueado.",
              "Descripción — Texto libre para recordar para qué se usa la cuenta («Para qué se usa esta cuenta»). Opcional en la práctica: la pantalla no lo exige.",
            ],
          },
        ],
      },
      {
        id: "capacidad-chat",
        titulo: "Capacidad del asesor (cuentas de chat y email)",
        bloques: [
          {
            tipo: "p",
            texto:
              "Aparece en cuentas de chat y de email. Define cuántos chats (o mails) de esta cuenta atiende a la vez un asesor y qué parte de su capacidad reserva la cuenta. Sirve para repartir a un mismo asesor entre varias cuentas sin que una le coma el lugar a la otra.",
          },
          {
            tipo: "p",
            texto:
              "Cada asesor tiene 100 de capacidad. Cada chat ocupa el cupo dividido la cantidad de chats simultáneos, redondeado hacia abajo. Por ejemplo, con 3 chats y un cupo de 60%, cada chat ocupa el 20%.",
          },
          {
            tipo: "lista",
            items: [
              "Limitar los chats simultáneos por asesor — Casilla. Por defecto está apagada en una cuenta nueva. Apagada: no se reserva capacidad y cada chat ocupa el 10%, o sea hasta 10 chats a la vez por asesor. Encendida: aparecen los dos campos siguientes.",
              "Chats simultáneos por asesor — Cuántos chats de esta cuenta atiende un asesor a la vez. Número entero, mínimo 1. Por defecto 3.",
              "Capacidad que reserva (%) — Qué porcentaje de la capacidad del asesor reserva la cuenta. Número entero entre 1 y 100. Por defecto 60%, o lo que quede libre si otras cuentas de chat ya reservaron.",
            ],
          },
          { tipo: "sub", texto: "Validaciones" },
          {
            tipo: "lista",
            items: [
              "Los dos campos deben tener números mayores a 0; si no, aparece «Completá los dos campos con números mayores a 0.»",
              "Entre todas las cuentas de chat no se puede reservar más del 100%. Si te pasás, aparece «Entre todas las cuentas se reservaría más del 100% de la capacidad del asesor.»",
              "No puede haber más chats simultáneos que el cupo. Si pasa, aparece «No pueden ser más chats simultáneos que el cupo.» Esto es porque cada chat necesita al menos 1 de capacidad.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Mientras los datos son válidos, la pantalla te explica el resultado en una frase, por ejemplo cuántos chats atiende el asesor y qué porcentaje ocupa cada uno.",
          },
        ],
      },
      {
        id: "uso-de-linea",
        titulo: "Uso de la línea (cuentas de telefonía)",
        bloques: [
          {
            tipo: "p",
            texto:
              "Solo aparece en cuentas de telefonía. Se completa en orden, de arriba hacia abajo, porque lo que se puede elegir depende de lo anterior y de lo que permitan los proveedores. Los números se ofrecen recién al final.",
          },
          { tipo: "sub", texto: "Paso 1. «¿Para qué se usa esta línea?»" },
          {
            tipo: "lista",
            items: [
              "Recibe llamadas — Las llamadas entran por la cuenta y se derivan a una campaña.",
              "Origina llamadas — Se usa para llamar desde las campañas.",
              "Recibe y origina — La misma línea recibe y también llama.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Hasta que no elijas uno no se ofrece ningún número («Elegí primero para qué se va a usar la línea»). Y si la línea solo origina, no se pide «Flujo»: el flujo decide a dónde va cada llamada que entra, y esta línea no recibe.",
          },
          { tipo: "sub", texto: "Paso 2. «¿Qué ve el destinatario cuando llamás?»" },
          {
            tipo: "p",
            texto:
              "Aparece solo si la línea origina llamadas («Origina llamadas» o «Recibe y origina»). Son tres opciones; la primera cambia según el uso.",
          },
          {
            tipo: "lista",
            items: [
              "Número visible — Con «Recibe y origina»: sale el mismo número por el que entran las llamadas, así el destinatario puede devolver el llamado y entra por esta cuenta. Queda elegida por defecto. Con «Origina llamadas»: se muestra un número del listado de disponibles, también elegido por defecto.",
              "Número aleatorio — La llamada sale con un número aleatorio del país del destinatario: si llamás a Argentina, sale con un número de Argentina. No elegís número.",
              "Número oculto — La llamada sale sin mostrar ningún número. No elegís número.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Número aleatorio» y «Número oculto» pueden aparecer deshabilitadas, con el motivo escrito en la propia opción: porque ningún proveedor lo permite, o porque no hay tarifas cargadas para elegir por dónde sale la llamada. Las opciones se habilitan según lo que permitan los proveedores.",
          },
          { tipo: "sub", texto: "Paso 3. «Elegí el número»" },
          {
            tipo: "lista",
            items: [
              "Número por el que entran las llamadas — Aparece si la línea recibe llamadas. Si además es «Recibe y origina» con «Número visible», el rótulo es «Número por el que entran y salen las llamadas».",
              "Número que se muestra al llamar — Aparece solo si la línea origina y elegiste «Número visible» (con «Origina llamadas»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Solo se listan las líneas disponibles y todavía no asignadas a otra cuenta, y que sirven para el uso elegido. Si necesitás un número propio, pedile al administrador de Mitrol que lo dé de alta: cuando esté cargado aparece en el listado.",
          },
          {
            tipo: "nota",
            texto:
              "Si alguien más tomó el número entre que abriste la lista y lo elegiste, la selección se descarta y tenés que elegir de nuevo sobre la lista actualizada.",
          },
        ],
      },
      {
        id: "flujo",
        titulo: "El flujo de la cuenta",
        bloques: [
          {
            tipo: "p",
            texto:
              "La tarjeta «Flujo» elige qué flujo del catálogo atiende cada interacción que entra por la cuenta. Una cuenta tiene un solo flujo; un mismo flujo puede estar en varias cuentas.",
          },
          {
            tipo: "p",
            texto:
              "Opciones:\n• Selector — Lista solo los flujos del canal de la cuenta que tienen una versión publicada. Si no hay ninguno, dice «No hay flujos publicados de este canal».\n• Ojo — Abre el flujo elegido en otra pestaña, con la versión publicada en solo lectura.\n• «Crear flujo» — Abre el alta de flujo en otra pestaña, con el canal de la cuenta ya elegido, para no perder lo que cargaste. Cuando lo publicás, aparece solo en el selector al volver.",
          },
          {
            tipo: "p",
            texto:
              "Cuándo se pide: siempre en chat, videollamada y webcall; en telefonía, solo si la línea «Recibe llamadas» o «Recibe y origina». Si cambiás el tipo de cuenta en el alta, el flujo elegido se descarta si no es del canal nuevo.\nCambiar el flujo de una cuenta existente avisa antes de guardar: «Las llamadas nuevas van a usar <flujo> desde que guardes». Las que están en curso terminan con el anterior.",
          },
          {
            tipo: "p",
            texto:
              "Cómo se arma un flujo, sus versiones y borradores, y cómo funciona cada macroestado está explicado en la documentación «Flujos».",
          },
        ],
      },
      {
        id: "reglas",
        titulo: "Reglas y relaciones",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Tipo fijo — Una vez creada, la cuenta no cambia de tipo. Si te equivocaste, hay que crear otra cuenta.",
              "Números — Un número libre que elegís queda ocupado y deja de ofrecerse a otros. ",
              "Capacidad en chat — El cupo de todas las cuentas de chat suma como máximo 100%. Al crear o editar una, el máximo que podés reservar es lo que dejaron libre las demás.",
              "Flujos — La cuenta elige un flujo publicado de su canal. Publicar una versión nueva de ese flujo cambia lo que atiende la cuenta.",
              "Eliminar — Quita la cuenta. Antes te pide confirmación, porque no se puede deshacer.",
            ],
          },
        ],
      },
      {
        id: "consejos",
        titulo: "Consejos y errores comunes",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Elegí el tipo con cuidado: no se puede cambiar después.",
              "En telefonía, ¿no ves «Flujo»? Revisá el «Uso de la línea»: aparece cuando recibe llamadas. Si todavía no elegiste ningún uso, tampoco aparece.",
              "En chat, si aparece un error rojo en «Capacidad del asesor», revisá que los chats simultáneos no superen el cupo y que, sumando las demás cuentas de chat, no pases el 100%.",
              "¿No ves el número que querés? Solo se listan los libres y compatibles con el uso elegido. Pedile el alta al administrador de Mitrol.",
              "Usá la «Descripción» para anotar qué campañas o equipos usan la cuenta: ayuda a quien la edite después.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Accounts",
    resumen:
      "Accounts are the channels interactions come in and go out through: telephony, chat, video call, webcall and email. Here you create and edit them and define how each one is handled.",
    secciones: [
      {
        id: "que-es",
        titulo: "What an account is and what it is for",
        bloques: [
          {
            tipo: "p",
            texto:
              "An account is a contact channel of your company. For example, the collections phone line or the support chat on the website. Every interaction comes in (or goes out) through an account, and the account defines how it is handled.",
          },
          {
            tipo: "p",
            texto:
              "It relates to other sections of Olimpo:\n• Flows: each account that receives interactions picks a published flow of its channel, which decides how it is handled and which campaign it is routed to.\n• Phone numbers: in telephony accounts, the numbers you can choose are the ones your company has available.",
          },
          {
            tipo: "p",
            texto:
              "It depends on campaigns existing (to route the interactions to) and, in telephony, on numbers being loaded for your company.",
          },
        ],
      },
      {
        id: "tipos-de-cuenta",
        titulo: "Account types",
        bloques: [
          {
            tipo: "p",
            texto:
              "The type is chosen when the account is created and cannot be changed afterwards. There are five, and each asks for different things:",
          },
          {
            tipo: "lista",
            items: [
              "SIP telephony — The usual phone line, with a number your customers call. It asks you to define the «Line usage» (whether it receives calls, places them, or both), what the other party sees, and the number. A call takes up the whole agent. It asks for a «Flow» only if the line receives calls.",
              "Chat — Text conversation. It asks for the «Agent capacity»: how many chats at once each agent handles and what share of their capacity the account reserves. It has no line or usage. It always asks for a «Flow».",
              "Video call — It has no line, usage or capacity: it takes up the whole agent, like a call. It always asks for a «Flow». With «Chat during the call» on, besides video the customer and the agent message each other and send files during the video call; off (the default), it is video and audio only.",
              "Webcall (web call) — Voice call from the web, with no phone line. It also has no line, usage or capacity, and takes up the whole agent. It always asks for a «Flow». With «Chat during the call» on, besides audio the customer and the agent message each other and send files on the same call screen; off (the default), it is audio only.",
              "Email — Your company mailbox (for example support@yourcompany.com): a user plus one of your email domains (Settings → Email domains). It asks for the sender name, the signature (with formatting, links and images, or your signature HTML) and the «Agent capacity», like chat. It shows the inbound address you forward all the mails of your mailbox to. It always asks for an email «Flow». From a campaign that has it as a manual outbound account, the agent writes new mails.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Each agent has 100 capacity. A call, a video call or a webcall takes all 100: while the agent is in one, they do not receive a chat, and the other way around. Only chat and email split that capacity across several interactions.",
          },
          {
            tipo: "p",
            texto:
              "In chat, video call and webcall flows, messages are always text: «Play» becomes «Send message» and «Collect digits» becomes «Collect text». In email flows, «Play» is «Reply email» and there is no «Collect». The details are in «Flows».",
          },
        ],
      },
      {
        id: "dominios-email",
        titulo: "Email domains",
        bloques: [
          {
            tipo: "p",
            texto:
              "Email accounts always send with one of your company domains. They are added in Settings → «Email domains», and you do it yourself, without asking Mitrol.",
          },
          {
            tipo: "lista",
            items: [
              "Add the domain (for example yourcompany.com). It shows «Pending» with the DNS records to add: three signature records (DKIM) and, if your domain has none, a policy record (DMARC).",
              "Ask whoever manages your domain DNS to add those records. The platform checks them on its own; «Verify now» checks right away. With all of them found, the domain becomes «Verified».",
              "Create the email account with that domain and set up in your mailbox a forward of all mails to the account inbound address. If you use Gmail, the account shows a button to confirm the forwarding, with the mailbox that asks for it if Gmail gives it; in Microsoft 365, the administrator has to allow forwarding to external addresses.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "An account does not send mails until its domain is «Verified». If a record is removed from the DNS, the domain becomes «Error» and its accounts stop sending. A domain with accounts cannot be deleted.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "The list",
        bloques: [
          {
            tipo: "p",
            texto:
              "The «Accounts» screen shows a table with all the telephony, chat, video call, webcall and email accounts. WhatsApp and SMS are not managed from here.",
          },
          { tipo: "sub", texto: "Columns" },
          {
            tipo: "lista",
            items: [
              "Name — The account name, with the icon of its type. It is a link that opens the account for editing.",
              "Type — «SIP telephony», «Chat», «Video call», «Webcall (web call)» or «Email».",
              "Line — The line number in telephony. In email, the mailbox address. In the other accounts it shows the account name; if there is no data it shows «—».",
              "Usage — Telephony only: «Receives calls», «Places calls» or «Receives and places». Everywhere else it shows «—».",
            ],
          },
          { tipo: "sub", texto: "Search and actions" },
          {
            tipo: "lista",
            items: [
              "Search box — The «Search» field above the table filters accounts by what you type.",
              "Sorting and filters — The table lets you sort and filter by column. All rows show in a single list that scrolls inside the screen: there are no pages.",
              "«Edit» — In the three-dot menu of each row. It opens the account.",
              "«Delete» — Also in the row menu, in red. It asks for confirmation («Confirm deletion?»).",
              "«New account» — Button at the top right. It opens the creation form.",
            ],
          },
          {
            tipo: "p",
            texto: "The list has no bulk actions: actions are done account by account.",
          },
        ],
      },
      {
        id: "crear-y-editar",
        titulo: "Creating and editing an account",
        bloques: [
          {
            tipo: "p",
            texto:
              "Creating and editing use the same screen: the account data and, if the account receives interactions, the «Flow» that handles it. The flow is not built here: it is built in «Flows» and the account picks one.",
          },
          { tipo: "sub", texto: "How to create an account" },
          {
            tipo: "pasos",
            items: [
              "In «Accounts», click «New account».",
              "Write the «Name» and, if you want, the «Description».",
              "Choose the account «Type». Think it through: it cannot be changed afterwards.",
              "Fill in what the type asks for: «Agent capacity» in chat, «Line usage» in telephony and, in webcall and video call, whether they add «Chat during the call».",
              "If the account receives interactions, pick the «Flow». It is required: without a flow, «Create account» is not enabled.",
              "Click «Create account».",
            ],
          },
          { tipo: "sub", texto: "How to edit an account" },
          {
            tipo: "pasos",
            items: [
              "In the list, click the account name, or open the row menu and choose «Edit».",
              "Change what you need, including the «Flow».",
              "Click «Confirm» to save, or «Cancel» to go back without saving.",
            ],
          },
          { tipo: "sub", texto: "Account data" },
          {
            tipo: "lista",
            items: [
              "Name — What the account is called in Olimpo. When creating, the example is «E.g. Collections Line AR». Use a name that is clear at a glance, since it is what you see in the list.",
              "Type — «SIP telephony», «Chat», «Video call», «Webcall (web call)» or «Email». By default the creation form starts on «SIP telephony». It is chosen only on creation; when editing it appears locked.",
              "Description — Free text to remember what the account is used for («What this account is used for»). In practice optional: the screen does not require it.",
            ],
          },
        ],
      },
      {
        id: "capacidad-chat",
        titulo: "Agent capacity (chat and email accounts)",
        bloques: [
          {
            tipo: "p",
            texto:
              "It appears in chat and email accounts. It defines how many chats (or mails) of this account an agent handles at once and what share of their capacity the account reserves. It lets you split one agent across several accounts without one taking the other's room.",
          },
          {
            tipo: "p",
            texto:
              "Each agent has 100 capacity. Each chat takes the quota divided by the number of simultaneous chats, rounded down. For example, with 3 chats and a 60% quota, each chat takes 20%.",
          },
          {
            tipo: "lista",
            items: [
              "Limit simultaneous chats per agent — Checkbox. By default it is off in a new account. Off: no capacity is reserved and each chat takes 10%, that is, up to 10 chats at once per agent. On: the next two fields appear.",
              "Simultaneous chats per agent — How many chats of this account an agent handles at once. Whole number, minimum 1. Default 3.",
              "Capacity reserved (%) — What percentage of the agent's capacity the account reserves. Whole number between 1 and 100. Default 60%, or whatever is left if other chat accounts already reserved some.",
            ],
          },
          { tipo: "sub", texto: "Validations" },
          {
            tipo: "lista",
            items: [
              "Both fields must have numbers greater than 0; otherwise you see «Fill in both fields with numbers greater than 0.»",
              "Across all chat accounts you cannot reserve more than 100%. If you go over, you see «Across all accounts, more than 100% of the agent's capacity would be reserved.»",
              "There cannot be more simultaneous chats than the quota. If so, you see «Simultaneous chats cannot exceed the quota.» This is because each chat needs at least 1 of capacity.",
            ],
          },
          {
            tipo: "p",
            texto:
              "While the data is valid, the screen explains the result in one sentence, for example how many chats the agent handles and what percentage each one takes.",
          },
        ],
      },
      {
        id: "uso-de-linea",
        titulo: "Line usage (telephony accounts)",
        bloques: [
          {
            tipo: "p",
            texto:
              "It only appears in telephony accounts. It is filled in order, top to bottom, because what you can choose depends on what came before and on what your phone providers allow. Numbers are offered only at the end.",
          },
          { tipo: "sub", texto: "Step 1. «What is this line used for?»" },
          {
            tipo: "lista",
            items: [
              "Receives calls — Calls come in through the account and are routed to a campaign.",
              "Places calls — Used to call out from campaigns.",
              "Receives and places — The same line receives and also calls out.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Until you choose one, no number is offered («Choose what the line is for first»). And if the line only places calls, no «Flow» is asked for: the flow decides where each incoming call goes, and this line does not receive any.",
          },
          { tipo: "sub", texto: "Step 2. «What does the other party see when you call?»" },
          {
            tipo: "p",
            texto:
              "It appears only if the line places calls («Places calls» or «Receives and places»). There are three options; the first one changes with the usage.",
          },
          {
            tipo: "lista",
            items: [
              "Visible number — With «Receives and places»: the same number calls come in on goes out, so the other party can call back and reaches this account. It is chosen by default. With «Places calls»: a number from the available list is shown, also chosen by default.",
              "Random number — The call goes out with a random number from the recipient's country: calling Argentina shows an Argentine number. You do not pick a number.",
              "Hidden number — The call goes out without showing any number. You do not pick a number.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Random number» and «Hidden number» may appear disabled, with the reason written in the option itself: because your phone provider does not allow it, or because there are no rates loaded to choose how the call goes out. Options are enabled based on what your phone providers allow.",
          },
          { tipo: "sub", texto: "Step 3. «Choose the number»" },
          {
            tipo: "lista",
            items: [
              "Number calls come in on — Appears if the line receives calls. If it is also «Receives and places» with «Visible number», the label is «Number calls come in and go out on».",
              "Number shown when calling — Appears only if the line places calls and you chose «Visible number» (with «Places calls»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Only lines that are available, not yet assigned to another account, and valid for the chosen usage are listed. If you need your own number, ask the Mitrol administrator to onboard it: once loaded, it shows up in the list.",
          },
          {
            tipo: "nota",
            texto:
              "If someone else took the number between you opening the list and choosing it, the selection is discarded and you have to choose again from the refreshed list.",
          },
        ],
      },
      {
        id: "flujo",
        titulo: "The account flow",
        bloques: [
          {
            tipo: "p",
            texto:
              "The «Flow» card picks which catalog flow handles each interaction coming in through the account. An account has one flow; the same flow can be in several accounts.",
          },
          {
            tipo: "p",
            texto:
              "Options:\n• Selector — Lists only the flows of the account's channel that have a published version. If there are none, it says «There are no published flows for this channel».\n• Eye — Opens the chosen flow in another tab, with the published version read only.\n• «Create flow» — Opens the flow form in another tab, with the account's channel already chosen, so you do not lose what you entered. Once you publish it, it shows up in the selector when you come back.",
          },
          {
            tipo: "p",
            texto:
              "When it is asked for: always in chat, video call and webcall; in telephony, only if the line «Receives calls» or «Receives and places». If you change the account type while creating it, the chosen flow is dropped if it is not of the new channel.\nChanging the flow of an existing account warns before saving: new calls use the new flow as soon as you save; those in progress finish with the previous one.",
          },
          {
            tipo: "p",
            texto:
              "How a flow is built, its versions and drafts, and how each macro-state works is explained in the «Flows» documentation.",
          },
        ],
      },
      {
        id: "reglas",
        titulo: "Rules and relationships",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Fixed type — Once created, the account does not change type. If you got it wrong, you need to create another account.",
              "Numbers — A free number you choose becomes occupied and stops being offered to others. ",
              "Chat capacity — The quota of all chat accounts adds up to at most 100%. When creating or editing one, the most you can reserve is what the others left free.",
              "Flows — The account picks a published flow of its channel. Publishing a new version of that flow changes what the account handles.",
              "Delete — Removes the account. It asks for confirmation first, because it cannot be undone.",
            ],
          },
        ],
      },
      {
        id: "consejos",
        titulo: "Tips and common mistakes",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Choose the type carefully: it cannot be changed afterwards.",
              "In telephony, can't see «Flow»? Check the «Line usage»: it appears when the line receives calls. If you have not chosen any usage yet, it does not appear either.",
              "In chat, if a red error appears in «Agent capacity», check that simultaneous chats do not exceed the quota and that, adding the other chat accounts, you do not go over 100%.",
              "Can't see the number you want? Only free numbers compatible with the chosen usage are listed. Ask the Mitrol administrator to onboard it.",
              "Use the «Description» to note which campaigns or teams use the account: it helps whoever edits it later.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Contas",
    resumen:
      "As contas são os canais pelos quais as interações entram e saem: telefonia, chat, videochamada, webcall e e-mail. Aqui elas são criadas e editadas, e se define como cada uma é atendida.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é uma conta e para que serve",
        bloques: [
          {
            tipo: "p",
            texto:
              "Uma conta é um canal de contato da sua empresa. Por exemplo, a linha telefônica de cobranças ou o chat do site de suporte. Cada interação entra (ou sai) por uma conta, e a conta define como ela é atendida.",
          },
          {
            tipo: "p",
            texto:
              "Ela se relaciona com outras seções do Olimpo:\n• Fluxos: cada conta que recebe interações escolhe um fluxo publicado do seu canal, que decide como ela é atendida e para qual campanha é encaminhada.\n• Números telefônicos: nas contas de telefonia, os números que você pode escolher são os que a sua empresa tem disponíveis.",
          },
          {
            tipo: "p",
            texto:
              "Depende de que existam campanhas (para encaminhar as interações) e, em telefonia, de que haja números cadastrados para a sua empresa.",
          },
        ],
      },
      {
        id: "tipos-de-cuenta",
        titulo: "Tipos de conta",
        bloques: [
          {
            tipo: "p",
            texto:
              "O tipo é escolhido ao criar a conta e depois não pode ser alterado. São cinco e cada um pede coisas diferentes:",
          },
          {
            tipo: "lista",
            items: [
              "Telefonia SIP — A linha telefônica de sempre, com um número para o qual seus clientes ligam. Pede definir o «Uso da linha» (se recebe chamadas, se as origina ou ambas), o que o destinatário vê e o número. Uma chamada ocupa o atendente por completo. Pede «Fluxo» só se a linha recebe chamadas.",
              "Chat — Conversa por texto. Pede a «Capacidade do atendente»: quantos chats ao mesmo tempo cada atendente atende e qual parte da capacidade dele a conta reserva. Não tem linha nem uso. Sempre pede «Fluxo», porque é o cliente quem inicia o chat.",
              "Videochamada — Não tem linha, uso nem capacidade: ocupa o atendente por completo, igual a uma chamada. Sempre pede «Fluxo». Com «Chat durante a chamada» ativado, além do vídeo, o cliente e o atendente trocam mensagens e enviam arquivos durante a videochamada; desligado (padrão), é só vídeo e áudio.",
              "Webcall (chamada web) — Chamada de voz pela web, sem linha telefônica. Também não tem linha, uso nem capacidade, e ocupa o atendente por completo. Sempre pede «Fluxo». Com «Chat durante a chamada» ativado, além do áudio, o cliente e o atendente trocam mensagens e enviam arquivos na mesma tela da chamada; desligado (padrão), é só áudio.",
              "E-mail — A caixa de e-mail da sua empresa (por exemplo suporte@suaempresa.com): usuário mais um dos seus domínios de e-mail (Configurações → Domínios de e-mail). Pede o nome do remetente, a assinatura (com formatação, links e imagens, ou o HTML da sua assinatura) e a «Capacidade do atendente», como o chat. Mostra o endereço de entrada para o qual você encaminha todos os e-mails da sua caixa. Sempre pede «Fluxo» do canal e-mail. A partir de uma campanha que a tem como conta de saída manual, o atendente escreve e-mails novos.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Cada atendente tem 100 de capacidade. Uma chamada, uma videochamada ou uma webcall ocupam os 100: enquanto o atendente está em uma, não recebe um chat, e vice-versa. Só o chat e o e-mail dividem essa capacidade entre várias interações.",
          },
          {
            tipo: "p",
            texto:
              "Nos fluxos de chat, videochamada e webcall, as mensagens são sempre de texto: «Reproduzir» passa a se chamar «Enviar mensagem» e «Capturar dígitos» passa a ser «Capturar texto». Nos fluxos de e-mail, «Reproduzir» é «Responder e-mail» e não há «Capturar». O detalhe está em «Fluxos».",
          },
        ],
      },
      {
        id: "dominios-email",
        titulo: "Domínios de e-mail",
        bloques: [
          {
            tipo: "p",
            texto:
              "As contas de e-mail sempre enviam com um domínio da sua empresa. Eles são cadastrados em Configurações → «Domínios de e-mail», e quem faz isso é você, sem pedir nada à Mitrol.",
          },
          {
            tipo: "lista",
            items: [
              "Adicione o domínio (por exemplo suaempresa.com). Ele aparece «Pendente» com os registros DNS a cadastrar: três de assinatura (DKIM) e, se o seu domínio não tiver, um de política (DMARC).",
              "Peça a quem administra o DNS do seu domínio que cadastre esses registros. A plataforma os verifica sozinha; com «Verificar agora» isso é feito na hora. Com todos encontrados, o domínio fica «Verificado».",
              "Crie a conta de e-mail com esse domínio e configure na sua caixa um encaminhamento de todos os e-mails para o endereço de entrada da conta. Se você usa o Gmail, a conta mostra um botão para confirmar o encaminhamento, com a caixa que o pede se o Gmail a indicar; no Microsoft 365, o administrador precisa permitir o encaminhamento para endereços externos.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Uma conta não envia e-mails até que o seu domínio esteja «Verificado». Se um registro for removido do DNS, o domínio passa para «Com erro» e as contas dele deixam de enviar. Um domínio com contas não pode ser excluído.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "A lista",
        bloques: [
          {
            tipo: "p",
            texto:
              "A tela «Contas» mostra uma tabela com todas as contas de telefonia, chat, videochamada, webcall e e-mail. WhatsApp e SMS não são administrados aqui.",
          },
          { tipo: "sub", texto: "Colunas" },
          {
            tipo: "lista",
            items: [
              "Nome — O nome da conta, com o ícone do seu tipo. É um link que abre a conta para editá-la.",
              "Tipo — «Telefonia SIP», «Chat», «Videochamada», «Webcall (chamada web)» ou «E-mail».",
              "Linha — O número da linha em telefonia. Em e-mail, o endereço da caixa. Nas demais contas mostra o nome da conta; se não houver dado, aparece «—».",
              "Uso — Só telefonia: «Recebe chamadas», «Origina chamadas» ou «Recebe e origina». Nas demais aparece «—».",
            ],
          },
          { tipo: "sub", texto: "Pesquisa e ações" },
          {
            tipo: "lista",
            items: [
              "Pesquisa — O campo «Pesquisar» acima da tabela filtra as contas pelo que você digitar.",
              "Ordem e filtros — A tabela permite ordenar e filtrar por coluna. Todas as linhas aparecem em uma única lista, que rola dentro da tela: não há páginas.",
              "«Editar» — Fica no menu de três pontos de cada linha. Abre a conta.",
              "«Copiar widget» — No menu da linha das contas de chat, videochamada e webcall. Abre uma janela para escolher a chave pública, ajustar textos, fotos, cores e posição com pré-visualização, e copiar o script que é colado no site. Não salva nada no Olimpo.",
              "«Excluir» — Também no menu da linha, em vermelho. Pede confirmação («Confirma a exclusão?»).",
              "«Nova conta» — Botão no canto superior direito. Abre o cadastro.",
            ],
          },
          {
            tipo: "p",
            texto: "A lista não tem ações em massa: as ações são feitas conta por conta.",
          },
        ],
      },
      {
        id: "crear-y-editar",
        titulo: "Criar e editar uma conta",
        bloques: [
          {
            tipo: "p",
            texto:
              "O cadastro e a edição usam a mesma tela: os dados da conta e, se a conta recebe interações, o «Fluxo» que a atende. O fluxo não é montado aqui: é montado em «Fluxos» e a conta escolhe um.",
          },
          { tipo: "sub", texto: "Como criar uma conta" },
          {
            tipo: "pasos",
            items: [
              "Em «Contas», clique em «Nova conta».",
              "Escreva o «Nome» e, se quiser, a «Descrição».",
              "Escolha o «Tipo» de conta. Pense bem nesta escolha: depois não pode ser alterada.",
              "Preencha o que o tipo pede: «Capacidade do atendente» em chat, «Uso da linha» em telefonia e, em webcall e videochamada, se incluem «Chat durante a chamada».",
              "Se a conta recebe interações, escolha o «Fluxo». É obrigatório: sem fluxo, «Criar conta» não é habilitado.",
              "Clique em «Criar conta».",
            ],
          },
          { tipo: "sub", texto: "Como editar uma conta" },
          {
            tipo: "pasos",
            items: [
              "Na lista, clique no nome da conta, ou abra o menu da linha e escolha «Editar».",
              "Altere o que precisar, incluindo o «Fluxo».",
              "Clique em «Confirmar» para salvar, ou em «Cancelar» para voltar sem salvar.",
            ],
          },
          { tipo: "sub", texto: "Dados da conta" },
          {
            tipo: "lista",
            items: [
              "Nome — Como a conta se chama no Olimpo. No cadastro, o exemplo é «Ex.: Linha Cobranças AR». Use um nome que se entenda à primeira vista, porque é o que você vê na lista.",
              "Tipo — «Telefonia SIP», «Chat», «Videochamada», «Webcall (chamada web)» ou «E-mail». Por padrão o cadastro começa em «Telefonia SIP». É escolhido só ao criar; ao editar aparece bloqueado.",
              "Descrição — Texto livre para lembrar para que a conta é usada («Para que serve esta conta»). Opcional na prática: a tela não o exige.",
            ],
          },
        ],
      },
      {
        id: "capacidad-chat",
        titulo: "Capacidade do atendente (contas de chat e e-mail)",
        bloques: [
          {
            tipo: "p",
            texto:
              "Aparece em contas de chat e de e-mail. Define quantos chats (ou e-mails) desta conta um atendente atende ao mesmo tempo e qual parte da capacidade dele a conta reserva. Serve para dividir um mesmo atendente entre várias contas sem que uma tome o lugar da outra.",
          },
          {
            tipo: "p",
            texto:
              "Cada atendente tem 100 de capacidade. Cada chat ocupa a cota dividida pela quantidade de chats simultâneos, arredondada para baixo. Por exemplo, com 3 chats e uma cota de 60%, cada chat ocupa 20%.",
          },
          {
            tipo: "lista",
            items: [
              "Limitar os chats simultâneos por atendente — Caixa de seleção. Por padrão fica desligada em uma conta nova. Desligada: não se reserva capacidade e cada chat ocupa 10%, ou seja, até 10 chats ao mesmo tempo por atendente. Ligada: aparecem os dois campos seguintes.",
              "Chats simultâneos por atendente — Quantos chats desta conta um atendente atende ao mesmo tempo. Número inteiro, mínimo 1. Padrão 3.",
              "Capacidade reservada (%) — Qual porcentagem da capacidade do atendente a conta reserva. Número inteiro entre 1 e 100. Padrão 60%, ou o que sobrar livre se outras contas de chat já tiverem reservado.",
            ],
          },
          { tipo: "sub", texto: "Validações" },
          {
            tipo: "lista",
            items: [
              "Os dois campos devem ter números maiores que 0; caso contrário, aparece «Preencha os dois campos com números maiores que 0.»",
              "Entre todas as contas de chat não é possível reservar mais de 100%. Se você passar, aparece «Entre todas as contas seria reservado mais de 100% da capacidade do atendente.»",
              "Não pode haver mais chats simultâneos do que a cota. Se acontecer, aparece «Não podem ser mais chats simultâneos do que a cota.» Isso porque cada chat precisa de pelo menos 1 de capacidade.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Enquanto os dados são válidos, a tela explica o resultado em uma frase, por exemplo quantos chats o atendente atende e qual porcentagem cada um ocupa.",
          },
        ],
      },
      {
        id: "uso-de-linea",
        titulo: "Uso da linha (contas de telefonia)",
        bloques: [
          {
            tipo: "p",
            texto:
              "Só aparece em contas de telefonia. É preenchido em ordem, de cima para baixo, porque o que pode ser escolhido depende do anterior e do que as operadoras permitem. Os números só são oferecidos no final.",
          },
          { tipo: "sub", texto: "Passo 1. «Para que serve esta linha?»" },
          {
            tipo: "lista",
            items: [
              "Recebe chamadas — As chamadas entram pela conta e são encaminhadas a uma campanha.",
              "Origina chamadas — É usada para ligar a partir das campanhas.",
              "Recebe e origina — A mesma linha recebe e também liga.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Enquanto você não escolher um, nenhum número é oferecido («Escolha primeiro para que a linha vai servir»). E se a linha só origina, «Fluxo» não é pedido: o fluxo decide para onde vai cada chamada que entra, e esta linha não recebe.",
          },
          { tipo: "sub", texto: "Passo 2. «O que o destinatário vê quando você liga?»" },
          {
            tipo: "p",
            texto:
              "Aparece só se a linha origina chamadas («Origina chamadas» ou «Recebe e origina»). São três opções; a primeira muda conforme o uso.",
          },
          {
            tipo: "lista",
            items: [
              "Número visível — Com «Recebe e origina»: sai o mesmo número pelo qual entram as chamadas, assim o destinatário pode retornar a ligação e cai nesta conta. Fica escolhida por padrão. Com «Origina chamadas»: é mostrado um número da lista de disponíveis, também escolhida por padrão.",
              "Número aleatório — A chamada sai com um número aleatório do país do destinatário: se você liga para a Argentina, sai com um número da Argentina. Você não escolhe número.",
              "Número oculto — A chamada sai sem mostrar nenhum número. Você não escolhe número.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Número aleatório» e «Número oculto» podem aparecer desabilitadas, com o motivo escrito na própria opção: porque nenhuma operadora permite, ou porque não há tarifas cadastradas para escolher por onde sai a chamada. As opções são habilitadas conforme o que as operadoras permitem.",
          },
          { tipo: "sub", texto: "Passo 3. «Escolha o número»" },
          {
            tipo: "lista",
            items: [
              "Número pelo qual entram as chamadas — Aparece se a linha recebe chamadas. Se além disso é «Recebe e origina» com «Número visível», o rótulo é «Número pelo qual entram e saem as chamadas».",
              "Número exibido ao ligar — Aparece só se a linha origina e você escolheu «Número visível» (com «Origina chamadas»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Só são listadas as linhas disponíveis, ainda não atribuídas a outra conta, e que servem para o uso escolhido. Se você precisa de um número próprio, peça ao administrador da Mitrol que o cadastre: quando estiver cadastrado, aparece na lista.",
          },
          {
            tipo: "nota",
            texto:
              "Se outra pessoa pegou o número entre o momento em que você abriu a lista e o escolheu, a seleção é descartada e você precisa escolher de novo na lista atualizada.",
          },
        ],
      },
      {
        id: "flujo",
        titulo: "O fluxo da conta",
        bloques: [
          {
            tipo: "p",
            texto:
              "O cartão «Fluxo» escolhe qual fluxo do catálogo atende cada interação que entra pela conta. Uma conta tem um único fluxo; um mesmo fluxo pode estar em várias contas.",
          },
          {
            tipo: "p",
            texto:
              "Opções:\n• Seletor — Lista só os fluxos do canal da conta que têm uma versão publicada. Se não houver nenhum, diz «Não há fluxos publicados deste canal».\n• Olho — Abre o fluxo escolhido em outra aba, com a versão publicada somente leitura.\n• «Criar fluxo» — Abre o cadastro de fluxo em outra aba, com o canal da conta já escolhido, para não perder o que você preencheu. Quando você o publica, ele aparece sozinho no seletor ao voltar.",
          },
          {
            tipo: "p",
            texto:
              "Quando é pedido: sempre em chat, videochamada e webcall; em telefonia, só se a linha «Recebe chamadas» ou «Recebe e origina». Se você mudar o tipo de conta no cadastro, o fluxo escolhido é descartado se não for do canal novo.\nTrocar o fluxo de uma conta existente avisa antes de salvar: «As chamadas novas vão usar <fluxo> a partir do momento em que você salvar». As que estão em andamento terminam com o anterior.",
          },
          {
            tipo: "p",
            texto:
              "Como se monta um fluxo, suas versões e rascunhos, e como funciona cada macroestado está explicado na documentação «Fluxos».",
          },
        ],
      },
      {
        id: "reglas",
        titulo: "Regras e relações",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Tipo fixo — Depois de criada, a conta não muda de tipo. Se você errou, é preciso criar outra conta.",
              "Números — Um número livre que você escolhe fica ocupado e deixa de ser oferecido a outras contas. ",
              "Capacidade em chat — A cota de todas as contas de chat soma no máximo 100%. Ao criar ou editar uma, o máximo que você pode reservar é o que as demais deixaram livre.",
              "Fluxos — A conta escolhe um fluxo publicado do seu canal. Publicar uma versão nova desse fluxo muda o que a conta atende.",
              "Excluir — Remove a conta. Antes pede confirmação, porque não pode ser desfeito.",
            ],
          },
        ],
      },
      {
        id: "consejos",
        titulo: "Dicas e erros comuns",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Escolha o tipo com cuidado: não pode ser alterado depois.",
              "Em telefonia, não vê «Fluxo»? Revise o «Uso da linha»: aparece quando ela recebe chamadas. Se você ainda não escolheu nenhum uso, também não aparece.",
              "Em chat, se aparecer um erro vermelho em «Capacidade do atendente», verifique que os chats simultâneos não superem a cota e que, somando as demais contas de chat, você não passe de 100%.",
              "Não vê o número que quer? Só são listados os livres e compatíveis com o uso escolhido. Peça o cadastro ao administrador da Mitrol.",
              "Use a «Descrição» para anotar quais campanhas ou equipes usam a conta: ajuda quem for editá-la depois.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Comptes",
    resumen:
      "Els comptes són els canals pels quals entren i surten les interaccions: telefonia, xat, videotrucada, webcall i correu. Aquí es creen, s'editen i es defineix com s'atén cadascun.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és un compte i per a què serveix",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un compte és un canal de contacte de la teva empresa. Per exemple, la línia telefònica de cobraments o el xat del web de suport. Cada interacció entra (o surt) per un compte, i el compte defineix com s'atén.",
          },
          {
            tipo: "p",
            texto:
              "Es relaciona amb altres seccions d'Olimpo:\n• Fluxos: cada compte que rep interaccions tria un flux publicat del seu canal, que decideix com s'atén i a quina campanya es deriva.\n• Números telefònics: als comptes de telefonia, els números que pots triar són els que la teva empresa té disponibles.",
          },
          {
            tipo: "p",
            texto:
              "Depèn que hi hagi campanyes (per derivar-hi les interaccions) i, en telefonia, que hi hagi números carregats per a la teva empresa.",
          },
        ],
      },
      {
        id: "tipos-de-cuenta",
        titulo: "Tipus de compte",
        bloques: [
          {
            tipo: "p",
            texto:
              "El tipus es tria en crear el compte i després no es pot canviar. N'hi ha cinc i cadascun demana coses diferents:",
          },
          {
            tipo: "lista",
            items: [
              "Telefonia SIP — La línia telefònica de sempre, amb un número al qual truquen els teus clients. Demana definir l'«Ús de la línia» (si rep trucades, si les origina o totes dues coses), què veu el destinatari i el número. Una trucada ocupa l'assessor sencer. Demana «Flux» només si la línia rep trucades.",
              "Xat — Conversa de text. Demana la «Capacitat de l'assessor»: quants xats alhora atén cada assessor i quina part de la seva capacitat reserva el compte. No té línia ni ús. Sempre demana «Flux», perquè és el client qui inicia el xat.",
              "Videotrucada — No té línia, ús ni capacitat: ocupa l'assessor sencer, igual que una trucada. Sempre demana «Flux». Amb «Xat durant la trucada» activat, a més del vídeo, el client i l'assessor s'escriuen i s'envien fitxers durant la videotrucada; desactivat (per defecte), és només vídeo i àudio.",
              "Webcall (trucada web) — Trucada de veu des del web, sense línia telefònica. Tampoc té línia, ús ni capacitat, i ocupa l'assessor sencer. Sempre demana «Flux». Amb «Xat durant la trucada» activat, a més de l'àudio, el client i l'assessor s'escriuen i s'envien fitxers a la mateixa pantalla de la trucada; desactivat (per defecte), és només àudio.",
              "Correu — La bústia de la teva empresa (per exemple suport@latevaempresa.com): usuari més un dels teus dominis de correu (Configuració → Dominis de correu). Demana el nom del remitent, la signatura (amb format, enllaços i imatges, o l'HTML de la teva signatura) i la «Capacitat de l'assessor», com el xat. Mostra l'adreça d'entrada a la qual reenvies tots els correus de la teva bústia. Sempre demana «Flux» de canal correu. Des d'una campanya que el té com a compte sortint manual, l'assessor escriu correus nous.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Cada assessor té 100 de capacitat. Una trucada, una videotrucada o una webcall ocupen els 100: mentre l'assessor és en una, no rep cap xat, i al revés. Només el xat i el correu reparteixen aquesta capacitat entre diverses interaccions.",
          },
          {
            tipo: "p",
            texto:
              "Als fluxos de xat, videotrucada i webcall, els missatges són sempre de text: «Reprodueix» passa a dir-se «Envia missatge» i «Captura dígits» passa a ser «Captura text». Als fluxos de correu, «Reprodueix» és «Respon el correu» i no hi ha «Captura». El detall és a «Fluxos».",
          },
        ],
      },
      {
        id: "dominios-email",
        titulo: "Dominis de correu",
        bloques: [
          {
            tipo: "p",
            texto:
              "Els comptes de correu envien sempre amb un domini de la teva empresa. Es carreguen a Configuració → «Dominis de correu» i ho fas tu, sense demanar res a Mitrol.",
          },
          {
            tipo: "lista",
            items: [
              "Afegeix el domini (per exemple latevaempresa.com). Apareix «Pendent» amb els registres DNS que cal carregar: tres de signatura (DKIM) i, si el teu domini no en té, un de política (DMARC).",
              "Demana a qui administra el DNS del teu domini que carregui aquests registres. La plataforma els verifica sola; amb «Verifica ara» ho fa en el moment. Amb tots trobats, el domini queda «Verificat».",
              "Crea el compte de correu amb aquest domini i configura a la teva bústia un reenviament de tots els correus a l'adreça d'entrada del compte. Si fas servir Gmail, el compte et mostra un botó per confirmar el reenviament, amb la bústia que el demana si Gmail la indica; a Microsoft 365, l'administrador ha de permetre el reenviament a adreces externes.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Un compte no envia correus fins que el seu domini està «Verificat». Si es treu un registre del DNS, el domini passa a «Amb error» i els seus comptes deixen d'enviar. Un domini amb comptes no es pot eliminar.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "El llistat",
        bloques: [
          {
            tipo: "p",
            texto:
              "La pantalla «Comptes» mostra una taula amb tots els comptes de telefonia, xat, videotrucada, webcall i correu. WhatsApp i SMS no s'administren des d'aquí.",
          },
          { tipo: "sub", texto: "Columnes" },
          {
            tipo: "lista",
            items: [
              "Nom — El nom del compte, amb la icona del seu tipus. És un enllaç que obre el compte per editar-lo.",
              "Tipus — «Telefonia SIP», «Xat», «Videotrucada», «Webcall (trucada web)» o «Correu».",
              "Línia — El número de la línia en telefonia. En correu, l'adreça de la bústia. A la resta de comptes mostra el nom del compte; si no hi ha dada, apareix «—».",
              "Ús — Només telefonia: «Rep trucades», «Origina trucades» o «Rep i origina». A la resta apareix «—».",
            ],
          },
          { tipo: "sub", texto: "Cerca i accions" },
          {
            tipo: "lista",
            items: [
              "Cercador — El camp «Cerca» a sobre de la taula filtra els comptes pel que escriguis.",
              "Ordre i filtres — La taula permet ordenar i filtrar per columna. Totes les files es veuen en una sola llista, que es desplaça dins de la pantalla: no hi ha pàgines.",
              "«Edita» — És al menú de tres punts de cada fila. Obre el compte.",
              "«Copia el widget» — Al menú de la fila dels comptes de xat, videotrucada i webcall. Obre un diàleg per triar la clau pública, ajustar textos, fotos, colors i posició amb previsualització, i copiar l'script que s'enganxa al lloc web. No desa res a Olimpo.",
              "«Elimina» — També al menú de la fila, en vermell. Demana confirmació («Confirmes l'eliminació?»).",
              "«Compte nou» — Botó a dalt a la dreta. Obre l'alta.",
            ],
          },
          {
            tipo: "p",
            texto: "El llistat no té accions massives: les accions es fan compte per compte.",
          },
        ],
      },
      {
        id: "crear-y-editar",
        titulo: "Crear i editar un compte",
        bloques: [
          {
            tipo: "p",
            texto:
              "L'alta i l'edició fan servir la mateixa pantalla: les dades del compte i, si el compte rep interaccions, el «Flux» que l'atén. El flux no es munta aquí: es munta a «Fluxos» i el compte en tria un.",
          },
          { tipo: "sub", texto: "Com crear un compte" },
          {
            tipo: "pasos",
            items: [
              "A «Comptes», toca «Compte nou».",
              "Escriu el «Nom» i, si vols, la «Descripció».",
              "Tria el «Tipus» de compte. Pensa bé aquesta elecció: després no es pot canviar.",
              "Completa el que demana el tipus: «Capacitat de l'assessor» en xat, «Ús de la línia» en telefonia i, en webcall i videotrucada, si hi sumen «Xat durant la trucada».",
              "Si el compte rep interaccions, tria el «Flux». És obligatori: sense flux, «Crea el compte» no s'habilita.",
              "Toca «Crea el compte».",
            ],
          },
          { tipo: "sub", texto: "Com editar un compte" },
          {
            tipo: "pasos",
            items: [
              "Al llistat, toca el nom del compte, o obre el menú de la fila i tria «Edita».",
              "Canvia el que necessitis, inclòs el «Flux».",
              "Toca «Confirma» per desar, o «Cancel·la» per tornar sense desar.",
            ],
          },
          { tipo: "sub", texto: "Dades del compte" },
          {
            tipo: "lista",
            items: [
              "Nom — Com es diu el compte a Olimpo. A l'alta, l'exemple és «Ex.: Línia Cobraments AR». Posa-hi un nom que s'entengui a primer cop d'ull, perquè és el que veus al llistat.",
              "Tipus — «Telefonia SIP», «Xat», «Videotrucada», «Webcall (trucada web)» o «Correu». Per defecte l'alta comença a «Telefonia SIP». Es tria només en crear; en editar apareix bloquejat.",
              "Descripció — Text lliure per recordar per a què s'utilitza el compte («Per a què s'utilitza aquest compte»). Opcional a la pràctica: la pantalla no l'exigeix.",
            ],
          },
        ],
      },
      {
        id: "capacidad-chat",
        titulo: "Capacitat de l'assessor (comptes de xat i correu)",
        bloques: [
          {
            tipo: "p",
            texto:
              "Apareix als comptes de xat i de correu. Defineix quants xats (o correus) d'aquest compte atén alhora un assessor i quina part de la seva capacitat reserva el compte. Serveix per repartir un mateix assessor entre diversos comptes sense que un ocupi el lloc de l'altre.",
          },
          {
            tipo: "p",
            texto:
              "Cada assessor té 100 de capacitat. Cada xat ocupa la quota dividida per la quantitat de xats simultanis, arrodonida cap avall. Per exemple, amb 3 xats i una quota del 60%, cada xat ocupa el 20%.",
          },
          {
            tipo: "lista",
            items: [
              "Limitar els xats simultanis per assessor — Casella. Per defecte està desactivada en un compte nou. Desactivada: no es reserva capacitat i cada xat ocupa el 10%, és a dir, fins a 10 xats alhora per assessor. Activada: apareixen els dos camps següents.",
              "Xats simultanis per assessor — Quants xats d'aquest compte atén un assessor alhora. Nombre enter, mínim 1. Per defecte 3.",
              "Capacitat que reserva (%) — Quin percentatge de la capacitat de l'assessor reserva el compte. Nombre enter entre 1 i 100. Per defecte 60%, o el que quedi lliure si altres comptes de xat ja n'han reservat.",
            ],
          },
          { tipo: "sub", texto: "Validacions" },
          {
            tipo: "lista",
            items: [
              "Els dos camps han de tenir nombres majors que 0; si no, apareix «Omple els dos camps amb nombres majors que 0.»",
              "Entre tots els comptes de xat no es pot reservar més del 100%. Si te'n passes, apareix «Entre tots els comptes es reservaria més del 100% de la capacitat de l'assessor.»",
              "No hi pot haver més xats simultanis que la quota. Si passa, apareix «No poden ser més xats simultanis que la quota.» Això és perquè cada xat necessita com a mínim 1 de capacitat.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Mentre les dades són vàlides, la pantalla t'explica el resultat en una frase, per exemple quants xats atén l'assessor i quin percentatge ocupa cadascun.",
          },
        ],
      },
      {
        id: "uso-de-linea",
        titulo: "Ús de la línia (comptes de telefonia)",
        bloques: [
          {
            tipo: "p",
            texto:
              "Només apareix als comptes de telefonia. Es completa en ordre, de dalt a baix, perquè el que es pot triar depèn del que hi ha abans i del que permetin els proveïdors. Els números s'ofereixen al final.",
          },
          { tipo: "sub", texto: "Pas 1. «Per a què s'utilitza aquesta línia?»" },
          {
            tipo: "lista",
            items: [
              "Rep trucades — Les trucades entren pel compte i es deriven a una campanya.",
              "Origina trucades — S'utilitza per trucar des de les campanyes.",
              "Rep i origina — La mateixa línia rep i també truca.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Fins que no en triïs un no s'ofereix cap número («Tria primer per a què s'utilitzarà la línia»). I si la línia només origina, no es demana «Flux»: el flux decideix on va cada trucada que entra, i aquesta línia no en rep.",
          },
          { tipo: "sub", texto: "Pas 2. «Què veu el destinatari quan truques?»" },
          {
            tipo: "p",
            texto:
              "Apareix només si la línia origina trucades («Origina trucades» o «Rep i origina»). Hi ha tres opcions; la primera canvia segons l'ús.",
          },
          {
            tipo: "lista",
            items: [
              "Número visible — Amb «Rep i origina»: surt el mateix número pel qual entren les trucades, així el destinatari pot tornar la trucada i entra per aquest compte. Queda triada per defecte. Amb «Origina trucades»: es mostra un número del llistat de disponibles, també triada per defecte.",
              "Número aleatori — La trucada surt amb un número aleatori del país del destinatari: si truques a l'Argentina, surt amb un número de l'Argentina. No tries número.",
              "Número ocult — La trucada surt sense mostrar cap número. No tries número.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Número aleatori» i «Número ocult» poden aparèixer deshabilitades, amb el motiu escrit a la mateixa opció: perquè cap proveïdor ho permet, o perquè no hi ha tarifes carregades per triar per on surt la trucada. Les opcions s'habiliten segons el que permetin els proveïdors.",
          },
          { tipo: "sub", texto: "Pas 3. «Tria el número»" },
          {
            tipo: "lista",
            items: [
              "Número pel qual entren les trucades — Apareix si la línia rep trucades. Si a més és «Rep i origina» amb «Número visible», el rètol és «Número pel qual entren i surten les trucades».",
              "Número que es mostra en trucar — Apareix només si la línia origina i has triat «Número visible» (amb «Origina trucades»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Només es llisten les línies disponibles i encara no assignades a un altre compte, i que serveixen per a l'ús triat. Si necessites un número propi, demana a l'administrador de Mitrol que el doni d'alta: quan estigui carregat, apareix al llistat.",
          },
          {
            tipo: "nota",
            texto:
              "Si algú altre ha agafat el número entre que has obert la llista i l'has triat, la selecció es descarta i l'has de triar de nou a la llista actualitzada.",
          },
        ],
      },
      {
        id: "flujo",
        titulo: "El flux del compte",
        bloques: [
          {
            tipo: "p",
            texto:
              "La targeta «Flux» tria quin flux del catàleg atén cada interacció que entra pel compte. Un compte té un sol flux; un mateix flux pot estar a diversos comptes.",
          },
          {
            tipo: "p",
            texto:
              "Opcions:\n• Selector — Llista només els fluxos del canal del compte que tenen una versió publicada. Si no n'hi ha cap, diu «No hi ha fluxos publicats d'aquest canal».\n• Ull — Obre el flux triat en una altra pestanya, amb la versió publicada només de lectura.\n• «Crear flux» — Obre l'alta de flux en una altra pestanya, amb el canal del compte ja triat, per no perdre el que has carregat. Quan el publiques, apareix sol al selector en tornar.",
          },
          {
            tipo: "p",
            texto:
              "Quan es demana: sempre en xat, videotrucada i webcall; en telefonia, només si la línia «Rep trucades» o «Rep i origina». Si canvies el tipus de compte a l'alta, el flux triat es descarta si no és del canal nou.\nCanviar el flux d'un compte existent avisa abans de desar: «Les trucades noves faran servir <flux> des que desis». Les que estan en curs acaben amb l'anterior.",
          },
          {
            tipo: "p",
            texto:
              "Com es munta un flux, les seves versions i esborranys, i com funciona cada macroestat s'explica a la documentació «Fluxos».",
          },
        ],
      },
      {
        id: "reglas",
        titulo: "Regles i relacions",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Tipus fix — Un cop creat, el compte no canvia de tipus. Si t'has equivocat, cal crear un altre compte.",
              "Números — Un número lliure que tries queda ocupat i deixa d'oferir-se a altres comptes. ",
              "Capacitat en xat — La quota de tots els comptes de xat suma com a màxim el 100%. En crear-ne o editar-ne un, el màxim que pots reservar és el que han deixat lliure els altres.",
              "Fluxos — El compte tria un flux publicat del seu canal. Publicar una versió nova d'aquest flux canvia el que atén el compte.",
              "Eliminar — Treu el compte. Abans et demana confirmació, perquè no es pot desfer.",
            ],
          },
        ],
      },
      {
        id: "consejos",
        titulo: "Consells i errors comuns",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Tria el tipus amb cura: no es pot canviar després.",
              "En telefonia, no veus «Flux»? Revisa l'«Ús de la línia»: apareix quan rep trucades. Si encara no has triat cap ús, tampoc no apareix.",
              "En xat, si apareix un error vermell a «Capacitat de l'assessor», revisa que els xats simultanis no superin la quota i que, sumant els altres comptes de xat, no passis del 100%.",
              "No veus el número que vols? Només es llisten els lliures i compatibles amb l'ús triat. Demana'n l'alta a l'administrador de Mitrol.",
              "Fes servir la «Descripció» per anotar quines campanyes o equips fan servir el compte: ajuda qui l'editi després.",
            ],
          },
        ],
      },
    ],
  },
};
