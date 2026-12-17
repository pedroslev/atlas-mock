import type { ContenidoPagina } from "@/lib/docs/tipos";

// Grupos y roles (ruta técnica `grupos-de-trabajo`): listado, alta, detalle
// con solapas, permisos, miembros y configuración de Hermes.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Grupos y roles",
    resumen:
      "Cómo definir qué puede hacer cada equipo: sus permisos, el acceso a Hermes, los estados auxiliares habilitados y las personas que lo integran.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es y para qué sirve",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un grupo de trabajo es un equipo de personas (por ejemplo «Cobranzas» o «Ventas») al que le asignás permisos. Los grupos hacen el papel de roles: no hay una pantalla de roles aparte, el «rol» de una persona es el conjunto de permisos de los grupos en los que está.",
          },
          {
            tipo: "p",
            texto:
              "Cómo se combinan las piezas: un «Usuario» (ver «Usuarios») pertenece a uno o más grupos. Cada grupo define sus permisos en Olimpo, si tiene acceso a «Hermes» (la pantalla de trabajo del asesor), qué «Estados auxiliares» tiene habilitados y cómo se comporta Hermes para sus integrantes. Lo que ve y puede hacer un usuario es la suma de todos sus grupos.",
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
              "La tabla muestra todos los grupos, sin paginación, con cuadro de búsqueda arriba y filtros por columna.",
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Nombre del grupo. Es un enlace al detalle.",
              "Descripción — Texto libre. Si el grupo no tiene, muestra «—».",
              "Usuarios — Cantidad de usuarios que integran el grupo.",
              "Auxiliares habilitados — Cantidad de estados auxiliares habilitados para el grupo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El botón «Nuevo grupo de trabajo» abre el alta. El menú de tres puntos de cada fila ofrece «Editar» (abre el detalle) y «Eliminar» (pide confirmación). No hay acciones masivas.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "Cómo crear un grupo",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Tocá «Nuevo grupo de trabajo».",
              "En la tarjeta «Información general», completá «Nombre» y, si querés, «Descripción».",
              "En «Estados auxiliares habilitados», abrí el selector y tildá los estados que tendrá el grupo.",
              "Tocá «Crear grupo». Para salir sin guardar, «Cancelar».",
              "Después, abrí el grupo para sumar usuarios, permisos y configuración de Hermes: esas partes se cargan desde la edición.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Cómo se llama el equipo (ejemplo: «Ej: Cobranzas»). Es lo que se ve en el listado y en la tarjeta de cada usuario.",
              "Descripción — Opcional. Texto libre de hasta 3 líneas visibles.",
              "Estados auxiliares habilitados — Opcional. Selector con buscador («Buscar estado auxiliar...»): tildás o destildás cada estado, y la selección se resume en el botón («{n} habilitado(s)») y en etiquetas debajo, cada una con una X para quitarla. Si no hay coincidencias dice «No se encontró ningún estado auxiliar.». Está pensado para catálogos grandes, por eso es un buscador y no una lista de casillas.",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "Cómo editar un grupo",
        bloques: [
          {
            tipo: "p",
            texto:
              "El detalle del grupo se organiza en solapas. El botón «Confirmar» (arriba) y «Cancelar» valen para todas.",
          },
          {
            tipo: "lista",
            items: [
              "General — Nombre, descripción y usuarios del grupo.",
              "Permisos — Tabla de permisos de Olimpo, acceso a Hermes, permisos de las «Claves de acceso API» (las llaves que usan las aplicaciones de tu empresa para conectarse a Atlas) y de los «Dominios de email».",
              "Config. Hermes — Solo aparece si el grupo tiene acceso a Hermes. Estados auxiliares, bloqueo de la computadora, historial, llamadas internas, chats internos, accesos rápidos y grabación.",
              "Ficha del cliente — También solo con acceso a Hermes. Qué datos del cliente ve y modifica el grupo.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Si destildás el acceso a Hermes en «Permisos», las solapas «Config. Hermes» y «Ficha del cliente» desaparecen. Si estabas parado en una de ellas, vuelve a «General».",
          },
        ],
      },
      {
        id: "general-usuarios",
        titulo: "Solapa General: datos y usuarios",
        bloques: [
          {
            tipo: "p",
            texto:
              "La tarjeta «Información general» trae «Nombre» y «Descripción» con los valores actuales. Debajo está la tarjeta «Usuarios del grupo», con el conteo («{n} usuario(s).»).",
          },
          {
            tipo: "pasos",
            items: [
              "Para sumar a alguien, tocá «Agregar usuario» y buscalo en «Buscar usuario...». Solo aparecen los que todavía no están en el grupo; si ya están todos dice «No hay más usuarios para agregar.».",
              "Para sacar a alguien, tocá la X roja de su fila («Quitar del grupo»).",
              "Para ver el detalle de una persona, tocá su nombre.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Cada fila muestra el avatar, el nombre y el email. Si el usuario tiene permisos asignados de forma individual, lleva la etiqueta «+ permisos individuales». Si el grupo no tiene gente dice «Todavía no hay usuarios en este grupo.».",
          },
          {
            tipo: "p",
            texto:
              "Un usuario puede estar en varios grupos a la vez: sus permisos se suman.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Solapa Permisos",
        bloques: [
          {
            tipo: "p",
            texto:
              "Define qué puede hacer el grupo en cada sección: consultar, editar o eliminar. Aplica a todos sus usuarios. Tiene tres partes.",
          },
          { tipo: "sub", texto: "Olimpo: tabla por sección" },
          {
            tipo: "p",
            texto:
              "Una fila por módulo y tres casillas: «Lectura», «Escritura» y «Eliminación». Los módulos son: Proyectos, Campañas, Clientes, Cuentas, Flujos, Clasificaciones, Marcas, Feriados, Listas de exclusión, Usuarios, Grupos y roles y Estados auxiliares.",
          },
          {
            tipo: "lista",
            items: [
              "Lectura — Permite consultar la sección. Es la base de las demás.",
              "Escritura — Permite crear y editar. Si la tildás sin «Lectura», la «Lectura» se tilda sola.",
              "Eliminación — Permite eliminar. Si la tildás sin «Lectura», la «Lectura» se tilda sola.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Sin «Lectura» no hay nada: al destildar «Lectura» se destildan también «Escritura» y «Eliminación» de ese módulo. La tabla nunca queda en una combinación que no se pueda usar.",
          },
          { tipo: "sub", texto: "Hermes: acceso a la pantalla del asesor" },
          {
            tipo: "p",
            texto:
              "Una sola casilla «Acceso» (sección «Hermes»): habilita al grupo a entrar a Hermes, la pantalla donde el asesor atiende. No hay permisos por sección como en Olimpo: el grupo entra o no entra. Es lo que muestra u oculta las solapas «Config. Hermes» y «Ficha del cliente».",
          },
          { tipo: "sub", texto: "Claves de acceso API" },
          {
            tipo: "p",
            texto:
              "Una fila con cuatro casillas: «Ver», «Crear», «Editar» y «Revocar». Definen qué puede hacer el grupo con las claves con las que las aplicaciones propias del cliente se conectan a Atlas. Sin «Ver» no hay ningún otro, y el grupo no ve la opción en el menú. Tildar «Crear», «Editar» o «Revocar» tilda «Ver» sola; destildar «Ver» destilda todas.",
          },
          { tipo: "sub", texto: "Dominios de email" },
          {
            tipo: "p",
            texto:
              "Una fila con tres casillas: «Ver», «Agregar» y «Eliminar». Definen qué puede hacer el grupo con los dominios con los que envían las cuentas de email (Configuración → Dominios de email). Sin «Ver» no hay ningún otro, y el grupo no ve la opción en el menú ni en el buscador. Tildar «Agregar» o «Eliminar» tilda «Ver» sola; destildar «Ver» destilda todas.",
          },
        ],
      },
      {
        id: "config-hermes",
        titulo: "Solapa Config. Hermes",
        bloques: [
          {
            tipo: "p",
            texto:
              "Reúne lo que el grupo ve y tiene disponible dentro de Hermes. Solo está si el grupo tiene acceso a Hermes. Tiene seis bloques.",
          },
          {
            tipo: "lista",
            items: [
              "Estados auxiliares habilitados — Mismo selector con buscador del alta. Son los estados que los usuarios del grupo pueden elegir cuando no están atendiendo. Se definen en «Estados auxiliares».",
              "Bloqueo de la computadora en un estado productivo — Campo «Al bloquear la computadora»: qué hace Hermes cuando una persona del grupo bloquea la computadora estando en un estado auxiliar marcado como productivo (ver «Estados auxiliares»). Tres opciones: «Sigue en el estado» (por defecto: no cambia nada y el tiempo sigue corriendo), «Pasa a No disponible» (deja de correr el tiempo del estado productivo) y «Se cierra la sesión» (al volver tiene que ingresar de nuevo). En los estados auxiliares que no son productivos, bloquear la computadora nunca cambia nada.",
              "Historial de interacciones del cliente — Campo «Días de historial»: cuántos días hacia atrás busca Hermes el historial del cliente cuando lo muestra en pantalla. Aplica a los canales digitales (chat y mensajería). Es un número, mínimo 0, y por defecto 30 días. Es por grupo, no por campaña.",
              "Llamadas internas — Llamadas entre agentes desde Hermes, sin cliente en línea. El interruptor «Permitir llamadas internas» las habilita (viene encendido). Apagado, el recuadro queda deshabilitado y los usuarios no ven el directorio en Hermes. Encendido, «¿A quién pueden llamar?» tiene tres opciones que se suman: «Agentes del mismo grupo de trabajo», «Agentes de los mismos proyectos» y «Agentes de las mismas campañas» (las tres vienen tildadas). Quien comparte una campaña comparte su proyecto, así que con «mismos proyectos» tildada, «mismas campañas» queda incluida y no se puede destildar. Definen a quién pueden llamar los usuarios de este grupo, no quién puede llamarlos a ellos. Si no dejás ninguna tildada, aparece un aviso: los usuarios del grupo no pueden hacer llamadas internas. El interruptor «Grabar las llamadas internas» (por defecto apagado) graba el audio de esas llamadas.",
              "Chats internos — Chats entre agentes desde Hermes, sin cliente. Se configura igual que las llamadas internas y por separado: el interruptor «Permitir chats internos» (viene encendido), «¿Con quién pueden chatear?» con las mismas tres opciones que se suman, y el interruptor «Guardar los chats internos» (por defecto apagado), que guarda la conversación al terminar el chat (el texto, los archivos y las notas de voz). Apagado, los usuarios del grupo no ven el botón «Chatear» en Hermes. Un chat interno no ocupa al agente: sigue en su estado y le siguen llegando interacciones, y se puede chatear en cualquier estado.",
              "Accesos rápidos — Botones en el menú de Hermes para los usuarios del grupo. Con «Agregar acceso rápido» sumás uno; cada uno tiene «Nombre» (ejemplo: «Ej: Manual del agente»), «URL» (ejemplo: «https://…») y «Modo de apertura»: «Dentro de Hermes» (por defecto) o «Pestaña nueva». El tacho lo elimina. Sin ninguno dice «Todavía no hay accesos rápidos configurados para este grupo.». No hay máximo.",
              "Grabación — Qué se graba cuando atiende un agente del grupo y en qué momentos. Ver la sección «Grabación» más abajo.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Grabación del grupo",
        bloques: [
          {
            tipo: "p",
            texto:
              "Primero se elige «¿Qué se graba?»: «Audio» (la conversación entre el agente y el cliente) y/o «Pantalla» (lo que el agente ve y hace en su pantalla). Después, «¿En qué momentos?»:",
          },
          {
            tipo: "lista",
            items: [
              "La conversación — No se elige: si se graba algo, siempre se graba la conversación. Si no hay audio ni pantalla activados, dice «No hay nada para grabar: activá audio o pantalla.».",
              "La espera — Sigue grabando mientras la llamada está en espera. Se apaga si no se graba nada.",
              "El trabajo posterior — Graba el tiempo posterior a la llamada, mientras el agente clasifica la gestión (el trabajo posterior a la llamada). Se apaga si no se graba nada.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Entre la campaña y el grupo de trabajo gana lo más restrictivo: si la campaña tiene algo apagado, eso no se graba aunque en el grupo esté encendido. Lo mismo al revés.",
          },
        ],
      },
      {
        id: "ficha-cliente",
        titulo: "Solapa Ficha del cliente",
        bloques: [
          {
            tipo: "p",
            texto:
              "Con el título «Ficha del cliente en Hermes», define qué datos del cliente pueden ver y modificar los agentes del grupo, etiquetas incluidas. Es una tabla con una fila por campo, agrupada en «Datos básicos», «Contacto», «Información adicional» y «Etiquetas», y dos interruptores por fila: «Ver» y «Modificar».",
          },
          {
            tipo: "lista",
            items: [
              "Ver — Si está apagado, el agente no ve ese dato.",
              "Modificar — Solo se puede encender si «Ver» está encendido; si apagás «Ver», «Modificar» se apaga solo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Si un campo no está configurado para el grupo, se puede ver y modificar. La «Información adicional» se arma con los campos que se fueron creando en las importaciones (ver «Clientes»).",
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
              "Permisos efectivos — Un usuario tiene la suma de los permisos y estados auxiliares de todos sus grupos más lo que tenga asignado de forma individual. Nunca se resta: los permisos solo se agregan. Se ve en el detalle del usuario (ver «Usuarios»).",
              "Usuarios sin grupo — Pueden iniciar sesión pero no tienen permisos ni estados auxiliares operativos.",
              "Estados auxiliares — El selector del grupo lee el catálogo de «Estados auxiliares».",
              "Grabación — Se cruza con la de cada campaña (ver «Campañas») y gana lo más restrictivo.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Groups and roles",
    resumen:
      "How to define what each team can do: its permissions, Hermes access, the enabled auxiliary states and the people who belong to it.",
    secciones: [
      {
        id: "que-es",
        titulo: "What it is and what it is for",
        bloques: [
          {
            tipo: "p",
            texto:
              "A working group is a team of people (for example “Cobranzas” or “Ventas”) that you assign permissions to. Groups play the role of roles: there is no separate roles screen, a person's “role” is the set of permissions of the groups they are in.",
          },
          {
            tipo: "p",
            texto:
              "How the pieces combine: a “User” (see “Users”) belongs to one or more groups. Each group defines its permissions in Olimpo, whether it has access to “Hermes” (the agent's work screen), which “Auxiliary states” it has enabled and how Hermes behaves for its members. What a user sees and can do is the sum of all their groups.",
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
              "The table shows all groups, without pagination, with a search box on top and column filters.",
          },
          {
            tipo: "lista",
            items: [
              "Name — The group's name. It is a link to the detail.",
              "Description — Free text. If the group has none, it shows “—”.",
              "Users — Number of users in the group.",
              "Enabled auxiliaries — Number of auxiliary states enabled for the group.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The “New working group” button opens the creation form. Each row's three-dot menu offers “Edit” (opens the detail) and “Delete” (asks for confirmation). There are no bulk actions.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "How to create a group",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Click “New working group”.",
              "In the “General information” card, fill in “Name” and, if you want, “Description”.",
              "In “Enabled auxiliary states”, open the selector and tick the states the group will have.",
              "Click “Create group”. To leave without saving, “Cancel”.",
              "Then open the group to add users, permissions and Hermes settings: those parts are loaded from the edit screen.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — What the team is called (example: “e.g. Cobranzas”). It is what shows in the list and on each user's card.",
              "Description — Optional. Free text, 3 visible lines.",
              "Enabled auxiliary states — Optional. Selector with a search box (“Search auxiliary state...”): you tick or untick each state, and the selection is summarized on the button (“{n} enabled”) and in tags below, each with an X to remove it. If nothing matches it says “No auxiliary state found.”. It is built for large catalogs, which is why it is a search box and not a list of checkboxes.",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "How to edit a group",
        bloques: [
          {
            tipo: "p",
            texto:
              "The group detail is organized in tabs. The “Confirm” button (top) and “Cancel” apply to all of them.",
          },
          {
            tipo: "lista",
            items: [
              "General — Name, description and the group's users.",
              "Permissions — Olimpo permission table, Hermes access and permissions for the “API access keys” (the keys your company's applications use to connect to Atlas).",
              "Config. Hermes — Only appears if the group has Hermes access. Auxiliary states, computer lock, history, internal calls, internal chats, quick access buttons and recording.",
              "Ficha del cliente — Also only with Hermes access. Which customer data the group sees and modifies.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "If you untick Hermes access in “Permissions”, the “Config. Hermes” and “Ficha del cliente” tabs disappear. If you were on one of them, you go back to “General”.",
          },
        ],
      },
      {
        id: "general-usuarios",
        titulo: "General tab: details and users",
        bloques: [
          {
            tipo: "p",
            texto:
              "The “General information” card has “Name” and “Description” with the current values. Below it is the “Group users” card, with the count (“{n} user(s).”).",
          },
          {
            tipo: "pasos",
            items: [
              "To add someone, click “Add user” and search for them in “Search user...”. Only users not yet in the group appear; if all are in, it says “There are no more users to add.”.",
              "To remove someone, click the red X on their row (“Remove from group”).",
              "To see a person's detail, click their name.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Each row shows the avatar, name and email. If the user has individually assigned permissions, it carries the “+ individual permissions” tag. If the group has nobody it says “There are no users in this group yet.”.",
          },
          {
            tipo: "p",
            texto:
              "A user can be in several groups at once: their permissions add up.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Permissions tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "It defines what the group can do in each section: view, edit or delete. It applies to all its users. It has three parts.",
          },
          { tipo: "sub", texto: "Olimpo: table by section" },
          {
            tipo: "p",
            texto:
              "One row per module and three checkboxes: “Read”, “Write” and “Delete”. The modules are: Projects, Campaigns, Clientes, Accounts, Flows, Classifications, Bookmarks, Holidays, Exclusion lists, Users, Groups and roles and Auxiliary states.",
          },
          {
            tipo: "lista",
            items: [
              "Read — Allows viewing the section. It is the base for the others.",
              "Write — Allows creating and editing. If you tick it without “Read”, “Read” is ticked automatically.",
              "Delete — Allows deleting. If you tick it without “Read”, “Read” is ticked automatically.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Without “Read” there is nothing: unticking “Read” also unticks “Write” and “Delete” for that module. The table never ends up in a combination that cannot be used.",
          },
          { tipo: "sub", texto: "Hermes: access to the agent's screen" },
          {
            tipo: "p",
            texto:
              "A single “Access” checkbox (“Hermes” section): it lets the group into Hermes, the screen where the agent handles interactions. There are no per-section permissions as in Olimpo: the group is either in or out. It is what shows or hides the “Config. Hermes” and “Ficha del cliente” tabs.",
          },
          { tipo: "sub", texto: "API access keys" },
          {
            tipo: "p",
            texto:
              "One row with four checkboxes: “View”, “Create”, “Edit” and “Revoke”. They define what the group can do with the keys the customer's own applications use to connect to Atlas. Without “View” none of the others apply, and the group doesn't see the option in the menu. Ticking “Create”, “Edit” or “Revoke” ticks “View” automatically; unticking “View” unticks all of them.",
          },
          { tipo: "sub", texto: "Email domains" },
          {
            tipo: "p",
            texto:
              "One row with three checkboxes: “View”, “Add” and “Delete”. They define what the group can do with the domains email accounts send from (Settings → Email domains). Without “View” none of the others apply, and the group doesn't see the option in the menu or in the search. Checking “Add” or “Delete” checks “View” too; unchecking “View” unchecks all.",
          },
        ],
      },
      {
        id: "config-hermes",
        titulo: "Config. Hermes tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "It gathers what the group sees and has available inside Hermes. It is only there if the group has Hermes access. It has six blocks.",
          },
          {
            tipo: "lista",
            items: [
              "Enabled auxiliary states — Same search selector as in creation. These are the states the group's users can pick when they are not handling interactions. They are defined in “Auxiliary states”.",
              "Computer lock in a productive state — Field “When the computer is locked”: what Hermes does when a person of the group locks the computer while in an auxiliary state marked as productive (see “Auxiliary states”). Three options: “Stays in the state” (default: nothing changes and the time keeps running), “Switches to Not available” (the productive state time stops running) and “The session is closed” (they have to sign in again when they come back). In auxiliary states that are not productive, locking the computer never changes anything.",
              "Customer interaction history («Historial de interacciones del cliente») — Field «Días de historial»: how many days back Hermes looks for the customer's history when showing it on screen. It applies to digital channels (chat and messaging). It is a number, minimum 0, default 30 days. It is per group, not per campaign.",
              "Internal calls («Llamadas internas») — Calls between agents from Hermes, with no customer on the line. The «Permitir llamadas internas» switch enables them (it starts on). When off, the box is disabled and the users do not see the directory in Hermes. When on, «¿A quién pueden llamar?» has three options that add up: «Agentes del mismo grupo de trabajo», «Agentes de los mismos proyectos» and «Agentes de las mismas campañas» (all three start ticked). Whoever shares a campaign shares its project, so with «mismos proyectos» ticked, «mismas campañas» is included and cannot be unticked. They define whom this group's users can call, not who can call them. If you leave none ticked, a warning appears: the group's users cannot make internal calls. The «Grabar las llamadas internas» switch (off by default) records the audio of those calls.",
              "Internal chats («Chats internos») — Chats between agents from Hermes, with no customer. Configured the same way as internal calls, and separately: the «Permitir chats internos» switch (it starts on), «¿Con quién pueden chatear?» with the same three options that add up, and the «Guardar los chats internos» switch (off by default), which saves the conversation when the chat ends (text, files and voice notes). When off, the group's users do not see the «Chatear» button in Hermes. An internal chat does not occupy the agent: they stay in their state and keep receiving interactions, and agents can chat in any state.",
              "Quick access buttons («Accesos rápidos») — Buttons in the Hermes menu for the group's users. «Agregar acceso rápido» adds one; each has «Nombre» (example: «Ej: Manual del agente»), «URL» (example: «https://…») and «Modo de apertura»: «Dentro de Hermes» (default) or «Pestaña nueva». The trash can removes it. With none it says «Todavía no hay accesos rápidos configurados para este grupo.». There is no maximum.",
              "Recording — What is recorded when an agent from the group handles the call and at which moments. See the “Group recording” section below.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Group recording",
        bloques: [
          {
            tipo: "p",
            texto:
              "First you choose “What gets recorded?”: “Audio” (the conversation between agent and customer) and/or “Screen” (what the agent sees and does on screen). Then, “At which moments?”:",
          },
          {
            tipo: "lista",
            items: [
              "The conversation — Not selectable: if anything is recorded, the conversation always is. If neither audio nor screen is on, it says “Nothing to record: turn on audio or screen.”.",
              "The hold — Keeps recording while the call is on hold. It turns off if nothing is recorded.",
              "The after-call work — Records the time after the call, while the agent classifies the interaction (the work after the call). It turns off if nothing is recorded.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Between the campaign and the working group, the most restrictive one wins: if the campaign has something off, that isn't recorded even if it's on in the group. The same applies the other way around.",
          },
        ],
      },
      {
        id: "ficha-cliente",
        titulo: "Ficha del cliente tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "Titled «Ficha del cliente en Hermes», it defines which customer data the group's agents can see and modify, labels included. It is a table with one row per field, grouped into «Datos básicos», «Contacto», «Información adicional» and «Etiquetas», and two switches per row: «Ver» and «Modificar».",
          },
          {
            tipo: "lista",
            items: [
              "Ver (view) — If off, the agent does not see that data.",
              "Modificar (modify) — Can only be turned on if «Ver» is on; if you turn «Ver» off, «Modificar» turns off by itself.",
            ],
          },
          {
            tipo: "p",
            texto:
              "If a field is not configured for the group, it can be seen and modified. The «Información adicional» is built from the fields created in the imports (see “Clientes”).",
          },
        ],
      },
      {
        id: "reglas",
        titulo: "Rules and relations",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Effective permissions — A user has the sum of the permissions and auxiliary states of all their groups plus whatever is assigned to them individually. Nothing is ever subtracted: permissions are only added. It shows in the user detail (see “Users”).",
              "Users without a group — They can sign in but have no permissions or operational auxiliary states.",
              "Auxiliary states — The group selector reads the catalog from “Auxiliary states”.",
              "Recording — It is crossed with each campaign's (see “Campaigns”) and the most restrictive wins.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Grupos e funções",
    resumen:
      "Como definir o que cada equipe pode fazer: suas permissões, o acesso ao Hermes, os estados auxiliares habilitados e as pessoas que a integram.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é e para que serve",
        bloques: [
          {
            tipo: "p",
            texto:
              "Um grupo de trabalho é uma equipe de pessoas (por exemplo «Cobranzas» ou «Ventas») à qual você atribui permissões. Os grupos fazem o papel de funções: não há uma tela de funções à parte; a «função» de uma pessoa é o conjunto de permissões dos grupos em que ela está.",
          },
          {
            tipo: "p",
            texto:
              "Como as peças se combinam: um «Usuário» (ver «Usuários») pertence a um ou mais grupos. Cada grupo define suas permissões no Olimpo, se tem acesso ao «Hermes» (a tela de trabalho do atendente), quais «Estados auxiliares» tem habilitados e como o Hermes se comporta para seus integrantes. O que um usuário vê e pode fazer é a soma de todos os seus grupos.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "A listagem",
        bloques: [
          {
            tipo: "p",
            texto:
              "A tabela mostra todos os grupos, sem paginação, com um campo de pesquisa no topo e filtros por coluna.",
          },
          {
            tipo: "lista",
            items: [
              "Nome — Nome do grupo. É um link para o detalhe.",
              "Descrição — Texto livre. Se o grupo não tiver, mostra «—».",
              "Usuários — Quantidade de usuários que integram o grupo.",
              "Auxiliares habilitados — Quantidade de estados auxiliares habilitados para o grupo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "O botão «Novo grupo de trabalho» abre o cadastro. O menu de três pontos de cada linha oferece «Editar» (abre o detalhe) e «Excluir» (pede confirmação). Não há ações em massa.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "Como criar um grupo",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Toque em «Novo grupo de trabalho».",
              "No cartão «Informações gerais», preencha «Nome» e, se quiser, «Descrição».",
              "Em «Estados auxiliares habilitados», abra o seletor e marque os estados que o grupo terá.",
              "Toque em «Criar grupo». Para sair sem salvar, «Cancelar».",
              "Depois, abra o grupo para adicionar usuários, permissões e configuração do Hermes: essas partes são preenchidas na edição.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Como a equipe se chama (exemplo: «Ex.: Cobranzas»). É o que aparece na listagem e no cartão de cada usuário.",
              "Descrição — Opcional. Texto livre de até 3 linhas visíveis.",
              "Estados auxiliares habilitados — Opcional. Seletor com pesquisa («Pesquisar estado auxiliar...»): você marca ou desmarca cada estado, e a seleção é resumida no botão («{n} habilitado(s)») e em etiquetas abaixo, cada uma com um X para removê-la. Se não houver resultados, diz «Nenhum estado auxiliar encontrado.». Foi pensado para catálogos grandes, por isso é uma pesquisa e não uma lista de caixas de seleção.",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "Como editar um grupo",
        bloques: [
          {
            tipo: "p",
            texto:
              "O detalhe do grupo é organizado em abas. Os botões «Confirmar» (no topo) e «Cancelar» valem para todas.",
          },
          {
            tipo: "lista",
            items: [
              "Geral — Nome, descrição e usuários do grupo.",
              "Permissões — Tabela de permissões do Olimpo, acesso ao Hermes, permissões das «Chaves de acesso API» (as chaves que os aplicativos da sua empresa usam para se conectar ao Atlas) e dos «Domínios de e-mail».",
              "Config. Hermes — Só aparece se o grupo tiver acesso ao Hermes. Estados auxiliares, bloqueio do computador, histórico, chamadas internas, chats internos, atalhos e gravação.",
              "Ficha do cliente — Também só com acesso ao Hermes. Quais dados do cliente o grupo vê e modifica.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Se você desmarcar o acesso ao Hermes em «Permissões», as abas «Config. Hermes» e «Ficha do cliente» desaparecem. Se você estava em uma delas, volta para «Geral».",
          },
        ],
      },
      {
        id: "general-usuarios",
        titulo: "Aba Geral: dados e usuários",
        bloques: [
          {
            tipo: "p",
            texto:
              "O cartão «Informações gerais» traz «Nome» e «Descrição» com os valores atuais. Abaixo fica o cartão «Usuários do grupo», com a contagem («{n} usuário(s).»).",
          },
          {
            tipo: "pasos",
            items: [
              "Para adicionar alguém, toque em «Adicionar usuário» e pesquise em «Pesquisar usuário...». Só aparecem os que ainda não estão no grupo; se já estiverem todos, diz «Não há mais usuários para adicionar.».",
              "Para tirar alguém, toque no X vermelho da linha da pessoa («Remover do grupo»).",
              "Para ver o detalhe de uma pessoa, toque no nome dela.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Cada linha mostra o avatar, o nome e o e-mail. Se o usuário tiver permissões atribuídas de forma individual, leva a etiqueta «+ permissões individuais». Se o grupo não tiver ninguém, diz «Ainda não há usuários neste grupo.».",
          },
          {
            tipo: "p",
            texto:
              "Um usuário pode estar em vários grupos ao mesmo tempo: suas permissões se somam.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Aba Permissões",
        bloques: [
          {
            tipo: "p",
            texto:
              "Define o que o grupo pode fazer em cada seção: consultar, editar ou excluir. Vale para todos os seus usuários. Tem três partes.",
          },
          { tipo: "sub", texto: "Olimpo: tabela por seção" },
          {
            tipo: "p",
            texto:
              "Uma linha por módulo e três caixas: «Leitura», «Escrita» e «Exclusão». Os módulos são: Projetos, Campanhas, Clientes, Contas, Fluxos, Classificações, Marcas, Feriados, Listas de exclusão, Usuários, Grupos e funções e Estados auxiliares.",
          },
          {
            tipo: "lista",
            items: [
              "Leitura — Permite consultar a seção. É a base das demais.",
              "Escrita — Permite criar e editar. Se você a marcar sem «Leitura», a «Leitura» é marcada sozinha.",
              "Exclusão — Permite excluir. Se você a marcar sem «Leitura», a «Leitura» é marcada sozinha.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Sem «Leitura» não há nada: ao desmarcar «Leitura», também são desmarcadas «Escrita» e «Exclusão» desse módulo. A tabela nunca fica em uma combinação que não possa ser usada.",
          },
          { tipo: "sub", texto: "Hermes: acesso à tela do atendente" },
          {
            tipo: "p",
            texto:
              "Uma única caixa «Acesso» (seção «Hermes»): habilita o grupo a entrar no Hermes, a tela onde o atendente atende. Não há permissões por seção como no Olimpo: o grupo entra ou não entra. É o que mostra ou oculta as abas «Config. Hermes» e «Ficha do cliente».",
          },
          { tipo: "sub", texto: "Chaves de acesso API" },
          {
            tipo: "p",
            texto:
              "Uma linha com quatro caixas: «Ver», «Criar», «Editar» e «Revogar». Definem o que o grupo pode fazer com as chaves com que os aplicativos próprios do cliente se conectam ao Atlas. Sem «Ver» não há nenhuma outra, e o grupo não vê a opção no menu. Marcar «Criar», «Editar» ou «Revogar» marca «Ver» sozinha; desmarcar «Ver» desmarca todas.",
          },
          { tipo: "sub", texto: "Domínios de e-mail" },
          {
            tipo: "p",
            texto:
              "Uma linha com três caixas: «Ver», «Adicionar» e «Excluir». Definem o que o grupo pode fazer com os domínios com que as contas de e-mail enviam (Configurações → Domínios de e-mail). Sem «Ver» não há nenhuma outra, e o grupo não vê a opção no menu nem na pesquisa. Marcar «Adicionar» ou «Excluir» marca «Ver» sozinha; desmarcar «Ver» desmarca todas.",
          },
        ],
      },
      {
        id: "config-hermes",
        titulo: "Aba Config. Hermes",
        bloques: [
          {
            tipo: "p",
            texto:
              "Reúne o que o grupo vê e tem disponível dentro do Hermes. Só existe se o grupo tiver acesso ao Hermes. Tem seis blocos.",
          },
          {
            tipo: "lista",
            items: [
              "Estados auxiliares habilitados — O mesmo seletor com pesquisa do cadastro. São os estados que os usuários do grupo podem escolher quando não estão atendendo. São definidos em «Estados auxiliares».",
              "Bloqueio do computador em um estado produtivo — Campo «Ao bloquear o computador»: o que o Hermes faz quando uma pessoa do grupo bloqueia o computador estando em um estado auxiliar marcado como produtivo (ver «Estados auxiliares»). Três opções: «Continua no estado» (padrão: nada muda e o tempo continua correndo), «Passa para Não disponível» (o tempo do estado produtivo para de correr) e «A sessão é encerrada» (ao voltar, precisa entrar de novo). Nos estados auxiliares que não são produtivos, bloquear o computador nunca muda nada.",
              "Histórico de interações do cliente — Campo «Dias de histórico»: quantos dias para trás o Hermes busca o histórico do cliente quando o mostra na tela. Aplica-se aos canais digitais (chat e mensagens). É um número, mínimo 0, e por padrão 30 dias. É por grupo, não por campanha.",
              "Chamadas internas — Chamadas entre agentes pelo Hermes, sem cliente na linha. O interruptor «Permitir chamadas internas» as habilita (vem ligado). Desligado, o quadro fica desabilitado e os usuários não veem o diretório no Hermes. Ligado, «Para quem podem ligar?» tem três opções que se somam: «Agentes do mesmo grupo de trabalho», «Agentes dos mesmos projetos» e «Agentes das mesmas campanhas» (as três vêm marcadas). Quem compartilha uma campanha compartilha seu projeto, então com «mesmos projetos» marcada, «mesmas campanhas» fica incluída e não pode ser desmarcada. Definem para quem os usuários deste grupo podem ligar, não quem pode ligar para eles. Se você não deixar nenhuma marcada, aparece um aviso: os usuários do grupo não podem fazer chamadas internas. O interruptor «Gravar as chamadas internas» (desligado por padrão) grava o áudio dessas chamadas.",
              "Chats internos — Chats entre agentes pelo Hermes, sem cliente. São configurados como as chamadas internas e separadamente: o interruptor «Permitir chats internos» (vem ligado), «Com quem podem conversar?» com as mesmas três opções que se somam, e o interruptor «Salvar os chats internos» (desligado por padrão), que salva a conversa ao terminar o chat (o texto, os arquivos e as mensagens de voz). Desligado, os usuários do grupo não veem o botão «Conversar» no Hermes. Um chat interno não ocupa o agente: ele continua no seu estado e continua recebendo interações, e é possível conversar em qualquer estado.",
              "Atalhos — Botões no menu do Hermes para os usuários do grupo. Com «Adicionar atalho» você adiciona um; cada um tem «Nome» (exemplo: «Ex.: Manual do agente»), «URL» (exemplo: «https://…») e «Modo de abertura»: «Dentro do Hermes» (padrão) ou «Nova aba». A lixeira o exclui. Sem nenhum, diz «Ainda não há atalhos configurados para este grupo.». Não há máximo.",
              "Gravação — O que é gravado quando um agente do grupo atende e em quais momentos. Veja a seção «Gravação» mais abaixo.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Gravação do grupo",
        bloques: [
          {
            tipo: "p",
            texto:
              "Primeiro se escolhe «O que se grava?»: «Áudio» (a conversa entre o agente e o cliente) e/ou «Tela» (o que o agente vê e faz na sua tela). Depois, «Em que momentos?»:",
          },
          {
            tipo: "lista",
            items: [
              "A conversa — Não se escolhe: se algo é gravado, a conversa sempre é gravada. Se não houver áudio nem tela ativados, diz «Não há nada para gravar: ative áudio ou tela.».",
              "A espera — Continua gravando enquanto a chamada está em espera. Fica desligado se nada é gravado.",
              "O trabalho posterior — Grava o período posterior à chamada, enquanto o agente classifica o atendimento (o trabalho posterior à chamada). Fica desligado se nada é gravado.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Entre a campanha e o grupo de trabalho vence o mais restritivo: se a campanha tiver algo desligado, isso não é gravado mesmo que no grupo esteja ligado. O mesmo vale ao contrário.",
          },
        ],
      },
      {
        id: "ficha-cliente",
        titulo: "Aba Ficha do cliente",
        bloques: [
          {
            tipo: "p",
            texto:
              "Com o título «Ficha do cliente no Hermes», define quais dados do cliente os agentes do grupo podem ver e modificar, etiquetas incluídas. É uma tabela com uma linha por campo, agrupada em «Dados básicos», «Contato», «Informações adicionais» e «Etiquetas», e dois interruptores por linha: «Ver» e «Modificar».",
          },
          {
            tipo: "lista",
            items: [
              "Ver — Se estiver desligado, o agente não vê esse dado.",
              "Modificar — Só pode ser ligado se «Ver» estiver ligado; se você desligar «Ver», «Modificar» se desliga sozinho.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Se um campo não estiver configurado para o grupo, ele pode ser visto e modificado. As «Informações adicionais» são formadas pelos campos que foram criados nas importações (ver «Clientes»).",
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
              "Permissões efetivas — Um usuário tem a soma das permissões e dos estados auxiliares de todos os seus grupos, mais o que tiver atribuído de forma individual. Nunca se subtrai: as permissões só se somam. Isso aparece no detalhe do usuário (ver «Usuários»).",
              "Usuários sem grupo — Podem fazer login, mas não têm permissões nem estados auxiliares operacionais.",
              "Estados auxiliares — O seletor do grupo lê o catálogo de «Estados auxiliares».",
              "Gravação — É cruzada com a de cada campanha (ver «Campanhas») e vence o mais restritivo.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Grups i rols",
    resumen:
      "Com definir què pot fer cada equip: els seus permisos, l'accés a Hermes, els estats auxiliars habilitats i les persones que l'integren.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és i per a què serveix",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un grup de treball és un equip de persones (per exemple «Cobranzas» o «Ventas») al qual assignes permisos. Els grups fan el paper de rols: no hi ha una pantalla de rols a part; el «rol» d'una persona és el conjunt de permisos dels grups on és.",
          },
          {
            tipo: "p",
            texto:
              "Com es combinen les peces: un «Usuari» (vegeu «Usuaris») pertany a un o més grups. Cada grup defineix els seus permisos a l'Olimpo, si té accés a «Hermes» (la pantalla de treball de l'agent), quins «Estats auxiliars» té habilitats i com es comporta Hermes per als seus integrants. El que veu i pot fer un usuari és la suma de tots els seus grups.",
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
              "La taula mostra tots els grups, sense paginació, amb un quadre de cerca a dalt i filtres per columna.",
          },
          {
            tipo: "lista",
            items: [
              "Nom — Nom del grup. És un enllaç al detall.",
              "Descripció — Text lliure. Si el grup no en té, mostra «—».",
              "Usuaris — Quantitat d'usuaris que integren el grup.",
              "Auxiliars habilitats — Quantitat d'estats auxiliars habilitats per al grup.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El botó «Nou grup de treball» obre l'alta. El menú de tres punts de cada fila ofereix «Edita» (obre el detall) i «Elimina» (demana confirmació). No hi ha accions massives.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "Com crear un grup",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Toca «Nou grup de treball».",
              "A la targeta «Informació general», completa «Nom» i, si vols, «Descripció».",
              "A «Estats auxiliars habilitats», obre el selector i marca els estats que tindrà el grup.",
              "Toca «Crea grup». Per sortir sense desar, «Cancel·la».",
              "Després, obre el grup per afegir-hi usuaris, permisos i configuració d'Hermes: aquestes parts es carreguen des de l'edició.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Com es diu l'equip (exemple: «Ex.: Cobranzas»). És el que es veu al llistat i a la targeta de cada usuari.",
              "Descripció — Opcional. Text lliure de fins a 3 línies visibles.",
              "Estats auxiliars habilitats — Opcional. Selector amb cercador («Cerca un estat auxiliar...»): marques o desmarques cada estat, i la selecció es resumeix al botó («{n} habilitat(s)») i en etiquetes a sota, cadascuna amb una X per treure-la. Si no hi ha coincidències, diu «No s'ha trobat cap estat auxiliar.». Està pensat per a catàlegs grans, per això és un cercador i no una llista de caselles.",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "Com editar un grup",
        bloques: [
          {
            tipo: "p",
            texto:
              "El detall del grup s'organitza en pestanyes. Els botons «Confirma» (a dalt) i «Cancel·la» valen per a totes.",
          },
          {
            tipo: "lista",
            items: [
              "General — Nom, descripció i usuaris del grup.",
              "Permisos — Taula de permisos de l'Olimpo, accés a Hermes, permisos de les «Claus d'accés API» (les claus que fan servir les aplicacions de la teva empresa per connectar-se a Atlas) i dels «Dominis de correu».",
              "Config. Hermes — Només apareix si el grup té accés a Hermes. Estats auxiliars, bloqueig de l'ordinador, historial, trucades internes, xats interns, dreceres i gravació.",
              "Fitxa del client — També només amb accés a Hermes. Quines dades del client veu i modifica el grup.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Si desmarques l'accés a Hermes a «Permisos», les pestanyes «Config. Hermes» i «Fitxa del client» desapareixen. Si eres en una d'elles, tornes a «General».",
          },
        ],
      },
      {
        id: "general-usuarios",
        titulo: "Pestanya General: dades i usuaris",
        bloques: [
          {
            tipo: "p",
            texto:
              "La targeta «Informació general» porta «Nom» i «Descripció» amb els valors actuals. A sota hi ha la targeta «Usuaris del grup», amb el recompte («{n} usuari(s).»).",
          },
          {
            tipo: "pasos",
            items: [
              "Per afegir algú, toca «Afegeix usuari» i cerca'l a «Cerca un usuari...». Només hi apareixen els que encara no són al grup; si ja hi són tots, diu «No hi ha més usuaris per afegir.».",
              "Per treure algú, toca la X vermella de la seva fila («Treu del grup»).",
              "Per veure el detall d'una persona, toca el seu nom.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Cada fila mostra l'avatar, el nom i el correu electrònic. Si l'usuari té permisos assignats de manera individual, porta l'etiqueta «+ permisos individuals». Si el grup no té ningú, diu «Encara no hi ha usuaris en aquest grup.».",
          },
          {
            tipo: "p",
            texto:
              "Un usuari pot ser a diversos grups alhora: els seus permisos se sumen.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Pestanya Permisos",
        bloques: [
          {
            tipo: "p",
            texto:
              "Defineix què pot fer el grup a cada secció: consultar, editar o eliminar. S'aplica a tots els seus usuaris. Té tres parts.",
          },
          { tipo: "sub", texto: "Olimpo: taula per secció" },
          {
            tipo: "p",
            texto:
              "Una fila per mòdul i tres caselles: «Lectura», «Escriptura» i «Eliminació». Els mòduls són: Projectes, Campanyes, Clients, Comptes, Fluxos, Classificacions, Marques, Festius, Llistes d'exclusió, Usuaris, Grups i rols i Estats auxiliars.",
          },
          {
            tipo: "lista",
            items: [
              "Lectura — Permet consultar la secció. És la base de les altres.",
              "Escriptura — Permet crear i editar. Si la marques sense «Lectura», la «Lectura» es marca sola.",
              "Eliminació — Permet eliminar. Si la marques sense «Lectura», la «Lectura» es marca sola.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Sense «Lectura» no hi ha res: en desmarcar «Lectura» també es desmarquen «Escriptura» i «Eliminació» d'aquell mòdul. La taula mai no queda en una combinació que no es pugui fer servir.",
          },
          { tipo: "sub", texto: "Hermes: accés a la pantalla de l'agent" },
          {
            tipo: "p",
            texto:
              "Una sola casella «Accés» (secció «Hermes»): habilita el grup a entrar a Hermes, la pantalla on l'agent atén. No hi ha permisos per secció com a l'Olimpo: el grup hi entra o no hi entra. És el que mostra o amaga les pestanyes «Config. Hermes» i «Fitxa del client».",
          },
          { tipo: "sub", texto: "Claus d'accés API" },
          {
            tipo: "p",
            texto:
              "Una fila amb quatre caselles: «Veure», «Crear», «Editar» i «Revocar». Defineixen què pot fer el grup amb les claus amb què les aplicacions pròpies del client es connecten a Atlas. Sense «Veure» no n'hi ha cap altra, i el grup no veu l'opció al menú. Marcar «Crear», «Editar» o «Revocar» marca «Veure» sola; desmarcar «Veure» les desmarca totes.",
          },
          { tipo: "sub", texto: "Dominis de correu" },
          {
            tipo: "p",
            texto:
              "Una fila amb tres caselles: «Veure», «Afegir» i «Eliminar». Defineixen què pot fer el grup amb els dominis amb què envien els comptes de correu (Configuració → Dominis de correu). Sense «Veure» no n'hi ha cap altra, i el grup no veu l'opció al menú ni al cercador. Marcar «Afegir» o «Eliminar» marca «Veure» sola; desmarcar «Veure» les desmarca totes.",
          },
        ],
      },
      {
        id: "config-hermes",
        titulo: "Pestanya Config. Hermes",
        bloques: [
          {
            tipo: "p",
            texto:
              "Reuneix el que el grup veu i té disponible dins d'Hermes. Només hi és si el grup té accés a Hermes. Té sis blocs.",
          },
          {
            tipo: "lista",
            items: [
              "Estats auxiliars habilitats — El mateix selector amb cercador de l'alta. Són els estats que els usuaris del grup poden triar quan no estan atenent. Es defineixen a «Estats auxiliars».",
              "Bloqueig de l'ordinador en un estat productiu — Camp «En bloquejar l'ordinador»: què fa Hermes quan una persona del grup bloqueja l'ordinador mentre és en un estat auxiliar marcat com a productiu (vegeu «Estats auxiliars»). Tres opcions: «Continua en l'estat» (per defecte: no canvia res i el temps continua corrent), «Passa a No disponible» (el temps de l'estat productiu deixa de córrer) i «Es tanca la sessió» (en tornar ha d'entrar de nou). En els estats auxiliars que no són productius, bloquejar l'ordinador no canvia mai res.",
              "Historial d'interaccions del client — Camp «Dies d'historial»: quants dies enrere busca Hermes l'historial del client quan el mostra a la pantalla. S'aplica als canals digitals (xat i missatgeria). És un número, mínim 0, i per defecte 30 dies. És per grup, no per campanya.",
              "Trucades internes — Trucades entre agents des d'Hermes, sense client en línia. L'interruptor «Permetre trucades internes» les habilita (ve encès). Apagat, el requadre queda deshabilitat i els usuaris no veuen el directori a Hermes. Encès, «A qui poden trucar?» té tres opcions que se sumen: «Agents del mateix grup de treball», «Agents dels mateixos projectes» i «Agents de les mateixes campanyes» (les tres vénen marcades). Qui comparteix una campanya en comparteix el projecte, així que amb «mateixos projectes» marcada, «mateixes campanyes» queda inclosa i no es pot desmarcar. Defineixen a qui poden trucar els usuaris d'aquest grup, no qui els pot trucar a ells. Si no en deixes cap de marcada, apareix un avís: els usuaris del grup no poden fer trucades internes. L'interruptor «Enregistrar les trucades internes» (apagat per defecte) enregistra l'àudio d'aquestes trucades.",
              "Xats interns — Xats entre agents des d'Hermes, sense client. Es configuren igual que les trucades internes i per separat: l'interruptor «Permetre xats interns» (ve encès), «Amb qui poden xatejar?» amb les mateixes tres opcions que se sumen, i l'interruptor «Desar els xats interns» (apagat per defecte), que desa la conversa en acabar el xat (el text, els fitxers i les notes de veu). Apagat, els usuaris del grup no veuen el botó «Xatejar» a Hermes. Un xat intern no ocupa l'agent: continua en el seu estat i li continuen arribant interaccions, i es pot xatejar en qualsevol estat.",
              "Dreceres — Botons al menú d'Hermes per als usuaris del grup. Amb «Afegir drecera» n'afegeixes una; cadascuna té «Nom» (exemple: «Ex.: Manual de l'agent»), «URL» (exemple: «https://…») i «Mode d'obertura»: «Dins d'Hermes» (per defecte) o «Pestanya nova». La paperera l'elimina. Sense cap, diu «Encara no hi ha dreceres configurades per a aquest grup.». No hi ha màxim.",
              "Gravació — Què es grava quan atén un agent del grup i en quins moments. Vegeu la secció «Gravació» més avall.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Gravació del grup",
        bloques: [
          {
            tipo: "p",
            texto:
              "Primer es tria «Què es grava?»: «Àudio» (la conversa entre l'agent i el client) i/o «Pantalla» (el que l'agent veu i fa a la seva pantalla). Després, «En quins moments?»:",
          },
          {
            tipo: "lista",
            items: [
              "La conversa — No es tria: si es grava alguna cosa, sempre es grava la conversa. Si no hi ha àudio ni pantalla activats, diu «No hi ha res per gravar: activa àudio o pantalla.».",
              "L'espera — Continua gravant mentre la trucada està en espera. S'apaga si no es grava res.",
              "La feina posterior — Grava el temps posterior a la trucada, mentre l'agent classifica la gestió (la feina posterior a la trucada). S'apaga si no es grava res.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Entre la campanya i el grup de treball guanya el més restrictiu: si la campanya té alguna cosa apagada, això no es grava encara que al grup estigui encès. El mateix a l'inrevés.",
          },
        ],
      },
      {
        id: "ficha-cliente",
        titulo: "Pestanya Fitxa del client",
        bloques: [
          {
            tipo: "p",
            texto:
              "Amb el títol «Fitxa del client a Hermes», defineix quines dades del client poden veure i modificar els agents del grup, etiquetes incloses. És una taula amb una fila per camp, agrupada en «Dades bàsiques», «Contacte», «Informació addicional» i «Etiquetes», i dos interruptors per fila: «Veure» i «Modificar».",
          },
          {
            tipo: "lista",
            items: [
              "Veure — Si està apagat, l'agent no veu aquella dada.",
              "Modificar — Només es pot encendre si «Veure» està encès; si apagues «Veure», «Modificar» s'apaga sol.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Si un camp no està configurat per al grup, es pot veure i modificar. La «Informació addicional» es forma amb els camps que s'han anat creant a les importacions (vegeu «Clients»).",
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
              "Permisos efectius — Un usuari té la suma dels permisos i estats auxiliars de tots els seus grups més el que tingui assignat de manera individual. Mai no es resta: els permisos només s'afegeixen. Es veu al detall de l'usuari (vegeu «Usuaris»).",
              "Usuaris sense grup — Poden iniciar la sessió però no tenen permisos ni estats auxiliars operatius.",
              "Estats auxiliars — El selector del grup llegeix el catàleg d'«Estats auxiliars».",
              "Gravació — Es creua amb la de cada campanya (vegeu «Campanyes») i guanya el més restrictiu.",
            ],
          },
        ],
      },
    ],
  },
};
