import type { ContenidoPagina } from "@/lib/docs/tipos";

// Campañas y proyectos: el listado agrupado por proyecto, el alta y la edición
// de una campaña (solapas General, parámetros y Usuarios) y el alta, edición y
// eliminación de un proyecto, que se gestiona desde la misma pantalla.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Campañas",
    resumen:
      "Cómo organizar la operación en campañas y proyectos: qué configura cada solapa, qué se hereda del proyecto y qué reglas hay que conocer.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una campaña y qué es un proyecto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una campaña es la unidad con la que se organiza la atención: define qué pueden hacer los agentes durante la interacción, qué se graba, desde qué líneas se llama y quiénes la operan. Los agentes trabajan sobre campañas.",
          },
          {
            tipo: "p",
            texto:
              "Un proyecto agrupa campañas que comparten una misma configuración de base: horarios de atención, grupo de clasificaciones y grupo de feriados. Cada campaña pertenece a un solo proyecto y, salvo que la personalices, toma esa configuración del proyecto. Así cargás los horarios una vez y no campaña por campaña.",
          },
          {
            tipo: "p",
            texto:
              "No hay una sección «Proyectos» aparte: los proyectos se ven y se gestionan desde la pantalla «Campañas», que muestra las campañas agrupadas por proyecto.",
          },
          { tipo: "sub", texto: "Con qué se relaciona" },
          {
            tipo: "lista",
            items: [
              "Proyecto — Toda campaña pertenece a uno. De él hereda horarios, grupo de clasificaciones, grupo de marcas, grupo de plantillas, grupo de feriados y lista de exclusión.",
              "Cuentas — Una campaña puede tener asociadas cuentas salientes: las líneas desde las que se hacen las llamadas. Ver «Cuentas salientes manuales» más abajo y la documentación de «Cuentas».",
              "Clasificaciones, Marcas, Feriados y Listas de exclusión — La campaña elige grupos o listas que ya existen en esas secciones. Desde acá solo se asignan y se ven; el contenido se edita en cada sección.",
              "Usuarios — Los agentes asignados son los que operan la campaña.",
              "Grupos de trabajo — La grabación se configura también en el grupo de trabajo, y entre los dos gana lo más restrictivo (ver «Grabación»).",
            ],
          },
        ],
      },
      {
        id: "listado",
        titulo: "El listado de campañas",
        bloques: [
          {
            tipo: "p",
            texto:
              "La pantalla «Campañas» muestra una tabla con las campañas agrupadas por proyecto. Cada grupo arranca desplegado y tiene como encabezado el nombre del proyecto con un ícono de lápiz: tocalo para editar ese proyecto (el tooltip dice «Editar proyecto»).",
          },
          { tipo: "sub", texto: "Columnas" },
          {
            tipo: "lista",
            items: [
              "Proyecto — El grupo al que pertenece la campaña. Si el proyecto no se encuentra, figura «Sin proyecto».",
              "Nombre — El nombre de la campaña. Es un enlace: lleva a su edición.",
              "Usuarios asignados — Cuántos usuarios operan la campaña.",
              "Cuentas salientes manuales — Cuántas cuentas salientes tiene asociadas.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Un proyecto que todavía no tiene campañas también aparece, con una fila que dice «Sin campañas» y sin acciones. Es la forma de llegar a un proyecto vacío para editarlo o eliminarlo.",
          },
          { tipo: "sub", texto: "Búsqueda" },
          {
            tipo: "p",
            texto:
              "La tabla trae un campo de búsqueda siempre visible para filtrar las filas. La tabla no se pagina: si hay más filas de las que entran en pantalla, se desplaza adentro con el encabezado fijo.",
          },
          { tipo: "sub", texto: "Acciones del encabezado" },
          {
            tipo: "lista",
            items: [
              "Nuevo proyecto — Abre el alta de un proyecto (ver «Crear un proyecto»).",
              "Nueva campaña — Abre el alta de una campaña (ver «Crear una campaña»).",
            ],
          },
          { tipo: "sub", texto: "Acciones por fila" },
          {
            tipo: "lista",
            items: [
              "Editar — Abre la edición de la campaña.",
              "Asignar usuarios — Abre la edición de la campaña para sumar o quitar usuarios en la solapa «Usuarios».",
              "Duplicar — Pensada para crear una campaña nueva a partir de una existente.",
              "Eliminar — Acción destructiva, en rojo: pide confirmación antes de quitar la campaña.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "No hay acciones masivas ni selección de varias filas: cada acción se aplica a una campaña por vez.",
          },
        ],
      },
      {
        id: "crear-campania",
        titulo: "Crear una campaña",
        bloques: [
          {
            tipo: "p",
            texto:
              "El alta pide lo mínimo para empezar: nombre y proyecto. Todo lo demás es opcional y se puede completar más adelante desde la edición. Mientras no lo definas, la campaña hereda la configuración del proyecto y usa los valores por defecto de los parámetros.",
          },
          {
            tipo: "pasos",
            items: [
              "En «Campañas» tocá «Nueva campaña» (o «Nueva campaña en este proyecto» desde la edición de un proyecto).",
              "En «Información general» escribí el «Nombre» y elegí el «Proyecto».",
              "Si querés, completá «Descripción» y «Objetivo».",
              "Si la campaña va a hacer llamadas salientes, elegí sus «Cuentas salientes manuales». Es opcional.",
              "A la derecha, en «Configuración heredada del proyecto», asigná grupos o listas solo si la campaña necesita algo distinto del proyecto, y activá «Personalizar» en los horarios si querés horarios propios.",
              "Tocá «Crear campaña». «Cancelar» vuelve al listado sin crear nada.",
            ],
          },
          { tipo: "sub", texto: "Información general" },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio (marcado con asterisco). Texto libre; el ejemplo de la pantalla es «Ej: Cobranzas Activa PCP».",
              "Proyecto — Obligatorio (asterisco). Se elige de una lista con búsqueda («Buscar proyecto...»); si no hay coincidencias dice «No se encontró ningún proyecto.». Solo se puede elegir al crear: en la edición el proyecto ya no se cambia.",
              "Descripción — Opcional. Texto libre de varias líneas.",
              "Objetivo — Opcional. Texto libre de varias líneas: para qué existe la campaña.",
            ],
          },
          { tipo: "sub", texto: "Cuentas salientes manuales" },
          {
            tipo: "p",
            texto:
              "Las líneas desde las que se pueden realizar llamadas para esta campaña. Es opcional; podés asociarlas más adelante. El detalle está en «Cuentas salientes manuales».",
          },
          { tipo: "sub", texto: "Configuración heredada del proyecto" },
          {
            tipo: "p",
            texto:
              "Todo lo que dejes sin asignar acá toma la configuración del proyecto elegido. Podés personalizarlo en cualquier momento desde la edición de la campaña. Los campos de esta tarjeta se explican en «Herencia: grupos y listas» y «Horarios de atención».",
          },
          {
            tipo: "nota",
            texto:
              "El alta no incluye las solapas de parámetros ni la de usuarios: la campaña nace con los valores por defecto de cada parámetro y sin usuarios asignados. Se ajustan desde la edición.",
          },
        ],
      },
      {
        id: "editar-campania",
        titulo: "Editar una campaña: las solapas",
        bloques: [
          {
            tipo: "p",
            texto:
              "Al entrar a una campaña se ve su nombre como título y «Campaña de <proyecto>» como descripción. La edición se divide en siete solapas. «Cancelar» vuelve al listado; «Confirmar» guarda los cambios.",
          },
          {
            tipo: "lista",
            items: [
              "General — Datos básicos, cuentas salientes, herencia y horarios.",
              "Controles del agente — Qué acciones puede usar el agente durante la interacción.",
              "Visualización — Qué ve el agente en su pantalla de trabajo.",
              "Grabación — Qué se graba y en qué momentos.",
              "Config. operativa — Cómo se asignan las interacciones al agente.",
              "URLs externas — Direcciones que se abren durante la interacción.",
              "Usuarios — Quiénes operan la campaña.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En la solapa «General» están «Nombre», «Descripción» y «Objetivo» (los mismos que en el alta; acá no llevan asterisco), «Cuentas salientes manuales», «Configuración heredada del proyecto» y «Horarios de atención». Cuando la campaña tiene proyecto, la tarjeta de herencia aclara «Se toma de <proyecto>, salvo lo que personalices acá.»; si no, dice «Podés personalizarla para esta campaña.».",
          },
        ],
      },
      {
        id: "herencia",
        titulo: "Herencia: grupos y listas",
        bloques: [
          {
            tipo: "p",
            texto:
              "La tarjeta «Configuración heredada del proyecto» tiene cinco campos. En cada uno elegís un grupo o lista que ya existe; la campaña lo usa por referencia, es decir que nunca se edita su contenido desde acá. Al lado de cada campo hay un botón con un ojo para ver, en una ventana de solo lectura, lo que contiene lo elegido. El botón se habilita solo cuando hay algo elegido.",
          },
          {
            tipo: "lista",
            items: [
              "Grupo de clasificaciones — Las clasificaciones (resultados de gestión) que el agente puede cargar. El ojo («Ver clasificaciones del grupo») muestra cada clasificación con su tipo. Se edita en «Clasificaciones».",
              "Grupo de marcas — Las marcas que el agente puede agregar a la interacción. El ojo («Ver marcas del grupo») muestra cada marca con su descripción, si la tiene. Se edita en «Marcas».",
              "Grupo de plantillas — Las plantillas de mensajes que el agente puede usar. El ojo («Ver plantillas del grupo») muestra cada plantilla con su descripción y sus canales. Se edita en «Plantillas de mensajes».",
              "Feriados — El grupo de feriados que la campaña respeta. El ojo («Ver fechas del grupo») muestra cada fecha con su descripción. Se edita en «Feriados».",
              "Lista de exclusión — Contactos a los que la campaña no debe llamar. El ojo («Ver contactos de la lista») muestra cada contacto con su tipo. Se edita en «Listas de exclusión».",
            ],
          },
          { tipo: "sub", texto: "Cómo se elige" },
          {
            tipo: "pasos",
            items: [
              "Tocá el campo: se abre una lista con un buscador («Buscar grupo de clasificaciones...», «Buscar grupo de marcas...», etc.).",
              "Escribí para filtrar y elegí una opción. Si no hay coincidencias, la lista dice, por ejemplo, «No se encontró ningún grupo de marcas.».",
              "Para volver a heredar del proyecto, volvé a tocar la opción elegida: se desmarca y el campo queda vacío.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Un campo vacío significa «hereda del proyecto». Por eso el texto del campo vacío dice «Sin asignar acá, hereda de <proyecto>» (o «Sin asignar» si no hay proyecto). Mientras esté vacío, el ojo queda deshabilitado: lo que se hereda se ve en la edición del proyecto, no acá.",
          },
        ],
      },
      {
        id: "horarios",
        titulo: "Horarios de atención de la campaña",
        bloques: [
          {
            tipo: "p",
            texto:
              "Por defecto la campaña usa los horarios del proyecto. El interruptor «Personalizar» permite definir horarios propios solo para esta campaña.",
          },
          {
            tipo: "lista",
            items: [
              "«Personalizar» desactivado — La campaña hereda los horarios del proyecto. El texto dice «Heredados de <proyecto>. Activá “Personalizar” para redefinirlos.» y abajo se ve, en solo lectura, cada día con sus bandas o «Cerrado».",
              "«Personalizar» activado — Aparece el editor de horarios (el mismo del proyecto, ver «Editar un proyecto») y el texto dice «Personalizados para esta campaña.». Arranca precargado con los horarios heredados para que solo toques lo que cambia.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Si el proyecto no define ningún horario, la campaña atiende sin restricción horaria; la pantalla lo avisa con «Se heredan del proyecto. Si el proyecto no define horarios, la campaña atiende sin restricción horaria.». Al crear una campaña, el interruptor arranca desactivado; al editar, arranca activado solo si la campaña ya tenía horarios propios.",
          },
        ],
      },
      {
        id: "cuentas-salientes",
        titulo: "Cuentas salientes manuales",
        bloques: [
          {
            tipo: "p",
            texto:
              "Son las líneas desde las que se pueden realizar llamadas para la campaña. Se eligen de una lista con búsqueda («Buscar cuenta...») y se pueden marcar varias: el campo muestra «<n> seleccionada(s)» y debajo aparece cada cuenta elegida como una etiqueta con su ícono y una X para quitarla («Quitar <cuenta>»). Sin cuentas, el campo dice «Sin cuentas asociadas».",
          },
          { tipo: "sub", texto: "Qué cuentas se ofrecen" },
          {
            tipo: "p",
            texto:
              "Aparecen las cuentas de telefonía (tipo Llamada) cuyo uso es saliente o ambas, y las cuentas de email: desde su casilla el asesor escribe mails nuevos. No se ofrecen las cuentas de chat, videollamada, webcall, WhatsApp ni SMS, ni las telefónicas solo de entrada: en esos canales es siempre el cliente quien inicia la interacción, así que una campaña no origina por ellos. Si no hay ninguna que cumpla, la lista dice «No se encontró ninguna cuenta.».",
          },
          {
            tipo: "nota",
            texto:
              "El campo es opcional: una campaña puede existir sin cuentas salientes, por ejemplo si solo recibe interacciones. Para crear o cambiar una cuenta, ver «Cuentas».",
          },
        ],
      },
      {
        id: "controles-agente",
        titulo: "Solapa «Controles del agente»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Define qué acciones puede usar el agente durante la interacción, según canal. Cada control es un interruptor con una breve descripción y una etiqueta que indica a qué canales aplica.",
          },
          {
            tipo: "lista",
            items: [
              "Permitir espera (hold) — Permite poner la interacción en espera. Aplica a Telefonía y Videollamada/Audio. Por defecto: activado.",
              "Permitir cortar llamada — Permite cortar la llamada en curso. Aplica a Telefonía y Videollamada/Audio. Por defecto: activado.",
              "Permitir conferencia — Permite agregar participantes a la interacción en curso. Aplica a todos los canales, excepto Mail. Por defecto: activado.",
              "Permitir transferencia — Permite transferir la interacción y retirarse de una conferencia. Aplica a todos los canales. Por defecto: activado.",
              "Permitir copia (CC) — El asesor suma destinatarios en copia al responder o escribir un mail, y al reenviar. Aplica a Mail. Por defecto: desactivado.",
              "Permitir copia oculta (CCO) — Igual que la copia, pero el cliente no ve esas direcciones. Aplica a Mail. Por defecto: desactivado.",
              "Permitir reenviar — El asesor reenvía un mail del hilo a otras direcciones, con su mensaje, el mail original y sus adjuntos. El asunto se puede cambiar porque el reenvío es un mail aparte: no entra en la conversación del cliente. Aplica a Mail. Por defecto: desactivado.",
              "Colas disponibles para transferir y consultar — Qué campañas ve el asesor como colas al transferir o consultar: «Las del proyecto» (por defecto, incluye esta campaña), «Elegidas» (se agregan con «Agregar campañas», con buscador) o «Ninguna». Solo se listan las que atienden el canal de la interacción; las que están fuera de su horario de atención se ven apagadas y no se pueden elegir.",
              "Permitir agregar marca — Permite agregar una marca durante la llamada. Aplica a todos los canales (llamadas, chat, etc.). Por defecto: activado.",
              "Permitir silenciar (mute) — Permite usar el botón de silenciar durante la llamada. Aplica a Telefonía y Videollamada/Audio. Por defecto: activado.",
              "Permitir clasificar — Permite que el agente cargue un resultado de gestión en la interacción. Aplica a todos los canales. Por defecto: activado.",
              "Obligar clasificación — Obliga a cargar un resultado de gestión antes de salir del «ACW» (el tiempo de trabajo posterior a la llamada, cuando el agente cierra su gestión). Aplica a todos los canales. Por defecto: desactivado.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Obligar clasificación» depende de «Permitir clasificar»: si apagás «Permitir clasificar», «Obligar clasificación» queda apagado y deshabilitado, y su texto explica «Deshabilitado porque esta campaña no permite clasificar (Controles del agente → Permitir clasificar).». Tiene sentido: no se puede obligar a hacer algo que no está permitido.",
          },
        ],
      },
      {
        id: "visualizacion",
        titulo: "Solapa «Visualización»",
        bloques: [
          {
            tipo: "p",
            texto: "Define qué ve el agente en su pantalla de trabajo durante la interacción.",
          },
          {
            tipo: "lista",
            items: [
              "Sonido de timbre (ring) — Determina si suena el ring en la campaña. Aplica a todos los canales. Por defecto: activado. Se apaga, por ejemplo, en una mesa de entrada donde los agentes usan auriculares todo el turno.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Solapa «Grabación»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Se responde en dos pasos y en este orden: qué se graba y en qué momentos. El mismo panel existe en los grupos de trabajo.",
          },
          { tipo: "sub", texto: "¿Qué se graba?" },
          {
            tipo: "lista",
            items: [
              "Audio — La conversación entre el agente y el cliente. Por defecto: activado.",
              "Pantalla — Lo que el agente ve y hace en su pantalla. Por defecto: activado.",
            ],
          },
          { tipo: "sub", texto: "¿En qué momentos?" },
          {
            tipo: "lista",
            items: [
              "La conversación — No se elige: si se graba algo, siempre se graba la conversación. Se muestra con un tilde cuando hay algo para grabar y con «No» cuando no.",
              "La espera — Sigue grabando mientras la llamada está en espera (hold). Por defecto: activado.",
              "El trabajo posterior — Graba el tiempo posterior a la llamada, mientras el agente clasifica la gestión (ACW). Por defecto: activado.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Dependencias: si apagás audio y pantalla, no hay nada para grabar y «La espera» y «El trabajo posterior» se deshabilitan («No hay nada para grabar: activá audio o pantalla.»). «La espera» además se habilita solo si, en «Controles del agente», la campaña permite poner la llamada en espera («Se habilita si la campaña permite poner la llamada en espera.»).",
          },
          {
            tipo: "nota",
            texto:
              "Entre la campaña y el grupo de trabajo gana lo más restrictivo: si el grupo que atiende tiene algo apagado, eso no se graba aunque acá esté encendido. La pantalla lo recuerda al pie del panel.",
          },
        ],
      },
      {
        id: "config-operativa",
        titulo: "Solapa «Config. operativa»",
        bloques: [
          {
            tipo: "p",
            texto: "Define cómo se asignan las interacciones al agente.",
          },
          {
            tipo: "lista",
            items: [
              "Atención forzada — Permite que la llamada, el chat, la webcall o la videollamada entrante se atienda automáticamente, sin que el agente tenga que aceptarlo. Aplica a «Inbound» (llamadas entrantes), «Discador Predictivo» (llamadas salientes que el sistema marca automáticamente), «Chat», «Webcall» y «Videollamada». Con la opción activada, la interacción entra directo a las interacciones en curso del agente; desactivada, al agente le aparece un aviso y la tiene que aceptar (o atender). Por defecto: activado.",
            ],
          },
        ],
      },
      {
        id: "urls-externas",
        titulo: "Solapa «URLs externas»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Sirve para que Hermes (la pantalla de trabajo del agente) abra páginas externas (por ejemplo, la ficha del cliente en otro sistema) durante la interacción. Podés agregar las que necesites, sin máximo. Si no hay ninguna, la solapa dice «Todavía no hay URLs externas configuradas para esta campaña.».",
          },
          {
            tipo: "pasos",
            items: [
              "Tocá «Agregar URL»: aparece una tarjeta nueva.",
              "Completá «Nombre» y «URL».",
              "Elegí el «Modo de apertura» y el «Momento de apertura».",
              "Para quitar una URL, tocá el tacho de la tarjeta («Eliminar URL»). No pide confirmación.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Cómo identificás la URL en la lista, por ejemplo «Ficha del cliente». Texto libre.",
              "URL — La dirección, con el formato «https://…». Admite variables del asesor, la interacción, la campaña y el cliente, como {{asesor.id}} o {{interaccion.id}}: al escribir {{ se despliega la lista.",
              "Modo de apertura — «Dentro de Hermes» (la página se muestra dentro de la pantalla del agente) o «Pestaña nueva» (se abre en otra pestaña del navegador). Una URL nueva arranca en «Dentro de Hermes».",
              "Momento de apertura — «Al inicio de la interacción», «Al finalizar la interacción» o «Manual». Una URL nueva arranca en «Manual».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Manual» significa que la URL nunca se abre sola: el agente la abre cuando quiere, desde un botón. Si hay más de una URL en «Al inicio de la interacción» o «Al finalizar la interacción», se abren todas.",
          },
        ],
      },
      {
        id: "usuarios",
        titulo: "Solapa «Usuarios»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Lista los usuarios que operan la campaña. El subtítulo cuenta cuántos hay («<n> usuario(s) operan esta campaña.»). La tabla muestra «Usuario» (nombre con avatar), «Email» y «Estado» («Habilitado» o «Deshabilitado»). Si todavía no hay nadie, dice «Todavía no hay usuarios asignados.».",
          },
          {
            tipo: "lista",
            items: [
              "Asignar usuario — Abre una lista con buscador («Buscar usuario...») con los usuarios que todavía no están en la campaña. Al elegir uno se suma a la tabla. Si ya están todos asignados, dice «No hay usuarios disponibles.».",
              "Desasignar — Acción de cada fila, en rojo, con confirmación («<nombre> deja de operar esta campaña.»). Quita al usuario de la campaña; el usuario sigue existiendo en «Usuarios».",
              "Ficha rápida — Al pasar el mouse por el nombre de un usuario se muestran su email y los grupos a los que pertenece.",
            ],
          },
        ],
      },
      {
        id: "crear-proyecto",
        titulo: "Crear un proyecto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un proyecto reúne la configuración común de varias campañas. Se crea desde «Campañas» con «Nuevo proyecto».",
          },
          {
            tipo: "pasos",
            items: [
              "En «Campañas» tocá «Nuevo proyecto».",
              "En «Configurar proyecto» escribí el «Nombre» y, si querés, la «Descripción» y el «Objetivo».",
              "En «Configuración por defecto» elegí el «Grupo de clasificaciones» y el «Grupo de feriados», si corresponden.",
              "En «Horarios de atención» activá los días que se atiende y definí las bandas horarias.",
              "Tocá «Crear proyecto». «Cancelar» vuelve a «Campañas» sin crear nada.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Texto libre; el ejemplo de la pantalla es «Ej: Cobranzas». A diferencia del alta de campañas, no lleva asterisco.",
              "Descripción — Texto libre de varias líneas. Opcional.",
              "Objetivo — Texto libre de varias líneas. Opcional.",
              "Grupo de clasificaciones — Opcional. Las campañas del proyecto lo usan salvo que elijan otro. Los campos de elección funcionan como se describe en «Herencia: grupos y listas».",
              "Grupo de marcas, grupo de plantillas, grupo de feriados y lista de exclusión — Opcionales. Mismo criterio.",
              "Horarios de atención — Ver «Editar un proyecto».",
            ],
          },
        ],
      },
      {
        id: "editar-proyecto",
        titulo: "Editar un proyecto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Se llega con el lápiz del encabezado de cada grupo en «Campañas». La descripción de la pantalla lo resume: los horarios, grupos, feriados y la lista de exclusión que definas acá se aplican por defecto a todas las campañas del proyecto, salvo que una campaña los personalice. «Confirmar» guarda los cambios y «Cancelar» vuelve a «Campañas» sin guardar.",
          },
          { tipo: "sub", texto: "Acciones rápidas" },
          {
            tipo: "p",
            texto:
              "Atajos frecuentes al gestionar el proyecto, con tres botones: «Crear grupo de feriados» (lleva al alta de feriados), «Crear grupo de clasificaciones» (lleva a «Clasificaciones») y «Nueva campaña en este proyecto» (lleva al alta de campaña, donde el proyecto hay que elegirlo a mano).",
          },
          { tipo: "sub", texto: "Información general" },
          {
            tipo: "lista",
            items: [
              "Nombre — El nombre del proyecto.",
              "Descripción — Texto libre.",
              "Objetivo — Texto libre.",
            ],
          },
          { tipo: "sub", texto: "Configuración por defecto" },
          {
            tipo: "lista",
            items: [
              "Grupo de clasificaciones — Se elige de una lista con búsqueda («Buscar grupo de clasificaciones...»). Sin elección dice «Sin asignar». Volver a tocar la opción elegida la quita.",
              "Grupo de marcas, grupo de plantillas, grupo de feriados y lista de exclusión — Igual: cada uno con su búsqueda y «Sin asignar».",
            ],
          },
          { tipo: "sub", texto: "Horarios de atención" },
          {
            tipo: "p",
            texto:
              "Una o varias bandas horarias por día (por ejemplo, con pausa de almuerzo). Los días sin banda quedan cerrados. Cada día de lunes a domingo tiene un interruptor «Atención: <día>».",
          },
          {
            tipo: "lista",
            items: [
              "Activar un día — Aparece una banda. Si ya hay algún día habilitado, la banda copia las del día habilitado más cercano hacia atrás (si abrís el lunes de 09:30 a 18:00, el martes arranca igual). Si no hay ninguno, arranca de 09:00 a 18:00.",
              "Hora de inicio y Hora de fin — Dos campos de hora por banda (formato de reloj del navegador).",
              "Agregar otra banda horaria — El botón con «+», solo en la última banda del día. La banda nueva arranca donde terminó la anterior y dura cuatro horas (máximo hasta las 23:00 en la hora de fin).",
              "Quitar banda horaria — La X de cada banda. No se puede quitar la única banda de un día: para cerrar el día apagá su interruptor.",
              "Desactivar un día — Borra sus bandas y el día queda «Cerrado».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Revisá al cargarlas que la hora de fin sea posterior a la de inicio y que las bandas de un mismo día no se pisen.",
          },
        ],
      },
      {
        id: "eliminar-proyecto",
        titulo: "Eliminar un proyecto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Al final de la edición del proyecto está la tarjeta «Eliminar el proyecto», con el botón «Eliminar proyecto».",
          },
          {
            tipo: "lista",
            items: [
              "Con campañas — El botón está bloqueado. La tarjeta dice «No se puede eliminar mientras tenga campañas. Tiene <n>: eliminalas primero.» y el tooltip «Primero eliminá sus <n> campaña(s)».",
              "Sin campañas — El botón se habilita («Este proyecto no tiene campañas, así que se puede eliminar. Es una acción definitiva.»). Al tocarlo se abre «¿Eliminar el proyecto «<nombre>»?» con el aviso «Esto no se puede deshacer.» y los botones «Cancelar» y «Eliminar definitivamente».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Eliminar un proyecto borra también su configuración (horarios de atención, grupos heredados y todo lo que las campañas tomaban de él) y se pierde toda la información histórica de las campañas que el proyecto tuvo alguna vez, incluidas las que ya fueron eliminadas: llamadas, gestiones y reportes dejan de estar disponibles. Por eso la pantalla exige vaciar el proyecto antes.",
          },
          {
            tipo: "p",
            texto:
              "Si eliminás todas las campañas de un proyecto desde «Campañas» y volvés a su edición, el botón se habilita.",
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
              "Pertenencia — Una campaña pertenece a un solo proyecto, que se elige al crearla.",
              "Herencia — Grupo de clasificaciones, grupo de marcas, grupo de plantillas, grupo de feriados, lista de exclusión y horarios se heredan del proyecto mientras la campaña no los defina.",
              "Sin copia — La campaña referencia los grupos y listas; si editás un grupo en su sección, el cambio llega a todas las campañas que lo usan.",
              "Eliminar una campaña — Se confirma antes de quitarla. Mientras un proyecto tenga campañas, no se puede eliminar.",
              "Eliminar un proyecto — Definitivo y con pérdida del histórico de todas sus campañas (ver «Eliminar un proyecto»).",
              "Estado — Las campañas no tienen estado activo o inactivo: no se desactivan, se eliminan o se dejan sin usuarios.",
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
              "Cargá los horarios en el proyecto — Así todas sus campañas los heredan. Personalizá en una campaña solo cuando de verdad difiera.",
              "Un campo vacío no es un error — Quiere decir que la campaña hereda del proyecto.",
              "No encontrás una cuenta saliente — Revisá que sea de telefonía y de uso saliente o ambas.",
              "«Obligar clasificación» está deshabilitado — Activá antes «Permitir clasificar».",
              "«La espera» de la grabación está deshabilitada — Activá audio o pantalla y asegurate de que «Permitir espera (hold)» esté activo en «Controles del agente».",
              "Una URL no se abre sola — Revisá que su «Momento de apertura» no sea «Manual».",
              "No podés eliminar un proyecto — Todavía tiene campañas: eliminalas primero.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Lo que se graba depende de la campaña y del grupo de trabajo a la vez. Si algo no se graba aunque lo tengas encendido en la campaña, revisá la grabación del grupo de trabajo que atiende.",
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Campaigns",
    resumen:
      "How to organize operations into campaigns and projects: what each tab configures, what is inherited from the project and which rules to know.",
    secciones: [
      {
        id: "que-es",
        titulo: "What a campaign and a project are",
        bloques: [
          {
            tipo: "p",
            texto:
              "A campaign is the unit used to organize service: it defines what agents can do during an interaction, what is recorded, which lines calls are made from and who operates it. Agents work on campaigns.",
          },
          {
            tipo: "p",
            texto:
              "A project groups campaigns that share the same base configuration: business hours, classification group and holiday group. Each campaign belongs to a single project and, unless you customize it, takes that configuration from the project. This way you set the hours once instead of campaign by campaign.",
          },
          {
            tipo: "p",
            texto:
              "There is no separate «Projects» section: projects are viewed and managed from the «Campaigns» screen, which shows the campaigns grouped by project.",
          },
          { tipo: "sub", texto: "What it relates to" },
          {
            tipo: "lista",
            items: [
              "Project — Every campaign belongs to one. It inherits business hours, classification group, bookmark group, template group, holiday group and exclusion list from it.",
              "Accounts — A campaign can have outbound accounts associated: the lines calls are made from. See «Manual outbound accounts» below and the «Accounts» documentation.",
              "Classifications, Bookmarks, Holidays and Exclusion lists — The campaign picks groups or lists that already exist in those sections. From here they are only assigned and viewed; their content is edited in each section.",
              "Users — The assigned agents are the ones who operate the campaign.",
              "Working groups — Recording is also configured in the working group, and the most restrictive of the two wins (see «Recording»).",
            ],
          },
        ],
      },
      {
        id: "listado",
        titulo: "The campaign list",
        bloques: [
          {
            tipo: "p",
            texto:
              "The «Campaigns» screen shows a table with the campaigns grouped by project. Each group starts expanded and its header shows the project name with a pencil icon: click it to edit that project (the tooltip says «Edit project»).",
          },
          { tipo: "sub", texto: "Columns" },
          {
            tipo: "lista",
            items: [
              "Project — The group the campaign belongs to. If the project can't be found, it reads «No project».",
              "Name — The campaign name. It is a link: it opens the campaign editor.",
              "Assigned users — How many users operate the campaign.",
              "Manual outbound accounts — How many outbound accounts it has associated.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A project that has no campaigns yet also shows up, with a row that reads «No campaigns» and no actions. It is the way to reach an empty project to edit or delete it.",
          },
          { tipo: "sub", texto: "Search" },
          {
            tipo: "p",
            texto:
              "The table has an always visible search box to filter the rows. The table is not paginated: if there are more rows than fit on screen, it scrolls inside with a fixed header.",
          },
          { tipo: "sub", texto: "Header actions" },
          {
            tipo: "lista",
            items: [
              "New project — Opens the project creation screen (see «Create a project»).",
              "New campaign — Opens the campaign creation screen (see «Create a campaign»).",
            ],
          },
          { tipo: "sub", texto: "Row actions" },
          {
            tipo: "lista",
            items: [
              "Edit — Opens the campaign editor.",
              "Assign users — Opens the campaign editor so you can add or remove users in the «Users» tab.",
              "Duplicate — Meant to create a new campaign from an existing one.",
              "Delete — Destructive action, shown in red: it asks for confirmation before removing the campaign.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "There are no bulk actions or multi-row selection: each action applies to one campaign at a time.",
          },
        ],
      },
      {
        id: "crear-campania",
        titulo: "Create a campaign",
        bloques: [
          {
            tipo: "p",
            texto:
              "Creation asks for the minimum to get started: name and project. Everything else is optional and can be completed later from the editor. Until you define it, the campaign inherits the project's configuration and uses the default values for its parameters.",
          },
          {
            tipo: "pasos",
            items: [
              "In «Campaigns» click «New campaign» (or «New campaign in this project» from a project editor).",
              "Under «General information» type the «Name» and choose the «Project».",
              "If you want, fill in «Description» and «Goal».",
              "If the campaign will place outbound calls, choose its «Manual outbound accounts». It is optional.",
              "On the right, under «Configuration inherited from the project», assign groups or lists only if the campaign needs something different from the project, and turn on «Customize» in business hours if you want its own hours.",
              "Click «Create campaign». «Cancel» goes back to the list without creating anything.",
            ],
          },
          { tipo: "sub", texto: "General information" },
          {
            tipo: "lista",
            items: [
              "Name — Required (marked with an asterisk). Free text; the example on screen is «E.g. Cobranzas Activa PCP».",
              "Project — Required (asterisk). Chosen from a searchable list («Search project...»); if nothing matches it reads «No projects found.». It can only be chosen on creation: in the editor the project can no longer be changed.",
              "Description — Optional. Free multi-line text.",
              "Goal — Optional. Free multi-line text: what the campaign is for.",
            ],
          },
          { tipo: "sub", texto: "Manual outbound accounts" },
          {
            tipo: "p",
            texto:
              "The lines that can be used to place calls for this campaign. It is optional; you can associate them later. Details are in «Manual outbound accounts».",
          },
          { tipo: "sub", texto: "Configuration inherited from the project" },
          {
            tipo: "p",
            texto:
              "Anything you leave unassigned here takes the configuration of the selected project. You can customize it at any time from the campaign editor. The fields in this card are explained in «Inheritance: groups and lists» and «Campaign business hours».",
          },
          {
            tipo: "nota",
            texto:
              "Creation does not include the parameter tabs or the users tab: the campaign is born with the default value of each parameter and no users assigned. They are adjusted from the editor.",
          },
        ],
      },
      {
        id: "editar-campania",
        titulo: "Edit a campaign: the tabs",
        bloques: [
          {
            tipo: "p",
            texto:
              "When you open a campaign, its name is the title and «Campaign of <project>» is the description. The editor is split into seven tabs. «Cancel» goes back to the list; «Confirm» saves your changes.",
          },
          {
            tipo: "lista",
            items: [
              "General — Basic data, outbound accounts, inheritance and business hours.",
              "Agent controls — Which actions the agent can use during the interaction.",
              "Display — What the agent sees on their work screen.",
              "Recording — What is recorded and at which moments.",
              "Operational config. — How interactions are assigned to the agent.",
              "External URLs — Addresses opened during the interaction.",
              "Users — Who operates the campaign.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The «General» tab holds «Name», «Description» and «Goal» (the same as on creation; here they carry no asterisk), «Manual outbound accounts», «Configuration inherited from the project» and «Business hours». When the campaign has a project, the inheritance card clarifies «Taken from <project>, except for what you customize here.»; otherwise it reads «You can customize it for this campaign.».",
          },
        ],
      },
      {
        id: "herencia",
        titulo: "Inheritance: groups and lists",
        bloques: [
          {
            tipo: "p",
            texto:
              "The «Configuration inherited from the project» card has five fields. In each one you pick a group or list that already exists; the campaign uses it by reference, meaning its content is never edited from here. Next to each field there is an eye button to see, in a read-only window, what the chosen item contains. The button is enabled only when something is chosen.",
          },
          {
            tipo: "lista",
            items: [
              "Classification group — The classifications (interaction outcomes) the agent can record. The eye («View the group's classifications») shows each classification with its type. It is edited in «Classifications».",
              "Bookmark group — The bookmarks the agent can add to the interaction. The eye («View the group's bookmarks») shows each bookmark with its description, if it has one. It is edited in «Bookmarks».",
              "Template group — The message templates the agent can use. The eye («View the group's templates») shows each template with its description and channels. It is edited in «Message templates».",
              "Holidays — The holiday group the campaign respects. The eye («View the group's dates») shows each date with its description. It is edited in «Holidays».",
              "Exclusion list — Contacts the campaign must not call. The eye («View the list's contacts») shows each contact with its type. It is edited in «Exclusion lists».",
            ],
          },
          { tipo: "sub", texto: "How to choose" },
          {
            tipo: "pasos",
            items: [
              "Click the field: a list opens with a search box («Search classification group...», «Search bookmark group...», etc.).",
              "Type to filter and choose an option. If nothing matches, the list says, for example, «No bookmark groups found.».",
              "To go back to inheriting from the project, click the chosen option again: it is unchecked and the field is left empty.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "An empty field means «inherits from the project». That is why the empty field reads «If left unassigned, inherits from <project>» (or «Unassigned» if there is no project). While it is empty, the eye stays disabled: what is inherited is seen in the project editor, not here.",
          },
        ],
      },
      {
        id: "horarios",
        titulo: "Campaign business hours",
        bloques: [
          {
            tipo: "p",
            texto:
              "By default the campaign uses the project's business hours. The «Customize» switch lets you define its own hours just for this campaign.",
          },
          {
            tipo: "lista",
            items: [
              "«Customize» off — The campaign inherits the project's hours. The text reads «Inherited from <project>. Turn on “Customize” to redefine them.» and below you see, read-only, each day with its bands or «Closed».",
              "«Customize» on — The hours editor appears (the same one as the project's, see «Edit a project») and the text reads «Customized for this campaign.». It starts preloaded with the inherited hours so you only touch what changes.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "If the project defines no hours, the campaign operates with no time restriction; the screen says so with «They are inherited from the project. If the project defines no hours, the campaign operates with no time restriction.». When creating a campaign the switch starts off; when editing, it starts on only if the campaign already had its own hours.",
          },
        ],
      },
      {
        id: "cuentas-salientes",
        titulo: "Manual outbound accounts",
        bloques: [
          {
            tipo: "p",
            texto:
              "They are the lines that can be used to place calls for the campaign. They are chosen from a searchable list («Search account...») and several can be checked: the field shows «<n> selected» and below it each chosen account appears as a tag with its icon and an X to remove it («Remove <account>»). With no accounts, the field reads «No associated accounts».",
          },
          { tipo: "sub", texto: "Which accounts are offered" },
          {
            tipo: "p",
            texto:
              "Telephony accounts (type Llamada) whose use is outbound or both are listed, and email accounts: the agent writes new mails from their mailbox. Chat, video call, webcall, WhatsApp and SMS accounts are not offered, nor are inbound-only phone accounts: on those channels it is always the customer who starts the interaction, so a campaign does not originate through them. If none matches, the list reads «No accounts found.».",
          },
          {
            tipo: "nota",
            texto:
              "The field is optional: a campaign can exist without outbound accounts, for example if it only receives interactions. To create or change an account, see «Accounts».",
          },
        ],
      },
      {
        id: "controles-agente",
        titulo: "«Agent controls» tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "It defines which actions the agent can use during the interaction, per channel. Each control is a switch with a short description and a tag that shows which channels it applies to.",
          },
          {
            tipo: "lista",
            items: [
              "Allow hold — Allows putting the interaction on hold. Applies to Telephony and Video/Audio call. Default: on.",
              "Allow hang up — Allows hanging up the call in progress. Applies to Telephony and Video/Audio call. Default: on.",
              "Allow conference — Allows adding participants to the ongoing interaction. Applies to all channels except Mail. Default: on.",
              "Allow transfer — Allows transferring the interaction and leaving a conference. Applies to all channels. Default: on.",
              "Allow copy (CC) — The agent adds CC recipients when replying to or writing an email, and when forwarding. Applies to Mail. Default: off.",
              "Allow blind copy (BCC) — Like CC, but the customer doesn't see those addresses. Applies to Mail. Default: off.",
              "Allow forwarding — The agent forwards an email in the thread to other addresses, with their message, the original email and its attachments. The subject can be changed because the forward is a separate email: it's not part of the customer's conversation. Applies to Mail. Default: off.",
              "Queues available to transfer and consult — Which campaigns the agent sees as queues when transferring or consulting: “Project campaigns” (default, includes this campaign), “Selected” (added with “Add campaigns”, with search) or “None”. Only campaigns that serve the interaction's channel are listed; those outside their business hours are shown dimmed and can't be chosen.",
              "Allow adding a bookmark — Allows adding a bookmark during the call. Applies to all channels (calls, chat, etc.). Default: on.",
              "Allow mute — Allows using the mute button during the call. Applies to Telephony and Video/Audio call. Default: on.",
              "Allow classifying — Allows the agent to record an interaction outcome. Applies to all channels. Default: on.",
              "Force classification — Forces recording an outcome before leaving «ACW» (the after-call work time, when the agent wraps up the interaction). Applies to all channels. Default: off.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Force classification» depends on «Allow classifying»: if you turn «Allow classifying» off, «Force classification» is turned off and disabled, and its text explains «Disabled because this campaign does not allow classifying (Agent controls → Allow classifying).». It makes sense: you cannot force something that is not allowed.",
          },
        ],
      },
      {
        id: "visualizacion",
        titulo: "«Display» tab",
        bloques: [
          {
            tipo: "p",
            texto: "It defines what the agent sees on their work screen during the interaction.",
          },
          {
            tipo: "lista",
            items: [
              "Ring sound — Determines whether the ring sounds in the campaign. Applies to all channels. Default: on. Turn it off, for example, on a desk where agents wear headsets all shift.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "«Recording» tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "It answers two questions, in this order: what is recorded and at which moments. The same panel exists in working groups.",
          },
          { tipo: "sub", texto: "What gets recorded?" },
          {
            tipo: "lista",
            items: [
              "Audio — The conversation between agent and customer. Default: on.",
              "Screen — What the agent sees and does on screen. Default: on.",
            ],
          },
          { tipo: "sub", texto: "At which moments?" },
          {
            tipo: "lista",
            items: [
              "The conversation — It is not chosen: if anything is recorded, the conversation is always recorded. It shows a check when there is something to record and «No» when there is not.",
              "The hold — Keeps recording while the call is on hold. Default: on.",
              "The after-call work — Records the time after the call, while the agent classifies the interaction (ACW). Default: on.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Dependencies: if you turn off audio and screen there is nothing to record and «The hold» and «The after-call work» are disabled («Nothing to record: turn on audio or screen.»). «The hold» is also enabled only if, in «Agent controls», the campaign allows putting the call on hold («Enabled if the campaign allows putting calls on hold.»).",
          },
          {
            tipo: "nota",
            texto:
              "Between the campaign and the working group, the most restrictive one wins: if the group handling the call has something off, that isn't recorded even if it's on here. The screen reminds you at the bottom of the panel.",
          },
        ],
      },
      {
        id: "config-operativa",
        titulo: "«Operational config.» tab",
        bloques: [
          {
            tipo: "p",
            texto: "It defines how interactions are assigned to the agent.",
          },
          {
            tipo: "lista",
            items: [
              "Forced answer — Allows an incoming call or chat to be answered automatically, without the agent having to accept it. Applies to «Inbound» (incoming calls), «Predictive Dialer» (outgoing calls dialed automatically by the system) and «Chat». For a chat, when on, the chat goes straight into the agent's ongoing interactions; when off, the agent gets a notice and has to accept it. Default: on.",
            ],
          },
        ],
      },
      {
        id: "urls-externas",
        titulo: "«External URLs» tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "It lets Hermes (the agent's work screen) open external pages (for example, the customer record in another system) during the interaction. You can add as many as you need, with no maximum. If there are none, the tab reads «No external URLs configured for this campaign yet.».",
          },
          {
            tipo: "pasos",
            items: [
              "Click «Add URL»: a new card appears.",
              "Fill in «Name» and «URL».",
              "Choose the «Open mode» and the «Opening moment».",
              "To remove a URL, click the trash icon on its card («Delete URL»). It does not ask for confirmation.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — How you identify the URL in the list, for example «Customer record». Free text.",
              "URL — The address, in the «https://…» format. It accepts agent, interaction, campaign and customer variables, such as {{asesor.id}} or {{interaccion.id}}: typing {{ opens the list.",
              "Open mode — «Inside Hermes» (the page is shown inside the agent's screen) or «New tab» (it opens in another browser tab). A new URL starts as «Inside Hermes».",
              "Opening moment — «At interaction start», «At interaction end» or «Manual». A new URL starts as «Manual».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Manual» means the URL is never opened on its own: the agent opens it when they want, from a button. If more than one URL is set to «At interaction start» or «At interaction end», they all open.",
          },
        ],
      },
      {
        id: "usuarios",
        titulo: "«Users» tab",
        bloques: [
          {
            tipo: "p",
            texto:
              "It lists the users who operate the campaign. The subtitle counts them («<n> user(s) operate this campaign.»). The table shows «User» (name with avatar), «Email» and «Status» («Enabled» or «Disabled»). If nobody is assigned yet, it reads «No users assigned yet.».",
          },
          {
            tipo: "lista",
            items: [
              "Assign user — Opens a searchable list («Search user...») of the users not yet in the campaign. Choosing one adds it to the table. If all are already assigned, it reads «No users available.».",
              "Unassign — Action on each row, in red, with confirmation («<name> will no longer operate this campaign.»). It removes the user from the campaign; the user still exists in «Users».",
              "Quick card — Hovering over a user's name shows their email and the groups they belong to.",
            ],
          },
        ],
      },
      {
        id: "crear-proyecto",
        titulo: "Create a project",
        bloques: [
          {
            tipo: "p",
            texto:
              "A project gathers the common configuration of several campaigns. It is created from «Campaigns» with «New project».",
          },
          {
            tipo: "pasos",
            items: [
              "In «Campaigns» click «New project».",
              "Under «Configure project» type the «Name» and, if you want, the «Description» and the «Objective».",
              "Under «Default configuration» choose the «Classification group» and the «Holiday group», if they apply.",
              "Under «Business hours» turn on the days you operate and define the time bands.",
              "Click «Create project». «Cancel» goes back to «Campaigns» without creating anything.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — Free text; the example on screen is «e.g. Collections». Unlike campaign creation, it has no asterisk.",
              "Description — Free multi-line text. Optional.",
              "Objective — Free multi-line text. Optional.",
              "Classification group — Optional. The project's campaigns use it unless they pick another. The selection fields work as described in «Inheritance: groups and lists».",
              "Bookmark group, template group, holiday group and exclusion list — Optional. Same criterion.",
              "Business hours — See «Edit a project».",
            ],
          },
        ],
      },
      {
        id: "editar-proyecto",
        titulo: "Edit a project",
        bloques: [
          {
            tipo: "p",
            texto:
              "You get there with the pencil in each group header in «Campaigns». The screen description sums it up: the business hours, groups, holidays and exclusion list you set here apply by default to every campaign in the project, unless a campaign sets its own. «Confirm» saves the changes and «Cancel» goes back to «Campaigns» without saving.",
          },
          { tipo: "sub", texto: "Quick actions" },
          {
            tipo: "p",
            texto:
              "Frequent shortcuts for managing the project, with three buttons: «Create holiday group» (goes to holiday creation), «Create classification group» (goes to «Classifications») and «New campaign in this project» (goes to campaign creation, where the project has to be chosen by hand).",
          },
          { tipo: "sub", texto: "General information" },
          {
            tipo: "lista",
            items: [
              "Name — The project name.",
              "Description — Free text.",
              "Objective — Free text.",
            ],
          },
          { tipo: "sub", texto: "Default configuration" },
          {
            tipo: "lista",
            items: [
              "Classification group — Chosen from a searchable list («Search classification group...»). With no choice it reads «Unassigned». Clicking the chosen option again removes it.",
              "Bookmark group, template group, holiday group and exclusion list — Same: each with its own search and «Unassigned».",
            ],
          },
          { tipo: "sub", texto: "Business hours" },
          {
            tipo: "p",
            texto:
              "One or more time bands per day (for example, with a lunch break). Days without a band stay closed. Each day from Monday to Sunday has a «Business hours: <day>» switch.",
          },
          {
            tipo: "lista",
            items: [
              "Turn a day on — A band appears. If some day is already enabled, the band copies those of the nearest enabled day going backwards (if you open Monday 09:30 to 18:00, Tuesday starts the same). If none is, it starts at 09:00 to 18:00.",
              "Start time and End time — Two time fields per band (using the browser's clock format).",
              "Add another time band — The «+» button, only on the last band of the day. The new band starts where the previous one ended and lasts four hours (the end time is capped at 23:00).",
              "Remove time band — The X on each band. You cannot remove the only band of a day: to close the day, turn its switch off.",
              "Turn a day off — Clears its bands and the day reads «Closed».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "When entering them, check that the end time is after the start time and that bands of the same day do not overlap.",
          },
        ],
      },
      {
        id: "eliminar-proyecto",
        titulo: "Delete a project",
        bloques: [
          {
            tipo: "p",
            texto:
              "At the bottom of the project editor is the «Delete the project» card, with the «Delete project» button.",
          },
          {
            tipo: "lista",
            items: [
              "With campaigns — The button is blocked. The card reads «It can't be deleted while it has campaigns. It has <n>: delete them first.» and the tooltip «First delete its <n> campaign(s)».",
              "Without campaigns — The button is enabled («This project has no campaigns, so it can be deleted. This is a final action.»). Clicking it opens «Delete the project “<name>”?» with the warning «This can't be undone.» and the buttons «Cancel» and «Delete permanently».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Deleting a project also deletes its configuration (business hours, inherited groups and everything campaigns took from it) and all historical data from every campaign the project ever had is lost, including campaigns already deleted: calls, interactions and reports stop being available. That is why the screen requires emptying the project first.",
          },
          {
            tipo: "p",
            texto:
              "If you delete all of a project's campaigns from «Campaigns» and go back to its editor, the button is enabled.",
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
              "Membership — A campaign belongs to a single project, chosen when it is created.",
              "Inheritance — Classification group, bookmark group, template group, holiday group, exclusion list and business hours are inherited from the project while the campaign does not define them.",
              "No copy — The campaign references groups and lists; if you edit a group in its section, the change reaches every campaign that uses it.",
              "Deleting a campaign — Confirmed before removal. While a project has campaigns, it cannot be deleted.",
              "Deleting a project — Final, and the history of all its campaigns is lost (see «Delete a project»).",
              "Status — Campaigns have no active or inactive status: they are not deactivated, they are deleted or left without users.",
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
              "Set the hours in the project — That way all its campaigns inherit them. Customize in a campaign only when it truly differs.",
              "An empty field is not an error — It means the campaign inherits from the project.",
              "You can't find an outbound account — Check that it is a telephony account with outbound or both use.",
              "«Force classification» is disabled — Turn on «Allow classifying» first.",
              "Recording's «The hold» is disabled — Turn on audio or screen and make sure «Allow hold» is on in «Agent controls».",
              "A URL does not open on its own — Check that its «Opening moment» is not «Manual».",
              "You can't delete a project — It still has campaigns: delete them first.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "What is recorded depends on the campaign and the working group at the same time. If something is not recorded even though it is on in the campaign, check the recording of the working group that handles the call.",
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Campanhas",
    resumen:
      "Como organizar a operação em campanhas e projetos: o que cada aba configura, o que é herdado do projeto e quais regras é preciso conhecer.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é uma campanha e o que é um projeto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Uma campanha é a unidade com que se organiza o atendimento: define o que os agentes podem fazer durante a interação, o que é gravado, de quais linhas se liga e quem a opera. Os agentes trabalham sobre campanhas.",
          },
          {
            tipo: "p",
            texto:
              "Um projeto agrupa campanhas que compartilham uma mesma configuração de base: horários de atendimento, grupo de classificações e grupo de feriados. Cada campanha pertence a um único projeto e, a menos que você a personalize, assume essa configuração do projeto. Assim você carrega os horários uma vez e não campanha por campanha.",
          },
          {
            tipo: "p",
            texto:
              "Não há uma seção «Projetos» à parte: os projetos são vistos e gerenciados na tela «Campanhas», que mostra as campanhas agrupadas por projeto.",
          },
          { tipo: "sub", texto: "Com o que se relaciona" },
          {
            tipo: "lista",
            items: [
              "Projeto — Toda campanha pertence a um. Dele herda horários, grupo de classificações, grupo de marcas, grupo de modelos, grupo de feriados e lista de exclusão.",
              "Contas — Uma campanha pode ter contas de saída associadas: as linhas a partir das quais as chamadas são feitas. Veja «Contas de saída manuais» mais abaixo e a documentação de «Contas».",
              "Classificações, Marcas, Feriados e Listas de exclusão — A campanha escolhe grupos ou listas que já existem nessas seções. Aqui eles só são atribuídos e visualizados; o conteúdo é editado em cada seção.",
              "Usuários — Os agentes atribuídos são os que operam a campanha.",
              "Grupos de trabalho — A gravação também é configurada no grupo de trabalho, e entre os dois vence o mais restritivo (veja «Gravação»).",
            ],
          },
        ],
      },
      {
        id: "listado",
        titulo: "A lista de campanhas",
        bloques: [
          {
            tipo: "p",
            texto:
              "A tela «Campanhas» mostra uma tabela com as campanhas agrupadas por projeto. Cada grupo começa expandido e tem como cabeçalho o nome do projeto com um ícone de lápis: toque nele para editar esse projeto (a dica diz «Editar projeto»).",
          },
          { tipo: "sub", texto: "Colunas" },
          {
            tipo: "lista",
            items: [
              "Projeto — O grupo ao qual a campanha pertence. Se o projeto não for encontrado, aparece «Sem projeto».",
              "Nome — O nome da campanha. É um link: leva à sua edição.",
              "Usuários atribuídos — Quantos usuários operam a campanha.",
              "Contas de saída manuais — Quantas contas de saída ela tem associadas.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Um projeto que ainda não tem campanhas também aparece, com uma linha que diz «Sem campanhas» e sem ações. É a forma de chegar a um projeto vazio para editá-lo ou excluí-lo.",
          },
          { tipo: "sub", texto: "Pesquisa" },
          {
            tipo: "p",
            texto:
              "A tabela traz um campo de pesquisa sempre visível para filtrar as linhas. A tabela não é paginada: se houver mais linhas do que cabem na tela, ela rola por dentro com o cabeçalho fixo.",
          },
          { tipo: "sub", texto: "Ações do cabeçalho" },
          {
            tipo: "lista",
            items: [
              "Novo projeto — Abre o cadastro de um projeto (veja «Criar um projeto»).",
              "Nova campanha — Abre o cadastro de uma campanha (veja «Criar uma campanha»).",
            ],
          },
          { tipo: "sub", texto: "Ações por linha" },
          {
            tipo: "lista",
            items: [
              "Editar — Abre a edição da campanha.",
              "Atribuir usuários — Abre a edição da campanha para adicionar ou remover usuários na aba «Usuários».",
              "Duplicar — Pensada para criar uma campanha nova a partir de uma existente.",
              "Excluir — Ação destrutiva, em vermelho: pede confirmação antes de remover a campanha.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Não há ações em massa nem seleção de várias linhas: cada ação se aplica a uma campanha por vez.",
          },
        ],
      },
      {
        id: "crear-campania",
        titulo: "Criar uma campanha",
        bloques: [
          {
            tipo: "p",
            texto:
              "O cadastro pede o mínimo para começar: nome e projeto. Todo o resto é opcional e pode ser completado mais adiante na edição. Enquanto você não o definir, a campanha herda a configuração do projeto e usa os valores padrão dos parâmetros.",
          },
          {
            tipo: "pasos",
            items: [
              "Em «Campanhas», toque em «Nova campanha» (ou «Nova campanha neste projeto» na edição de um projeto).",
              "Em «Informações gerais», escreva o «Nome» e escolha o «Projeto».",
              "Se quiser, complete «Descrição» e «Objetivo».",
              "Se a campanha for fazer chamadas de saída, escolha suas «Contas de saída manuais». É opcional.",
              "À direita, em «Configuração herdada do projeto», atribua grupos ou listas só se a campanha precisar de algo diferente do projeto, e ative «Personalizar» nos horários se quiser horários próprios.",
              "Toque em «Criar campanha». «Cancelar» volta à lista sem criar nada.",
            ],
          },
          { tipo: "sub", texto: "Informações gerais" },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório (marcado com asterisco). Texto livre; o exemplo da tela é «Ex.: Cobranzas Activa PCP».",
              "Projeto — Obrigatório (asterisco). É escolhido de uma lista com pesquisa («Pesquisar projeto...»); se não houver coincidências, diz «Nenhum projeto encontrado.». Só pode ser escolhido ao criar: na edição o projeto não muda mais.",
              "Descrição — Opcional. Texto livre de várias linhas.",
              "Objetivo — Opcional. Texto livre de várias linhas: para que a campanha existe.",
            ],
          },
          { tipo: "sub", texto: "Contas de saída manuais" },
          {
            tipo: "p",
            texto:
              "As linhas a partir das quais podem ser feitas chamadas para esta campanha. É opcional; você pode associá-las mais adiante. O detalhe está em «Contas de saída manuais».",
          },
          { tipo: "sub", texto: "Configuração herdada do projeto" },
          {
            tipo: "p",
            texto:
              "Tudo o que você deixar sem atribuição aqui assume a configuração do projeto escolhido. Você pode personalizá-lo a qualquer momento na edição da campanha. Os campos deste cartão são explicados em «Herança: grupos e listas» e «Horários de atendimento».",
          },
          {
            tipo: "nota",
            texto:
              "O cadastro não inclui as abas de parâmetros nem a de usuários: a campanha nasce com os valores padrão de cada parâmetro e sem usuários atribuídos. Eles são ajustados na edição.",
          },
        ],
      },
      {
        id: "editar-campania",
        titulo: "Editar uma campanha: as abas",
        bloques: [
          {
            tipo: "p",
            texto:
              "Ao entrar em uma campanha, vê-se o nome dela como título e «Campanha de <projeto>» como descrição. A edição se divide em sete abas. «Cancelar» volta à lista; «Confirmar» salva as alterações.",
          },
          {
            tipo: "lista",
            items: [
              "Geral — Dados básicos, contas de saída, herança e horários.",
              "Controles do agente — Quais ações o agente pode usar durante a interação.",
              "Visualização — O que o agente vê na sua tela de trabalho.",
              "Gravação — O que é gravado e em quais momentos.",
              "Config. operacional — Como as interações são atribuídas ao agente.",
              "URLs externas — Endereços que se abrem durante a interação.",
              "Usuários — Quem opera a campanha.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Na aba «Geral» estão «Nome», «Descrição» e «Objetivo» (os mesmos do cadastro; aqui não levam asterisco), «Contas de saída manuais», «Configuração herdada do projeto» e «Horários de atendimento». Quando a campanha tem projeto, o cartão de herança esclarece «É obtida de <projeto>, exceto o que você personalizar aqui.»; se não, diz «Você pode personalizá-la para esta campanha.».",
          },
        ],
      },
      {
        id: "herencia",
        titulo: "Herança: grupos e listas",
        bloques: [
          {
            tipo: "p",
            texto:
              "O cartão «Configuração herdada do projeto» tem cinco campos. Em cada um você escolhe um grupo ou lista que já existe; a campanha o usa por referência, ou seja, o conteúdo nunca é editado daqui. Ao lado de cada campo há um botão com um olho para ver, em uma janela somente leitura, o que contém o que foi escolhido. O botão só fica habilitado quando há algo escolhido.",
          },
          {
            tipo: "lista",
            items: [
              "Grupo de classificações — As classificações (resultados de atendimento) que o agente pode registrar. O olho («Ver classificações do grupo») mostra cada classificação com seu tipo. É editado em «Classificações».",
              "Grupo de marcas — As marcas que o agente pode adicionar à interação. O olho («Ver marcas do grupo») mostra cada marca com sua descrição, se tiver. É editado em «Marcas».",
              "Grupo de modelos — Os modelos de mensagens que o agente pode usar. O olho («Ver modelos do grupo») mostra cada modelo com sua descrição e seus canais. É editado em «Modelos de mensagens».",
              "Feriados — O grupo de feriados que a campanha respeita. O olho («Ver datas do grupo») mostra cada data com sua descrição. É editado em «Feriados».",
              "Lista de exclusão — Contatos para os quais a campanha não deve ligar. O olho («Ver contatos da lista») mostra cada contato com seu tipo. É editada em «Listas de exclusão».",
            ],
          },
          { tipo: "sub", texto: "Como se escolhe" },
          {
            tipo: "pasos",
            items: [
              "Toque no campo: abre-se uma lista com um buscador («Pesquisar grupo de classificações...», «Pesquisar grupo de marcas...» etc.).",
              "Digite para filtrar e escolha uma opção. Se não houver coincidências, a lista diz, por exemplo, «Nenhum grupo de marcas encontrado.».",
              "Para voltar a herdar do projeto, toque de novo na opção escolhida: ela é desmarcada e o campo fica vazio.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Um campo vazio significa «herda do projeto». Por isso o texto do campo vazio diz «Sem atribuição aqui, herda de <projeto>» (ou «Sem atribuição» se não houver projeto). Enquanto estiver vazio, o olho fica desabilitado: o que é herdado se vê na edição do projeto, não aqui.",
          },
        ],
      },
      {
        id: "horarios",
        titulo: "Horários de atendimento da campanha",
        bloques: [
          {
            tipo: "p",
            texto:
              "Por padrão, a campanha usa os horários do projeto. A chave «Personalizar» permite definir horários próprios só para esta campanha.",
          },
          {
            tipo: "lista",
            items: [
              "«Personalizar» desativado — A campanha herda os horários do projeto. O texto diz «Herdados de <projeto>. Ative “Personalizar” para redefini-los.» e abaixo se vê, somente leitura, cada dia com suas faixas ou «Fechado».",
              "«Personalizar» ativado — Aparece o editor de horários (o mesmo do projeto, veja «Editar um projeto») e o texto diz «Personalizados para esta campanha.». Começa pré-carregado com os horários herdados para que você só mexa no que muda.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Se o projeto não define nenhum horário, a campanha atende sem restrição de horário; a tela avisa com «São herdados do projeto. Se o projeto não define horários, a campanha atende sem restrição de horário.». Ao criar uma campanha, a chave começa desativada; ao editar, começa ativada só se a campanha já tinha horários próprios.",
          },
        ],
      },
      {
        id: "cuentas-salientes",
        titulo: "Contas de saída manuais",
        bloques: [
          {
            tipo: "p",
            texto:
              "São as linhas a partir das quais podem ser feitas chamadas para a campanha. São escolhidas de uma lista com pesquisa («Pesquisar conta...») e é possível marcar várias: o campo mostra «<n> selecionada(s)» e abaixo aparece cada conta escolhida como uma etiqueta com seu ícone e um X para removê-la («Remover <conta>»). Sem contas, o campo diz «Sem contas associadas».",
          },
          { tipo: "sub", texto: "Quais contas são oferecidas" },
          {
            tipo: "p",
            texto:
              "Aparecem as contas de telefonia (tipo Chamada) cujo uso é de saída ou ambos, e as contas de e-mail: a partir da caixa delas o atendente escreve e-mails novos. Não são oferecidas as contas de chat, videochamada, webcall, WhatsApp nem SMS, nem as telefônicas só de entrada: nesses canais é sempre o cliente quem inicia a interação, então uma campanha não origina por eles. Se nenhuma cumprir, a lista diz «Nenhuma conta encontrada.».",
          },
          {
            tipo: "nota",
            texto:
              "O campo é opcional: uma campanha pode existir sem contas de saída, por exemplo se só recebe interações. Para criar ou alterar uma conta, veja «Contas».",
          },
        ],
      },
      {
        id: "controles-agente",
        titulo: "Aba «Controles do agente»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Define quais ações o agente pode usar durante a interação, conforme o canal. Cada controle é uma chave com uma breve descrição e uma etiqueta que indica a quais canais se aplica.",
          },
          {
            tipo: "lista",
            items: [
              "Permitir espera (hold) — Permite colocar a interação em espera. Aplica-se a Telefonia e Videochamada/Áudio. Padrão: ativado.",
              "Permitir desligar a chamada — Permite desligar a chamada em andamento. Aplica-se a Telefonia e Videochamada/Áudio. Padrão: ativado.",
              "Permitir conferência — Permite adicionar participantes à interação em andamento. Aplica-se a todos os canais, exceto E-mail. Padrão: ativado.",
              "Permitir transferência — Permite transferir a interação e sair de uma conferência. Aplica-se a todos os canais. Padrão: ativado.",
              "Permitir cópia (CC) — O atendente adiciona destinatários em cópia ao responder ou escrever um e-mail, e ao encaminhar. Aplica-se a E-mail. Padrão: desativado.",
              "Permitir cópia oculta (CCO) — Igual à cópia, mas o cliente não vê esses endereços. Aplica-se a E-mail. Padrão: desativado.",
              "Permitir encaminhar — O atendente encaminha um e-mail da conversa para outros endereços, com sua mensagem, o e-mail original e seus anexos. O assunto pode ser alterado porque o encaminhamento é um e-mail à parte: não entra na conversa do cliente. Aplica-se a E-mail. Padrão: desativado.",
              "Filas disponíveis para transferir e consultar — Quais campanhas o atendente vê como filas ao transferir ou consultar: «As do projeto» (padrão, inclui esta campanha), «Escolhidas» (são adicionadas com «Adicionar campanhas», com buscador) ou «Nenhuma». Só são listadas as que atendem o canal da interação; as que estão fora do horário de atendimento aparecem apagadas e não podem ser escolhidas.",
              "Permitir adicionar marcador — Permite adicionar uma marca durante a chamada. Aplica-se a todos os canais (chamadas, chat etc.). Padrão: ativado.",
              "Permitir silenciar (mute) — Permite usar o botão de silenciar durante a chamada. Aplica-se a Telefonia e Videochamada/Áudio. Padrão: ativado.",
              "Permitir classificar — Permite que o agente registre um resultado de atendimento na interação. Aplica-se a todos os canais. Padrão: ativado.",
              "Obrigar classificação — Obriga a registrar um resultado de atendimento antes de sair do «ACW» (o tempo de trabalho posterior à chamada, quando o agente fecha seu atendimento). Aplica-se a todos os canais. Padrão: desativado.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Obrigar classificação» depende de «Permitir classificar»: se você desligar «Permitir classificar», «Obrigar classificação» fica desligado e desabilitado, e seu texto explica «Desabilitado porque esta campanha não permite classificar (Controles do agente → Permitir classificar).». Faz sentido: não dá para obrigar a fazer algo que não é permitido.",
          },
        ],
      },
      {
        id: "visualizacion",
        titulo: "Aba «Visualização»",
        bloques: [
          {
            tipo: "p",
            texto: "Define o que o agente vê na sua tela de trabalho durante a interação.",
          },
          {
            tipo: "lista",
            items: [
              "Som de toque (ring) — Define se o toque soa na campanha. Aplica-se a todos os canais. Padrão: ativado. É desligado, por exemplo, em uma mesa de entrada onde os agentes usam fones de ouvido o turno todo.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Aba «Gravação»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Responde-se em dois passos e nesta ordem: o que é gravado e em quais momentos. O mesmo painel existe nos grupos de trabalho.",
          },
          { tipo: "sub", texto: "O que se grava?" },
          {
            tipo: "lista",
            items: [
              "Áudio — A conversa entre o agente e o cliente. Padrão: ativado.",
              "Tela — O que o agente vê e faz na sua tela. Padrão: ativado.",
            ],
          },
          { tipo: "sub", texto: "Em que momentos?" },
          {
            tipo: "lista",
            items: [
              "A conversa — Não se escolhe: se algo é gravado, a conversa é sempre gravada. Aparece com um tique quando há algo para gravar e com «Não» quando não há.",
              "A espera — Continua gravando enquanto a chamada está em espera (hold). Padrão: ativado.",
              "O trabalho posterior — Grava o período posterior à chamada, enquanto o agente classifica o atendimento (ACW). Padrão: ativado.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Dependências: se você desligar áudio e tela, não há nada para gravar e «A espera» e «O trabalho posterior» ficam desabilitados («Não há nada para gravar: ative áudio ou tela.»). «A espera», além disso, só é habilitada se, em «Controles do agente», a campanha permitir colocar a chamada em espera («É habilitado se a campanha permitir colocar a chamada em espera.»).",
          },
          {
            tipo: "nota",
            texto:
              "Entre a campanha e o grupo de trabalho vence o mais restritivo: se o grupo que atende tiver algo desligado, isso não é gravado mesmo que aqui esteja ligado. A tela lembra isso no rodapé do painel.",
          },
        ],
      },
      {
        id: "config-operativa",
        titulo: "Aba «Config. operacional»",
        bloques: [
          {
            tipo: "p",
            texto: "Define como as interações são atribuídas ao agente.",
          },
          {
            tipo: "lista",
            items: [
              "Atendimento forçado — Permite que a chamada, o chat, a webcall ou a videochamada recebida seja atendida automaticamente, sem que o agente precise aceitá-la. Aplica-se a «Inbound» (chamadas recebidas), «Discador Preditivo» (chamadas de saída que o sistema disca automaticamente), «Chat», «Webcall» e «Videochamada». Com a opção ativada, a interação entra direto nas interações em andamento do agente; desativada, aparece um aviso para o agente, que precisa aceitá-la (ou atendê-la). Padrão: ativado.",
            ],
          },
        ],
      },
      {
        id: "urls-externas",
        titulo: "Aba «URLs externas»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Serve para que o Hermes (a tela de trabalho do agente) abra páginas externas (por exemplo, a ficha do cliente em outro sistema) durante a interação. Você pode adicionar quantas precisar, sem máximo. Se não houver nenhuma, a aba diz «Ainda não há URLs externas configuradas para esta campanha.».",
          },
          {
            tipo: "pasos",
            items: [
              "Toque em «Adicionar URL»: aparece um cartão novo.",
              "Complete «Nome» e «URL».",
              "Escolha o «Modo de abertura» e o «Momento de abertura».",
              "Para remover uma URL, toque na lixeira do cartão («Excluir URL»). Não pede confirmação.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Como você identifica a URL na lista, por exemplo «Ficha do cliente». Texto livre.",
              "URL — O endereço, com o formato «https://…». Admite variáveis do atendente, da interação, da campanha e do cliente, como {{asesor.id}} ou {{interaccion.id}}: ao digitar {{ a lista se abre.",
              "Modo de abertura — «Dentro do Hermes» (a página aparece dentro da tela do agente) ou «Nova aba» (abre em outra aba do navegador). Uma URL nova começa em «Dentro do Hermes».",
              "Momento de abertura — «No início da interação», «Ao finalizar a interação» ou «Manual». Uma URL nova começa em «Manual».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Manual» significa que a URL nunca se abre sozinha: o agente a abre quando quiser, a partir de um botão. Se houver mais de uma URL em «No início da interação» ou «Ao finalizar a interação», todas são abertas.",
          },
        ],
      },
      {
        id: "usuarios",
        titulo: "Aba «Usuários»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Lista os usuários que operam a campanha. O subtítulo conta quantos são («<n> usuário(s) operam esta campanha.»). A tabela mostra «Usuário» (nome com avatar), «E-mail» e «Estado» («Habilitado» ou «Desabilitado»). Se ainda não houver ninguém, diz «Ainda não há usuários atribuídos.».",
          },
          {
            tipo: "lista",
            items: [
              "Atribuir usuário — Abre uma lista com buscador («Pesquisar usuário...») com os usuários que ainda não estão na campanha. Ao escolher um, ele é adicionado à tabela. Se todos já estiverem atribuídos, diz «Não há usuários disponíveis.».",
              "Remover atribuição — Ação de cada linha, em vermelho, com confirmação («<nome> deixa de operar esta campanha.»). Remove o usuário da campanha; o usuário continua existindo em «Usuários».",
              "Ficha rápida — Ao passar o mouse pelo nome de um usuário, aparecem seu e-mail e os grupos aos quais pertence.",
            ],
          },
        ],
      },
      {
        id: "crear-proyecto",
        titulo: "Criar um projeto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Um projeto reúne a configuração comum de várias campanhas. É criado em «Campanhas» com «Novo projeto».",
          },
          {
            tipo: "pasos",
            items: [
              "Em «Campanhas», toque em «Novo projeto».",
              "Em «Configurar projeto», escreva o «Nome» e, se quiser, a «Descrição» e o «Objetivo».",
              "Em «Configuração padrão», escolha o «Grupo de classificações» e o «Grupo de feriados», se for o caso.",
              "Em «Horários de atendimento», ative os dias em que há atendimento e defina as faixas de horário.",
              "Toque em «Criar projeto». «Cancelar» volta a «Campanhas» sem criar nada.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Texto livre; o exemplo da tela é «Ex.: Cobranças». Diferente do cadastro de campanhas, não leva asterisco.",
              "Descrição — Texto livre de várias linhas. Opcional.",
              "Objetivo — Texto livre de várias linhas. Opcional.",
              "Grupo de classificações — Opcional. As campanhas do projeto o usam, a menos que escolham outro. Os campos de escolha funcionam como descrito em «Herança: grupos e listas».",
              "Grupo de marcas, grupo de modelos, grupo de feriados e lista de exclusão — Opcionais. Mesmo critério.",
              "Horários de atendimento — Veja «Editar um projeto».",
            ],
          },
        ],
      },
      {
        id: "editar-proyecto",
        titulo: "Editar um projeto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Chega-se pelo lápis do cabeçalho de cada grupo em «Campanhas». A descrição da tela resume: os horários, grupos, feriados e a lista de exclusão que você definir aqui se aplicam por padrão a todas as campanhas do projeto, a menos que uma campanha os personalize. «Confirmar» salva as alterações e «Cancelar» volta a «Campanhas» sem salvar.",
          },
          { tipo: "sub", texto: "Ações rápidas" },
          {
            tipo: "p",
            texto:
              "Atalhos frequentes para gerenciar o projeto, com três botões: «Criar grupo de feriados» (leva ao cadastro de feriados), «Criar grupo de classificações» (leva a «Classificações») e «Nova campanha neste projeto» (leva ao cadastro de campanha, onde o projeto precisa ser escolhido manualmente).",
          },
          { tipo: "sub", texto: "Informações gerais" },
          {
            tipo: "lista",
            items: [
              "Nome — O nome do projeto.",
              "Descrição — Texto livre.",
              "Objetivo — Texto livre.",
            ],
          },
          { tipo: "sub", texto: "Configuração padrão" },
          {
            tipo: "lista",
            items: [
              "Grupo de classificações — É escolhido de uma lista com pesquisa («Pesquisar grupo de classificações...»). Sem escolha, diz «Não atribuído». Tocar de novo na opção escolhida a remove.",
              "Grupo de marcas, grupo de modelos, grupo de feriados e lista de exclusão — Igual: cada um com sua pesquisa e «Não atribuído».",
            ],
          },
          { tipo: "sub", texto: "Horários de atendimento" },
          {
            tipo: "p",
            texto:
              "Uma ou várias faixas de horário por dia (por exemplo, com pausa para o almoço). Os dias sem faixa ficam fechados. Cada dia de segunda a domingo tem uma chave «Atendimento: <dia>».",
          },
          {
            tipo: "lista",
            items: [
              "Ativar um dia — Aparece uma faixa. Se já houver algum dia habilitado, a faixa copia as do dia habilitado mais próximo para trás (se você abrir a segunda das 09:30 às 18:00, a terça começa igual). Se não houver nenhum, começa das 09:00 às 18:00.",
              "Horário de início e Horário de término — Dois campos de hora por faixa (formato de relógio do navegador).",
              "Adicionar outra faixa de horário — O botão com «+», só na última faixa do dia. A faixa nova começa onde terminou a anterior e dura quatro horas (no máximo até as 23:00 no horário de término).",
              "Remover faixa de horário — O X de cada faixa. Não é possível remover a única faixa de um dia: para fechar o dia, desligue a chave dele.",
              "Desativar um dia — Apaga suas faixas e o dia fica «Fechado».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Ao carregá-las, confira que o horário de término seja posterior ao de início e que as faixas de um mesmo dia não se sobreponham.",
          },
        ],
      },
      {
        id: "eliminar-proyecto",
        titulo: "Excluir um projeto",
        bloques: [
          {
            tipo: "p",
            texto:
              "No final da edição do projeto está o cartão «Excluir o projeto», com o botão «Excluir projeto».",
          },
          {
            tipo: "lista",
            items: [
              "Com campanhas — O botão está bloqueado. O cartão diz «Não pode ser excluído enquanto tiver campanhas. Tem <n>: exclua-as primeiro.» e a dica «Primeiro exclua suas <n> campanha(s)».",
              "Sem campanhas — O botão fica habilitado («Este projeto não tem campanhas, então pode ser excluído. É uma ação definitiva.»). Ao tocá-lo, abre-se «Excluir o projeto “<nome>”?» com o aviso «Isso não pode ser desfeito.» e os botões «Cancelar» e «Excluir definitivamente».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Excluir um projeto apaga também sua configuração (horários de atendimento, grupos herdados e tudo o que as campanhas tomavam dele) e perde-se toda a informação histórica das campanhas que o projeto teve alguma vez, incluindo as que já foram excluídas: chamadas, atendimentos e relatórios deixam de estar disponíveis. Por isso a tela exige esvaziar o projeto antes.",
          },
          {
            tipo: "p",
            texto:
              "Se você excluir todas as campanhas de um projeto em «Campanhas» e voltar à edição dele, o botão fica habilitado.",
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
              "Pertencimento — Uma campanha pertence a um único projeto, que é escolhido ao criá-la.",
              "Herança — Grupo de classificações, grupo de marcas, grupo de modelos, grupo de feriados, lista de exclusão e horários são herdados do projeto enquanto a campanha não os definir.",
              "Sem cópia — A campanha referencia os grupos e listas; se você editar um grupo na seção dele, a alteração chega a todas as campanhas que o usam.",
              "Excluir uma campanha — Confirma-se antes de removê-la. Enquanto um projeto tiver campanhas, ele não pode ser excluído.",
              "Excluir um projeto — Definitivo e com perda do histórico de todas as suas campanhas (veja «Excluir um projeto»).",
              "Estado — As campanhas não têm estado ativo ou inativo: não são desativadas, são excluídas ou ficam sem usuários.",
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
              "Carregue os horários no projeto — Assim todas as suas campanhas os herdam. Personalize em uma campanha só quando realmente for diferente.",
              "Um campo vazio não é um erro — Quer dizer que a campanha herda do projeto.",
              "Você não encontra uma conta de saída — Confira se é de telefonia e de uso de saída ou ambos.",
              "«Obrigar classificação» está desabilitado — Ative antes «Permitir classificar».",
              "«A espera» da gravação está desabilitada — Ative áudio ou tela e garanta que «Permitir espera (hold)» esteja ativo em «Controles do agente».",
              "Uma URL não abre sozinha — Confira se o «Momento de abertura» dela não é «Manual».",
              "Você não consegue excluir um projeto — Ele ainda tem campanhas: exclua-as primeiro.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "O que é gravado depende da campanha e do grupo de trabalho ao mesmo tempo. Se algo não é gravado mesmo estando ligado na campanha, confira a gravação do grupo de trabalho que atende.",
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Campanyes",
    resumen:
      "Com organitzar l'operació en campanyes i projectes: què configura cada pestanya, què s'hereta del projecte i quines regles cal conèixer.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és una campanya i què és un projecte",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una campanya és la unitat amb què s'organitza l'atenció: defineix què poden fer els agents durant la interacció, què es grava, des de quines línies es truca i qui l'opera. Els agents treballen sobre campanyes.",
          },
          {
            tipo: "p",
            texto:
              "Un projecte agrupa campanyes que comparteixen una mateixa configuració de base: horaris d'atenció, grup de classificacions i grup de festius. Cada campanya pertany a un sol projecte i, tret que la personalitzis, pren aquesta configuració del projecte. Així carregues els horaris un cop i no campanya per campanya.",
          },
          {
            tipo: "p",
            texto:
              "No hi ha una secció «Projectes» a part: els projectes es veuen i es gestionen des de la pantalla «Campanyes», que mostra les campanyes agrupades per projecte.",
          },
          { tipo: "sub", texto: "Amb què es relaciona" },
          {
            tipo: "lista",
            items: [
              "Projecte — Tota campanya en pertany a un. D'ell hereta horaris, grup de classificacions, grup de marques, grup de plantilles, grup de festius i llista d'exclusió.",
              "Comptes — Una campanya pot tenir comptes de sortida associats: les línies des de les quals es fan les trucades. Vegeu «Comptes de sortida manuals» més avall i la documentació de «Comptes».",
              "Classificacions, Marques, Festius i Llistes d'exclusió — La campanya tria grups o llistes que ja existeixen en aquestes seccions. Des d'aquí només s'assignen i es veuen; el contingut s'edita a cada secció.",
              "Usuaris — Els agents assignats són els que operen la campanya.",
              "Grups de treball — La gravació també es configura al grup de treball, i entre tots dos guanya el més restrictiu (vegeu «Enregistrament»).",
            ],
          },
        ],
      },
      {
        id: "listado",
        titulo: "La llista de campanyes",
        bloques: [
          {
            tipo: "p",
            texto:
              "La pantalla «Campanyes» mostra una taula amb les campanyes agrupades per projecte. Cada grup comença desplegat i té com a capçalera el nom del projecte amb una icona de llapis: toca-la per editar aquest projecte (el tooltip diu «Edita el projecte»).",
          },
          { tipo: "sub", texto: "Columnes" },
          {
            tipo: "lista",
            items: [
              "Projecte — El grup al qual pertany la campanya. Si no es troba el projecte, hi figura «Sense projecte».",
              "Nom — El nom de la campanya. És un enllaç: porta a la seva edició.",
              "Usuaris assignats — Quants usuaris operen la campanya.",
              "Comptes de sortida manuals — Quants comptes de sortida té associats.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Un projecte que encara no té campanyes també hi apareix, amb una fila que diu «Sense campanyes» i sense accions. És la manera d'arribar a un projecte buit per editar-lo o eliminar-lo.",
          },
          { tipo: "sub", texto: "Cerca" },
          {
            tipo: "p",
            texto:
              "La taula porta un camp de cerca sempre visible per filtrar les files. La taula no es pagina: si hi ha més files de les que caben a la pantalla, es desplaça per dins amb la capçalera fixa.",
          },
          { tipo: "sub", texto: "Accions de la capçalera" },
          {
            tipo: "lista",
            items: [
              "Projecte nou — Obre l'alta d'un projecte (vegeu «Crear un projecte»).",
              "Campanya nova — Obre l'alta d'una campanya (vegeu «Crear una campanya»).",
            ],
          },
          { tipo: "sub", texto: "Accions per fila" },
          {
            tipo: "lista",
            items: [
              "Edita — Obre l'edició de la campanya.",
              "Assigna usuaris — Obre l'edició de la campanya per afegir o treure usuaris a la pestanya «Usuaris».",
              "Duplica — Pensada per crear una campanya nova a partir d'una d'existent.",
              "Elimina — Acció destructiva, en vermell: demana confirmació abans de treure la campanya.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "No hi ha accions massives ni selecció de diverses files: cada acció s'aplica a una campanya cada vegada.",
          },
        ],
      },
      {
        id: "crear-campania",
        titulo: "Crear una campanya",
        bloques: [
          {
            tipo: "p",
            texto:
              "L'alta demana el mínim per començar: nom i projecte. Tota la resta és opcional i es pot completar més endavant des de l'edició. Mentre no ho defineixis, la campanya hereta la configuració del projecte i fa servir els valors per defecte dels paràmetres.",
          },
          {
            tipo: "pasos",
            items: [
              "A «Campanyes» toca «Campanya nova» (o «Nova campanya en aquest projecte» des de l'edició d'un projecte).",
              "A «Informació general» escriu el «Nom» i tria el «Projecte».",
              "Si vols, completa «Descripció» i «Objectiu».",
              "Si la campanya ha de fer trucades de sortida, tria els seus «Comptes de sortida manuals». És opcional.",
              "A la dreta, a «Configuració heretada del projecte», assigna grups o llistes només si la campanya necessita alguna cosa diferent del projecte, i activa «Personalitza» als horaris si vols horaris propis.",
              "Toca «Crea la campanya». «Cancel·la» torna a la llista sense crear res.",
            ],
          },
          { tipo: "sub", texto: "Informació general" },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori (marcat amb asterisc). Text lliure; l'exemple de la pantalla és «Ex.: Cobranzas Activa PCP».",
              "Projecte — Obligatori (asterisc). Es tria d'una llista amb cerca («Cerca un projecte...»); si no hi ha coincidències diu «No s'ha trobat cap projecte.». Només es pot triar en crear-la: a l'edició el projecte ja no es canvia.",
              "Descripció — Opcional. Text lliure de diverses línies.",
              "Objectiu — Opcional. Text lliure de diverses línies: per a què existeix la campanya.",
            ],
          },
          { tipo: "sub", texto: "Comptes de sortida manuals" },
          {
            tipo: "p",
            texto:
              "Les línies des de les quals es poden fer trucades per a aquesta campanya. És opcional; les pots associar més endavant. El detall és a «Comptes de sortida manuals».",
          },
          { tipo: "sub", texto: "Configuració heretada del projecte" },
          {
            tipo: "p",
            texto:
              "Tot allò que deixis sense assignar aquí pren la configuració del projecte escollit. Ho pots personalitzar en qualsevol moment des de l'edició de la campanya. Els camps d'aquesta targeta s'expliquen a «Herència: grups i llistes» i «Horaris d'atenció».",
          },
          {
            tipo: "nota",
            texto:
              "L'alta no inclou les pestanyes de paràmetres ni la d'usuaris: la campanya neix amb els valors per defecte de cada paràmetre i sense usuaris assignats. S'ajusten des de l'edició.",
          },
        ],
      },
      {
        id: "editar-campania",
        titulo: "Editar una campanya: les pestanyes",
        bloques: [
          {
            tipo: "p",
            texto:
              "En entrar a una campanya es veu el seu nom com a títol i «Campanya de <projecte>» com a descripció. L'edició es divideix en set pestanyes. «Cancel·la» torna a la llista; «Confirma» desa els canvis.",
          },
          {
            tipo: "lista",
            items: [
              "General — Dades bàsiques, comptes de sortida, herència i horaris.",
              "Controls de l'agent — Quines accions pot fer servir l'agent durant la interacció.",
              "Visualització — Què veu l'agent a la seva pantalla de treball.",
              "Enregistrament — Què es grava i en quins moments.",
              "Config. operativa — Com s'assignen les interaccions a l'agent.",
              "URLs externes — Adreces que s'obren durant la interacció.",
              "Usuaris — Qui opera la campanya.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A la pestanya «General» hi ha «Nom», «Descripció» i «Objectiu» (els mateixos que a l'alta; aquí no porten asterisc), «Comptes de sortida manuals», «Configuració heretada del projecte» i «Horaris d'atenció». Quan la campanya té projecte, la targeta d'herència aclareix «Es pren de <projecte>, excepte allò que personalitzis aquí.»; si no, diu «La pots personalitzar per a aquesta campanya.».",
          },
        ],
      },
      {
        id: "herencia",
        titulo: "Herència: grups i llistes",
        bloques: [
          {
            tipo: "p",
            texto:
              "La targeta «Configuració heretada del projecte» té cinc camps. A cadascun tries un grup o una llista que ja existeix; la campanya el fa servir per referència, és a dir, que el seu contingut no s'edita mai des d'aquí. Al costat de cada camp hi ha un botó amb un ull per veure, en una finestra de només lectura, què conté allò que s'ha triat. El botó només s'habilita quan hi ha alguna cosa triada.",
          },
          {
            tipo: "lista",
            items: [
              "Grup de classificacions — Les classificacions (resultats de gestió) que l'agent pot registrar. L'ull («Mostra les classificacions del grup») mostra cada classificació amb el seu tipus. S'edita a «Classificacions».",
              "Grup de marques — Les marques que l'agent pot afegir a la interacció. L'ull («Mostra les marques del grup») mostra cada marca amb la seva descripció, si en té. S'edita a «Marques».",
              "Grup de plantilles — Les plantilles de missatges que l'agent pot fer servir. L'ull («Mostra les plantilles del grup») mostra cada plantilla amb la seva descripció i els seus canals. S'edita a «Plantilles de missatges».",
              "Festius — El grup de festius que respecta la campanya. L'ull («Mostra les dates del grup») mostra cada data amb la seva descripció. S'edita a «Festius».",
              "Llista d'exclusió — Contactes als quals la campanya no ha de trucar. L'ull («Mostra els contactes de la llista») mostra cada contacte amb el seu tipus. S'edita a «Llistes d'exclusió».",
            ],
          },
          { tipo: "sub", texto: "Com es tria" },
          {
            tipo: "pasos",
            items: [
              "Toca el camp: s'obre una llista amb un cercador («Cerca un grup de classificacions...», «Cerca un grup de marques...», etc.).",
              "Escriu per filtrar i tria una opció. Si no hi ha coincidències, la llista diu, per exemple, «No s'ha trobat cap grup de marques.».",
              "Per tornar a heretar del projecte, torna a tocar l'opció triada: es desmarca i el camp queda buit.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Un camp buit vol dir «hereta del projecte». Per això el text del camp buit diu «Si no s'assigna aquí, hereta de <projecte>» (o «Sense assignar» si no hi ha projecte). Mentre estigui buit, l'ull queda deshabilitat: el que s'hereta es veu a l'edició del projecte, no aquí.",
          },
        ],
      },
      {
        id: "horarios",
        titulo: "Horaris d'atenció de la campanya",
        bloques: [
          {
            tipo: "p",
            texto:
              "Per defecte la campanya fa servir els horaris del projecte. L'interruptor «Personalitza» permet definir horaris propis només per a aquesta campanya.",
          },
          {
            tipo: "lista",
            items: [
              "«Personalitza» desactivat — La campanya hereta els horaris del projecte. El text diu «Heretats de <projecte>. Activa “Personalitza” per redefinir-los.» i a sota es veu, en només lectura, cada dia amb les seves franges o «Tancat».",
              "«Personalitza» activat — Apareix l'editor d'horaris (el mateix del projecte, vegeu «Editar un projecte») i el text diu «Personalitzats per a aquesta campanya.». Comença precarregat amb els horaris heretats perquè només toquis el que canvia.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Si el projecte no defineix cap horari, la campanya atén sense restricció horària; la pantalla ho avisa amb «S'hereten del projecte. Si el projecte no defineix horaris, la campanya atén sense restricció horària.». En crear una campanya, l'interruptor comença desactivat; en editar-la, comença activat només si la campanya ja tenia horaris propis.",
          },
        ],
      },
      {
        id: "cuentas-salientes",
        titulo: "Comptes de sortida manuals",
        bloques: [
          {
            tipo: "p",
            texto:
              "Són les línies des de les quals es poden fer trucades per a la campanya. Es trien d'una llista amb cerca («Cerca un compte...») i se'n poden marcar diversos: el camp mostra «<n> seleccionat(s)» i a sota apareix cada compte triat com una etiqueta amb la seva icona i una X per treure'l («Treu <compte>»). Sense comptes, el camp diu «Sense comptes associats».",
          },
          { tipo: "sub", texto: "Quins comptes s'ofereixen" },
          {
            tipo: "p",
            texto:
              "Hi apareixen els comptes de telefonia (tipus Trucada) que tenen ús de sortida o tots dos, i els comptes de correu: des de la seva bústia l'agent escriu correus nous. No s'ofereixen els comptes de xat, videotrucada, webcall, WhatsApp ni SMS, ni els telefònics només d'entrada: en aquests canals sempre és el client qui inicia la interacció, així que una campanya no hi origina res. Si no n'hi ha cap que compleixi, la llista diu «No s'ha trobat cap compte.».",
          },
          {
            tipo: "nota",
            texto:
              "El camp és opcional: una campanya pot existir sense comptes de sortida, per exemple si només rep interaccions. Per crear o canviar un compte, vegeu «Comptes».",
          },
        ],
      },
      {
        id: "controles-agente",
        titulo: "Pestanya «Controls de l'agent»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Defineix quines accions pot fer servir l'agent durant la interacció, segons el canal. Cada control és un interruptor amb una breu descripció i una etiqueta que indica a quins canals s'aplica.",
          },
          {
            tipo: "lista",
            items: [
              "Permetre espera (hold) — Permet posar la interacció en espera. S'aplica a Telefonia i Videotrucada/Àudio. Per defecte: activat.",
              "Permetre penjar la trucada — Permet penjar la trucada en curs. S'aplica a Telefonia i Videotrucada/Àudio. Per defecte: activat.",
              "Permetre conferència — Permet afegir participants a la interacció en curs. S'aplica a tots els canals, excepte Correu. Per defecte: activat.",
              "Permetre transferència — Permet transferir la interacció i retirar-se d'una conferència. S'aplica a tots els canals. Per defecte: activat.",
              "Permetre còpia (CC) — L'agent afegeix destinataris en còpia en respondre o escriure un correu, i en reenviar. S'aplica a Correu. Per defecte: desactivat.",
              "Permetre còpia oculta (CCO) — Igual que la còpia, però el client no veu aquestes adreces. S'aplica a Correu. Per defecte: desactivat.",
              "Permetre reenviar — L'agent reenvia un correu del fil a altres adreces, amb el seu missatge, el correu original i els seus adjunts. L'assumpte es pot canviar perquè el reenviament és un correu a part: no entra a la conversa del client. S'aplica a Correu. Per defecte: desactivat.",
              "Cues disponibles per transferir i consultar — Quines campanyes veu l'agent com a cues en transferir o consultar: «Les del projecte» (per defecte, inclou aquesta campanya), «Triades» (s'afegeixen amb «Afegeix campanyes», amb cercador) o «Cap». Només s'hi llisten les que atenen el canal de la interacció; les que són fora del seu horari d'atenció es veuen apagades i no es poden triar.",
              "Permetre afegir marcador — Permet afegir una marca durant la trucada. S'aplica a tots els canals (trucades, xat, etc.). Per defecte: activat.",
              "Permetre silenciar (mute) — Permet fer servir el botó de silenciar durant la trucada. S'aplica a Telefonia i Videotrucada/Àudio. Per defecte: activat.",
              "Permetre classificar — Permet que l'agent registri un resultat de gestió a la interacció. S'aplica a tots els canals. Per defecte: activat.",
              "Obligar a classificar — Obliga a registrar un resultat de gestió abans de sortir de l'«ACW» (el temps de feina posterior a la trucada, quan l'agent tanca la seva gestió). S'aplica a tots els canals. Per defecte: desactivat.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Obligar a classificar» depèn de «Permetre classificar»: si apagues «Permetre classificar», «Obligar a classificar» queda apagat i deshabilitat, i el seu text explica «Deshabilitat perquè aquesta campanya no permet classificar (Controls de l'agent → Permetre classificar).». Té sentit: no es pot obligar a fer una cosa que no està permesa.",
          },
        ],
      },
      {
        id: "visualizacion",
        titulo: "Pestanya «Visualització»",
        bloques: [
          {
            tipo: "p",
            texto: "Defineix què veu l'agent a la seva pantalla de treball durant la interacció.",
          },
          {
            tipo: "lista",
            items: [
              "So de timbre (ring) — Determina si sona el timbre a la campanya. S'aplica a tots els canals. Per defecte: activat. S'apaga, per exemple, en una mesa d'entrada on els agents porten auriculars tot el torn.",
            ],
          },
        ],
      },
      {
        id: "grabacion",
        titulo: "Pestanya «Enregistrament»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Es respon en dos passos i en aquest ordre: què es grava i en quins moments. El mateix panell existeix als grups de treball.",
          },
          { tipo: "sub", texto: "Què es grava?" },
          {
            tipo: "lista",
            items: [
              "Àudio — La conversa entre l'agent i el client. Per defecte: activat.",
              "Pantalla — El que l'agent veu i fa a la seva pantalla. Per defecte: activat.",
            ],
          },
          { tipo: "sub", texto: "En quins moments?" },
          {
            tipo: "lista",
            items: [
              "La conversa — No es tria: si es grava alguna cosa, sempre es grava la conversa. Es mostra amb una marca de verificació quan hi ha alguna cosa per gravar i amb «No» quan no n'hi ha.",
              "L'espera — Continua gravant mentre la trucada està en espera (hold). Per defecte: activat.",
              "La feina posterior — Grava el temps posterior a la trucada, mentre l'agent classifica la gestió (ACW). Per defecte: activat.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Dependències: si apagues àudio i pantalla, no hi ha res per gravar i «L'espera» i «La feina posterior» es deshabiliten («No hi ha res per gravar: activa àudio o pantalla.»). A més, «L'espera» només s'habilita si, a «Controls de l'agent», la campanya permet posar la trucada en espera («S'habilita si la campanya permet posar la trucada en espera.»).",
          },
          {
            tipo: "nota",
            texto:
              "Entre la campanya i el grup de treball guanya el més restrictiu: si el grup que atén té alguna cosa apagada, això no es grava encara que aquí estigui encès. La pantalla ho recorda al peu del panell.",
          },
        ],
      },
      {
        id: "config-operativa",
        titulo: "Pestanya «Config. operativa»",
        bloques: [
          {
            tipo: "p",
            texto: "Defineix com s'assignen les interaccions a l'agent.",
          },
          {
            tipo: "lista",
            items: [
              "Atenció forçada — Permet que la trucada, el xat, la webcall o la videotrucada entrant s'atengui automàticament, sense que l'agent l'hagi d'acceptar. S'aplica a «Inbound» (trucades entrants), «Marcador predictiu» (trucades de sortida que el sistema marca automàticament), «Xat», «Webcall» i «Videotrucada». Amb l'opció activada, la interacció entra directament a les interaccions en curs de l'agent; desactivada, a l'agent li apareix un avís i l'ha d'acceptar (o atendre). Per defecte: activat.",
            ],
          },
        ],
      },
      {
        id: "urls-externas",
        titulo: "Pestanya «URLs externes»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Serveix perquè Hermes (la pantalla de treball de l'agent) obri pàgines externes (per exemple, la fitxa del client en un altre sistema) durant la interacció. Pots afegir-ne totes les que necessitis, sense màxim. Si no n'hi ha cap, la pestanya diu «Encara no hi ha URLs externes configurades per a aquesta campanya.».",
          },
          {
            tipo: "pasos",
            items: [
              "Toca «Afegir URL»: apareix una targeta nova.",
              "Completa «Nom» i «URL».",
              "Tria el «Mode d'obertura» i el «Moment d'obertura».",
              "Per treure una URL, toca la paperera de la targeta («Eliminar URL»). No demana confirmació.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Com identifiques la URL a la llista, per exemple «Fitxa del client». Text lliure.",
              "URL — L'adreça, amb el format «https://…». Admet variables de l'agent, la interacció, la campanya i el client, com {{asesor.id}} o {{interaccion.id}}: en escriure {{ es desplega la llista.",
              "Mode d'obertura — «Dins d'Hermes» (la pàgina es mostra dins de la pantalla de l'agent) o «Pestanya nova» (s'obre en una altra pestanya del navegador). Una URL nova comença a «Dins d'Hermes».",
              "Moment d'obertura — «A l'inici de la interacció», «En acabar la interacció» o «Manual». Una URL nova comença a «Manual».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "«Manual» vol dir que la URL no s'obre mai sola: l'agent l'obre quan vol, des d'un botó. Si hi ha més d'una URL a «A l'inici de la interacció» o «En acabar la interacció», s'obren totes.",
          },
        ],
      },
      {
        id: "usuarios",
        titulo: "Pestanya «Usuaris»",
        bloques: [
          {
            tipo: "p",
            texto:
              "Llista els usuaris que operen la campanya. El subtítol compta quants n'hi ha («<n> usuari(s) operen aquesta campanya.»). La taula mostra «Usuari» (nom amb avatar), «Correu electrònic» i «Estat» («Habilitat» o «Deshabilitat»). Si encara no hi ha ningú, diu «Encara no hi ha usuaris assignats.».",
          },
          {
            tipo: "lista",
            items: [
              "Assigna un usuari — Obre una llista amb cercador («Cerca un usuari...») amb els usuaris que encara no són a la campanya. En triar-ne un, s'afegeix a la taula. Si ja estan tots assignats, diu «No hi ha usuaris disponibles.».",
              "Desassigna — Acció de cada fila, en vermell, amb confirmació («<nom> deixa d'operar aquesta campanya.»). Treu l'usuari de la campanya; l'usuari continua existint a «Usuaris».",
              "Fitxa ràpida — En passar el ratolí pel nom d'un usuari es mostren el seu correu i els grups als quals pertany.",
            ],
          },
        ],
      },
      {
        id: "crear-proyecto",
        titulo: "Crear un projecte",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un projecte reuneix la configuració comuna de diverses campanyes. Es crea des de «Campanyes» amb «Projecte nou».",
          },
          {
            tipo: "pasos",
            items: [
              "A «Campanyes» toca «Projecte nou».",
              "A «Configura el projecte» escriu el «Nom» i, si vols, la «Descripció» i l'«Objectiu».",
              "A «Configuració per defecte» tria el «Grup de classificacions» i el «Grup de festius», si correspon.",
              "A «Horaris d'atenció» activa els dies en què s'atén i defineix les franges horàries.",
              "Toca «Crea el projecte». «Cancel·la» torna a «Campanyes» sense crear res.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Text lliure; l'exemple de la pantalla és «Ex.: Cobraments». A diferència de l'alta de campanyes, no porta asterisc.",
              "Descripció — Text lliure de diverses línies. Opcional.",
              "Objectiu — Text lliure de diverses línies. Opcional.",
              "Grup de classificacions — Opcional. Les campanyes del projecte el fan servir tret que en triïn un altre. Els camps de selecció funcionen com es descriu a «Herència: grups i llistes».",
              "Grup de marques, grup de plantilles, grup de festius i llista d'exclusió — Opcionals. Mateix criteri.",
              "Horaris d'atenció — Vegeu «Editar un projecte».",
            ],
          },
        ],
      },
      {
        id: "editar-proyecto",
        titulo: "Editar un projecte",
        bloques: [
          {
            tipo: "p",
            texto:
              "S'hi arriba amb el llapis de la capçalera de cada grup a «Campanyes». La descripció de la pantalla ho resumeix: els horaris, els grups, els festius i la llista d'exclusió que defineixis aquí s'apliquen per defecte a totes les campanyes del projecte, tret que una campanya els personalitzi. «Confirma» desa els canvis i «Cancel·la» torna a «Campanyes» sense desar.",
          },
          { tipo: "sub", texto: "Accions ràpides" },
          {
            tipo: "p",
            texto:
              "Dreceres freqüents per gestionar el projecte, amb tres botons: «Crea un grup de festius» (porta a l'alta de festius), «Crea un grup de classificacions» (porta a «Classificacions») i «Nova campanya en aquest projecte» (porta a l'alta de campanya, on el projecte s'ha de triar a mà).",
          },
          { tipo: "sub", texto: "Informació general" },
          {
            tipo: "lista",
            items: [
              "Nom — El nom del projecte.",
              "Descripció — Text lliure.",
              "Objectiu — Text lliure.",
            ],
          },
          { tipo: "sub", texto: "Configuració per defecte" },
          {
            tipo: "lista",
            items: [
              "Grup de classificacions — Es tria d'una llista amb cerca («Cerca un grup de classificacions...»). Sense selecció diu «Sense assignar». Tornar a tocar l'opció triada la treu.",
              "Grup de marques, grup de plantilles, grup de festius i llista d'exclusió — Igual: cadascun amb la seva cerca i «Sense assignar».",
            ],
          },
          { tipo: "sub", texto: "Horaris d'atenció" },
          {
            tipo: "p",
            texto:
              "Una o diverses franges horàries per dia (per exemple, amb pausa per dinar). Els dies sense franja queden tancats. Cada dia de dilluns a diumenge té un interruptor «Atenció: <dia>».",
          },
          {
            tipo: "lista",
            items: [
              "Activar un dia — Apareix una franja. Si ja hi ha algun dia habilitat, la franja copia les del dia habilitat més proper cap enrere (si obres el dilluns de 09:30 a 18:00, el dimarts comença igual). Si no n'hi ha cap, comença de 09:00 a 18:00.",
              "Hora d'inici i Hora de fi — Dos camps d'hora per franja (format de rellotge del navegador).",
              "Afegeix una altra franja horària — El botó amb «+», només a l'última franja del dia. La franja nova comença on va acabar l'anterior i dura quatre hores (com a màxim fins a les 23:00 a l'hora de fi).",
              "Treu la franja horària — La X de cada franja. No es pot treure l'única franja d'un dia: per tancar el dia apaga el seu interruptor.",
              "Desactivar un dia — Esborra les seves franges i el dia queda «Tancat».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "En carregar-les, revisa que l'hora de fi sigui posterior a la d'inici i que les franges d'un mateix dia no se superposin.",
          },
        ],
      },
      {
        id: "eliminar-proyecto",
        titulo: "Eliminar un projecte",
        bloques: [
          {
            tipo: "p",
            texto:
              "Al final de l'edició del projecte hi ha la targeta «Eliminar el projecte», amb el botó «Eliminar projecte».",
          },
          {
            tipo: "lista",
            items: [
              "Amb campanyes — El botó està bloquejat. La targeta diu «No es pot eliminar mentre tingui campanyes. En té <n>: elimina-les primer.» i el tooltip «Primer elimina les seves <n> campanya(es)».",
              "Sense campanyes — El botó s'habilita («Aquest projecte no té campanyes, així que es pot eliminar. És una acció definitiva.»). En tocar-lo s'obre «Vols eliminar el projecte «<nom>»?» amb l'avís «Això no es pot desfer.» i els botons «Cancel·la» i «Eliminar definitivament».",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Eliminar un projecte també n'esborra la configuració (horaris d'atenció, grups heretats i tot el que les campanyes en prenien) i es perd tota la informació històrica de les campanyes que el projecte va tenir alguna vegada, incloses les que ja s'han eliminat: trucades, gestions i informes deixen d'estar disponibles. Per això la pantalla exigeix buidar el projecte abans.",
          },
          {
            tipo: "p",
            texto:
              "Si elimines totes les campanyes d'un projecte des de «Campanyes» i tornes a la seva edició, el botó s'habilita.",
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
              "Pertinença — Una campanya pertany a un sol projecte, que es tria en crear-la.",
              "Herència — El grup de classificacions, el grup de marques, el grup de plantilles, el grup de festius, la llista d'exclusió i els horaris s'hereten del projecte mentre la campanya no els defineixi.",
              "Sense còpia — La campanya fa referència als grups i les llistes; si edites un grup a la seva secció, el canvi arriba a totes les campanyes que el fan servir.",
              "Eliminar una campanya — Es confirma abans de treure-la. Mentre un projecte tingui campanyes, no es pot eliminar.",
              "Eliminar un projecte — Definitiu i amb pèrdua de l'històric de totes les seves campanyes (vegeu «Eliminar un projecte»).",
              "Estat — Les campanyes no tenen estat actiu o inactiu: no es desactiven, s'eliminen o es deixen sense usuaris.",
            ],
          },
        ],
      },
      {
        id: "consejos",
        titulo: "Consells i errors habituals",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Carrega els horaris al projecte — Així totes les seves campanyes els hereten. Personalitza en una campanya només quan de debò sigui diferent.",
              "Un camp buit no és un error — Vol dir que la campanya hereta del projecte.",
              "No trobes un compte de sortida — Revisa que sigui de telefonia i d'ús de sortida o tots dos.",
              "«Obligar a classificar» està deshabilitat — Activa abans «Permetre classificar».",
              "«L'espera» de la gravació està deshabilitada — Activa àudio o pantalla i assegura't que «Permetre espera (hold)» estigui actiu a «Controls de l'agent».",
              "Una URL no s'obre sola — Revisa que el seu «Moment d'obertura» no sigui «Manual».",
              "No pots eliminar un projecte — Encara té campanyes: elimina-les primer.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "El que es grava depèn alhora de la campanya i del grup de treball. Si alguna cosa no es grava encara que la tinguis encesa a la campanya, revisa la gravació del grup de treball que atén.",
          },
        ],
      },
    ],
  },
};
