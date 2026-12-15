import type { ContenidoPagina } from "@/lib/docs/tipos";

// Configuración → Claves de acceso API: qué es una clave, cómo se crea, qué
// puede hacer, cómo se limitan los sitios web y cómo se revoca.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Claves de acceso API",
    resumen:
      "Cómo crear y administrar las claves que permiten que tu página web o otros sistemas de tu empresa se conecten con Atlas: para qué sirve cada una, qué puede hacer y cómo darla de baja.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una clave de acceso API",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una clave de acceso API es como una llave que le das a una aplicación de tu empresa para que pueda conectarse con Atlas. Sin la llave, la aplicación no entra.",
          },
          {
            tipo: "p",
            texto:
              "Por ejemplo, la necesitás para que el chat de tu página web pueda iniciar conversaciones con tus agentes, para que otro sistema de tu empresa consulte los datos de tus clientes, o para que una página tuya maneje el puesto de trabajo del agente (el PAD).",
          },
          {
            tipo: "p",
            texto:
              "Cada clave hace solo lo que vos le permitís. Por eso conviene crear una clave por aplicación, con un nombre que diga para qué es. Las encontrás en Configuración → «Claves de acceso API».",
          },
          {
            tipo: "p",
            texto:
              "Los datos de clientes que una clave puede consultar o modificar son los que se explican en «Clientes».",
          },
        ],
      },
      {
        id: "publica-y-secreta",
        titulo: "Clave pública y clave secreta",
        bloques: [
          {
            tipo: "p",
            texto:
              "Cada vez que creás una clave, Atlas te da dos: una pública y una secreta. Se crean juntas y se dan de baja juntas.",
          },
          {
            tipo: "lista",
            items: [
              "Pública — La que puede ir en tu página web. No es un secreto, porque cualquiera que mire la página la puede ver. La podés volver a copiar desde el listado o desde el detalle cuando quieras. Empieza con «atl_pub_».",
              "Secreta — La que debe quedar guardada solo en tus sistemas, nunca en una página web. Empieza con «atl_sec_». La ves completa una sola vez, cuando creás la clave. Después solo se ve cómo termina (por ejemplo «atl_sec_…7f3c»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Los prefijos «atl_pub_» y «atl_sec_» te ayudan a reconocer de un vistazo qué clave es y de qué tipo, aunque la encuentres en un archivo o en un registro.",
          },
          {
            tipo: "nota",
            texto:
              "La clave secreta no se puede recuperar. Si la perdés, dala de baja («Revocar») y creá otra.",
          },
        ],
      },
      {
        id: "capacidades",
        titulo: "Capacidades",
        bloques: [
          {
            tipo: "p",
            texto:
              "Las capacidades son lo que la clave puede hacer. Las elegís al crearla y después no se pueden cambiar. Si necesitás otras, creás una clave nueva y das de baja la anterior. Elegí solo lo que la aplicación necesita.",
          },
          {
            tipo: "p",
            texto:
              "Al lado de cada capacidad ves con qué clave se usa: «Pública y secreta» o «Solo secreta». Las que dicen «Solo secreta» trabajan con datos de tus clientes, así que solo se usan desde tus sistemas, nunca desde una página web.",
          },
          {
            tipo: "lista",
            items: [
              "Chat — Abrir conversaciones y enviar y recibir mensajes. Sirve para el chat de tu página web o para páginas de atención propias. Pública y secreta.",
              "Videollamada — Iniciar videollamadas entrantes desde una página tuya. Pública y secreta.",
              "Webcall — Iniciar llamadas de voz entrantes desde internet (solo audio, sin línea telefónica) desde una página tuya. Pública y secreta.",
              "Clientes · lectura — Consultar los datos y el historial de contacto de tus clientes. Solo secreta.",
              "Clientes · escritura — Crear y actualizar datos de clientes desde otro sistema de tu empresa. Solo secreta.",
              "Control del agente — Manejar el PAD del agente que tiene la sesión abierta desde otra aplicación web, con su propia sesión. Pública y secreta.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Una clave puede tener varias capacidades. Por ejemplo, «Control del agente» y «Clientes · lectura» para una botonera de llamadas dentro de otro sistema de tu empresa.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Quién puede ver y administrar las claves",
        bloques: [
          {
            tipo: "p",
            texto:
              "Qué puede hacer cada persona con las claves depende de sus grupos. Se configura en «Grupos y roles», en los permisos de la sección «Claves de acceso API». Hay cuatro, y los permisos de una persona se suman entre todos sus grupos.",
          },
          {
            tipo: "lista",
            items: [
              "Ver — Entrar a la pantalla, ver las claves y su detalle, y copiar la clave pública. Sin «Ver», la opción «Claves de acceso API» no aparece en el menú de Configuración. Si alguien llega igual por la dirección, la pantalla le avisa que no tiene permiso.",
              "Crear — Muestra el botón «Crear clave» y permite crear claves nuevas.",
              "Editar — Permite cambiar los «Dominios permitidos» de una clave activa.",
              "Revocar — Permite dar de baja claves, desde el listado o desde el detalle.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Los permisos van encadenados: sin «Ver» no se puede nada más. Si tildás «Crear», «Editar» o «Revocar», «Ver» se tilda solo. Si destildás «Ver», se destildan todos.",
          },
          {
            tipo: "p",
            texto:
              "Si una persona tiene solo «Ver», el listado le muestra un aviso: para crear, editar o revocar necesita los permisos de su grupo en «Grupos y roles».",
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
              "Muestra todas las claves de tu empresa, también las dadas de baja, para que quede constancia de que existieron. Si tocás una fila, se abre el detalle de la clave.",
          },
          {
            tipo: "sub",
            texto: "Columnas",
          },
          {
            tipo: "lista",
            items: [
              "Nombre — El nombre de la clave. Debajo ves desde qué sitios web se acepta la clave pública: «Cualquier dominio», el sitio si hay uno solo, o «sitio y N más» si hay varios (pasando el mouse por encima se ven todos).",
              "Claves — La pública resumida, con un botón «Copiar clave pública» que copia la completa, y la secreta con solo cómo termina. En las claves dadas de baja no aparece el botón de copiar.",
              "Capacidades — Una etiqueta por cada cosa que puede hacer la clave.",
              "Creada por — Quién la creó y cuándo.",
              "Último uso — Fecha y hora de la última vez que se usó, o «Nunca usada».",
              "Estado — «Activa» o «Revocada». En una revocada ves además quién la dio de baja y cuándo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Las columnas «Claves» y «Último uso» no se pueden filtrar. Las demás sí, desde la misma tabla.",
          },
          {
            tipo: "sub",
            texto: "Acciones",
          },
          {
            tipo: "lista",
            items: [
              "Crear clave — Botón de arriba a la derecha. Aparece solo si tenés el permiso «Crear».",
              "Revocar — En el menú de tres puntos de la fila. Te pide confirmación. Aparece solo si tenés el permiso «Revocar» y solo en claves activas.",
              "Abrir el detalle — Tocá la fila. Copiar la clave pública desde el listado no abre el detalle.",
            ],
          },
        ],
      },
      {
        id: "crear",
        titulo: "Cómo crear una clave",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En Configuración → «Claves de acceso API», tocá «Crear clave». Se abre «Nueva clave de acceso API».",
              "Escribí el nombre de la clave.",
              "Tildá las capacidades que necesita la aplicación.",
              "Si querés que la clave pública solo funcione en tus páginas, agregá los «Dominios permitidos».",
              "Tocá «Crear clave». Aparece la pantalla «Clave creada» con las dos claves.",
              "Copiá la pública y la secreta con sus botones «Copiar» y guardalas en un lugar seguro.",
              "Tocá «Listo, ya la guardé». Volvés al listado, donde la clave nueva aparece primera.",
            ],
          },
          {
            tipo: "sub",
            texto: "Campos",
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio. Es texto libre; poné algo que diga para qué aplicación es, por ejemplo «Widget de chat del sitio web». Después no se puede cambiar.",
              "Capacidades — Obligatorio: tildá al menos una. Las opciones son «Chat», «Videollamada», «Webcall», «Clientes · lectura», «Clientes · escritura» y «Control del agente». Después no se pueden cambiar.",
              "Dominios permitidos — Opcional. Es la lista de sitios web (por ejemplo www.bancosur.com.ar) desde los que se acepta la clave pública. Sirve para que nadie pueda usarla desde una página que no es tuya. Solo vale para la pública. Si lo dejás vacío, se acepta desde cualquier sitio.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El botón «Crear clave» queda deshabilitado hasta que haya un nombre y al menos una capacidad.",
          },
          {
            tipo: "sub",
            texto: "Cómo cargar los sitios web",
          },
          {
            tipo: "lista",
            items: [
              "Qué escribir — El nombre del sitio (www.bancosur.com.ar) o su dirección completa (https://ayuda.bancosur.com.ar). Si no escribís el «https://», se agrega solo. Si escribís algo más después del nombre del sitio, se descarta y queda solo el sitio.",
              "Cómo agregarlo — Apretá Enter o el botón «Agregar». Cada sitio queda como una etiqueta.",
              "Qué se acepta — Un nombre de sitio con al menos un punto, o localhost para pruebas. Si no es válido, aparece un aviso debajo del campo.",
              "Repetidos — Si el sitio ya está en la lista, no se agrega dos veces.",
              "Cómo sacarlo — Con la X de la etiqueta.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "La clave secreta completa se muestra solo en la pantalla «Clave creada». Si salís de ahí sin copiarla, no hay forma de volver a verla: tenés que dar de baja la clave y crear otra.",
          },
        ],
      },
      {
        id: "detalle",
        titulo: "El detalle de una clave",
        bloques: [
          {
            tipo: "p",
            texto:
              "Se abre al tocar una fila del listado. Arriba ves el nombre y el estado («Activa» o «Revocada»).",
          },
          {
            tipo: "lista",
            items: [
              "Datos de la clave — La clave pública completa (con botón de copiar si la clave está activa), cómo termina la secreta, quién la creó y cuándo, el último uso y, si está dada de baja, quién la revocó y cuándo.",
              "Capacidades — Lo que puede hacer la clave, cada una con «Pública y secreta» o «Solo secreta». Solo se ven: no se editan.",
              "Dominios permitidos — Es lo único que se puede cambiar de una clave. Si tenés el permiso «Editar» y la clave está activa, cambiás la lista y tocás «Guardar»; «Cancelar» descarta los cambios. Los dos botones se habilitan solo si cambiaste algo. Sin el permiso, o si la clave está revocada, la lista se ve pero no se edita.",
              "Revocar — Al final de la pantalla. Aparece solo si tenés el permiso «Revocar» y la clave está activa.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Poder cambiar los sitios sin tocar nada más te permite, por ejemplo, sumar una página nueva sin dar de baja la clave ni crear otra.",
          },
        ],
      },
      {
        id: "revocar",
        titulo: "Revocar una clave",
        bloques: [
          {
            tipo: "p",
            texto:
              "Podés revocar desde el menú de tres puntos del listado o desde el detalle. En los dos casos aparece una confirmación con el nombre de la clave. Cuando confirmás:",
          },
          {
            tipo: "lista",
            items: [
              "La clave, pública y secreta, deja de funcionar en el momento. Las aplicaciones que la usan pierden el acceso.",
              "No se puede deshacer.",
              "La clave no se borra: queda en el listado como «Revocada», con quién la dio de baja y cuándo.",
              "Ya no se puede copiar su clave pública ni cambiar sus sitios, y no tiene más acciones.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Antes de revocar, asegurate de que la aplicación que usa esa clave ya tenga la nueva. Si no, deja de funcionar apenas confirmes.",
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
              "Una clave por aplicación — Con un nombre claro. Así, si una aplicación tiene un problema, das de baja solo esa clave y las demás siguen andando.",
              "Solo las capacidades necesarias — No se pueden cambiar después, y una clave con permisos de más puede hacer más de lo que debería.",
              "Cargá los «Dominios permitidos» — Sin ellos, la clave pública se acepta desde cualquier sitio. Cargalos para que solo funcione en tus páginas.",
              "La secreta, solo en tus sistemas — Nunca en una página web. Las capacidades «Clientes · lectura» y «Clientes · escritura» se usan solo con la secreta.",
              "Mirá «Último uso» — Una clave que figura como «Nunca usada», o que hace tiempo que no se usa y ya no hace falta, es buena candidata para revocar.",
              "¿Necesitás otras capacidades? — Creá una clave nueva con las correctas, cambiá la aplicación a esa clave y revocá la anterior.",
              "¿No ves la opción en el menú o no podés crear claves? — Es cuestión de los permisos de tu grupo, que se configuran en «Grupos y roles».",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "API access keys",
    resumen:
      "How to create and manage the keys that let your website or other systems in your company connect with Atlas: what each one is for, what it can do and how to switch it off.",
    secciones: [
      {
        id: "que-es",
        titulo: "What an API access key is",
        bloques: [
          {
            tipo: "p",
            texto:
              "An API access key is like a key you hand to one of your company's applications so it can connect with Atlas. Without the key, the application can't get in.",
          },
          {
            tipo: "p",
            texto:
              "For example, you need one so the chat on your website can start conversations with your agents, so another system in your company can look up your customers' data, or so one of your pages can operate the agent's workstation (the PAD).",
          },
          {
            tipo: "p",
            texto:
              "Each key does only what you allow it to do. That is why it is best to create one key per application, with a name that says what it is for. You'll find them in Settings → “API access keys”.",
          },
          {
            tipo: "p",
            texto:
              "The customer data a key can look up or change is the data explained in “Customers”.",
          },
        ],
      },
      {
        id: "publica-y-secreta",
        titulo: "Public key and secret key",
        bloques: [
          {
            tipo: "p",
            texto:
              "Every time you create a key, Atlas gives you two: a public one and a secret one. They are created together and switched off together.",
          },
          {
            tipo: "lista",
            items: [
              "Public — The one that can go on your website. It isn't a secret, because anyone looking at the page can see it. You can copy it again from the list or the detail whenever you want. It starts with “atl_pub_”.",
              "Secret — The one that must stay stored only in your own systems, never on a web page. It starts with “atl_sec_”. You see it in full only once, when you create the key. Afterwards you only see how it ends (for example “atl_sec_…7f3c”).",
            ],
          },
          {
            tipo: "p",
            texto:
              "The prefixes “atl_pub_” and “atl_sec_” help you tell at a glance which key it is and what type, even if you come across it in a file or a record.",
          },
          {
            tipo: "nota",
            texto:
              "The secret key can't be recovered. If you lose it, switch the key off (“Revoke”) and create another one.",
          },
        ],
      },
      {
        id: "capacidades",
        titulo: "Capabilities",
        bloques: [
          {
            tipo: "p",
            texto:
              "Capabilities are what the key can do. You choose them when you create the key and they can't be changed afterwards. If you need different ones, create a new key and switch off the old one. Choose only what the application needs.",
          },
          {
            tipo: "p",
            texto:
              "Next to each capability you see which key it is used with: “Public and secret” or “Secret only”. Those marked “Secret only” work with your customers' data, so they are used only from your own systems, never from a web page.",
          },
          {
            tipo: "lista",
            items: [
              "Chat — Open conversations and send and receive messages. Useful for the chat on your website or your own service pages. Public and secret.",
              "Video call — Start inbound video calls from a page of yours. Public and secret.",
              "Web call — Start inbound voice calls over the internet (audio only, no phone line) from a page of yours. Public and secret.",
              "Customers · read — Look up your customers' data and contact history. Secret only.",
              "Customers · write — Create and update customer data from another system in your company. Secret only.",
              "Agent control — Operate the PAD of the logged-in agent from another web application, using their own session. Public and secret.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A key can have several capabilities. For example, “Agent control” and “Customers · read” for a call button panel inside another system in your company.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Who can see and manage the keys",
        bloques: [
          {
            tipo: "p",
            texto:
              "What each person can do with the keys depends on their groups. It is set up in “Groups and roles”, in the permissions of the “API access keys” section. There are four, and a person's permissions add up across all their groups.",
          },
          {
            tipo: "lista",
            items: [
              "View — Enter the screen, see the keys and their detail, and copy the public key. Without “View”, the “API access keys” option doesn't appear in the Settings menu. If someone gets there anyway by the address, the screen tells them they don't have permission.",
              "Create — Shows the “Create key” button and lets you create new keys.",
              "Edit — Lets you change the “Allowed domains” of an active key.",
              "Revoke — Lets you switch keys off, from the list or from the detail.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Permissions are chained: without “View” you can't do anything else. If you tick “Create”, “Edit” or “Revoke”, “View” is ticked automatically. If you untick “View”, all of them are unticked.",
          },
          {
            tipo: "p",
            texto:
              "If a person has only “View”, the list shows a notice: to create, edit or revoke they need their group's permissions in “Groups and roles”.",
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
              "It shows all your company's keys, including the ones switched off, so there is a record that they existed. If you click a row, the key's detail opens.",
          },
          {
            tipo: "sub",
            texto: "Columns",
          },
          {
            tipo: "lista",
            items: [
              "Name — The key's name. Below it you see which websites the public key is accepted from: “Any domain”, the site if there is just one, or “site and N more” if there are several (hover to see them all).",
              "Keys — The public key shortened, with a “Copy public key” button that copies the full one, and the secret key showing only how it ends. Keys that have been switched off have no copy button.",
              "Capabilities — One badge for each thing the key can do.",
              "Created by — Who created it and when.",
              "Last used — Date and time it was last used, or “Never used”.",
              "Status — “Active” or “Revoked”. For a revoked key you also see who switched it off and when.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The “Keys” and “Last used” columns can't be filtered. The others can, from the table itself.",
          },
          {
            tipo: "sub",
            texto: "Actions",
          },
          {
            tipo: "lista",
            items: [
              "Create key — Button at the top right. It appears only if you have the “Create” permission.",
              "Revoke — In the row's three-dot menu. It asks you to confirm. It appears only if you have the “Revoke” permission and only on active keys.",
              "Open the detail — Click the row. Copying the public key from the list doesn't open the detail.",
            ],
          },
        ],
      },
      {
        id: "crear",
        titulo: "How to create a key",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In Settings → “API access keys”, click “Create key”. “New API access key” opens.",
              "Type the key's name.",
              "Tick the capabilities the application needs.",
              "If you want the public key to work only on your pages, add the “Allowed domains”.",
              "Click “Create key”. The “Key created” screen appears with both keys.",
              "Copy the public and the secret key with their “Copy” buttons and store them somewhere safe.",
              "Click “Done, I saved it”. You go back to the list, where the new key appears first.",
            ],
          },
          {
            tipo: "sub",
            texto: "Fields",
          },
          {
            tipo: "lista",
            items: [
              "Name — Required. Free text; use something that says which application it is for, for example “Website chat widget”. It can't be changed afterwards.",
              "Capabilities — Required: tick at least one. The options are “Chat”, “Video call”, “Web call”, “Customers · read”, “Customers · write” and “Agent control”. They can't be changed afterwards.",
              "Allowed domains — Optional. The list of websites (for example www.bancosur.com.ar) the public key is accepted from. It stops anyone from using it on a page that isn't yours. It applies to the public key only. If you leave it empty, it is accepted from any site.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The “Create key” button stays disabled until there is a name and at least one capability.",
          },
          {
            tipo: "sub",
            texto: "How to enter the websites",
          },
          {
            tipo: "lista",
            items: [
              "What to type — The site's name (www.bancosur.com.ar) or its full address (https://ayuda.bancosur.com.ar). If you don't type the “https://”, it is added for you. If you type anything after the site's name, it is dropped and only the site is kept.",
              "How to add it — Press Enter or the “Add” button. Each site becomes a badge.",
              "What is accepted — A site name with at least one dot, or localhost for testing. If it isn't valid, a notice appears under the field.",
              "Duplicates — If the site is already in the list, it isn't added twice.",
              "How to remove it — With the X on the badge.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "The full secret key is shown only on the “Key created” screen. If you leave it without copying the key, there is no way to see it again: you have to switch the key off and create another one.",
          },
        ],
      },
      {
        id: "detalle",
        titulo: "A key's detail",
        bloques: [
          {
            tipo: "p",
            texto:
              "It opens when you click a row in the list. At the top you see the name and the status (“Active” or “Revoked”).",
          },
          {
            tipo: "lista",
            items: [
              "Key details — The full public key (with a copy button if the key is active), how the secret key ends, who created it and when, the last use and, if it has been switched off, who revoked it and when.",
              "Capabilities — What the key can do, each with “Public and secret” or “Secret only”. They are view-only: they can't be edited.",
              "Allowed domains — The only thing you can change on a key. If you have the “Edit” permission and the key is active, you change the list and click “Save”; “Cancel” discards the changes. Both buttons are enabled only if you changed something. Without the permission, or if the key is revoked, you can see the list but not edit it.",
              "Revoke — At the bottom of the screen. It appears only if you have the “Revoke” permission and the key is active.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Being able to change the sites without touching anything else lets you, for example, add a new page without switching off the key or creating another one.",
          },
        ],
      },
      {
        id: "revocar",
        titulo: "Revoking a key",
        bloques: [
          {
            tipo: "p",
            texto:
              "You can revoke from the list's three-dot menu or from the detail. Either way, a confirmation appears with the key's name. When you confirm:",
          },
          {
            tipo: "lista",
            items: [
              "The key, public and secret, stops working immediately. The applications using it lose access.",
              "It can't be undone.",
              "The key isn't deleted: it stays in the list as “Revoked”, with who switched it off and when.",
              "Its public key can no longer be copied nor its sites changed, and it has no more actions.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Before revoking, make sure the application using that key already has the new one. Otherwise it stops working as soon as you confirm.",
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
              "One key per application — With a clear name. That way, if an application has a problem, you switch off only that key and the others keep working.",
              "Only the capabilities needed — They can't be changed afterwards, and a key with extra permissions can do more than it should.",
              "Fill in the “Allowed domains” — Without them, the public key is accepted from any site. Add them so it works only on your pages.",
              "The secret key, only in your own systems — Never on a web page. The “Customers · read” and “Customers · write” capabilities are used only with the secret key.",
              "Check “Last used” — A key that shows “Never used”, or that hasn't been used for a long time and is no longer needed, is a good candidate to revoke.",
              "Need other capabilities? — Create a new key with the right ones, switch the application over to it and revoke the old one.",
              "Can't see the option in the menu or can't create keys? — It's a matter of your group's permissions, which are set up in “Groups and roles”.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Chaves de acesso API",
    resumen:
      "Como criar e administrar as chaves que permitem que o seu site ou outros sistemas da sua empresa se conectem ao Atlas: para que serve cada uma, o que pode fazer e como desativá-la.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é uma chave de acesso API",
        bloques: [
          {
            tipo: "p",
            texto:
              "Uma chave de acesso API é como uma chave que você entrega a uma aplicação da sua empresa para que ela possa se conectar ao Atlas. Sem a chave, a aplicação não entra.",
          },
          {
            tipo: "p",
            texto:
              "Por exemplo, você precisa dela para que o chat do seu site possa iniciar conversas com os seus agentes, para que outro sistema da sua empresa consulte os dados dos seus clientes, ou para que uma página sua opere o posto de trabalho do agente (o PAD).",
          },
          {
            tipo: "p",
            texto:
              "Cada chave faz só o que você permite. Por isso convém criar uma chave por aplicação, com um nome que diga para que ela serve. Você as encontra em Configurações → «Chaves de acesso API».",
          },
          {
            tipo: "p",
            texto:
              "Os dados de clientes que uma chave pode consultar ou modificar são os explicados em «Clientes».",
          },
        ],
      },
      {
        id: "publica-y-secreta",
        titulo: "Chave pública e chave secreta",
        bloques: [
          {
            tipo: "p",
            texto:
              "Cada vez que você cria uma chave, o Atlas entrega duas: uma pública e uma secreta. Elas são criadas juntas e desativadas juntas.",
          },
          {
            tipo: "lista",
            items: [
              "Pública — A que pode ir no seu site. Não é um segredo, porque qualquer pessoa que olhe a página pode vê-la. Você pode copiá-la de novo na lista ou no detalhe quando quiser. Começa com «atl_pub_».",
              "Secreta — A que deve ficar guardada só nos seus sistemas, nunca em uma página web. Começa com «atl_sec_». Você a vê completa uma única vez, quando cria a chave. Depois só se vê como ela termina (por exemplo «atl_sec_…7f3c»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Os prefixos «atl_pub_» e «atl_sec_» ajudam a reconhecer de relance qual chave é e de que tipo, mesmo que você a encontre em um arquivo ou em um registro.",
          },
          {
            tipo: "nota",
            texto:
              "A chave secreta não pode ser recuperada. Se você a perder, desative-a («Revogar») e crie outra.",
          },
        ],
      },
      {
        id: "capacidades",
        titulo: "Capacidades",
        bloques: [
          {
            tipo: "p",
            texto:
              "As capacidades são o que a chave pode fazer. Você as escolhe ao criá-la e depois não podem ser alteradas. Se precisar de outras, crie uma chave nova e desative a anterior. Escolha só o que a aplicação precisa.",
          },
          {
            tipo: "p",
            texto:
              "Ao lado de cada capacidade você vê com qual chave ela é usada: «Pública e secreta» ou «Só secreta». As que dizem «Só secreta» trabalham com dados dos seus clientes, então só são usadas a partir dos seus sistemas, nunca de uma página web.",
          },
          {
            tipo: "lista",
            items: [
              "Chat — Abrir conversas e enviar e receber mensagens. Serve para o chat do seu site ou para páginas de atendimento próprias. Pública e secreta.",
              "Videochamada — Iniciar videochamadas de entrada a partir de uma página sua. Pública e secreta.",
              "Webcall — Iniciar chamadas de voz de entrada pela internet (só áudio, sem linha telefônica) a partir de uma página sua. Pública e secreta.",
              "Clientes · leitura — Consultar os dados e o histórico de contato dos seus clientes. Só secreta.",
              "Clientes · escrita — Criar e atualizar dados de clientes a partir de outro sistema da sua empresa. Só secreta.",
              "Controle do agente — Operar o PAD do agente que está com a sessão aberta a partir de outra aplicação web, com a própria sessão dele. Pública e secreta.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Uma chave pode ter várias capacidades. Por exemplo, «Controle do agente» e «Clientes · leitura» para uma botoeira de chamadas dentro de outro sistema da sua empresa.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Quem pode ver e administrar as chaves",
        bloques: [
          {
            tipo: "p",
            texto:
              "O que cada pessoa pode fazer com as chaves depende dos seus grupos. Isso é configurado em «Grupos e funções», nas permissões da seção «Chaves de acesso API». São quatro, e as permissões de uma pessoa se somam entre todos os seus grupos.",
          },
          {
            tipo: "lista",
            items: [
              "Ver — Entrar na tela, ver as chaves e o detalhe delas, e copiar a chave pública. Sem «Ver», a opção «Chaves de acesso API» não aparece no menu de Configurações. Se alguém chegar mesmo assim pelo endereço, a tela avisa que não tem permissão.",
              "Criar — Mostra o botão «Criar chave» e permite criar chaves novas.",
              "Editar — Permite alterar os «Domínios permitidos» de uma chave ativa.",
              "Revogar — Permite desativar chaves, na lista ou no detalhe.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "As permissões são encadeadas: sem «Ver» não é possível fazer mais nada. Se você marcar «Criar», «Editar» ou «Revogar», «Ver» é marcada sozinha. Se desmarcar «Ver», todas são desmarcadas.",
          },
          {
            tipo: "p",
            texto:
              "Se uma pessoa tem só «Ver», a lista mostra um aviso: para criar, editar ou revogar, ela precisa das permissões do seu grupo em «Grupos e funções».",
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
              "Mostra todas as chaves da sua empresa, inclusive as desativadas, para que fique registro de que existiram. Se você clicar em uma linha, abre o detalhe da chave.",
          },
          {
            tipo: "sub",
            texto: "Colunas",
          },
          {
            tipo: "lista",
            items: [
              "Nome — O nome da chave. Abaixo você vê de quais sites a chave pública é aceita: «Qualquer domínio», o site se houver um só, ou «site e mais N» se houver vários (passando o mouse por cima aparecem todos).",
              "Chaves — A pública resumida, com um botão «Copiar chave pública» que copia a completa, e a secreta só com o final. Nas chaves desativadas o botão de copiar não aparece.",
              "Capacidades — Uma etiqueta para cada coisa que a chave pode fazer.",
              "Criada por — Quem a criou e quando.",
              "Último uso — Data e hora da última vez que foi usada, ou «Nunca usada».",
              "Estado — «Ativa» ou «Revogada». Em uma revogada você vê também quem a desativou e quando.",
            ],
          },
          {
            tipo: "p",
            texto:
              "As colunas «Chaves» e «Último uso» não podem ser filtradas. As demais sim, na própria tabela.",
          },
          {
            tipo: "sub",
            texto: "Ações",
          },
          {
            tipo: "lista",
            items: [
              "Criar chave — Botão no canto superior direito. Aparece só se você tem a permissão «Criar».",
              "Revogar — No menu de três pontos da linha. Pede confirmação. Aparece só se você tem a permissão «Revogar» e só em chaves ativas.",
              "Abrir o detalhe — Clique na linha. Copiar a chave pública na lista não abre o detalhe.",
            ],
          },
        ],
      },
      {
        id: "crear",
        titulo: "Como criar uma chave",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Em Configurações → «Chaves de acesso API», clique em «Criar chave». Abre «Nova chave de acesso API».",
              "Escreva o nome da chave.",
              "Marque as capacidades de que a aplicação precisa.",
              "Se quiser que a chave pública funcione só nas suas páginas, adicione os «Domínios permitidos».",
              "Clique em «Criar chave». Aparece a tela «Chave criada» com as duas chaves.",
              "Copie a pública e a secreta com os botões «Copiar» e guarde-as em um lugar seguro.",
              "Clique em «Pronto, já guardei». Você volta para a lista, onde a chave nova aparece primeiro.",
            ],
          },
          {
            tipo: "sub",
            texto: "Campos",
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório. É texto livre; use algo que diga para qual aplicação ela é, por exemplo «Widget de chat do site». Depois não pode ser alterado.",
              "Capacidades — Obrigatório: marque pelo menos uma. As opções são «Chat», «Videochamada», «Webcall», «Clientes · leitura», «Clientes · escrita» e «Controle do agente». Depois não podem ser alteradas.",
              "Domínios permitidos — Opcional. É a lista de sites (por exemplo www.bancosur.com.ar) a partir dos quais a chave pública é aceita. Serve para que ninguém possa usá-la em uma página que não é sua. Vale só para a pública. Se ficar vazio, ela é aceita de qualquer site.",
            ],
          },
          {
            tipo: "p",
            texto:
              "O botão «Criar chave» fica desabilitado até que haja um nome e pelo menos uma capacidade.",
          },
          {
            tipo: "sub",
            texto: "Como cadastrar os sites",
          },
          {
            tipo: "lista",
            items: [
              "O que escrever — O nome do site (www.bancosur.com.ar) ou o endereço completo (https://ayuda.bancosur.com.ar). Se você não escrever o «https://», ele é adicionado sozinho. Se escrever algo mais depois do nome do site, isso é descartado e fica só o site.",
              "Como adicionar — Pressione Enter ou o botão «Adicionar». Cada site fica como uma etiqueta.",
              "O que é aceito — Um nome de site com pelo menos um ponto, ou localhost para testes. Se não for válido, aparece um aviso abaixo do campo.",
              "Repetidos — Se o site já está na lista, não é adicionado duas vezes.",
              "Como remover — Com o X da etiqueta.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "A chave secreta completa é mostrada só na tela «Chave criada». Se você sair de lá sem copiá-la, não há como vê-la de novo: é preciso desativar a chave e criar outra.",
          },
        ],
      },
      {
        id: "detalle",
        titulo: "O detalhe de uma chave",
        bloques: [
          {
            tipo: "p",
            texto:
              "Abre ao clicar em uma linha da lista. No topo você vê o nome e o estado («Ativa» ou «Revogada»).",
          },
          {
            tipo: "lista",
            items: [
              "Dados da chave — A chave pública completa (com botão de copiar se a chave está ativa), como a secreta termina, quem a criou e quando, o último uso e, se estiver desativada, quem a revogou e quando.",
              "Capacidades — O que a chave pode fazer, cada uma com «Pública e secreta» ou «Só secreta». Só podem ser vistas: não são editadas.",
              "Domínios permitidos — É a única coisa que pode ser alterada em uma chave. Se você tem a permissão «Editar» e a chave está ativa, altera a lista e clica em «Salvar»; «Cancelar» descarta as alterações. Os dois botões só são habilitados se você mudou algo. Sem a permissão, ou se a chave está revogada, a lista aparece mas não pode ser editada.",
              "Revogar — No final da tela. Aparece só se você tem a permissão «Revogar» e a chave está ativa.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Poder alterar os sites sem mexer em mais nada permite, por exemplo, incluir uma página nova sem desativar a chave nem criar outra.",
          },
        ],
      },
      {
        id: "revocar",
        titulo: "Revogar uma chave",
        bloques: [
          {
            tipo: "p",
            texto:
              "Você pode revogar pelo menu de três pontos da lista ou pelo detalhe. Nos dois casos aparece uma confirmação com o nome da chave. Quando você confirma:",
          },
          {
            tipo: "lista",
            items: [
              "A chave, pública e secreta, deixa de funcionar na hora. As aplicações que a usam perdem o acesso.",
              "Não é possível desfazer.",
              "A chave não é apagada: fica na lista como «Revogada», com quem a desativou e quando.",
              "Já não é possível copiar a chave pública nem alterar os sites, e ela não tem mais ações.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Antes de revogar, confirme que a aplicação que usa essa chave já tem a nova. Caso contrário, ela deixa de funcionar assim que você confirmar.",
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
              "Uma chave por aplicação — Com um nome claro. Assim, se uma aplicação tiver um problema, você desativa só essa chave e as demais continuam funcionando.",
              "Só as capacidades necessárias — Não podem ser alteradas depois, e uma chave com permissões demais pode fazer mais do que deveria.",
              "Cadastre os «Domínios permitidos» — Sem eles, a chave pública é aceita de qualquer site. Cadastre-os para que ela funcione só nas suas páginas.",
              "A secreta, só nos seus sistemas — Nunca em uma página web. As capacidades «Clientes · leitura» e «Clientes · escrita» são usadas só com a secreta.",
              "Olhe o «Último uso» — Uma chave que aparece como «Nunca usada», ou que não é usada há tempo e já não faz falta, é uma boa candidata para revogar.",
              "Precisa de outras capacidades? — Crie uma chave nova com as corretas, mude a aplicação para essa chave e revogue a anterior.",
              "Não vê a opção no menu ou não consegue criar chaves? — É questão das permissões do seu grupo, que são configuradas em «Grupos e funções».",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Claus d'accés API",
    resumen:
      "Com crear i administrar les claus que permeten que el teu lloc web o altres sistemes de la teva empresa es connectin amb Atlas: per a què serveix cadascuna, què pot fer i com donar-la de baixa.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és una clau d'accés API",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una clau d'accés API és com una clau que dones a una aplicació de la teva empresa perquè es pugui connectar amb Atlas. Sense la clau, l'aplicació no hi entra.",
          },
          {
            tipo: "p",
            texto:
              "Per exemple, la necessites perquè el xat del teu lloc web pugui iniciar converses amb els teus agents, perquè un altre sistema de la teva empresa consulti les dades dels teus clients, o perquè una pàgina teva operi el lloc de treball de l'agent (el PAD).",
          },
          {
            tipo: "p",
            texto:
              "Cada clau fa només el que tu li permets. Per això convé crear una clau per aplicació, amb un nom que digui per a què és. Les trobes a Configuració → «Claus d'accés API».",
          },
          {
            tipo: "p",
            texto:
              "Les dades de clients que una clau pot consultar o modificar són les que s'expliquen a «Clients».",
          },
        ],
      },
      {
        id: "publica-y-secreta",
        titulo: "Clau pública i clau secreta",
        bloques: [
          {
            tipo: "p",
            texto:
              "Cada vegada que crees una clau, Atlas te'n dona dues: una pública i una secreta. Es creen juntes i es donen de baixa juntes.",
          },
          {
            tipo: "lista",
            items: [
              "Pública — La que pot anar al teu lloc web. No és un secret, perquè qualsevol que miri la pàgina la pot veure. La pots tornar a copiar des del llistat o des del detall quan vulguis. Comença amb «atl_pub_».",
              "Secreta — La que s'ha de guardar només als teus sistemes, mai en una pàgina web. Comença amb «atl_sec_». La veus completa una sola vegada, quan crees la clau. Després només es veu com acaba (per exemple «atl_sec_…7f3c»).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Els prefixos «atl_pub_» i «atl_sec_» t'ajuden a reconèixer d'un cop d'ull quina clau és i de quin tipus, encara que la trobis en un fitxer o en un registre.",
          },
          {
            tipo: "nota",
            texto:
              "La clau secreta no es pot recuperar. Si la perds, dona-la de baixa («Revocar») i crea'n una altra.",
          },
        ],
      },
      {
        id: "capacidades",
        titulo: "Capacitats",
        bloques: [
          {
            tipo: "p",
            texto:
              "Les capacitats són el que la clau pot fer. Les tries en crear-la i després no es poden canviar. Si en necessites d'altres, crea una clau nova i dona de baixa l'anterior. Tria només el que l'aplicació necessita.",
          },
          {
            tipo: "p",
            texto:
              "Al costat de cada capacitat veus amb quina clau es fa servir: «Pública i secreta» o «Només secreta». Les que diuen «Només secreta» treballen amb dades dels teus clients, així que només es fan servir des dels teus sistemes, mai des d'una pàgina web.",
          },
          {
            tipo: "lista",
            items: [
              "Xat — Obrir converses i enviar i rebre missatges. Serveix per al xat del teu lloc web o per a pàgines d'atenció pròpies. Pública i secreta.",
              "Videotrucada — Iniciar videotrucades entrants des d'una pàgina teva. Pública i secreta.",
              "Webcall — Iniciar trucades de veu entrants des d'internet (només àudio, sense línia telefònica) des d'una pàgina teva. Pública i secreta.",
              "Clients · lectura — Consultar les dades i l'historial de contacte dels teus clients. Només secreta.",
              "Clients · escriptura — Crear i actualitzar dades de clients des d'un altre sistema de la teva empresa. Només secreta.",
              "Control de l'agent — Operar el PAD de l'agent que té la sessió oberta des d'una altra aplicació web, amb la seva pròpia sessió. Pública i secreta.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Una clau pot tenir diverses capacitats. Per exemple, «Control de l'agent» i «Clients · lectura» per a una botonera de trucades dins d'un altre sistema de la teva empresa.",
          },
        ],
      },
      {
        id: "permisos",
        titulo: "Qui pot veure i administrar les claus",
        bloques: [
          {
            tipo: "p",
            texto:
              "Què pot fer cada persona amb les claus depèn dels seus grups. Es configura a «Grups i rols», als permisos de la secció «Claus d'accés API». N'hi ha quatre, i els permisos d'una persona se sumen entre tots els seus grups.",
          },
          {
            tipo: "lista",
            items: [
              "Veure — Entrar a la pantalla, veure les claus i el seu detall, i copiar la clau pública. Sense «Veure», l'opció «Claus d'accés API» no apareix al menú de Configuració. Si algú hi arriba igualment per l'adreça, la pantalla l'avisa que no té permís.",
              "Crear — Mostra el botó «Crear clau» i permet crear claus noves.",
              "Editar — Permet canviar els «Dominis permesos» d'una clau activa.",
              "Revocar — Permet donar de baixa claus, des del llistat o des del detall.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Els permisos van encadenats: sense «Veure» no es pot fer res més. Si marques «Crear», «Editar» o «Revocar», «Veure» es marca sol. Si desmarques «Veure», es desmarquen tots.",
          },
          {
            tipo: "p",
            texto:
              "Si una persona té només «Veure», el llistat li mostra un avís: per crear, editar o revocar necessita els permisos del seu grup a «Grups i rols».",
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
              "Mostra totes les claus de la teva empresa, també les donades de baixa, perquè quedi constància que van existir. Si toques una fila, s'obre el detall de la clau.",
          },
          {
            tipo: "sub",
            texto: "Columnes",
          },
          {
            tipo: "lista",
            items: [
              "Nom — El nom de la clau. A sota veus des de quins llocs web s'accepta la clau pública: «Qualsevol domini», el lloc si n'hi ha un de sol, o «lloc i N més» si n'hi ha diversos (passant el ratolí per sobre es veuen tots).",
              "Claus — La pública resumida, amb un botó «Copiar clau pública» que copia la completa, i la secreta només amb com acaba. A les claus donades de baixa no apareix el botó de copiar.",
              "Capacitats — Una etiqueta per cada cosa que pot fer la clau.",
              "Creada per — Qui la va crear i quan.",
              "Últim ús — Data i hora de l'última vegada que es va fer servir, o «Mai utilitzada».",
              "Estat — «Activa» o «Revocada». En una de revocada veus també qui la va donar de baixa i quan.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Les columnes «Claus» i «Últim ús» no es poden filtrar. Les altres sí, des de la mateixa taula.",
          },
          {
            tipo: "sub",
            texto: "Accions",
          },
          {
            tipo: "lista",
            items: [
              "Crear clau — Botó de dalt a la dreta. Apareix només si tens el permís «Crear».",
              "Revocar — Al menú de tres punts de la fila. Et demana confirmació. Apareix només si tens el permís «Revocar» i només en claus actives.",
              "Obrir el detall — Toca la fila. Copiar la clau pública des del llistat no obre el detall.",
            ],
          },
        ],
      },
      {
        id: "crear",
        titulo: "Com crear una clau",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "A Configuració → «Claus d'accés API», toca «Crear clau». S'obre «Nova clau d'accés API».",
              "Escriu el nom de la clau.",
              "Marca les capacitats que necessita l'aplicació.",
              "Si vols que la clau pública només funcioni a les teves pàgines, afegeix els «Dominis permesos».",
              "Toca «Crear clau». Apareix la pantalla «Clau creada» amb les dues claus.",
              "Copia la pública i la secreta amb els botons «Copiar» i guarda-les en un lloc segur.",
              "Toca «Fet, ja l'he guardada». Tornes al llistat, on la clau nova apareix la primera.",
            ],
          },
          {
            tipo: "sub",
            texto: "Camps",
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori. És text lliure; posa-hi alguna cosa que digui per a quina aplicació és, per exemple «Widget de xat del lloc web». Després no es pot canviar.",
              "Capacitats — Obligatori: marca'n almenys una. Les opcions són «Xat», «Videotrucada», «Webcall», «Clients · lectura», «Clients · escriptura» i «Control de l'agent». Després no es poden canviar.",
              "Dominis permesos — Opcional. És la llista de llocs web (per exemple www.bancosur.com.ar) des dels quals s'accepta la clau pública. Serveix perquè ningú no la pugui fer servir des d'una pàgina que no és teva. Només val per a la pública. Si ho deixes buit, s'accepta des de qualsevol lloc.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El botó «Crear clau» queda deshabilitat fins que hi ha un nom i almenys una capacitat.",
          },
          {
            tipo: "sub",
            texto: "Com afegir els llocs web",
          },
          {
            tipo: "lista",
            items: [
              "Què cal escriure — El nom del lloc (www.bancosur.com.ar) o la seva adreça completa (https://ayuda.bancosur.com.ar). Si no escrius «https://», s'afegeix sol. Si escrius alguna cosa més després del nom del lloc, es descarta i queda només el lloc.",
              "Com afegir-lo — Prem Enter o el botó «Afegeix». Cada lloc queda com una etiqueta.",
              "Què s'accepta — Un nom de lloc amb almenys un punt, o localhost per a proves. Si no és vàlid, apareix un avís a sota del camp.",
              "Repetits — Si el lloc ja és a la llista, no s'afegeix dues vegades.",
              "Com treure'l — Amb la X de l'etiqueta.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "La clau secreta completa només es mostra a la pantalla «Clau creada». Si en surts sense copiar-la, no hi ha manera de tornar-la a veure: has de donar de baixa la clau i crear-ne una altra.",
          },
        ],
      },
      {
        id: "detalle",
        titulo: "El detall d'una clau",
        bloques: [
          {
            tipo: "p",
            texto:
              "S'obre en tocar una fila del llistat. A dalt veus el nom i l'estat («Activa» o «Revocada»).",
          },
          {
            tipo: "lista",
            items: [
              "Dades de la clau — La clau pública completa (amb botó de copiar si la clau està activa), com acaba la secreta, qui la va crear i quan, l'últim ús i, si està donada de baixa, qui la va revocar i quan.",
              "Capacitats — El que pot fer la clau, cadascuna amb «Pública i secreta» o «Només secreta». Només es veuen: no s'editen.",
              "Dominis permesos — És l'únic que es pot canviar d'una clau. Si tens el permís «Editar» i la clau està activa, canvies la llista i toques «Desa»; «Cancel·la» descarta els canvis. Els dos botons només s'habiliten si has canviat alguna cosa. Sense el permís, o si la clau està revocada, la llista es veu però no s'edita.",
              "Revocar — Al final de la pantalla. Apareix només si tens el permís «Revocar» i la clau està activa.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Poder canviar els llocs sense tocar res més et permet, per exemple, sumar una pàgina nova sense donar de baixa la clau ni crear-ne una altra.",
          },
        ],
      },
      {
        id: "revocar",
        titulo: "Revocar una clau",
        bloques: [
          {
            tipo: "p",
            texto:
              "Pots revocar des del menú de tres punts del llistat o des del detall. En tots dos casos apareix una confirmació amb el nom de la clau. Quan confirmes:",
          },
          {
            tipo: "lista",
            items: [
              "La clau, pública i secreta, deixa de funcionar a l'instant. Les aplicacions que la fan servir perden l'accés.",
              "No es pot desfer.",
              "La clau no s'esborra: queda al llistat com a «Revocada», amb qui la va donar de baixa i quan.",
              "Ja no se'n pot copiar la clau pública ni canviar-ne els llocs, i no té més accions.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Abans de revocar, assegura't que l'aplicació que fa servir aquesta clau ja té la nova. Si no, deixa de funcionar tan bon punt confirmis.",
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
              "Una clau per aplicació — Amb un nom clar. Així, si una aplicació té un problema, dones de baixa només aquesta clau i les altres continuen funcionant.",
              "Només les capacitats necessàries — No es poden canviar després, i una clau amb permisos de més pot fer més del que hauria de fer.",
              "Afegeix els «Dominis permesos» — Sense ells, la clau pública s'accepta des de qualsevol lloc. Afegeix-los perquè només funcioni a les teves pàgines.",
              "La secreta, només als teus sistemes — Mai en una pàgina web. Les capacitats «Clients · lectura» i «Clients · escriptura» només es fan servir amb la secreta.",
              "Mira l'«Últim ús» — Una clau que figura com a «Mai utilitzada», o que fa temps que no es fa servir i ja no cal, és una bona candidata per revocar.",
              "Necessites altres capacitats? — Crea una clau nova amb les correctes, canvia l'aplicació a aquesta clau i revoca l'anterior.",
              "No veus l'opció al menú o no pots crear claus? — És qüestió dels permisos del teu grup, que es configuren a «Grups i rols».",
            ],
          },
        ],
      },
    ],
  },
};
