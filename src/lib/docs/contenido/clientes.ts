import type { ContenidoPagina } from "@/lib/docs/tipos";

// Clientes: listado, ficha (solo lectura), catálogo de etiquetas e importación
// masiva por pasos.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Clientes",
    resumen:
      "La base de clientes de tu empresa: quiénes son, cómo contactarlos y qué datos propios tiene cada uno. Los clientes se cargan por importación masiva y se organizan con etiquetas.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es y para qué sirve",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Clientes» es la base de clientes de tu empresa. Cada cliente se carga una vez y después solo se actualiza, con cada nueva importación. No hay alta manual: por ahora los clientes entran únicamente por importación masiva.",
          },
          {
            tipo: "p",
            texto:
              "Qué guarda de cada cliente:\n• Datos básicos: nombre, apellido, tipo y número de identificación e ID externo.\n• Formas de contacto: teléfonos, mails, WhatsApp y redes sociales, por las que se reconoce al cliente cuando llama o escribe.\n• Información adicional: datos propios de cada cliente, por ejemplo la deuda.\n• Etiquetas: marcas para filtrar y segmentar.",
          },
          {
            tipo: "p",
            texto:
              "Se relaciona con otras secciones de Olimpo: los grupos de trabajo definen qué datos de la ficha del cliente pueden ver y modificar sus agentes en Hermes (el puesto de trabajo del agente) (solapa «Ficha del cliente» del grupo; ver «Grupos de trabajo»). Depende de las importaciones: sin importar un archivo no hay clientes.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "El listado",
        bloques: [
          { tipo: "sub", texto: "Columnas" },
          {
            tipo: "lista",
            items: [
              "Nombre — Nombre del cliente. Es un link a su ficha.",
              "Apellido — Apellido del cliente. También es un link a la ficha.",
              "Identificación — Tipo y número de documento juntos, por ejemplo «DNI 28.456.789».",
              "ID externo — Identificador del cliente en el sistema de origen (por ejemplo, el número de cliente en tu sistema de gestión). Si no tiene, aparece «—».",
              "Teléfono principal — El teléfono marcado como principal. Si ninguno lo está, el primer teléfono que tenga. Si no tiene teléfonos, «—».",
              "Etiquetas — Las etiquetas del cliente, con su color.",
            ],
          },
          { tipo: "sub", texto: "Búsqueda y acciones" },
          {
            tipo: "lista",
            items: [
              "Buscador — El campo «Buscar» arriba de la tabla filtra los clientes por lo que escribas.",
              "Orden y filtros — La tabla permite ordenar y filtrar por columna. No hay páginas: todas las filas se ven en una lista que se desplaza dentro de la pantalla.",
              "«Ver ficha» — Menú de tres puntos de la fila. Abre la ficha del cliente.",
              "«Eliminar» — También en el menú de la fila, en rojo. Pide confirmación («¿Confirmás la eliminación?»).",
              "«Importar clientes» — Botón arriba a la derecha. Abre la importación.",
              "«Administrar etiquetas» — Botón arriba a la derecha. Abre el catálogo de etiquetas.",
            ],
          },
          {
            tipo: "p",
            texto: "El listado no tiene acciones masivas ni alta manual de clientes.",
          },
        ],
      },
      {
        id: "ficha",
        titulo: "La ficha del cliente",
        bloques: [
          {
            tipo: "p",
            texto:
              "La ficha es de solo lectura: se ve, pero no se edita desde acá. Para actualizar un cliente hay que importar un archivo nuevo. El historial de gestiones y los objetivos de contacto no van en la ficha.",
          },
          {
            tipo: "lista",
            items: [
              "Resumen — Nombre completo, etiquetas (o «Sin etiquetas.»), tipo de identificación, número e ID externo.",
              "Alta y Última actualización — Cuándo se hizo, quién y por qué vía. La vía puede ser «Importación», «Olimpo», «Hermes», «IVR» (el menú automático de voz), «API» o «Automático».",
              "Formas de contacto — Cada forma con su descripción (por ejemplo «Celular» o «Laboral») y marcas: «Principal», «Inválido» (el dato se ve tachado) y «No contactar».",
              "Información adicional — Datos propios del cliente, como producto, deuda o días de mora. Se actualizan con cada importación.",
            ],
          },
        ],
      },
      {
        id: "etiquetas",
        titulo: "Etiquetas de clientes",
        bloques: [
          {
            tipo: "p",
            texto:
              "Las etiquetas son marcas que se ponen a los clientes para filtrarlos y segmentarlos. El catálogo se administra en «Etiquetas de clientes» (botón «Administrar etiquetas»). Las mismas etiquetas se usan en la importación.",
          },
          {
            tipo: "p",
            texto:
              "La tabla muestra «Etiqueta» (con su color) y «Descripción». Cada fila tiene «Editar» y «Eliminar». Al eliminar, la pantalla avisa: «La etiqueta “X” se va a quitar de todos los clientes que la tengan.»",
          },
          { tipo: "sub", texto: "Cómo crear o editar una etiqueta" },
          {
            tipo: "pasos",
            items: [
              "Tocá «Nueva etiqueta», o «Editar» en la fila de una existente.",
              "Escribí el «Nombre». Se pasa solo a mayúsculas.",
              "Si querés, completá la «Descripción».",
              "Si querés, completá el «Prompt para IA».",
              "Elegí el «Color» de la paleta, o «Personalizado» para uno libre. Abajo ves la «Vista previa:».",
              "Tocá «Guardar».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio. Siempre en mayúsculas (ejemplo «MORA +60»). Único sin importar mayúsculas o minúsculas: si ya existe, aparece «Ya existe la etiqueta X.» y no se puede guardar.",
              "Descripción — Opcional. Se ve como texto de ayuda al pasar el mouse por la etiqueta.",
              "Prompt para IA — Opcional. Es una instrucción para que la IA pueda asignar la etiqueta sola durante la conversación. Ejemplo: «Poné esta etiqueta si el cliente dice que quiere dar de baja el servicio.»",
              "Color — Se elige de la paleta o con «Personalizado». Por defecto el primero de la paleta.",
            ],
          },
        ],
      },
      {
        id: "importar",
        titulo: "Importar clientes: cómo funciona",
        bloques: [
          {
            tipo: "p",
            texto:
              "La importación carga o actualiza clientes desde un archivo. Se hace en siete pasos: «Archivo», «Datos básicos», «Contacto», «Información adicional», «Etiquetas», «Opciones» y «Revisión». Los pasos están arriba y se pueden tocar para volver a uno anterior; no se puede saltar más allá del primer paso incompleto.",
          },
          {
            tipo: "p",
            texto:
              "A la derecha, el panel «Campos» muestra en vivo cómo se asocia cada campo del sistema con las columnas del archivo, con un ejemplo y los que todavía están sin asociar. «Anterior» y «Siguiente» están abajo; «Siguiente» se habilita cuando el paso está completo. Si falta algo, a su lado aparece el motivo.",
          },
          {
            tipo: "p",
            texto:
              "«Cancelar» (arriba a la derecha) sale de la importación. Si ya hiciste cambios, por cualquier salida aparece «¿Salir sin guardar?»: «Seguir editando» te deja donde estabas y «Descartar y salir» pierde lo configurado; no se importa ningún cliente. Sin cambios, sale directo.",
          },
          {
            tipo: "nota",
            texto:
              "Si cambiás el encabezado, el separador de campos, la hoja o el formato del archivo en el paso «Archivo», cambian las columnas y el mapeo de los pasos siguientes vuelve a cero.",
          },
        ],
      },
      {
        id: "importar-archivo",
        titulo: "Paso 1. Archivo",
        bloques: [
          {
            tipo: "p",
            texto:
              "Elegí el archivo («Arrastrá el archivo acá o hacé clic para elegirlo»). Los formatos son TXT, CSV, XLSX o XLS. Con otro formato aparece «Formato no soportado. Usá un archivo TXT, CSV, XLSX o XLS.» Una vez cargado ves el nombre, la cantidad de filas y columnas, «Importación válida» y una vista previa de las primeras filas. Con «Cambiar archivo» elegís otro.",
          },
          {
            tipo: "lista",
            items: [
              "Archivo con encabezado — Casilla, tildada por defecto. Indica que la primera fila tiene los nombres de las columnas, que se usan en todos los pasos. Sin tilde, las columnas se llaman «Columna 1», «Columna 2», etc., y la primera fila se importa como un dato más.",
              "Separador de campos — Solo TXT y CSV. Obligatorio. Por defecto «;». Hay atajos para «;», «,», «|» y tabulación. Si con el separador elegido se detecta una sola columna, aparece un aviso para que lo revises.",
              "Separador de texto — Solo TXT y CSV. Opcional, un solo carácter, por ejemplo una comilla.",
              "Codificación — Solo TXT y CSV. Por defecto «UTF-8». También «Latin-1 (ISO-8859-1)» y «Windows-1252». Si elegís una distinta de la detectada, avisa que los acentos y la ñ se pueden ver mal en la vista previa.",
              "Hoja del libro — Solo XLSX y XLS. Elegí la hoja con los datos. Si la hoja no tiene datos aparece un aviso para que elijas otra.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Para pasar al paso siguiente el archivo debe ser válido: formato soportado, sin problema de separador ni de hoja, y con separador de campos completo.",
          },
        ],
      },
      {
        id: "importar-basicos",
        titulo: "Paso 2. Datos básicos",
        bloques: [
          {
            tipo: "p",
            texto:
              "Elegí de qué columna del archivo sale cada dato básico. Al lado ves ejemplos de lo que trae la columna elegida. Ninguno es obligatorio, y con «No importar» dejás un dato sin asociar.",
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Columna con el nombre.",
              "Apellido — Columna con el apellido.",
              "Tipo de identificación — Dos modos: «Columna del archivo» o «Valor fijo». Con «Valor fijo» el mismo tipo se aplica a todos los clientes del archivo («Se aplica a todos los clientes del archivo»). Se elige de una lista por país y por defecto es Argentina, DNI.",
              "Número de identificación — Columna con el número de documento.",
              "ID externo — Columna con el identificador del cliente en el sistema de origen.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En los desplegables, las columnas que ya usaste en otro lado quedan en gris con la marca «En uso» y el detalle de dónde se usan. Igual se pueden elegir.",
          },
        ],
      },
      {
        id: "importar-contacto",
        titulo: "Paso 3. Contacto",
        bloques: [
          {
            tipo: "p",
            texto:
              "Asociá las columnas que traen teléfonos, mails, WhatsApp o redes sociales. Un cliente puede tener varias formas de contacto: agregá una fila por cada columna. Hace falta asociar al menos una columna.",
          },
          {
            tipo: "lista",
            items: [
              "Columna del archivo — La columna con el dato de contacto.",
              "Tipo — «Teléfono» (por defecto), «WhatsApp», «Email», «Instagram», «Facebook», «TikTok», «X (Twitter)», «Telegram» o «LinkedIn».",
              "Descripción — Texto libre para distinguir el contacto, por ejemplo «Celular, Laboral…». Opcional.",
              "Principal — Casilla. Marca cuál es el contacto principal. La primera fila arranca como principal. Solo puede haber uno principal por tipo: al marcar uno, se desmarca el otro del mismo tipo.",
              "Botón de eliminar — Quita la fila. Si quitás la principal, la primera que queda pasa a serlo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "«Agregar columna de contacto» suma otra fila. Las formas de contacto que llegan se suman a las que el cliente ya tiene: las anteriores no se borran (salvo que elijas sobrescribir en el paso «Opciones»).",
          },
        ],
      },
      {
        id: "importar-adicionales",
        titulo: "Paso 4. Información adicional",
        bloques: [
          {
            tipo: "p",
            texto:
              "Acá van las columnas que no usaste en los pasos anteriores. Cada una puede guardarse como información adicional del cliente. Las que se llaman igual que un campo que ya existe (sin importar mayúsculas) se asocian solas y vienen encendidas. Las demás vienen apagadas: encendelas una por una o todas con el interruptor «Importar todas las columnas». Una columna apagada no se importa.",
          },
          {
            tipo: "lista",
            items: [
              "Importar la columna X — Interruptor de cada columna.",
              "Se guarda en — «Crear campo nuevo» o uno de los campos existentes. Los existentes que ya tomó otra columna se marcan «En uso». La fila muestra «Campo existente» o «Campo nuevo».",
              "Nombre en el sistema — Cómo se llama el campo. Por defecto es el encabezado de la columna. En campos existentes no se puede cambiar. No puede estar vacío ni repetirse con otro campo: aparece «Ya existe un campo con ese nombre. Elegí otro o guardalo en el campo existente.»",
              "Tipo — «Texto», «Número», «Moneda», «Fecha», «Lista de opciones» o «Sí / No». Se propone según lo que traen las celdas. En campos existentes no se puede cambiar.",
            ],
          },
          { tipo: "sub", texto: "Configuración y validaciones por tipo (campos nuevos)" },
          {
            tipo: "lista",
            items: [
              "Moneda — «Moneda», por defecto ARS. La lista trae las más frecuentes primero y después todas.",
              "Fecha — «Formato en el archivo». Por defecto DD/MM/AAAA, con otros habituales .",
              "Lista de opciones — «Separador de opciones en la celda», para celdas que traen varias opciones (por ejemplo «WhatsApp|Llamada»). Se detectan los caracteres usados y se muestra «Así se separa cada celda». También hay «Sin separador (una opción por celda)».",
              "Sí / No — «Valor del archivo que significa “Sí”». El resto se toma como «No».",
              "Validar este campo — Casilla, apagada por defecto, para texto, número y moneda. Al encenderla: «Mínimo» y «Máximo» en número y moneda, y «Largo máximo (caracteres)» en texto. Vacío es «Sin validar».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Un campo existente usa las validaciones que ya tiene («Usa las validaciones del campo existente.»).",
          },
          { tipo: "sub", texto: "Campos sin dato en el archivo" },
          {
            tipo: "p",
            texto:
              "Al final, «Campos sin dato en el archivo» permite crear campos que no vienen en el archivo y quedan vacíos para que los complete el agente durante la gestión (por ejemplo, fecha y monto de una promesa de pago). Se agregan con «Agregar campo vacío». Cada uno tiene «Se guarda en», «Nombre en el sistema» y «Tipo». Si el tipo es lista, se cargan a mano las «Opciones permitidas» que va a poder elegir el agente.",
          },
          {
            tipo: "p",
            texto:
              "Para avanzar, las columnas encendidas y los campos vacíos tienen que tener nombre, y no puede haber nombres repetidos.",
          },
        ],
      },
      {
        id: "importar-etiquetas",
        titulo: "Paso 5. Etiquetas",
        bloques: [
          {
            tipo: "p",
            texto:
              "Opcional. Sirve para etiquetar a los clientes del archivo: algunas etiquetas fijas para todos y otras según el valor de una columna. Las etiquetas se suman a las que el cliente ya tenga. Estas etiquetas no se quitan desde la importación.",
          },
          {
            tipo: "lista",
            items: [
              "Etiquetas a asignar — Se agregan a todos los clientes del archivo, nuevos y actualizados. Con hasta 10 etiquetas se ven todas como botones que se prenden y apagan; con más, se elige desde «Elegir etiquetas», con buscador.",
              "Nueva etiqueta — Crea una etiqueta en el momento (mismo formulario del catálogo). Queda elegida.",
              "Reglas de etiquetado al importar — Asignan etiquetas según el valor de una columna: «Si» [campo] [condición] [valor], «Poner:» [etiquetas]. Se aplican una sola vez, al cargar el archivo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En cada regla elegís el «Campo» (las columnas que se importan y las que no, separadas), la «Condición» y el «Valor». Las condiciones dependen del tipo del campo: texto («Es igual a», «Es distinto de», «Contiene», «Está vacío», «No está vacío»), número («Es mayor que», «Es mayor o igual a», «Es menor que», «Es menor o igual a», «Está entre»), fecha («Es anterior a», «Es posterior a», «Está entre»), lista («Incluye», «No incluye») y Sí / No («Es Sí», «Es No»). Debajo de la regla ves «En la vista previa coincide con N de M filas».",
          },
          {
            tipo: "nota",
            texto:
              "Una columna puede usarse solo para etiquetar sin importarse: aparece como «No se importan» y avisa «Esta columna no se importa: se usa solo para etiquetar.» Las reglas se recuerdan para las próximas importaciones; si cambiás el mapeo, esta importación pisa la configuración anterior.",
          },
        ],
      },
      {
        id: "importar-opciones",
        titulo: "Paso 6. Opciones",
        bloques: [
          {
            tipo: "p",
            texto: "Define cómo reconocer a un cliente que ya existe y qué hacer con los datos.",
          },
          {
            tipo: "lista",
            items: [
              "Cómo reconocer a un cliente que ya existe — Obligatorio. Elegís un campo; si su valor coincide con un cliente existente, se actualiza en vez de crear uno nuevo. Las opciones son «Número de identificación», «ID externo» y «Teléfono principal» (solo si los asociaste en los pasos anteriores) y cualquier otra columna del archivo. Hasta elegirlo aparece «Elegí cómo reconocer a un cliente que ya existe».",
              "Si el mismo cliente aparece más de una vez en el archivo — «Usar la última fila» (por defecto), «Usar la primera fila» o «Rechazar todas sus filas». Las filas que no se usan quedan como advertencia en el reporte.",
              "Si el cliente ya existe y tiene el dato — «Reemplazarlo con el del archivo» (por defecto), «Completarlo solo si está vacío» o «No tocarlo». Aplica a datos básicos e información adicional.",
              "Si una celda viene vacía en el archivo — «No borrar el dato existente» (por defecto) o «Borrar el dato existente». Vacío suele significar que no vino el dato: borrar solo si el archivo es la fuente completa del cliente.",
              "Contactos de un cliente que ya existe — «Sumar los nuevos y actualizar los que ya tiene» (por defecto), «Sumar los nuevos y dejar como están los que ya tiene» o «Sobrescribir: reemplazar todos por los del archivo». «Actualizar» cambia la descripción, el tipo o la marca de principal de un contacto que ya existía; «Sobrescribir» borra los contactos que no vengan en el archivo.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Estas reglas valen para toda la importación. Las filas con errores nunca se importan: quedan en el reporte.",
          },
        ],
      },
      {
        id: "importar-revision",
        titulo: "Paso 7. Revisión",
        bloques: [
          {
            tipo: "p",
            texto:
              "Último control antes de importar. Muestra el archivo y su configuración, y los totales:",
          },
          {
            tipo: "lista",
            items: [
              "Filas en el archivo.",
              "Clientes a crear.",
              "Clientes a actualizar.",
              "Filas con errores (no se importan).",
              "Advertencias (se importan sin ese dato).",
            ],
          },
          {
            tipo: "p",
            texto:
              "También ves «Cómo se va a cargar» (cómo se reconoce a los existentes, las opciones elegidas y cuántas columnas van a datos básicos, contactos, campos existentes o no se importan), los «Campos nuevos que se van a crear» y «Ejemplos de errores y advertencias». Con «Descargar el detalle de errores y advertencias (CSV)» bajás el detalle.",
          },
          {
            tipo: "lista",
            items: [
              "Error — La fila no se importa. Ejemplos: falta el dato con el que se reconoce al cliente, coincide con más de un cliente existente, o no tiene ningún contacto válido.",
              "Advertencia — El cliente se importa, pero sin ese dato. Ejemplos: un importe, un mail o una fecha con formato inválido.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Para importar tocá «Importar solo los válidos». Aparece «Importación en curso»: te avisan cuando termine . Desde ahí podés elegir «Importar otro archivo» o «Volver a clientes».",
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
              "Unicidad de clientes — Un cliente nuevo no se crea si coincide con uno existente según el campo que elijas en «Cómo reconocer a un cliente que ya existe»: se actualiza.",
              "Unicidad de etiquetas — El nombre es único sin distinguir mayúsculas.",
              "Eliminar una etiqueta — Se quita de todos los clientes que la tengan.",
              "Grupos de trabajo — Cada grupo define qué datos de la ficha ven y modifican sus agentes en Hermes (el puesto de trabajo del agente). La información adicional se arma con los campos que se fueron creando en las importaciones.",
              "Eliminar un cliente — Quita al cliente. Antes te pide confirmación, porque no se puede deshacer.",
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
              "Si en el paso «Archivo» ves una sola columna enorme, el separador de campos no es el del archivo. Probá «;», «,», «|» o tabulación.",
              "Si los acentos o la ñ se ven raros, cambiá la «Codificación».",
              "Si elegís «ID externo» como forma de reconocer clientes, asegurate de haberlo asociado en «Datos básicos»: si no, no aparece en la lista.",
              "Antes de usar «Borrar el dato existente», confirmá que el archivo tiene todos los datos del cliente. Una celda vacía borraría lo que ya había.",
              "Con muchas columnas, usá «Importar todas las columnas» y apagá las que no quieras.",
              "Usá el nombre de la columna como «Nombre en el sistema» solo si te sirve: es el que van a ver los agentes.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Customers",
    resumen:
      "Your company's customer base: who they are, how to contact them and what data each one has. Customers are loaded by bulk import and organized with tags.",
    secciones: [
      {
        id: "que-es",
        titulo: "What it is and what it is for",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Clientes» (Customers) is your company's customer base. Each customer is loaded once and afterwards only updated, with each new import. There is no manual creation: for now customers come in only through bulk import.",
          },
          {
            tipo: "p",
            texto:
              "What it stores for each customer:\n• Basic data: first name, last name, ID type and number, and external ID.\n• Contact methods: phones, emails, WhatsApp and social networks, used to recognize the customer when they call or write.\n• Additional information: data specific to each customer, for example their debt.\n• Tags: labels used to filter and segment.",
          },
          {
            tipo: "p",
            texto:
              "It relates to other sections of Olimpo: work groups define which customer record data their agents can see and edit in Hermes (the group's «Ficha del cliente» tab; see «Grupos de trabajo»). It depends on imports: without importing a file there are no customers.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "The list",
        bloques: [
          { tipo: "sub", texto: "Columns" },
          {
            tipo: "lista",
            items: [
              "Nombre (first name) — The customer's first name. It is a link to their record.",
              "Apellido (last name) — The customer's last name. Also a link to the record.",
              "Identificación — ID type and number together, for example «DNI 28.456.789».",
              "ID externo — The customer's identifier in the source system (for example, the customer number in your management system). If there is none it shows «—».",
              "Teléfono principal — The phone marked as main. If none is, the first phone they have. If they have no phones, «—».",
              "Etiquetas — The customer's tags, with their color.",
            ],
          },
          { tipo: "sub", texto: "Search and actions" },
          {
            tipo: "lista",
            items: [
              "Search box — The «Search» field above the table filters customers by what you type.",
              "Sorting and filters — The table lets you sort and filter by column. There are no pages: all rows show in one list that scrolls inside the screen.",
              "«Ver ficha» — In the row's three-dot menu. It opens the customer record.",
              "«Eliminar» (Delete) — Also in the row menu, in red. It asks for confirmation («Confirm deletion?»).",
              "«Importar clientes» — Button at the top right. It opens the import.",
              "«Administrar etiquetas» — Button at the top right. It opens the tag catalog.",
            ],
          },
          {
            tipo: "p",
            texto: "The list has no bulk actions and no manual creation of customers.",
          },
        ],
      },
      {
        id: "ficha",
        titulo: "The customer record",
        bloques: [
          {
            tipo: "p",
            texto:
              "The record is read-only: you can see it, but not edit it from here. To update a customer you import a new file. The history of interactions and the contact objectives are not part of the record.",
          },
          {
            tipo: "lista",
            items: [
              "Summary — Full name, tags (or «Sin etiquetas.»), ID type, number and external ID.",
              "Alta and Última actualización (created and last updated) — When it was done, by whom and through which channel. The channel can be «Importación», «Olimpo», «Hermes», «IVR» (el menú automático de voz), «API» or «Automático».",
              "Formas de contacto — Each contact method with its description (for example «Celular» or «Laboral») and marks: «Principal», «Inválido» (the value shows crossed out) and «No contactar».",
              "Información adicional — Data specific to the customer, such as product, debt or days overdue. It is updated with each import.",
            ],
          },
        ],
      },
      {
        id: "etiquetas",
        titulo: "Customer tags",
        bloques: [
          {
            tipo: "p",
            texto:
              "Tags are labels placed on customers to filter and segment them. The catalog is managed in «Etiquetas de clientes» (button «Administrar etiquetas»). The same tags are used in the import.",
          },
          {
            tipo: "p",
            texto:
              "The table shows «Etiqueta» (with its color) and «Descripción». Each row has «Edit» and «Delete». When deleting, the screen warns that the tag will be removed from every customer that has it.",
          },
          { tipo: "sub", texto: "How to create or edit a tag" },
          {
            tipo: "pasos",
            items: [
              "Click «Nueva etiqueta», or «Edit» on the row of an existing one.",
              "Write the «Nombre». It turns to uppercase on its own.",
              "If you want, fill in the «Descripción».",
              "If you want, fill in the «Prompt para IA».",
              "Choose the «Color» from the palette, or «Personalizado» for a free one. Below you see the preview («Vista previa:»).",
              "Click «Save».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Required. Always uppercase (example «MORA +60»). Unique regardless of upper or lower case: if it already exists, «Ya existe la etiqueta X.» appears and you cannot save.",
              "Descripción — Optional. Shown as help text when hovering over the tag.",
              "Prompt para IA — Optional. An instruction so the AI can assign the tag by itself during the conversation. Example: «Poné esta etiqueta si el cliente dice que quiere dar de baja el servicio.»",
              "Color — Chosen from the palette or with «Personalizado». By default the first one in the palette.",
            ],
          },
        ],
      },
      {
        id: "importar",
        titulo: "Importing customers: how it works",
        bloques: [
          {
            tipo: "p",
            texto:
              "The import loads or updates customers from a file. It has seven steps: «Archivo», «Datos básicos», «Contacto», «Información adicional», «Etiquetas», «Opciones» and «Revisión». The steps are at the top and you can click one to go back; you cannot jump past the first incomplete step.",
          },
          {
            tipo: "p",
            texto:
              "On the right, the «Campos» panel shows live how each system field maps to the file's columns, with an example and the ones still unmapped. «Anterior» and «Siguiente» are at the bottom; «Siguiente» is enabled when the step is complete. If something is missing, the reason appears next to it.",
          },
          {
            tipo: "p",
            texto:
              "«Cancelar» (top right) leaves the import. If you made changes, any way out shows «Leave without saving?»: «Keep editing» keeps you where you were and «Discard and leave» loses what you configured; no customer is imported. With no changes, it leaves right away.",
          },
          {
            tipo: "nota",
            texto:
              "If you change the header, the field separator, the sheet or the file format in the «Archivo» step, the columns change and the mapping of the following steps goes back to zero.",
          },
        ],
      },
      {
        id: "importar-archivo",
        titulo: "Step 1. File",
        bloques: [
          {
            tipo: "p",
            texto:
              "Choose the file («Arrastrá el archivo acá o hacé clic para elegirlo»). Supported formats are TXT, CSV, XLSX or XLS. With any other format you see «Formato no soportado. Usá un archivo TXT, CSV, XLSX o XLS.» Once loaded you see the name, the number of rows and columns, «Importación válida» and a preview of the first rows. With «Cambiar archivo» you pick another one.",
          },
          {
            tipo: "lista",
            items: [
              "Archivo con encabezado — Checkbox, checked by default. It says the first row has the column names, which are used in all steps. Unchecked, the columns are called «Columna 1», «Columna 2», etc., and the first row is imported as one more record.",
              "Separador de campos — TXT and CSV only. Required. Default «;». There are shortcuts for «;», «,», «|» and tab. If the chosen separator yields a single column, a warning asks you to review it.",
              "Separador de texto — TXT and CSV only. Optional, a single character, for example a quote.",
              "Codificación — TXT and CSV only. Default «UTF-8». Also «Latin-1 (ISO-8859-1)» and «Windows-1252». If you choose one different from the detected one, it warns that accents and ñ may look wrong in the preview.",
              "Hoja del libro — XLSX and XLS only. Choose the sheet with the data. If the sheet has no data, a warning asks you to pick another.",
            ],
          },
          {
            tipo: "p",
            texto:
              "To move to the next step the file must be valid: supported format, no separator or sheet problem, and the field separator filled in.",
          },
        ],
      },
      {
        id: "importar-basicos",
        titulo: "Step 2. Basic data",
        bloques: [
          {
            tipo: "p",
            texto:
              "Choose which file column each basic data comes from. Next to it you see examples of what the chosen column holds. None is required, and with «No importar» you leave a field unmapped.",
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Column with the first name.",
              "Apellido — Column with the last name.",
              "Tipo de identificación — Two modes: «Columna del archivo» or «Valor fijo». With «Valor fijo» the same type applies to every customer in the file («Se aplica a todos los clientes del archivo»). It is chosen from a list by country and defaults to Argentina, DNI.",
              "Número de identificación — Column with the ID number.",
              "ID externo — Column with the customer's identifier in the source system.",
            ],
          },
          {
            tipo: "p",
            texto:
              "In the dropdowns, columns you already used elsewhere are grayed out with the «En uso» mark and the detail of where they are used. You can still pick them.",
          },
        ],
      },
      {
        id: "importar-contacto",
        titulo: "Step 3. Contact",
        bloques: [
          {
            tipo: "p",
            texto:
              "Map the columns that hold phones, emails, WhatsApp or social networks. A customer can have several contact methods: add one row per column. At least one column must be mapped.",
          },
          {
            tipo: "lista",
            items: [
              "Columna del archivo — The column with the contact value.",
              "Tipo — «Teléfono» (default), «WhatsApp», «Email», «Instagram», «Facebook», «TikTok», «X (Twitter)», «Telegram» or «LinkedIn».",
              "Descripción — Free text to tell contacts apart, for example «Celular, Laboral…». Optional.",
              "Principal — Checkbox. Marks which one is the main contact. The first row starts as main. Only one can be main per type: checking one unchecks the other of the same type.",
              "Delete button — Removes the row. If you remove the main one, the first remaining becomes main.",
            ],
          },
          {
            tipo: "p",
            texto:
              "«Agregar columna de contacto» adds another row. Incoming contact methods are added to those the customer already has: the previous ones are not deleted (unless you choose to overwrite in the «Opciones» step).",
          },
        ],
      },
      {
        id: "importar-adicionales",
        titulo: "Step 4. Additional information",
        bloques: [
          {
            tipo: "p",
            texto:
              "Here go the columns you did not use in the previous steps. Each one can be saved as additional information of the customer. Those named the same as an existing field (regardless of case) map on their own and come turned on. The others come turned off: turn them on one by one or all at once with the «Importar todas las columnas» switch. A turned-off column is not imported.",
          },
          {
            tipo: "lista",
            items: [
              "Importar la columna X — Switch of each column.",
              "Se guarda en — «Crear campo nuevo» or one of the existing fields. Existing fields already taken by another column are marked «En uso». The row shows «Campo existente» or «Campo nuevo».",
              "Nombre en el sistema — The field's name. By default it is the column header. It cannot be changed on existing fields. It cannot be empty or repeat another field: you see «Ya existe un campo con ese nombre. Elegí otro o guardalo en el campo existente.»",
              "Tipo — «Texto», «Número», «Moneda», «Fecha», «Lista de opciones» or «Sí / No». It is suggested from what the cells hold. It cannot be changed on existing fields.",
            ],
          },
          { tipo: "sub", texto: "Configuration and validations by type (new fields)" },
          {
            tipo: "lista",
            items: [
              "Currency — «Moneda», default ARS. The list shows the most frequent first and then all of them.",
              "Date — «Formato en el archivo». Default DD/MM/AAAA, with other common ones .",
              "Option list — «Separador de opciones en la celda», for cells holding several options (for example «WhatsApp|Llamada»). The characters used are detected and «Así se separa cada celda» is shown. There is also «Sin separador (una opción por celda)».",
              "Yes / No — «Valor del archivo que significa “Sí”». Everything else counts as «No».",
              "Validar este campo — Checkbox, off by default, for text, number and currency. When on: «Mínimo» and «Máximo» for number and currency, and «Largo máximo (caracteres)» for text. Empty means «Sin validar».",
            ],
          },
          {
            tipo: "p",
            texto:
              "An existing field uses the validations it already has («Usa las validaciones del campo existente.»).",
          },
          { tipo: "sub", texto: "Fields with no data in the file" },
          {
            tipo: "p",
            texto:
              "At the end, «Campos sin dato en el archivo» lets you create fields that are not in the file and are left empty for the agent to fill in during the interaction (for example date and amount of a payment promise). They are added with «Agregar campo vacío». Each one has «Se guarda en», «Nombre en el sistema» and «Tipo». If the type is list, you enter by hand the «Opciones permitidas» the agent will be able to choose from.",
          },
          {
            tipo: "p",
            texto:
              "To continue, turned-on columns and empty fields must have a name, and there cannot be repeated names.",
          },
        ],
      },
      {
        id: "importar-etiquetas",
        titulo: "Step 5. Tags",
        bloques: [
          {
            tipo: "p",
            texto:
              "Optional. It tags the customers in the file: some fixed tags for everyone and others depending on the value of a column. Tags are added to those the customer already has. Imports never remove tags.",
          },
          {
            tipo: "lista",
            items: [
              "Etiquetas a asignar — Added to every customer in the file, new and updated. With up to 10 tags they all show as buttons you turn on and off; with more, you pick from «Elegir etiquetas», with a search box.",
              "Nueva etiqueta — Creates a tag on the spot (same form as the catalog). It is selected.",
              "Reglas de etiquetado al importar — Assign tags depending on a column's value: «Si» [field] [condition] [value], «Poner:» [tags]. They are applied only once, when the file is loaded.",
            ],
          },
          {
            tipo: "p",
            texto:
              "In each rule you choose the «Campo» (the columns that are imported and those that are not, listed separately), the «Condición» and the «Valor». Conditions depend on the field type: text («Es igual a», «Es distinto de», «Contiene», «Está vacío», «No está vacío»), number («Es mayor que», «Es mayor o igual a», «Es menor que», «Es menor o igual a», «Está entre»), date («Es anterior a», «Es posterior a», «Está entre»), list («Incluye», «No incluye») and Yes / No («Es Sí», «Es No»). Below the rule you see «En la vista previa coincide con N de M filas» (matches N of M rows in the preview).",
          },
          {
            tipo: "nota",
            texto:
              "A column can be used only to tag without being imported: it appears under «No se importan» and warns «Esta columna no se importa: se usa solo para etiquetar.» Rules are remembered for the next imports; if you change the mapping, this import replaces the previous configuration.",
          },
        ],
      },
      {
        id: "importar-opciones",
        titulo: "Step 6. Options",
        bloques: [
          {
            tipo: "p",
            texto: "It defines how to recognize a customer that already exists and what to do with the data.",
          },
          {
            tipo: "lista",
            items: [
              "Cómo reconocer a un cliente que ya existe — Required. You choose a field; if its value matches an existing customer, that customer is updated instead of creating a new one. The options are «Número de identificación», «ID externo» and «Teléfono principal» (only if you mapped them in earlier steps) and any other column in the file. Until you choose, you see «Elegí cómo reconocer a un cliente que ya existe».",
              "Si el mismo cliente aparece más de una vez en el archivo — «Usar la última fila» (default), «Usar la primera fila» or «Rechazar todas sus filas». Rows not used remain as a warning in the report.",
              "Si el cliente ya existe y tiene el dato — «Reemplazarlo con el del archivo» (default), «Completarlo solo si está vacío» or «No tocarlo». It applies to basic data and additional information.",
              "Si una celda viene vacía en el archivo — «No borrar el dato existente» (default) or «Borrar el dato existente». Empty usually means the value did not come: delete only if the file is the complete source of the customer.",
              "Contactos de un cliente que ya existe — «Sumar los nuevos y actualizar los que ya tiene» (default), «Sumar los nuevos y dejar como están los que ya tiene» or «Sobrescribir: reemplazar todos por los del archivo». «Actualizar» changes the description, type or main mark of a contact that already existed; «Sobrescribir» deletes the contacts that are not in the file.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "These rules apply to the whole import. Rows with errors are never imported: they stay in the report.",
          },
        ],
      },
      {
        id: "importar-revision",
        titulo: "Step 7. Review",
        bloques: [
          {
            tipo: "p",
            texto:
              "Last check before importing. It shows the file and its configuration, and the totals:",
          },
          {
            tipo: "lista",
            items: [
              "Filas en el archivo (rows in the file).",
              "Clientes a crear (customers to create).",
              "Clientes a actualizar (customers to update).",
              "Filas con errores (no se importan) (rows with errors, not imported).",
              "Advertencias (se importan sin ese dato) (warnings, imported without that value).",
            ],
          },
          {
            tipo: "p",
            texto:
              "You also see «Cómo se va a cargar» (how customers are recognized, the chosen options and how many columns go to basic data, contacts, existing fields or are not imported), the «Campos nuevos que se van a crear» and «Ejemplos de errores y advertencias». With «Descargar el detalle de errores y advertencias (CSV)» you download the detail.",
          },
          {
            tipo: "lista",
            items: [
              "Error — The row is not imported. Examples: the value used to recognize the customer is missing, it matches more than one existing customer, or it has no valid contact.",
              "Warning — The customer is imported, but without that value. Examples: an amount, an email or a date with an invalid format.",
            ],
          },
          {
            tipo: "p",
            texto:
              "To import, click «Importar solo los válidos». «Importación en curso» appears: you are notified when it finishes. From there you can choose «Importar otro archivo» or «Volver a clientes».",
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
              "Customer uniqueness — A new customer is not created if it matches an existing one according to the field you choose in «Cómo reconocer a un cliente que ya existe»: the existing one is updated.",
              "Tag uniqueness — The name is unique regardless of case.",
              "Deleting a tag — It is removed from every customer that has it.",
              "Work groups — Each group defines which record data its agents see and edit in Hermes. Additional information is built from the fields created in imports.",
              "Deleting a customer — Removes the customer. It asks for confirmation first, because it cannot be undone.",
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
              "If in the «Archivo» step you see a single huge column, the field separator is not the file's. Try «;», «,», «|» or tab.",
              "If accents or ñ look odd, change the «Codificación».",
              "If you choose «ID externo» to recognize customers, make sure you mapped it in «Datos básicos»: otherwise it does not show in the list.",
              "Before using «Borrar el dato existente», confirm the file has all the customer's data. An empty cell would delete what was already there.",
              "With many columns, use «Importar todas las columnas» and turn off the ones you do not want.",
              "Use the column name as «Nombre en el sistema» only if it works for you: it is what agents will see.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Clientes",
    resumen:
      "A base de clientes da sua empresa: quem são, como contatá-los e quais dados próprios cada um tem. Os clientes são carregados por importação em massa e organizados com etiquetas.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é e para que serve",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Clientes» é a base de clientes da sua empresa. Cada cliente é carregado uma vez e depois só é atualizado, a cada nova importação. Não há cadastro manual: por enquanto os clientes entram apenas por importação em massa.",
          },
          {
            tipo: "p",
            texto:
              "O que é guardado de cada cliente:\n• Dados básicos: nome, sobrenome, tipo e número de identificação e ID externo.\n• Formas de contato: telefones, e-mails, WhatsApp e redes sociais, pelos quais o cliente é reconhecido quando liga ou escreve.\n• Informações adicionais: dados próprios de cada cliente, por exemplo a dívida.\n• Etiquetas: marcas para filtrar e segmentar.",
          },
          {
            tipo: "p",
            texto:
              "Se relaciona com outras seções do Olimpo: os grupos de trabalho definem quais dados da ficha do cliente seus agentes podem ver e modificar no Hermes (o posto de trabalho do agente) (aba «Ficha do cliente» do grupo; veja «Grupos de trabalho»). Depende das importações: sem importar um arquivo não há clientes.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "A listagem",
        bloques: [
          { tipo: "sub", texto: "Colunas" },
          {
            tipo: "lista",
            items: [
              "Nome — Nome do cliente. É um link para a ficha dele.",
              "Sobrenome — Sobrenome do cliente. Também é um link para a ficha.",
              "Identificação — Tipo e número de documento juntos, por exemplo «DNI 28.456.789».",
              "ID externo — Identificador do cliente no sistema de origem (por exemplo, o número de cliente no seu sistema de gestão). Se não tiver, aparece «—».",
              "Telefone principal — O telefone marcado como principal. Se nenhum estiver, o primeiro telefone que tiver. Se não tiver telefones, «—».",
              "Etiquetas — As etiquetas do cliente, com sua cor.",
            ],
          },
          { tipo: "sub", texto: "Busca e ações" },
          {
            tipo: "lista",
            items: [
              "Busca — O campo «Buscar» acima da tabela filtra os clientes pelo que você digitar.",
              "Ordem e filtros — A tabela permite ordenar e filtrar por coluna. Não há páginas: todas as linhas aparecem em uma lista que rola dentro da tela.",
              "«Ver ficha» — Menu de três pontos da linha. Abre a ficha do cliente.",
              "«Excluir» — Também no menu da linha, em vermelho. Pede confirmação («Confirma a exclusão?»).",
              "«Importar clientes» — Botão no canto superior direito. Abre a importação.",
              "«Gerenciar etiquetas» — Botão no canto superior direito. Abre o catálogo de etiquetas.",
            ],
          },
          {
            tipo: "p",
            texto: "A listagem não tem ações em massa nem cadastro manual de clientes.",
          },
        ],
      },
      {
        id: "ficha",
        titulo: "A ficha do cliente",
        bloques: [
          {
            tipo: "p",
            texto:
              "A ficha é somente leitura: pode ser vista, mas não editada daqui. Para atualizar um cliente é preciso importar um arquivo novo. O histórico de atendimentos e os objetivos de contato não ficam na ficha.",
          },
          {
            tipo: "lista",
            items: [
              "Resumo — Nome completo, etiquetas (ou «Sem etiquetas.»), tipo de identificação, número e ID externo.",
              "Cadastro e Última atualização — Quando foi feito, quem fez e por qual via. A via pode ser «Importação», «Olimpo», «Hermes», «URA» (o menu automático de voz), «API» ou «Automático».",
              "Formas de contato — Cada forma com sua descrição (por exemplo «Celular» ou «Trabalho») e marcas: «Principal», «Inválido» (o dado aparece riscado) e «Não contatar».",
              "Informações adicionais — Dados próprios do cliente, como produto, dívida ou dias de atraso. São atualizados a cada importação.",
            ],
          },
        ],
      },
      {
        id: "etiquetas",
        titulo: "Etiquetas de clientes",
        bloques: [
          {
            tipo: "p",
            texto:
              "As etiquetas são marcas colocadas nos clientes para filtrá-los e segmentá-los. O catálogo é gerenciado em «Etiquetas de clientes» (botão «Gerenciar etiquetas»). As mesmas etiquetas são usadas na importação.",
          },
          {
            tipo: "p",
            texto:
              "A tabela mostra «Etiqueta» (com sua cor) e «Descrição». Cada linha tem «Editar» e «Excluir». Ao excluir, a tela avisa: «A etiqueta “X” será removida de todos os clientes que a tiverem.»",
          },
          { tipo: "sub", texto: "Como criar ou editar uma etiqueta" },
          {
            tipo: "pasos",
            items: [
              "Clique em «Nova etiqueta», ou em «Editar» na linha de uma existente.",
              "Digite o «Nome». Ele passa sozinho para maiúsculas.",
              "Se quiser, preencha a «Descrição».",
              "Se quiser, preencha o «Prompt para IA».",
              "Escolha a «Cor» da paleta, ou «Personalizado» para uma livre. Embaixo você vê a «Pré-visualização:».",
              "Clique em «Salvar».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório. Sempre em maiúsculas (exemplo «ATRASO +60»). Único sem diferenciar maiúsculas e minúsculas: se já existir, aparece «A etiqueta X já existe.» e não é possível salvar.",
              "Descrição — Opcional. Aparece como texto de ajuda ao passar o mouse sobre a etiqueta.",
              "Prompt para IA — Opcional. É uma instrução para que a IA possa atribuir a etiqueta sozinha durante a conversa. Exemplo: «Coloque esta etiqueta se o cliente disser que quer cancelar o serviço.»",
              "Cor — Escolhida da paleta ou com «Personalizado». Por padrão, a primeira da paleta.",
            ],
          },
        ],
      },
      {
        id: "importar",
        titulo: "Importar clientes: como funciona",
        bloques: [
          {
            tipo: "p",
            texto:
              "A importação carrega ou atualiza clientes a partir de um arquivo. É feita em sete passos: «Arquivo», «Dados básicos», «Contato», «Informações adicionais», «Etiquetas», «Opções» e «Revisão». Os passos ficam em cima e podem ser clicados para voltar a um anterior; não é possível pular além do primeiro passo incompleto.",
          },
          {
            tipo: "p",
            texto:
              "À direita, o painel «Campos» mostra ao vivo como cada campo do sistema se associa às colunas do arquivo, com um exemplo e os que ainda estão sem associar. «Anterior» e «Próximo» ficam embaixo; «Próximo» é habilitado quando o passo está completo. Se faltar algo, o motivo aparece ao lado.",
          },
          {
            tipo: "p",
            texto:
              "«Cancelar» (no canto superior direito) sai da importação. Se você já fez alterações, qualquer saída mostra «Sair sem salvar?»: «Continuar editando» deixa você onde estava e «Descartar e sair» perde o que foi configurado; nenhum cliente é importado. Sem alterações, sai direto.",
          },
          {
            tipo: "nota",
            texto:
              "Se você mudar o cabeçalho, o separador de campos, a planilha ou o formato do arquivo no passo «Arquivo», as colunas mudam e o mapeamento dos passos seguintes volta a zero.",
          },
        ],
      },
      {
        id: "importar-archivo",
        titulo: "Passo 1. Arquivo",
        bloques: [
          {
            tipo: "p",
            texto:
              "Escolha o arquivo («Arraste o arquivo aqui ou clique para escolhê-lo»). Os formatos são TXT, CSV, XLSX ou XLS. Com outro formato aparece «Formato não suportado. Use um arquivo TXT, CSV, XLSX ou XLS.» Depois de carregado, você vê o nome, a quantidade de linhas e colunas, «Importação válida» e uma pré-visualização das primeiras linhas. Com «Trocar arquivo» você escolhe outro.",
          },
          {
            tipo: "lista",
            items: [
              "Arquivo com cabeçalho — Caixa de seleção, marcada por padrão. Indica que a primeira linha tem os nomes das colunas, que são usados em todos os passos. Sem a marca, as colunas se chamam «Coluna 1», «Coluna 2» etc., e a primeira linha é importada como mais um dado.",
              "Separador de campos — Só TXT e CSV. Obrigatório. Por padrão «;». Há atalhos para «;», «,», «|» e tabulação. Se com o separador escolhido for detectada uma única coluna, aparece um aviso para você revisá-lo.",
              "Separador de texto — Só TXT e CSV. Opcional, um único caractere, por exemplo uma aspa.",
              "Codificação — Só TXT e CSV. Por padrão «UTF-8». Também «Latin-1 (ISO-8859-1)» e «Windows-1252». Se você escolher uma diferente da detectada, avisa que os acentos e o ñ podem aparecer errados na pré-visualização.",
              "Planilha da pasta de trabalho — Só XLSX e XLS. Escolha a planilha com os dados. Se a planilha não tiver dados, aparece um aviso para você escolher outra.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Para passar ao passo seguinte o arquivo deve ser válido: formato suportado, sem problema de separador nem de planilha, e com o separador de campos preenchido.",
          },
        ],
      },
      {
        id: "importar-basicos",
        titulo: "Passo 2. Dados básicos",
        bloques: [
          {
            tipo: "p",
            texto:
              "Escolha de qual coluna do arquivo sai cada dado básico. Ao lado você vê exemplos do que a coluna escolhida traz. Nenhum é obrigatório, e com «Não importar» você deixa um dado sem associar.",
          },
          {
            tipo: "lista",
            items: [
              "Nome — Coluna com o nome.",
              "Sobrenome — Coluna com o sobrenome.",
              "Tipo de identificação — Dois modos: «Coluna do arquivo» ou «Valor fixo». Com «Valor fixo» o mesmo tipo se aplica a todos os clientes do arquivo («Aplica-se a todos os clientes do arquivo»). É escolhido de uma lista por país e por padrão é Argentina, DNI.",
              "Número de identificação — Coluna com o número de documento.",
              "ID externo — Coluna com o identificador do cliente no sistema de origem.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Nas listas suspensas, as colunas que você já usou em outro lugar ficam em cinza com a marca «Em uso» e o detalhe de onde são usadas. Mesmo assim podem ser escolhidas.",
          },
        ],
      },
      {
        id: "importar-contacto",
        titulo: "Passo 3. Contato",
        bloques: [
          {
            tipo: "p",
            texto:
              "Associe as colunas que trazem telefones, e-mails, WhatsApp ou redes sociais. Um cliente pode ter várias formas de contato: adicione uma linha para cada coluna. É preciso associar pelo menos uma coluna.",
          },
          {
            tipo: "lista",
            items: [
              "Coluna do arquivo — A coluna com o dado de contato.",
              "Tipo — «Telefone» (por padrão), «WhatsApp», «E-mail», «Instagram», «Facebook», «TikTok», «X (Twitter)», «Telegram» ou «LinkedIn».",
              "Descrição — Texto livre para diferenciar o contato, por exemplo «Celular, Trabalho…». Opcional.",
              "Principal — Caixa de seleção. Marca qual é o contato principal. A primeira linha começa como principal. Só pode haver um principal por tipo: ao marcar um, o outro do mesmo tipo é desmarcado.",
              "Botão de excluir — Remove a linha. Se você remover a principal, a primeira que sobrar passa a ser.",
            ],
          },
          {
            tipo: "p",
            texto:
              "«Adicionar coluna de contato» acrescenta outra linha. As formas de contato que chegam se somam às que o cliente já tem: as anteriores não são apagadas (a menos que você escolha sobrescrever no passo «Opções»).",
          },
        ],
      },
      {
        id: "importar-adicionales",
        titulo: "Passo 4. Informações adicionais",
        bloques: [
          {
            tipo: "p",
            texto:
              "Aqui ficam as colunas que você não usou nos passos anteriores. Cada uma pode ser guardada como informação adicional do cliente. As que têm o mesmo nome de um campo que já existe (sem diferenciar maiúsculas) são associadas sozinhas e vêm ligadas. As demais vêm desligadas: ligue-as uma por uma ou todas com o interruptor «Importar todas as colunas». Uma coluna desligada não é importada.",
          },
          {
            tipo: "lista",
            items: [
              "Importar a coluna X — Interruptor de cada coluna.",
              "É salvo em — «Criar campo novo» ou um dos campos existentes. Os existentes que outra coluna já ocupou são marcados «Em uso». A linha mostra «Campo existente» ou «Campo novo».",
              "Nome no sistema — Como o campo se chama. Por padrão é o cabeçalho da coluna. Em campos existentes não pode ser alterado. Não pode ficar vazio nem se repetir com outro campo: aparece «Já existe um campo com esse nome. Escolha outro ou salve-o no campo existente.»",
              "Tipo — «Texto», «Número», «Moeda», «Data», «Lista de opções» ou «Sim / Não». É sugerido conforme o que as células trazem. Em campos existentes não pode ser alterado.",
            ],
          },
          { tipo: "sub", texto: "Configuração e validações por tipo (campos novos)" },
          {
            tipo: "lista",
            items: [
              "Moeda — «Moeda», por padrão ARS. A lista traz as mais frequentes primeiro e depois todas.",
              "Data — «Formato no arquivo». Por padrão DD/MM/AAAA, com outros habituais .",
              "Lista de opções — «Separador de opções na célula», para células que trazem várias opções (por exemplo «WhatsApp|Chamada»). Os caracteres usados são detectados e aparece «Assim cada célula é separada». Também há «Sem separador (uma opção por célula)».",
              "Sim / Não — «Valor do arquivo que significa “Sim”». O resto é considerado «Não».",
              "Validar este campo — Caixa de seleção, desligada por padrão, para texto, número e moeda. Ao ligá-la: «Mínimo» e «Máximo» em número e moeda, e «Tamanho máximo (caracteres)» em texto. Vazio é «Sem validar».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Um campo existente usa as validações que já tem («Usa as validações do campo existente.»).",
          },
          { tipo: "sub", texto: "Campos sem dado no arquivo" },
          {
            tipo: "p",
            texto:
              "No final, «Campos sem dado no arquivo» permite criar campos que não vêm no arquivo e ficam vazios para o agente preencher durante o atendimento (por exemplo, data e valor de uma promessa de pagamento). São adicionados com «Adicionar campo vazio». Cada um tem «É salvo em», «Nome no sistema» e «Tipo». Se o tipo for lista, as «Opções permitidas» que o agente vai poder escolher são carregadas à mão.",
          },
          {
            tipo: "p",
            texto:
              "Para avançar, as colunas ligadas e os campos vazios precisam ter nome, e não pode haver nomes repetidos.",
          },
        ],
      },
      {
        id: "importar-etiquetas",
        titulo: "Passo 5. Etiquetas",
        bloques: [
          {
            tipo: "p",
            texto:
              "Opcional. Serve para etiquetar os clientes do arquivo: algumas etiquetas fixas para todos e outras conforme o valor de uma coluna. As etiquetas se somam às que o cliente já tiver. Essas etiquetas não são removidas pela importação.",
          },
          {
            tipo: "lista",
            items: [
              "Etiquetas a atribuir — São adicionadas a todos os clientes do arquivo, novos e atualizados. Com até 10 etiquetas, todas aparecem como botões que ligam e desligam; com mais, são escolhidas em «Escolher etiquetas», com busca.",
              "Nova etiqueta — Cria uma etiqueta na hora (mesmo formulário do catálogo). Ela fica escolhida.",
              "Regras de etiquetagem ao importar — Atribuem etiquetas conforme o valor de uma coluna: «Se» [campo] [condição] [valor], «Colocar:» [etiquetas]. São aplicadas uma única vez, ao carregar o arquivo.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Em cada regra você escolhe o «Campo» (as colunas que são importadas e as que não são, separadas), a «Condição» e o «Valor». As condições dependem do tipo do campo: texto («É igual a», «É diferente de», «Contém», «Está vazio», «Não está vazio»), número («É maior que», «É maior ou igual a», «É menor que», «É menor ou igual a», «Está entre»), data («É anterior a», «É posterior a», «Está entre»), lista («Inclui», «Não inclui») e Sim / Não («É Sim», «É Não»). Embaixo da regra você vê «Na pré-visualização corresponde a N de M linhas».",
          },
          {
            tipo: "nota",
            texto:
              "Uma coluna pode ser usada só para etiquetar sem ser importada: aparece como «Não são importadas» e avisa «Esta coluna não é importada: é usada só para etiquetar.» As regras são lembradas para as próximas importações; se você mudar o mapeamento, esta importação sobrescreve a configuração anterior.",
          },
        ],
      },
      {
        id: "importar-opciones",
        titulo: "Passo 6. Opções",
        bloques: [
          {
            tipo: "p",
            texto: "Define como reconhecer um cliente que já existe e o que fazer com os dados.",
          },
          {
            tipo: "lista",
            items: [
              "Como reconhecer um cliente que já existe — Obrigatório. Você escolhe um campo; se o valor dele coincidir com um cliente existente, ele é atualizado em vez de criar um novo. As opções são «Número de identificação», «ID externo» e «Telefone principal» (só se você os associou nos passos anteriores) e qualquer outra coluna do arquivo. Até escolher, aparece «Escolha como reconhecer um cliente que já existe».",
              "Se o mesmo cliente aparecer mais de uma vez no arquivo — «Usar a última linha» (por padrão), «Usar a primeira linha» ou «Rejeitar todas as suas linhas». As linhas que não são usadas ficam como aviso no relatório.",
              "Se o cliente já existir e tiver o dado — «Substituí-lo pelo do arquivo» (por padrão), «Preenchê-lo só se estiver vazio» ou «Não mexer». Vale para dados básicos e informações adicionais.",
              "Se uma célula vier vazia no arquivo — «Não apagar o dado existente» (por padrão) ou «Apagar o dado existente». Vazio costuma significar que o dado não veio: apague só se o arquivo for a fonte completa do cliente.",
              "Contatos de um cliente que já existe — «Adicionar os novos e atualizar os que ele já tem» (por padrão), «Adicionar os novos e deixar como estão os que ele já tem» ou «Sobrescrever: substituir todos pelos do arquivo». «Atualizar» muda a descrição, o tipo ou a marca de principal de um contato que já existia; «Sobrescrever» apaga os contatos que não vierem no arquivo.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Essas regras valem para toda a importação. As linhas com erros nunca são importadas: ficam no relatório.",
          },
        ],
      },
      {
        id: "importar-revision",
        titulo: "Passo 7. Revisão",
        bloques: [
          {
            tipo: "p",
            texto:
              "Último controle antes de importar. Mostra o arquivo e sua configuração, e os totais:",
          },
          {
            tipo: "lista",
            items: [
              "Linhas no arquivo.",
              "Clientes a criar.",
              "Clientes a atualizar.",
              "Linhas com erros (não são importadas).",
              "Avisos (são importados sem esse dado).",
            ],
          },
          {
            tipo: "p",
            texto:
              "Você também vê «Como vai ser carregado» (como os existentes são reconhecidos, as opções escolhidas e quantas colunas vão para dados básicos, contatos, campos existentes ou não são importadas), os «Campos novos que serão criados» e «Exemplos de erros e avisos». Com «Baixar o detalhe de erros e avisos (CSV)» você baixa o detalhe.",
          },
          {
            tipo: "lista",
            items: [
              "Erro — A linha não é importada. Exemplos: falta o dado com que o cliente é reconhecido, coincide com mais de um cliente existente, ou não tem nenhum contato válido.",
              "Aviso — O cliente é importado, mas sem esse dado. Exemplos: um valor, um e-mail ou uma data com formato inválido.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Para importar, clique em «Importar só os válidos». Aparece «Importação em andamento»: você recebe um aviso quando terminar . A partir daí você pode escolher «Importar outro arquivo» ou «Voltar para clientes».",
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
              "Unicidade de clientes — Um cliente novo não é criado se coincidir com um existente segundo o campo que você escolher em «Como reconhecer um cliente que já existe»: ele é atualizado.",
              "Unicidade de etiquetas — O nome é único sem diferenciar maiúsculas.",
              "Excluir uma etiqueta — Ela é removida de todos os clientes que a tiverem.",
              "Grupos de trabalho — Cada grupo define quais dados da ficha seus agentes veem e modificam no Hermes (o posto de trabalho do agente). As informações adicionais são montadas com os campos que foram sendo criados nas importações.",
              "Excluir um cliente — Remove o cliente. Antes pede confirmação, porque não pode ser desfeito.",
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
              "Se no passo «Arquivo» você vir uma única coluna enorme, o separador de campos não é o do arquivo. Teste «;», «,», «|» ou tabulação.",
              "Se os acentos ou o ñ aparecerem estranhos, mude a «Codificação».",
              "Se você escolher «ID externo» como forma de reconhecer clientes, confira se o associou em «Dados básicos»: se não, ele não aparece na lista.",
              "Antes de usar «Apagar o dado existente», confirme que o arquivo tem todos os dados do cliente. Uma célula vazia apagaria o que já havia.",
              "Com muitas colunas, use «Importar todas as colunas» e desligue as que não quiser.",
              "Use o nome da coluna como «Nome no sistema» só se for útil: é o que os agentes vão ver.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Clients",
    resumen:
      "La base de clients de la teva empresa: qui són, com contactar-los i quines dades pròpies té cadascun. Els clients es carreguen per importació massiva i s'organitzen amb etiquetes.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és i per a què serveix",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Clients» és la base de clients de la teva empresa. Cada client es carrega una vegada i després només s'actualitza, amb cada nova importació. No hi ha alta manual: de moment els clients entren únicament per importació massiva.",
          },
          {
            tipo: "p",
            texto:
              "Què desa de cada client:\n• Dades bàsiques: nom, cognom, tipus i número d'identificació i ID extern.\n• Formes de contacte: telèfons, correus, WhatsApp i xarxes socials, per les quals es reconeix el client quan truca o escriu.\n• Informació addicional: dades pròpies de cada client, per exemple el deute.\n• Etiquetes: marques per filtrar i segmentar.",
          },
          {
            tipo: "p",
            texto:
              "Es relaciona amb altres seccions d'Olimpo: els grups de treball defineixen quines dades de la fitxa del client poden veure i modificar els seus agents a Hermes (el lloc de treball de l'agent) (pestanya «Fitxa del client» del grup; consulta «Grups de treball»). Depèn de les importacions: sense importar un fitxer no hi ha clients.",
          },
        ],
      },
      {
        id: "listado",
        titulo: "El llistat",
        bloques: [
          { tipo: "sub", texto: "Columnes" },
          {
            tipo: "lista",
            items: [
              "Nom — Nom del client. És un enllaç a la seva fitxa.",
              "Cognom — Cognom del client. També és un enllaç a la fitxa.",
              "Identificació — Tipus i número de document junts, per exemple «DNI 28.456.789».",
              "ID extern — Identificador del client al sistema d'origen (per exemple, el número de client al teu sistema de gestió). Si no en té, apareix «—».",
              "Telèfon principal — El telèfon marcat com a principal. Si no n'hi ha cap, el primer telèfon que tingui. Si no té telèfons, «—».",
              "Etiquetes — Les etiquetes del client, amb el seu color.",
            ],
          },
          { tipo: "sub", texto: "Cerca i accions" },
          {
            tipo: "lista",
            items: [
              "Cercador — El camp «Cercar» a sobre de la taula filtra els clients pel que escriguis.",
              "Ordre i filtres — La taula permet ordenar i filtrar per columna. No hi ha pàgines: totes les files es veuen en una llista que es desplaça dins de la pantalla.",
              "«Veure la fitxa» — Menú de tres punts de la fila. Obre la fitxa del client.",
              "«Elimina» — També al menú de la fila, en vermell. Demana confirmació («Confirmes l'eliminació?»).",
              "«Importar clients» — Botó a dalt a la dreta. Obre la importació.",
              "«Administrar etiquetes» — Botó a dalt a la dreta. Obre el catàleg d'etiquetes.",
            ],
          },
          {
            tipo: "p",
            texto: "El llistat no té accions massives ni alta manual de clients.",
          },
        ],
      },
      {
        id: "ficha",
        titulo: "La fitxa del client",
        bloques: [
          {
            tipo: "p",
            texto:
              "La fitxa és només de lectura: es pot veure, però no s'edita des d'aquí. Per actualitzar un client cal importar un fitxer nou. L'historial de gestions i els objectius de contacte no van a la fitxa.",
          },
          {
            tipo: "lista",
            items: [
              "Resum — Nom complet, etiquetes (o «Sense etiquetes.»), tipus d'identificació, número i ID extern.",
              "Alta i Darrera actualització — Quan es va fer, qui la va fer i per quina via. La via pot ser «Importació», «Olimpo», «Hermes», «IVR» (el menú automàtic de veu), «API» o «Automàtic».",
              "Formes de contacte — Cada forma amb la seva descripció (per exemple «Mòbil» o «Feina») i marques: «Principal», «No vàlid» (la dada es veu ratllada) i «No contactar».",
              "Informació addicional — Dades pròpies del client, com producte, deute o dies de retard. S'actualitzen amb cada importació.",
            ],
          },
        ],
      },
      {
        id: "etiquetas",
        titulo: "Etiquetes de clients",
        bloques: [
          {
            tipo: "p",
            texto:
              "Les etiquetes són marques que es posen als clients per filtrar-los i segmentar-los. El catàleg s'administra a «Etiquetes de clients» (botó «Administrar etiquetes»). Les mateixes etiquetes es fan servir a la importació.",
          },
          {
            tipo: "p",
            texto:
              "La taula mostra «Etiqueta» (amb el seu color) i «Descripció». Cada fila té «Edita» i «Elimina». En eliminar, la pantalla avisa: «L'etiqueta “X” es traurà de tots els clients que la tinguin.»",
          },
          { tipo: "sub", texto: "Com crear o editar una etiqueta" },
          {
            tipo: "pasos",
            items: [
              "Fes clic a «Nova etiqueta», o a «Edita» a la fila d'una d'existent.",
              "Escriu el «Nom». Passa sol a majúscules.",
              "Si vols, omple la «Descripció».",
              "Si vols, omple el «Prompt per a IA».",
              "Tria el «Color» de la paleta, o «Personalitzat» per a un de lliure. A sota veus la «Previsualització:».",
              "Fes clic a «Desa».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori. Sempre en majúscules (exemple «RETARD +60»). Únic sense distingir majúscules i minúscules: si ja existeix, apareix «Ja existeix l'etiqueta X.» i no es pot desar.",
              "Descripció — Opcional. Es veu com a text d'ajuda en passar el ratolí per sobre de l'etiqueta.",
              "Prompt per a IA — Opcional. És una instrucció perquè la IA pugui assignar l'etiqueta sola durant la conversa. Exemple: «Posa aquesta etiqueta si el client diu que vol donar de baixa el servei.»",
              "Color — Es tria de la paleta o amb «Personalitzat». Per defecte, el primer de la paleta.",
            ],
          },
        ],
      },
      {
        id: "importar",
        titulo: "Importar clients: com funciona",
        bloques: [
          {
            tipo: "p",
            texto:
              "La importació carrega o actualitza clients des d'un fitxer. Es fa en set passos: «Fitxer», «Dades bàsiques», «Contacte», «Informació addicional», «Etiquetes», «Opcions» i «Revisió». Els passos són a dalt i s'hi pot fer clic per tornar a un d'anterior; no es pot saltar més enllà del primer pas incomplet.",
          },
          {
            tipo: "p",
            texto:
              "A la dreta, el panell «Camps» mostra en directe com s'associa cada camp del sistema amb les columnes del fitxer, amb un exemple i els que encara estan sense associar. «Anterior» i «Següent» són a baix; «Següent» s'habilita quan el pas està complet. Si falta alguna cosa, al costat apareix el motiu.",
          },
          {
            tipo: "p",
            texto:
              "«Cancel·lar» (a dalt a la dreta) surt de la importació. Si ja has fet canvis, per qualsevol sortida apareix «Vols sortir sense desar?»: «Continua editant» et deixa on eres i «Descarta i surt» perd el que s'ha configurat; no s'importa cap client. Sense canvis, surt directament.",
          },
          {
            tipo: "nota",
            texto:
              "Si canvies la capçalera, el separador de camps, el full o el format del fitxer al pas «Fitxer», canvien les columnes i el mapatge dels passos següents torna a zero.",
          },
        ],
      },
      {
        id: "importar-archivo",
        titulo: "Pas 1. Fitxer",
        bloques: [
          {
            tipo: "p",
            texto:
              "Tria el fitxer («Arrossega el fitxer aquí o fes clic per triar-lo»). Els formats són TXT, CSV, XLSX o XLS. Amb un altre format apareix «Format no compatible. Fes servir un fitxer TXT, CSV, XLSX o XLS.» Un cop carregat, veus el nom, la quantitat de files i columnes, «Importació vàlida» i una previsualització de les primeres files. Amb «Canviar el fitxer» en tries un altre.",
          },
          {
            tipo: "lista",
            items: [
              "Fitxer amb capçalera — Casella, marcada per defecte. Indica que la primera fila té els noms de les columnes, que es fan servir en tots els passos. Sense marcar, les columnes es diuen «Columna 1», «Columna 2», etc., i la primera fila s'importa com una dada més.",
              "Separador de camps — Només TXT i CSV. Obligatori. Per defecte «;». Hi ha dreceres per a «;», «,», «|» i tabulació. Si amb el separador triat es detecta una sola columna, apareix un avís perquè el revisis.",
              "Separador de text — Només TXT i CSV. Opcional, un sol caràcter, per exemple una cometa.",
              "Codificació — Només TXT i CSV. Per defecte «UTF-8». També «Latin-1 (ISO-8859-1)» i «Windows-1252». Si en tries una de diferent de la detectada, avisa que els accents i la ñ es poden veure malament a la previsualització.",
              "Full del llibre — Només XLSX i XLS. Tria el full amb les dades. Si el full no té dades, apareix un avís perquè en triïs un altre.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Per passar al pas següent el fitxer ha de ser vàlid: format compatible, sense problemes de separador ni de full, i amb el separador de camps omplert.",
          },
        ],
      },
      {
        id: "importar-basicos",
        titulo: "Pas 2. Dades bàsiques",
        bloques: [
          {
            tipo: "p",
            texto:
              "Tria de quina columna del fitxer surt cada dada bàsica. Al costat veus exemples del que porta la columna triada. Cap no és obligatòria, i amb «No importar» deixes una dada sense associar.",
          },
          {
            tipo: "lista",
            items: [
              "Nom — Columna amb el nom.",
              "Cognom — Columna amb el cognom.",
              "Tipus d'identificació — Dos modes: «Columna del fitxer» o «Valor fix». Amb «Valor fix» el mateix tipus s'aplica a tots els clients del fitxer («S'aplica a tots els clients del fitxer»). Es tria d'una llista per país i per defecte és Argentina, DNI.",
              "Número d'identificació — Columna amb el número de document.",
              "ID extern — Columna amb l'identificador del client al sistema d'origen.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Als desplegables, les columnes que ja has fet servir en un altre lloc queden en gris amb la marca «En ús» i el detall d'on es fan servir. Tot i així es poden triar.",
          },
        ],
      },
      {
        id: "importar-contacto",
        titulo: "Pas 3. Contacte",
        bloques: [
          {
            tipo: "p",
            texto:
              "Associa les columnes que porten telèfons, correus, WhatsApp o xarxes socials. Un client pot tenir diverses formes de contacte: afegeix una fila per cada columna. Cal associar com a mínim una columna.",
          },
          {
            tipo: "lista",
            items: [
              "Columna del fitxer — La columna amb la dada de contacte.",
              "Tipus — «Telèfon» (per defecte), «WhatsApp», «Correu electrònic», «Instagram», «Facebook», «TikTok», «X (Twitter)», «Telegram» o «LinkedIn».",
              "Descripció — Text lliure per distingir el contacte, per exemple «Mòbil, Feina…». Opcional.",
              "Principal — Casella. Marca quin és el contacte principal. La primera fila comença com a principal. Només hi pot haver un principal per tipus: en marcar-ne un, es desmarca l'altre del mateix tipus.",
              "Botó d'eliminar — Treu la fila. Si treus la principal, la primera que queda passa a ser-ho.",
            ],
          },
          {
            tipo: "p",
            texto:
              "«Afegir columna de contacte» afegeix una altra fila. Les formes de contacte que arriben se sumen a les que el client ja té: les anteriors no s'esborren (llevat que triïs sobreescriure al pas «Opcions»).",
          },
        ],
      },
      {
        id: "importar-adicionales",
        titulo: "Pas 4. Informació addicional",
        bloques: [
          {
            tipo: "p",
            texto:
              "Aquí hi ha les columnes que no has fet servir als passos anteriors. Cadascuna es pot desar com a informació addicional del client. Les que es diuen igual que un camp que ja existeix (sense tenir en compte majúscules) s'associen soles i vénen activades. Les altres vénen desactivades: activa-les una per una o totes amb l'interruptor «Importar totes les columnes». Una columna desactivada no s'importa.",
          },
          {
            tipo: "lista",
            items: [
              "Importar la columna X — Interruptor de cada columna.",
              "Es desa a — «Crear camp nou» o un dels camps existents. Els existents que ja ha agafat una altra columna es marquen «En ús». La fila mostra «Camp existent» o «Camp nou».",
              "Nom al sistema — Com es diu el camp. Per defecte és la capçalera de la columna. En camps existents no es pot canviar. No pot estar buit ni repetir-se amb un altre camp: apareix «Ja existeix un camp amb aquest nom. Tria'n un altre o desa-ho al camp existent.»",
              "Tipus — «Text», «Número», «Moneda», «Data», «Llista d'opcions» o «Sí / No». Es proposa segons el que porten les cel·les. En camps existents no es pot canviar.",
            ],
          },
          { tipo: "sub", texto: "Configuració i validacions per tipus (camps nous)" },
          {
            tipo: "lista",
            items: [
              "Moneda — «Moneda», per defecte ARS. La llista porta primer les més freqüents i després totes.",
              "Data — «Format al fitxer». Per defecte DD/MM/AAAA, amb altres d'habituals .",
              "Llista d'opcions — «Separador d'opcions a la cel·la», per a cel·les que porten diverses opcions (per exemple «WhatsApp|Trucada»). Es detecten els caràcters utilitzats i es mostra «Així se separa cada cel·la». També hi ha «Sense separador (una opció per cel·la)».",
              "Sí / No — «Valor del fitxer que significa “Sí”». La resta es pren com a «No».",
              "Validar aquest camp — Casella, desactivada per defecte, per a text, número i moneda. En activar-la: «Mínim» i «Màxim» en número i moneda, i «Llargada màxima (caràcters)» en text. Buit és «Sense validar».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Un camp existent fa servir les validacions que ja té («Fa servir les validacions del camp existent.»).",
          },
          { tipo: "sub", texto: "Camps sense dada al fitxer" },
          {
            tipo: "p",
            texto:
              "Al final, «Camps sense dada al fitxer» permet crear camps que no vénen al fitxer i queden buits perquè els completi l'agent durant la gestió (per exemple, data i import d'una promesa de pagament). S'afegeixen amb «Afegir camp buit». Cadascun té «Es desa a», «Nom al sistema» i «Tipus». Si el tipus és llista, es carreguen a mà les «Opcions permeses» que podrà triar l'agent.",
          },
          {
            tipo: "p",
            texto:
              "Per avançar, les columnes activades i els camps buits han de tenir nom, i no hi pot haver noms repetits.",
          },
        ],
      },
      {
        id: "importar-etiquetas",
        titulo: "Pas 5. Etiquetes",
        bloques: [
          {
            tipo: "p",
            texto:
              "Opcional. Serveix per etiquetar els clients del fitxer: algunes etiquetes fixes per a tots i altres segons el valor d'una columna. Les etiquetes se sumen a les que el client ja tingui. Aquestes etiquetes no es treuen des de la importació.",
          },
          {
            tipo: "lista",
            items: [
              "Etiquetes per assignar — S'afegeixen a tots els clients del fitxer, nous i actualitzats. Amb fins a 10 etiquetes es veuen totes com a botons que s'activen i es desactiven; amb més, es trien des de «Triar etiquetes», amb cercador.",
              "Nova etiqueta — Crea una etiqueta al moment (mateix formulari del catàleg). Queda triada.",
              "Regles d'etiquetatge en importar — Assignen etiquetes segons el valor d'una columna: «Si» [camp] [condició] [valor], «Posar:» [etiquetes]. S'apliquen una sola vegada, en carregar el fitxer.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A cada regla tries el «Camp» (les columnes que s'importen i les que no, separades), la «Condició» i el «Valor». Les condicions depenen del tipus del camp: text («És igual a», «És diferent de», «Conté», «És buit», «No és buit»), número («És més gran que», «És més gran o igual a», «És més petit que», «És més petit o igual a», «És entre»), data («És anterior a», «És posterior a», «És entre»), llista («Inclou», «No inclou») i Sí / No («És Sí», «És No»). A sota de la regla veus «A la previsualització coincideix amb N de M files».",
          },
          {
            tipo: "nota",
            texto:
              "Una columna es pot fer servir només per etiquetar sense importar-la: apareix com a «No s'importen» i avisa «Aquesta columna no s'importa: només es fa servir per etiquetar.» Les regles es recorden per a les properes importacions; si canvies el mapatge, aquesta importació sobreescriu la configuració anterior.",
          },
        ],
      },
      {
        id: "importar-opciones",
        titulo: "Pas 6. Opcions",
        bloques: [
          {
            tipo: "p",
            texto: "Defineix com reconèixer un client que ja existeix i què fer amb les dades.",
          },
          {
            tipo: "lista",
            items: [
              "Com reconèixer un client que ja existeix — Obligatori. Tries un camp; si el seu valor coincideix amb un client existent, s'actualitza en lloc de crear-ne un de nou. Les opcions són «Número d'identificació», «ID extern» i «Telèfon principal» (només si els has associat als passos anteriors) i qualsevol altra columna del fitxer. Fins que no el triïs, apareix «Tria com reconèixer un client que ja existeix».",
              "Si el mateix client apareix més d'una vegada al fitxer — «Fer servir l'última fila» (per defecte), «Fer servir la primera fila» o «Rebutjar totes les seves files». Les files que no es fan servir queden com a advertència a l'informe.",
              "Si el client ja existeix i té la dada — «Substituir-la per la del fitxer» (per defecte), «Completar-la només si és buida» o «No tocar-la». S'aplica a les dades bàsiques i a la informació addicional.",
              "Si una cel·la ve buida al fitxer — «No esborrar la dada existent» (per defecte) o «Esborrar la dada existent». Buit sol voler dir que la dada no ha vingut: esborra-la només si el fitxer és la font completa del client.",
              "Contactes d'un client que ja existeix — «Afegir els nous i actualitzar els que ja té» (per defecte), «Afegir els nous i deixar com estan els que ja té» o «Sobreescriure: substituir-los tots pels del fitxer». «Actualitzar» canvia la descripció, el tipus o la marca de principal d'un contacte que ja existia; «Sobreescriure» esborra els contactes que no vinguin al fitxer.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Aquestes regles valen per a tota la importació. Les files amb errors no s'importen mai: queden a l'informe.",
          },
        ],
      },
      {
        id: "importar-revision",
        titulo: "Pas 7. Revisió",
        bloques: [
          {
            tipo: "p",
            texto:
              "Darrer control abans d'importar. Mostra el fitxer i la seva configuració, i els totals:",
          },
          {
            tipo: "lista",
            items: [
              "Files al fitxer.",
              "Clients per crear.",
              "Clients per actualitzar.",
              "Files amb errors (no s'importen).",
              "Advertències (s'importen sense aquesta dada).",
            ],
          },
          {
            tipo: "p",
            texto:
              "També veus «Com es carregarà» (com es reconeixen els existents, les opcions triades i quantes columnes van a dades bàsiques, contactes, camps existents o no s'importen), els «Camps nous que es crearan» i «Exemples d'errors i advertències». Amb «Baixar el detall d'errors i advertències (CSV)» en baixes el detall.",
          },
          {
            tipo: "lista",
            items: [
              "Error — La fila no s'importa. Exemples: falta la dada amb què es reconeix el client, coincideix amb més d'un client existent, o no té cap contacte vàlid.",
              "Advertència — El client s'importa, però sense aquesta dada. Exemples: un import, un correu o una data amb format no vàlid.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Per importar, fes clic a «Importar només els vàlids». Apareix «Importació en curs»: t'avisen quan acabi . Des d'allà pots triar «Importar un altre fitxer» o «Tornar a clients».",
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
              "Unicitat de clients — No es crea un client nou si coincideix amb un d'existent segons el camp que triïs a «Com reconèixer un client que ja existeix»: s'actualitza.",
              "Unicitat d'etiquetes — El nom és únic sense distingir majúscules.",
              "Eliminar una etiqueta — Es treu de tots els clients que la tinguin.",
              "Grups de treball — Cada grup defineix quines dades de la fitxa veuen i modifiquen els seus agents a Hermes (el lloc de treball de l'agent). La informació addicional es construeix amb els camps que s'han anat creant a les importacions.",
              "Eliminar un client — Treu el client. Abans et demana confirmació, perquè no es pot desfer.",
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
              "Si al pas «Fitxer» veus una sola columna enorme, el separador de camps no és el del fitxer. Prova «;», «,», «|» o tabulació.",
              "Si els accents o la ñ es veuen estranys, canvia la «Codificació».",
              "Si tries «ID extern» com a forma de reconèixer clients, assegura't d'haver-lo associat a «Dades bàsiques»: si no, no apareix a la llista.",
              "Abans de fer servir «Esborrar la dada existent», confirma que el fitxer té totes les dades del client. Una cel·la buida esborraria el que ja hi havia.",
              "Amb moltes columnes, fes servir «Importar totes les columnes» i desactiva les que no vulguis.",
              "Fes servir el nom de la columna com a «Nom al sistema» només si et serveix: és el que veuran els agents.",
            ],
          },
        ],
      },
    ],
  },
};
