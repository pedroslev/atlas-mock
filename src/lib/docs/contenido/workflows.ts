import type { ContenidoPagina } from "@/lib/docs/tipos";

// Workflows: el catálogo (versiones y borradores), el editor y sus
// macroestados. Las anclas de
// cada macroestado (reproducir, capturar, condicion, segun-valor, consulta-http,
// calcular, derivacion) son a las que apunta el botón de información del editor.
export const contenido: ContenidoPagina = {
  "es": {
    "titulo": "Flujos",
    "resumen": "Cómo se arma un flujo, cómo se publica y se prepara con borradores, qué hace cada macroestado, cómo se usan las variables y cómo escribir expresiones.",
    "secciones": [
      {
        "id": "como-se-arma",
        "titulo": "Cómo se arma un flujo",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Un flujo decide cómo se atiende cada interacción de las cuentas que lo usan. Arranca en «Inicio de interacción» y sigue de macroestado en macroestado hasta que termina, normalmente en una «Derivación a campaña»."
          },
          {
            "tipo": "p",
            "texto": "Cada macroestado tiene salidas con nombre (por ejemplo Éxito y Error). Cada salida va a un solo destino: para abrir caminos se usan Condición y Según valor. Una salida sin conectar corta ese camino."
          },
          {
            "tipo": "p",
            "texto": "El botón de información de cada macroestado abre su sección de esta página."
          },
          {
            "tipo": "p",
            "texto": "Un borrador se puede publicar a medio conectar. Al publicar, si hay nodos con una salida sin conectar o a los que no llega ninguna conexión, Olimpo avisa y los marca con el borde rojo: podés revisarlos o publicar igual y terminar después. Mientras tanto, una interacción que llegue a una salida sin conectar termina ahí. Los errores sí bloquean (derivación sin campaña, mensaje sin texto, opción sin título, variable inválida): el diálogo de publicar los lista, marca esos nodos y no deja publicar hasta corregirlos."
          }
        ]
      },
      {
        "id": "catalogo",
        "titulo": "El catálogo de flujos",
        "bloques": [
          {
            "tipo": "p",
            "texto": "«Flujos», en el menú lateral, lista los flujos de tu empresa. Un flujo existe solo, sin cuentas: cada cuenta elige uno publicado de su canal, y un mismo flujo puede estar en varias cuentas."
          },
          {
            "tipo": "lista",
            "items": [
              "Nombre — Único en la empresa. Se valida al crear, renombrar y duplicar.",
              "Canal — Telefonía SIP, Chat, Videollamada o Webcall. Se elige al crear y no se cambia: los macroestados se adaptan a él (en los canales de texto, «Reproducir» envía mensajes).",
              "Estado — «Publicado vN» o «Sin publicar».",
              "Cuentas que lo usan — Las cuentas asignadas; con más de dos, el resto se ve al tocar «+N».",
              "Última publicación y Creado por — Cuándo y quién publicó la versión vigente, y quién creó el flujo."
            ]
          },
          {
            "tipo": "p",
            "texto": "Filtros por canal y por cuenta. Tocar la fila abre el flujo. Acciones de cada fila: «Abrir», «Duplicar» (la copia arranca con la versión publicada, sin historial, borradores ni cuentas) y «Eliminar»."
          },
          {
            "tipo": "nota",
            "texto": "Un flujo asignado a cuentas no se puede eliminar: Olimpo dice a cuántas y cuáles cuentas está asignado. Primero hay que asignarles otro flujo."
          }
        ]
      },
      {
        "id": "versiones",
        "titulo": "El espacio de trabajo",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Abrir un flujo muestra el lienzo en el centro, un encabezado y un panel a la derecha. El encabezado tiene el nombre (con el lápiz para renombrarlo), el canal, el estado, qué estás viendo («Tu borrador · Guardado 14:32», «Borrador de <usuario> · solo lectura» o «vN · solo lectura»), «Historial» (muestra u oculta el panel), «Publicar» y «…» con «Duplicar flujo» y «Eliminar flujo»."
          },
          {
            "tipo": "p",
            "texto": "Se abre la versión publicada en solo lectura. «Editar» abre tu último borrador o, si no tenés, crea uno desde la publicada, y el panel pasa a Borradores. Un flujo sin versión publicada abre tu último borrador."
          },
          {
            "tipo": "lista",
            "items": [
              "Versiones — Las últimas 10 publicadas, la más nueva arriba, con quién y cuándo. Tocar una la muestra en el lienzo en solo lectura; la barra de arriba ofrece «Restaurar esta versión», «Restaurar en un borrador» y «Volver a mi borrador» (o «Salir»). El menú de cada versión tiene las mismas dos formas de restaurar y «Duplicar como flujo nuevo». «Restaurar esta versión» la vuelve a poner a atender sin pasar por un borrador; en la lista se ve con su número y un asterisco (v2*).",
              "Borradores — «Nuevo borrador» y la lista, los tuyos primero, con de qué versión salen y la última edición. Los tuyos se renombran o eliminan desde su menú.",
              "Cuentas — Las cuentas que usan el flujo. Publicar cambia lo que atienden todas."
            ]
          }
        ]
      },
      {
        "id": "borradores",
        "titulo": "Borradores, combinación y publicar",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Todo borrador sale de la versión publicada. Nombre automático «Borrador de <usuario> · <dd/mm hh:mm>». Se guarda solo mientras editás. Los borradores de otros se ven en solo lectura."
          },
          {
            "tipo": "lista",
            "items": [
              "Combinar con mi borrador — Desde el borrador de otro, combina sus cambios con tu borrador (si no tenés, se crea uno). El lienzo muestra el resultado: N verde es lo que agrega el otro lado, M naranja lo que modifica, D rojo lo que borra; los conflictos llevan borde naranja y «!». En el panel, tocá un conflicto para centrarlo y elegí «Quedarme con este» en el lado que queda. «Aplicar combinación» se habilita con todo resuelto; el borrador de origen se borra.",
              "Eliminar borrador — Con tu borrador abierto, en el menú «…» del encabezado; también desde el menú del borrador en la solapa Borradores. Se pierden sus cambios y la versión publicada no cambia.",
              "Traer cambios — Si alguien publicó después de que saliera tu borrador, una barra lo avisa y «Publicar» queda bloqueado hasta traer esos cambios, con la misma combinación.",
              "Publicar — Abre «Publicar vN» con una descripción opcional, el aviso de que reemplaza a la versión publicada y, si aplican, los de nodos sin conectar y de cuentas que cambian. Las interacciones en curso terminan con la versión con la que arrancaron."
            ]
          }
        ]
      },
      {
        "id": "variables",
        "titulo": "Variables",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Una variable guarda un dato mientras dura la interacción. Nacen cuando un macroestado las llena: Capturar guarda lo que escribe o marca el cliente, Consulta HTTP guarda la respuesta del servicio y Calcular guarda el resultado de una expresión."
          },
          {
            "tipo": "p",
            "texto": "El nombre usa letras, números y guion bajo, y no empieza con un número."
          },
          {
            "tipo": "p",
            "texto": "Para usar una variable dentro de un texto, una URL, un encabezado o un cuerpo se escribe entre llaves dobles: {{ documento }}. Dentro de una expresión CEL se usa solo el nombre: documento."
          },
          {
            "tipo": "p",
            "texto": "Lo que captura el cliente siempre es texto. Para comparar o calcular con números hay que convertirlo: int(opcion)."
          },
          {
            "tipo": "p",
            "texto": "Los datos del cliente que llamó o escribió están disponibles desde el inicio como variables cliente.<campo>, con los mismos campos que la ficha del cliente y que las plantillas de mensajes: cliente.nombre, cliente.numero_identificacion, cliente.deuda… Al escribir «cliente.» en un mensaje, una URL, un encabezado, un cuerpo, una expresión o el nombre de una variable se despliega la lista de campos; en los textos queda {{ cliente.nombre }} y en las expresiones cliente.nombre a secas. Si el cliente no está identificado, cada campo vale texto vacío."
          }
        ]
      },
      {
        "id": "cel",
        "titulo": "Fórmulas (expresiones CEL)",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Una expresión es una fórmula chica que calcula un valor a partir de las variables, sin cambiar nada por su cuenta. Se escribe en un lenguaje llamado CEL; no hace falta conocerlo, con los ejemplos de esta página alcanza para los casos más comunes. Se usa en Condición, Según valor (modo Avanzado) y Calcular."
          },
          {
            "tipo": "p",
            "texto": "Operadores: + - * / % para cuentas, == != < <= > >= para comparar, && (y), || (o) y ! (no). Para elegir un valor según una condición: condicion ? si_si : si_no."
          },
          {
            "tipo": "p",
            "texto": "Cuidados que evitan la mayoría de los errores:\n• La división de enteros descarta los decimales: 10 / 4 da 2. Para decimales, usá números con punto: 10.0 / 4.0.\n• No se mezclan enteros y decimales en una misma cuenta: convertí con int() o double().\n• Lo que llega de Capturar es texto: int(opcion) antes de comparar con un número.\n• Para unir textos se usa +, y los números se convierten con string().\n• Si el servicio puede no devolver un campo, preguntá antes con has(respuesta.body.saldo)."
          },
          {
            "tipo": "p",
            "texto": "Si una expresión falla al evaluarse, el macroestado sale por Error."
          },
          {
            "tipo": "sub",
            "texto": "Ejemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "Comparar: opcion == \"1\" && intentos < 3",
              "Convertir y operar: int(saldo) - int(pago)",
              "Unir texto: \"Su saldo es \" + string(total)",
              "Texto: documento.startsWith(\"20\") || documento.size() == 8",
              "Elegir un valor: total > 1000 ? \"alto\" : \"bajo\""
            ]
          }
        ]
      },
      {
        "id": "reproducir",
        "titulo": "Reproducir",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Reproduce un audio en la llamada. En las cuentas de chat, videollamada y webcall se llama «Enviar mensaje» y envía un mensaje: texto, botones, una lista de opciones, un carrusel, una imagen o un archivo."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Qué reproduce — Audio. Texto a voz (TTS) todavía no está disponible. En cuentas de texto es siempre Texto.",
              "Audio — Se sube un archivo y se puede escuchar desde el macroestado.",
              "Se puede interrumpir marcando una tecla — Con el tilde, una tecla corta el audio y el flujo sigue al instante; la tecla la recibe el Capturar siguiente. Sin el tilde, el audio se escucha completo.",
              "Tipo de mensaje — Solo en cuentas de texto: Texto, Plantilla, Botones, Lista de opciones, Carrusel o Imagen o archivo. Cada tipo muestra sus propios campos.",
              "Responder email — En cuentas de email el macroestado responde el mail en el mismo hilo, desde la casilla de la cuenta: una respuesta escrita (asunto y texto) o una plantilla de email, con la firma de la cuenta. Se envía una sola vez por hilo y nunca a mails automáticos (fuera de oficina, rebotes, envíos de listas o masivos, no-reply): en esos casos sigue por Siguiente sin enviar.",
              "Espera (s) — Con Botones, Lista de opciones o Carrusel: cuánto se espera la elección antes de salir por Sin respuesta.",
              "Mensaje — El texto que recibe el cliente. En Botones y Lista de opciones es el texto que acompaña a las opciones, y en Texto es el mensaje completo. En Carrusel es el mensaje que acompaña a las tarjetas."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Tipos de mensaje"
          },
          {
            "tipo": "lista",
            "items": [
              "Texto — Un mensaje de texto.",
              "Botones — Los botones que se muestran debajo del mensaje. Cada uno tiene un título, que es lo que lee la persona, y su propia salida en el macroestado. Las opciones se numeran (1, 2, 3; en el carrusel, tarjeta.botón: 1.1, 1.2, 2.1) y la salida lleva ese número.",
              "Lista de opciones — Un menú de opciones. Se completa el texto del botón que abre la lista y, por cada opción, su título y, si se quiere, una descripción. Cada opción tiene su propia salida en el macroestado.",
              "Carrusel — Tarjetas que la persona recorre deslizando, con un mensaje que las acompaña. Cada tarjeta tiene una imagen, un texto opcional y los botones que se quiera, cada uno con su título. Cada botón tiene su propia salida en el macroestado, numerada tarjeta.botón.",
              "Plantilla — Una de las plantillas activas de canal chat de Plantillas de mensajes: se envía su texto y sus archivos, con los datos del cliente ya completados.",
              "Imagen o archivo — Se elige si se envía una Imagen o un Archivo, se sube desde el macroestado y se puede sumar un texto que lo acompañe. Se usa, por ejemplo, para cerrar un camino de autogestión con una imagen de instrucciones o un documento con los pasos a seguir.",
              "Imágenes admitidas — JPG, JPEG y PNG.",
              "Archivos admitidos — PDF, DOC, DOCX, XLS, XLSX y TXT."
            ]
          },
          {
            "tipo": "p",
            "texto": "Con Botones, Lista de opciones o Carrusel el macroestado espera a que la persona elija, y el flujo sigue por la salida de la opción que tocó: se conecta cada salida al paso que corresponde, sin necesitar un Condición ni un Según valor. Cada mensaje llega como datos y quien integra la comunicación con el SDK de Atlas decide cómo mostrarlo."
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "Siguiente — El audio terminó o se interrumpió, o el mensaje se envió (Texto, Plantilla, Imagen o archivo y Responder email).",
              "Una salida por opción — Con Botones, Lista de opciones o Carrusel: el flujo sigue por la salida de lo que la persona eligió.",
              "Otra respuesta — Con Botones, Lista de opciones o Carrusel: la persona escribió en vez de elegir.",
              "Sin respuesta — Con Botones, Lista de opciones o Carrusel: pasó la espera sin que la persona eligiera ni escribiera.",
              "Error — No se pudo reproducir o enviar."
            ]
          }
        ]
      },
      {
        "id": "capturar",
        "titulo": "Capturar dígitos y Capturar texto",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Espera un dato del cliente y lo guarda en una variable. En telefonía captura dígitos del teclado; en chat, videollamada y webcall captura el próximo mensaje de texto."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Guardar en la variable — Dónde queda el dato.",
              "Dígitos mínimos — De 1 a 20. Solo en telefonía.",
              "Tecla de fin — Ninguna, # o *. Con tecla de fin, la captura termina al marcarla (si ya llegó al mínimo); sin ella, al llegar al mínimo.",
              "Espera (s) — Telefonía: el silencio máximo. Texto: cuánto se espera el mensaje.",
              "Reintentos — Cuántas veces se repite la captura antes de salir por Sin respuesta."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "Completo — Ya hay dato.",
              "Sin respuesta — Se agotaron la espera y los reintentos.",
              "Error — No se pudo capturar."
            ]
          }
        ]
      },
      {
        "id": "condicion",
        "titulo": "Condición",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Sigue por Sí o por No según se cumpla una condición. En modo Simple se elige una variable, un operador y un valor. En modo Avanzado (CEL) se escribe una expresión que da verdadero o falso."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Simple — Variable, operador (==, !=, >, <, >=, <= o contiene) y valor.",
              "Avanzado (CEL) — Una expresión que da verdadero o falso. Ver Fórmulas (expresiones CEL)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "Sí — La condición se cumple.",
              "No — No se cumple."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Ejemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "opcion == \"1\" && intentos < 3",
              "respuesta.status == 200 && respuesta.body.saldo > 0"
            ]
          }
        ]
      },
      {
        "id": "segun-valor",
        "titulo": "Según valor",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Sigue por una salida distinta según el valor de una variable, con una salida por cada opción y una más para cualquier otro valor. Quitar una opción también quita su conexión y no mueve las demás. En modo Avanzado (CEL), lo que se compara con las opciones es el resultado de una expresión."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Opciones — Cada una con su valor; cada una tiene su salida."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "Otro valor — Cuando ninguna opción coincide."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Ejemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "int(opcion) % 3"
            ]
          }
        ]
      },
      {
        "id": "consulta-http",
        "titulo": "Consulta HTTP",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Le pide un dato a otro sistema de tu empresa (por ejemplo, donde guardás los saldos de tus clientes) y guarda la respuesta en una variable. Sirve para traer un dato del cliente (un saldo, un estado) o para avisarle algo a ese sistema. «HTTP» es la forma estándar en que los sistemas se piden datos entre sí; quien se encarga de tus sistemas te pasa la dirección y los datos que hay que enviar. Funciona igual en todos los canales."
          },
          {
            "tipo": "p",
            "texto": "La respuesta queda en la variable como un par: status (el código de la respuesta) y body (el contenido de la respuesta, ya ordenado en campos cuando el sistema lo envía así). Se lee con un punto: respuesta.status, respuesta.body.saldo."
          },
          {
            "tipo": "p",
            "texto": "No reintenta: lo que pasa cuando falla lo decide quien arma el flujo, conectando Error y Sin respuesta."
          },
          {
            "tipo": "p",
            "texto": "Probar la consulta — Con el botón de reproducir del encabezado del nodo abrís un panel para probar la consulta antes de publicar el flujo. Completás un valor de prueba para cada variable, ves cómo queda la consulta con esos valores y, al enviarla, ves qué respuesta llegó, por qué salida seguiría el flujo y el contenido de la respuesta. Tocando un campo de la respuesta se copia su nombre, listo para usarlo en Condición, Según valor o Calcular. Ojo: la prueba va al servicio real, así que con POST, PUT, PATCH o DELETE te pide confirmar antes. Solo se pueden consultar direcciones https de internet, no direcciones internas de tu red. Los valores de prueba no se guardan en el flujo."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Método — GET, POST, PUT, PATCH o DELETE.",
              "URL — La dirección del sistema al que se le pide el dato. Admite variables: https://api.cliente.com/saldo/{{ documento }}.",
              "Encabezados — Pares de nombre y valor. El valor admite variables.",
              "Cuerpo (JSON) — Los datos que le mandás al otro sistema, escritos en formato JSON. Solo con POST, PUT y PATCH. Admite variables.",
              "Guardar respuesta en — La variable donde queda la respuesta.",
              "Espera (s) — De 1 a 30. Por defecto, 5."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "Éxito — El sistema respondió que todo salió bien (un código 2xx).",
              "Error — Respondió con otro código o no se pudo conectar. Con otro código, la respuesta igual queda en la variable.",
              "Sin respuesta — Venció la espera."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Ejemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "GET  https://api.cliente.com/saldo/{{ documento }}  →  variable: respuesta",
              "Después, en una Condición: respuesta.status == 200 && respuesta.body.saldo > 0"
            ]
          }
        ]
      },
      {
        "id": "calcular",
        "titulo": "Calcular",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Guarda en variables el resultado de fórmulas (expresiones CEL). Sirve para sumar, restar, armar un texto o trabajar con fechas a partir de lo que el flujo ya sabe."
          },
          {
            "tipo": "p",
            "texto": "Cada cálculo tiene una variable de destino y una expresión. Se evalúan en orden: cada uno ve el resultado de los anteriores. Si la variable ya existe, se sobrescribe."
          },
          {
            "tipo": "p",
            "texto": "Si una expresión falla (por ejemplo, un texto que no es un número), el macroestado sale por Error y los cálculos anteriores se conservan."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Variable — Dónde se guarda el resultado.",
              "Expresión — Una expresión CEL sobre las variables del flujo. Ver Fórmulas (expresiones CEL)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "Siguiente — Se hicieron todos los cálculos.",
              "Error — Una expresión no se pudo evaluar."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Ejemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "total = int(saldo) - int(pago)",
              "mensaje = \"Su saldo es \" + string(total)",
              "cuota = double(total) / 3.0"
            ]
          }
        ]
      },
      {
        "id": "derivacion",
        "titulo": "Derivación a campaña",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Envía la interacción a una campaña para que la atienda un agente. Es el final del flujo: no tiene salidas de flujo."
          },
          {
            "tipo": "sub",
            "texto": "Opciones"
          },
          {
            "tipo": "lista",
            "items": [
              "Campaña — Se elige entre tus campañas."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Salidas"
          },
          {
            "tipo": "lista",
            "items": [
              "En lista de exclusión — Aparece en los flujos de llamada cuando la campaña elegida tiene lista de exclusión (propia o heredada del proyecto). Si quien llama está en esa lista, con canal Llamada y sentido Entrante o Bidireccional, la interacción no deriva y sigue por acá: por ejemplo, un mensaje y fin, u otra campaña. Es obligatoria: sin conectar, el nodo queda marcado como sin conectar al publicar. No se puede conectar a una Derivación a la misma campaña: el contacto volvería a salir por acá. Si al cambiar de campaña la nueva no tiene lista, la salida y su conexión desaparecen.",
              "Fuera de horario — Si la campaña está cerrada o es feriado, la interacción no deriva y sigue por acá, por ejemplo hacia otra campaña de guardia. Sin conectar, no se aplica ningún desvío. Si además quien llama está en la lista de exclusión, manda «En lista de exclusión»."
            ]
          }
        ]
      }
    ]
  },
  "en": {
    "titulo": "Flows",
    "resumen": "How a flow is built, how it is published and prepared with drafts, what each macrostate does, how variables work and how to write expressions.",
    "secciones": [
      {
        "id": "como-se-arma",
        "titulo": "How a flow is built",
        "bloques": [
          {
            "tipo": "p",
            "texto": "A flow decides how each interaction of the accounts using it is handled. It starts at \"Interaction start\" and goes from macrostate to macrostate until it ends, usually in a \"Campaign routing\"."
          },
          {
            "tipo": "p",
            "texto": "Each macrostate has named exits (for example Success and Error). Each exit goes to a single destination: to open several paths, use Condition and By value. An unconnected exit ends that path."
          },
          {
            "tipo": "p",
            "texto": "The information button on each macrostate opens its section on this page."
          },
          {
            "tipo": "p",
            "texto": "A draft can be published half-connected. When you publish, if any node has an unconnected exit or no connection reaches it, Olimpo warns you and outlines those nodes in red: you can review them or publish anyway and finish later. Meanwhile, an interaction that reaches an unconnected exit ends there. Errors do block (routing without a campaign, message without text, option without a title, invalid variable): the publish dialog lists them, marks those nodes and does not let you publish until they are fixed."
          }
        ]
      },
      {
        "id": "catalogo",
        "titulo": "The flow catalog",
        "bloques": [
          {
            "tipo": "p",
            "texto": "«Flows», in the side menu, lists your company's flows. A flow exists on its own, without accounts: each account picks a published one of its channel, and the same flow can be in several accounts."
          },
          {
            "tipo": "lista",
            "items": [
              "Name — Unique in the company. Checked when creating, renaming and duplicating.",
              "Channel — SIP telephony, Chat, Video call or Webcall. Chosen when creating and never changed: the macrostates adapt to it (in text channels, «Play» sends messages).",
              "Status — «Published vN» or «Not published».",
              "Accounts using it — The assigned accounts; with more than two, the rest show up when you tap «+N».",
              "Last published and Created by — When and who published the current version, and who created the flow."
            ]
          },
          {
            "tipo": "p",
            "texto": "Filters by channel and by account. Tapping the row opens the flow. Row actions: «Open», «Duplicate» (the copy starts with the published version, without history, drafts or accounts) and «Delete»."
          },
          {
            "tipo": "nota",
            "texto": "A flow assigned to accounts cannot be deleted: Olimpo tells you how many and which accounts it is assigned to. Assign them another flow first."
          }
        ]
      },
      {
        "id": "versiones",
        "titulo": "The workspace",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Opening a flow shows the canvas in the center, a header and a panel on the right. The header has the name (with the pencil to rename it), the channel, the status, what you are viewing («Your draft · Saved 14:32», «<user>'s draft · read only» or «vN · read only»), «History» (shows or hides the panel), «Publish» and «…» with «Duplicate flow» and «Delete flow»."
          },
          {
            "tipo": "p",
            "texto": "The published version opens read only. «Edit» opens your latest draft or, if you have none, creates one from the published version, and the panel switches to Drafts. A flow without a published version opens your latest draft."
          },
          {
            "tipo": "lista",
            "items": [
              "Versions — The last 10 published, newest on top, with who and when. Tapping one shows it on the canvas read only; the top bar offers «Restore this version», «Restore into a draft» and «Back to my draft» (or «Exit»). Each version's menu has the same two ways to restore and «Duplicate as a new flow». «Restore this version» puts it back in service without going through a draft; the list shows it with its number and an asterisk (v2*).",
              "Drafts — «New draft» and the list, yours first, with the version they come from and the last edit. Yours are renamed or deleted from their menu.",
              "Accounts — The accounts using the flow. Publishing changes what all of them serve."
            ]
          }
        ]
      },
      {
        "id": "borradores",
        "titulo": "Drafts, merge and publish",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Every draft starts from the published version. Automatic name «Borrador de <user> · <dd/mm hh:mm>». It saves itself while you edit. Other users' drafts are read only."
          },
          {
            "tipo": "lista",
            "items": [
              "Merge into my draft — From someone else's draft, brings their changes into your draft (one is created if you have none). The canvas shows the result: green N is what the other side adds, orange M what it modifies, red D what it deletes; conflicts have an orange border and «!». In the panel, tap a conflict to center it and choose «Keep this one» on the side that stays. «Apply merge» is enabled once everything is resolved; the source draft is deleted.",
              "Delete draft — With your draft open, in the header «…» menu; also from the draft's menu in the Drafts tab. Its changes are lost and the published version does not change.",
              "Bring in changes — If someone published after your draft started, a bar warns you and «Publish» stays blocked until you bring those changes in, with the same merge.",
              "Publish — Opens «Publish vN» with an optional description, the warning that it replaces the published version and, when they apply, the warnings about unconnected nodes and accounts that change. Interactions in progress finish with the version they started with."
            ]
          }
        ]
      },
      {
        "id": "variables",
        "titulo": "Variables",
        "bloques": [
          {
            "tipo": "p",
            "texto": "A variable holds a piece of data for the duration of the interaction. They are created when a macrostate fills them: Collect saves what the customer types or presses, HTTP request saves the service's response and Calculate saves the result of an expression."
          },
          {
            "tipo": "p",
            "texto": "The name uses letters, digits and underscores, and does not start with a digit."
          },
          {
            "tipo": "p",
            "texto": "To use a variable inside a text, a URL, a header or a body, write it between double braces: {{ document }}. Inside a CEL expression, use just the name: document."
          },
          {
            "tipo": "p",
            "texto": "What the customer enters is always text. To compare or calculate with numbers, convert it: int(option)."
          },
          {
            "tipo": "p",
            "texto": "The data of the customer who called or wrote is available from the start as cliente.<field> variables, with the same fields as the customer record and the message templates: cliente.nombre, cliente.numero_identificacion, cliente.deuda… Typing «client.» in a message, a URL, a header, a body, an expression or a variable name opens the list of fields; in texts it is written as {{ cliente.nombre }} and in expressions as cliente.nombre. If the customer is not identified, each field is empty text."
          }
        ]
      },
      {
        "id": "cel",
        "titulo": "Formulas (CEL expressions)",
        "bloques": [
          {
            "tipo": "p",
            "texto": "An expression is a small formula that computes a value from the variables without changing anything on its own. It is written in a language called CEL; you do not need to know it, the examples on this page cover the most common cases. It is used in Condition, By value (Advanced mode) and Calculate."
          },
          {
            "tipo": "p",
            "texto": "Operators: + - * / % for arithmetic, == != < <= > >= to compare, && (and), || (or) and ! (not). To pick a value by condition: condition ? if_yes : if_no."
          },
          {
            "tipo": "p",
            "texto": "Watch-outs that prevent most mistakes:\n• Integer division drops decimals: 10 / 4 gives 2. For decimals, use numbers with a point: 10.0 / 4.0.\n• Integers and decimals are not mixed in one operation: convert with int() or double().\n• What Collect returns is text: int(option) before comparing with a number.\n• Join texts with +, and convert numbers with string().\n• If the service may not return a field, check first with has(response.body.balance)."
          },
          {
            "tipo": "p",
            "texto": "If an expression fails while being evaluated, the macrostate leaves through Error."
          },
          {
            "tipo": "sub",
            "texto": "Examples"
          },
          {
            "tipo": "codigo",
            "items": [
              "Compare: option == \"1\" && attempts < 3",
              "Convert and operate: int(balance) - int(payment)",
              "Join text: \"Your balance is \" + string(total)",
              "Text: document.startsWith(\"20\") || document.size() == 8",
              "Pick a value: total > 1000 ? \"high\" : \"low\""
            ]
          }
        ]
      },
      {
        "id": "reproducir",
        "titulo": "Play",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Plays an audio on the call. On chat, video call and webcall accounts it is called \"Send message\" and sends a message: text, buttons, an options list, a carousel, an image or a file."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "What it plays — Audio. Text to speech (TTS) is not available yet. On text accounts it is always Text.",
              "Audio — A file is uploaded and can be played from the macrostate.",
              "Can be interrupted by pressing a key — When checked, a key stops the audio and the flow continues immediately; the next Collect receives the key. When unchecked, the audio plays in full.",
              "Message type — Text accounts only: Text, Buttons, Options list, Carousel or Image or file. Each type shows its own fields.",
              "Wait (s) — With Buttons, Options list or Carousel: how long to wait for the choice before leaving through No response.",
              "Message — The text the customer receives. With Buttons and Options list it is the text that goes with the options, and with Text it is the whole message. With Carousel it is the message that goes with the cards."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Message types"
          },
          {
            "tipo": "lista",
            "items": [
              "Text — A text message.",
              "Buttons — The buttons shown below the message. Each has a title, which is what the person reads, and its own exit on the macrostate. Options are numbered (1, 2, 3; in the carousel, card.button: 1.1, 1.2, 2.1) and the exit carries that number.",
              "Options list — A menu of options. You fill in the text of the button that opens the list and, for each option, its title and, if you want, a description. Each option has its own exit on the macrostate.",
              "Carousel — Cards the person swipes through, with a message that goes with them. Each card has an image, an optional text and as many buttons as you want, each with its own title. Each button has its own exit on the macrostate, numbered card.button.",
              "Image or file — You choose whether to send an Image or a File, upload it from the macrostate and can add a text that goes with it. It is used, for example, to close a self-service path with an image of instructions or a document with the steps to follow.",
              "Accepted images — JPG, JPEG and PNG.",
              "Accepted files — PDF, DOC, DOCX, XLS, XLSX and TXT."
            ]
          },
          {
            "tipo": "p",
            "texto": "With Buttons, Options list or Carousel the macrostate waits for the person to choose, and the flow continues through the exit of the option they tapped: each exit is connected to the step it corresponds to, with no need for a Condition or By value. Each message arrives as data and whoever integrates the communication with the Atlas SDK decides how to show it."
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "Next — The audio ended or was interrupted, or the message was sent (Text and Image or file).",
              "One exit per option — With Buttons, Options list or Carousel: the flow continues through the exit of what the person chose.",
              "Other reply — With Buttons, Options list or Carousel: the person typed instead of choosing.",
              "No response — With Buttons, Options list or Carousel: the wait ended without the person choosing or typing.",
              "Error — It could not be played or sent."
            ]
          }
        ]
      },
      {
        "id": "capturar",
        "titulo": "Collect digits and Collect text",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Waits for a piece of data from the customer and saves it in a variable. On telephony it collects keypad digits; on chat, video call and webcall it collects the next text message."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "Save in variable — Where the data is kept.",
              "Minimum digits — From 1 to 20. Telephony only.",
              "End key — None, # or *. With an end key, collection ends when it is pressed (if the minimum was reached); without it, when the minimum is reached.",
              "Wait (s) — Telephony: the maximum silence. Text: how long the message is awaited.",
              "Retries — How many times collection is repeated before leaving through No response."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "Complete — There is data.",
              "No response — The wait and the retries ran out.",
              "Error — It could not be collected."
            ]
          }
        ]
      },
      {
        "id": "condicion",
        "titulo": "Condition",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Continues through Yes or No depending on whether a condition is met. Simple mode picks a variable, an operator and a value. Advanced (CEL) mode takes an expression that gives true or false."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "Simple — Variable, operator (==, !=, >, <, >=, <= or contains) and value.",
              "Advanced (CEL) — An expression that gives true or false. See Formulas (CEL expressions)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "Yes — The condition is met.",
              "No — It is not met."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Examples"
          },
          {
            "tipo": "codigo",
            "items": [
              "option == \"1\" && attempts < 3",
              "response.status == 200 && response.body.balance > 0"
            ]
          }
        ]
      },
      {
        "id": "segun-valor",
        "titulo": "By value",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Continues through a different exit depending on a variable's value, with one exit per option and one more for any other value. Removing an option also removes its connection and does not move the others. In Advanced (CEL) mode, what is compared against the options is the result of an expression."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "Options — Each with its value; each has its own exit."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "Other value — When no option matches."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Examples"
          },
          {
            "tipo": "codigo",
            "items": [
              "int(option) % 3"
            ]
          }
        ]
      },
      {
        "id": "consulta-http",
        "titulo": "HTTP request",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Asks another system of your company for a piece of data (for example, where you keep your customers' balances) and saves the answer in a variable. Use it to fetch a customer's data (a balance, a status) or to notify that system. «HTTP» is the standard way systems ask each other for data; whoever looks after your systems will give you the address and the data to send. It works the same on every channel."
          },
          {
            "tipo": "p",
            "texto": "The response is saved in the variable as a pair: status (the response code) and body (the content of the answer, already organized into fields when the system sends it that way). It is read with a dot: response.status, response.body.balance."
          },
          {
            "tipo": "p",
            "texto": "It does not retry: what happens on failure is up to whoever builds the flow, by connecting Error and No response."
          },
          {
            "tipo": "p",
            "texto": "Testing the request — The play button in the node header opens a panel to test the request before you publish the flow. You enter a test value for each variable, see how the request looks with those values and, when you send it, see what response came back, which exit the flow would take and the content of the response. Clicking a field of the response copies its name, ready to use in Condition, Switch or Calculate. Be careful: the test goes to the real service, so with POST, PUT, PATCH or DELETE it asks you to confirm first. Only https addresses on the internet can be queried, not internal addresses of your network. Test values are not saved in the flow."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "Method — GET, POST, PUT, PATCH or DELETE.",
              "URL — The address of the system the data is requested from. Accepts variables: https://api.customer.com/balance/{{ document }}.",
              "Headers — Name and value pairs. The value accepts variables.",
              "Body (JSON) — The data you send to the other system, written in JSON format. Only with POST, PUT and PATCH. Accepts variables.",
              "Save response in — The variable where the response is kept.",
              "Wait (s) — From 1 to 30. Default 5."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "Success — The system answered that everything went well (a 2xx code).",
              "Error — It answered with another code or could not connect. With another code, the response is still saved in the variable.",
              "No response — The wait ran out."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Examples"
          },
          {
            "tipo": "codigo",
            "items": [
              "GET  https://api.customer.com/balance/{{ document }}  →  variable: response",
              "Then, in a Condition: response.status == 200 && response.body.balance > 0"
            ]
          }
        ]
      },
      {
        "id": "calcular",
        "titulo": "Calculate",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Saves the result of formulas (CEL expressions) in variables. Use it to add, subtract, build a text or work with dates from what the flow already knows."
          },
          {
            "tipo": "p",
            "texto": "Each calculation has a target variable and an expression. They are evaluated in order: each one sees the results of the previous ones. If the variable already exists, it is overwritten."
          },
          {
            "tipo": "p",
            "texto": "If an expression fails (for example, a text that is not a number), the macrostate leaves through Error and the previous calculations are kept."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "Variable — Where the result is saved.",
              "Expression — A CEL expression over the flow's variables. See Formulas (CEL expressions)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "Next — All calculations were done.",
              "Error — An expression could not be evaluated."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Examples"
          },
          {
            "tipo": "codigo",
            "items": [
              "total = int(balance) - int(payment)",
              "message = \"Your balance is \" + string(total)",
              "installment = double(total) / 3.0"
            ]
          }
        ]
      },
      {
        "id": "derivacion",
        "titulo": "Campaign routing",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Sends the interaction to a campaign so an agent handles it. It is the end of the flow: it has no flow exits."
          },
          {
            "tipo": "sub",
            "texto": "Options"
          },
          {
            "tipo": "lista",
            "items": [
              "Campaign — Chosen among your campaigns."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exits"
          },
          {
            "tipo": "lista",
            "items": [
              "In exclusion list — Shown in call flows when the chosen campaign has an exclusion list (its own or the project's). If the caller is in that list, with channel Call and direction Inbound or Both ways, the interaction is not routed and continues here. It is required: if left unconnected, the node is flagged as unconnected on publish. It cannot be connected to a Route to the same campaign: the contact would come out here again. If the new campaign has no list, the exit and its connection disappear.",
              "Out of hours — If the campaign is closed or it is a holiday, the interaction is not routed and continues here, for example to another on-call campaign. Unconnected, no diversion is applied. If the caller is also in the exclusion list, «In exclusion list» wins."
            ]
          }
        ]
      }
    ]
  }
};
