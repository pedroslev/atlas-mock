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
            "texto": "Un flujo decide cómo se atiende cada interacción de las cuentas que lo usan. Arranca en «Inicio de interacción» y sigue de macroestado en macroestado hasta que termina, normalmente en una «Transferencia»."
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
            "texto": "Un borrador se puede publicar a medio conectar. Al publicar, si hay nodos con una salida sin conectar o a los que no llega ninguna conexión, Olimpo avisa y los marca con el borde rojo: podés revisarlos o publicar igual y terminar después. Mientras tanto, una interacción que llegue a una salida sin conectar termina ahí. Los errores sí bloquean (transferencia sin destino, mensaje sin texto, opción sin título, variable inválida): el diálogo de publicar los lista, marca esos nodos y no deja publicar hasta corregirlos."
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
              "Responder email — En cuentas de email el macroestado responde el mail en el mismo hilo, desde la casilla de la cuenta: una respuesta escrita o una plantilla de email, con la firma de la cuenta. El asunto es siempre el mismo del mail del cliente, para que la respuesta quede en su conversación; el de la plantilla no se usa. Si la plantilla elegida ya no está activa, el nodo lo marca y no se puede publicar. Se envía una sola vez por hilo y nunca a mails automáticos (fuera de oficina, rebotes, envíos de listas o masivos, no-reply): en esos casos sigue por Siguiente sin enviar.",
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
        "titulo": "Transferencia",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Saca la interacción del flujo. Qué destinos ofrece depende del canal del flujo; «Campaña» es el que viene elegido."
          },
          {
            "tipo": "lista",
            "items": [
              "Telefonía SIP — Campaña y Número externo.",
              "Email — Campaña y Casilla externa.",
              "Chat, Videollamada y Webcall — Solo campaña: el nodo no muestra el selector."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Campaña"
          },
          {
            "tipo": "p",
            "texto": "Envía la interacción a una campaña para que la atienda un agente. Es el final del flujo."
          },
          {
            "tipo": "lista",
            "items": [
              "Campaña — Se elige entre tus campañas.",
              "Fuera de horario — Si la campaña está cerrada o es feriado, la interacción no deriva y sigue por esta salida, por ejemplo hacia otra campaña de guardia. Sin conectar, no se aplica ningún desvío."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Número externo (Telefonía SIP)"
          },
          {
            "tipo": "p",
            "texto": "Con «Esperar a que atienda» prendido (viene así), llama al número, espera que atienda y deja al cliente hablando con ese número. Atlas sale de la llamada: no queda ningún agente a cargo y la llamada termina cuando corta cualquiera de los dos. La llamada sale por la cuenta de la interacción: el destino ve el número que muestra esa cuenta."
          },
          {
            "tipo": "lista",
            "items": [
              "Número — Solo dígitos, con + opcional, o una variable (por ejemplo, un número que devolvió una Consulta HTTP).",
              "Espera (s) — Cuánto se espera que atienda, de 5 a 120. 30 por defecto.",
              "SIP headers — Ver abajo.",
              "No atiende — No atendió en la espera, dio ocupado o rechazó la llamada. El cliente sigue en el flujo.",
              "Error — No se pudo llamar (número inválido, cuenta sin línea, falla del carrier)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Casilla externa (Email)"
          },
          {
            "tipo": "p",
            "texto": "Reenvía el mail recibido, con sus adjuntos, a la casilla. La interacción termina; la respuesta de esa casilla no vuelve al cliente."
          },
          {
            "tipo": "lista",
            "items": [
              "Casilla — Una dirección de mail o una variable."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Número externo sin esperar (transferencia ciega)"
          },
          {
            "tipo": "p",
            "texto": "Con «Esperar a que atienda» apagado, transfiere la llamada sin esperar: el carrier hace la llamada nueva y Atlas sale en cuanto la acepta. Si después no atienden, Atlas no se entera."
          },
          {
            "tipo": "lista",
            "items": [
              "Número y SIP headers — Igual que arriba; no hay Espera ni No atiende.",
              "Error — El carrier rechazó la transferencia. El cliente sigue en el flujo."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Sin esperar, la transferencia necesita un carrier que acepte transferencias SIP (REFER). Si no las acepta, sale siempre por Error."
          },
          {
            "tipo": "sub",
            "texto": "SIP headers"
          },
          {
            "tipo": "p",
            "texto": "Un objeto JSON con los encabezados que recibe el destino. Los valores admiten variables. Abajo del campo se ve cómo quedan."
          },
          {
            "tipo": "codigo",
            "items": [
              "{",
              "  \"X-Atlas-Documento\": \"{{cliente.documento}}\",",
              "  \"X-Atlas-Motivo\": \"reclamo\"",
              "}"
            ]
          },
          {
            "tipo": "lista",
            "items": [
              "Nombre — Empieza con X- y lleva solo letras, números y guiones.",
              "Valor — Texto de hasta 256 caracteres, sin saltos de línea.",
              "Cantidad — Hasta 10."
            ]
          },
          {
            "tipo": "p",
            "texto": "Esperando que atienda, se mandan en el INVITE al número. Sin esperar, se mandan en el REFER y dentro del destino de la transferencia (Refer-To), para que el carrier los ponga en la llamada nueva; que lleguen depende del carrier. Atlas suma siempre X-Atlas-Interaction con el id de la interacción."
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
            "texto": "A flow decides how each interaction of the accounts using it is handled. It starts at \"Interaction start\" and goes from macrostate to macrostate until it ends, usually in a \"Transfer\"."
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
            "texto": "A draft can be published half-connected. When you publish, if any node has an unconnected exit or no connection reaches it, Olimpo warns you and outlines those nodes in red: you can review them or publish anyway and finish later. Meanwhile, an interaction that reaches an unconnected exit ends there. Errors do block (transfer without a destination, message without text, option without a title, invalid variable): the publish dialog lists them, marks those nodes and does not let you publish until they are fixed."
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
            "texto": "The data of the customer who called or wrote is available from the start as cliente.<field> variables, with the same fields as the customer record and the message templates: cliente.nombre, cliente.numero_identificacion, cliente.deuda… Typing «cliente.» in a message, a URL, a header, a body, an expression or a variable name opens the list of fields; in texts it is written as {{ cliente.nombre }} and in expressions as cliente.nombre. If the customer is not identified, each field is empty text."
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
              "Message type — Text accounts only: Text, Template, Buttons, Options list, Carousel or Image or file. Each type shows its own fields.",
              "Reply email — On email accounts the macrostate replies to the email in the same thread, from the account's mailbox: a written reply or an email template, with the account's signature. The subject is always the same as the customer's email, so the reply stays in their conversation; the template's subject is not used. If the chosen template is no longer active, the node marks it and it cannot be published. It is sent only once per thread and never to automated emails (out of office, bounces, list or bulk mailings, no-reply): in those cases it continues through Next without sending.",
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
              "Template — One of the active chat channel templates from Message templates: its text and files are sent, with the customer's data already filled in.",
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
              "Next — The audio ended or was interrupted, or the message was sent (Text, Template, Image or file and Reply email).",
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
        "titulo": "Transfer",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Takes the interaction out of the flow. Which destinations it offers depends on the flow's channel; «Campaign» comes selected."
          },
          {
            "tipo": "lista",
            "items": [
              "SIP telephony — Campaign and External number.",
              "Email — Campaign and External mailbox.",
              "Chat, Video call and Webcall — Campaign only: the node shows no selector."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Campaign"
          },
          {
            "tipo": "p",
            "texto": "Sends the interaction to a campaign so an agent handles it. It is the end of the flow."
          },
          {
            "tipo": "lista",
            "items": [
              "Campaign — Chosen among your campaigns.",
              "Out of hours — If the campaign is closed or it is a holiday, the interaction is not routed and continues through this exit, for example to another on-call campaign. Unconnected, no diversion is applied."
            ]
          },
          {
            "tipo": "sub",
            "texto": "External number (SIP telephony)"
          },
          {
            "tipo": "p",
            "texto": "With «Wait for an answer» on (the default), calls the number, waits for an answer and leaves the customer talking to that number. Atlas leaves the call: no agent is in charge and the call ends when either side hangs up. The call goes out through the interaction's account: the destination sees the number that account shows."
          },
          {
            "tipo": "lista",
            "items": [
              "Number — Digits only, optional +, or a variable (for example, a number returned by an HTTP Request).",
              "Wait (s) — How long to wait for an answer, 5 to 120. 30 by default.",
              "SIP headers — See below.",
              "No answer — Not answered in time, busy or rejected. The customer stays in the flow.",
              "Error — The call could not be placed (invalid number, account without a line, carrier failure)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "External mailbox (Email)"
          },
          {
            "tipo": "p",
            "texto": "Forwards the received email, with its attachments, to the mailbox. The interaction ends; replies from that mailbox do not reach the customer."
          },
          {
            "tipo": "lista",
            "items": [
              "Mailbox — An email address or a variable."
            ]
          },
          {
            "tipo": "sub",
            "texto": "External number without waiting (blind transfer)"
          },
          {
            "tipo": "p",
            "texto": "With «Wait for an answer» off, transfers the call without waiting: the carrier places the new call and Atlas leaves as soon as it accepts. If nobody answers afterwards, Atlas is not told."
          },
          {
            "tipo": "lista",
            "items": [
              "Number and SIP headers — Same as above; no Wait or No answer.",
              "Error — The carrier rejected the transfer. The customer stays in the flow."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Without waiting, the transfer needs a carrier that accepts SIP transfers (REFER). If it does not, it always exits through Error."
          },
          {
            "tipo": "sub",
            "texto": "SIP headers"
          },
          {
            "tipo": "p",
            "texto": "A JSON object with the headers the destination receives. Values accept variables. Below the field you can see how they turn out."
          },
          {
            "tipo": "codigo",
            "items": [
              "{",
              "  \"X-Atlas-Documento\": \"{{cliente.documento}}\",",
              "  \"X-Atlas-Motivo\": \"reclamo\"",
              "}"
            ]
          },
          {
            "tipo": "lista",
            "items": [
              "Name — Starts with X- and has only letters, numbers and hyphens.",
              "Value — Text up to 256 characters, without line breaks.",
              "Count — Up to 10."
            ]
          },
          {
            "tipo": "p",
            "texto": "When waiting for an answer, they go in the INVITE to the number. Without waiting, they go in the REFER and inside the transfer target (Refer-To), so the carrier puts them in the new call; whether they arrive depends on the carrier. Atlas always adds X-Atlas-Interaction with the interaction id."
          }
        ]
      }
    ]
  },
  "pt": {
    "titulo": "Fluxos",
    "resumen": "Como um fluxo é montado, como é publicado e preparado com rascunhos, o que cada macroestado faz, como as variáveis são usadas e como escrever expressões.",
    "secciones": [
      {
        "id": "como-se-arma",
        "titulo": "Como um fluxo é montado",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Um fluxo decide como cada interação das contas que o usam é atendida. Começa em «Início da interação» e segue de macroestado em macroestado até terminar, normalmente em uma «Transferência»."
          },
          {
            "tipo": "p",
            "texto": "Cada macroestado tem saídas com nome (por exemplo Sucesso e Erro). Cada saída vai para um único destino: para abrir caminhos usam-se Condição e Por valor. Uma saída sem conectar encerra esse caminho."
          },
          {
            "tipo": "p",
            "texto": "O botão de informação de cada macroestado abre sua seção nesta página."
          },
          {
            "tipo": "p",
            "texto": "Um rascunho pode ser publicado meio conectado. Ao publicar, se houver nós com uma saída sem conectar ou aos quais não chega nenhuma conexão, o Olimpo avisa e os marca com a borda vermelha: você pode revisá-los ou publicar assim mesmo e terminar depois. Enquanto isso, uma interação que chegue a uma saída sem conectar termina ali. Os erros, sim, bloqueiam (transferência sem destino, mensagem sem texto, opção sem título, variável inválida): o diálogo de publicar os lista, marca esses nós e não deixa publicar até corrigi-los."
          }
        ]
      },
      {
        "id": "catalogo",
        "titulo": "O catálogo de fluxos",
        "bloques": [
          {
            "tipo": "p",
            "texto": "«Fluxos», no menu lateral, lista os fluxos da sua empresa. Um fluxo existe sozinho, sem contas: cada conta escolhe um publicado do seu canal, e um mesmo fluxo pode estar em várias contas."
          },
          {
            "tipo": "lista",
            "items": [
              "Nome — Único na empresa. É validado ao criar, renomear e duplicar.",
              "Canal — Telefonia SIP, Chat, Videochamada ou Webcall. É escolhido ao criar e não muda: os macroestados se adaptam a ele (nos canais de texto, «Reproduzir» envia mensagens).",
              "Estado — «Publicado vN» ou «Não publicado».",
              "Contas que o usam — As contas atribuídas; com mais de duas, o resto aparece ao tocar em «+N».",
              "Última publicação e Criado por — Quando e quem publicou a versão vigente, e quem criou o fluxo."
            ]
          },
          {
            "tipo": "p",
            "texto": "Filtros por canal e por conta. Tocar na linha abre o fluxo. Ações de cada linha: «Abrir», «Duplicar» (a cópia começa com a versão publicada, sem histórico, rascunhos nem contas) e «Excluir»."
          },
          {
            "tipo": "nota",
            "texto": "Um fluxo atribuído a contas não pode ser excluído: o Olimpo informa a quantas e a quais contas está atribuído. Primeiro é preciso atribuir outro fluxo a elas."
          }
        ]
      },
      {
        "id": "versiones",
        "titulo": "O espaço de trabalho",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Abrir um fluxo mostra a tela no centro, um cabeçalho e um painel à direita. O cabeçalho tem o nome (com o lápis para renomeá-lo), o canal, o estado, o que você está vendo («Seu rascunho · Salvo 14:32», «Rascunho de <usuario> · somente leitura» ou «vN · somente leitura»), «Histórico» (mostra ou oculta o painel), «Publicar» e «…» com «Duplicar fluxo» e «Excluir fluxo»."
          },
          {
            "tipo": "p",
            "texto": "Abre-se a versão publicada em somente leitura. «Editar» abre seu último rascunho ou, se você não tiver, cria um a partir da publicada, e o painel passa para Rascunhos. Um fluxo sem versão publicada abre seu último rascunho."
          },
          {
            "tipo": "lista",
            "items": [
              "Versões — As últimas 10 publicadas, a mais nova em cima, com quem e quando. Tocar em uma a mostra na tela em somente leitura; a barra de cima oferece «Restaurar esta versão», «Restaurar em um rascunho» e «Voltar ao meu rascunho» (ou «Sair»). O menu de cada versão tem as mesmas duas formas de restaurar e «Duplicar como novo fluxo». «Restaurar esta versão» a coloca de novo para atender sem passar por um rascunho; na lista aparece com seu número e um asterisco (v2*).",
              "Rascunhos — «Novo rascunho» e a lista, os seus primeiro, com de qual versão vêm e a última edição. Os seus são renomeados ou excluídos pelo menu deles.",
              "Contas — As contas que usam o fluxo. Publicar muda o que todas atendem."
            ]
          }
        ]
      },
      {
        "id": "borradores",
        "titulo": "Rascunhos, combinação e publicar",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Todo rascunho vem da versão publicada. Nome automático «Rascunho de <usuario> · <dd/mm hh:mm>». É salvo sozinho enquanto você edita. Os rascunhos de outras pessoas são vistos em somente leitura."
          },
          {
            "tipo": "lista",
            "items": [
              "Combinar com meu rascunho — A partir do rascunho de outra pessoa, combina as mudanças dele com o seu rascunho (se você não tiver, é criado um). A tela mostra o resultado: N verde é o que o outro lado adiciona, M laranja o que modifica, D vermelho o que exclui; os conflitos têm borda laranja e «!». No painel, toque em um conflito para centralizá-lo e escolha «Ficar com este» no lado que fica. «Aplicar combinação» é habilitado com tudo resolvido; o rascunho de origem é excluído.",
              "Excluir rascunho — Com seu rascunho aberto, no menu «…» do cabeçalho; também pelo menu do rascunho na aba Rascunhos. As mudanças dele são perdidas e a versão publicada não muda.",
              "Trazer mudanças — Se alguém publicou depois que seu rascunho foi criado, uma barra avisa e «Publicar» fica bloqueado até trazer essas mudanças, com a mesma combinação.",
              "Publicar — Abre «Publicar vN» com uma descrição opcional, o aviso de que substitui a versão publicada e, se aplicáveis, os de nós sem conectar e de contas que mudam. As interações em andamento terminam com a versão com que começaram."
            ]
          }
        ]
      },
      {
        "id": "variables",
        "titulo": "Variáveis",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Uma variável guarda um dado enquanto dura a interação. Nascem quando um macroestado as preenche: Capturar guarda o que o cliente escreve ou digita, Consulta HTTP guarda a resposta do serviço e Calcular guarda o resultado de uma expressão."
          },
          {
            "tipo": "p",
            "texto": "O nome usa letras, números e sublinhado, e não começa com um número."
          },
          {
            "tipo": "p",
            "texto": "Para usar uma variável dentro de um texto, uma URL, um cabeçalho ou um corpo, ela é escrita entre chaves duplas: {{ documento }}. Dentro de uma expressão CEL usa-se só o nome: documento."
          },
          {
            "tipo": "p",
            "texto": "O que o cliente captura é sempre texto. Para comparar ou calcular com números é preciso convertê-lo: int(opcao)."
          },
          {
            "tipo": "p",
            "texto": "Os dados do cliente que ligou ou escreveu ficam disponíveis desde o início como variáveis cliente.<campo>, com os mesmos campos da ficha do cliente e dos modelos de mensagens: cliente.nombre, cliente.numero_identificacion, cliente.deuda… Ao escrever «cliente.» em uma mensagem, uma URL, um cabeçalho, um corpo, uma expressão ou o nome de uma variável, aparece a lista de campos; nos textos fica {{ cliente.nombre }} e nas expressões apenas cliente.nombre. Se o cliente não estiver identificado, cada campo vale texto vazio."
          }
        ]
      },
      {
        "id": "cel",
        "titulo": "Fórmulas (expressões CEL)",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Uma expressão é uma fórmula pequena que calcula um valor a partir das variáveis, sem mudar nada por conta própria. É escrita em uma linguagem chamada CEL; não é preciso conhecê-la, com os exemplos desta página dá para os casos mais comuns. É usada em Condição, Por valor (modo Avançado) e Calcular."
          },
          {
            "tipo": "p",
            "texto": "Operadores: + - * / % para contas, == != < <= > >= para comparar, && (e), || (ou) e ! (não). Para escolher um valor conforme uma condição: condicao ? se_sim : se_nao."
          },
          {
            "tipo": "p",
            "texto": "Cuidados que evitam a maioria dos erros:\n• A divisão de inteiros descarta os decimais: 10 / 4 dá 2. Para decimais, use números com ponto: 10.0 / 4.0.\n• Inteiros e decimais não se misturam em uma mesma conta: converta com int() ou double().\n• O que chega de Capturar é texto: int(opcao) antes de comparar com um número.\n• Para juntar textos usa-se +, e os números são convertidos com string().\n• Se o serviço pode não devolver um campo, pergunte antes com has(resposta.body.saldo)."
          },
          {
            "tipo": "p",
            "texto": "Se uma expressão falhar ao ser avaliada, o macroestado sai por Erro."
          },
          {
            "tipo": "sub",
            "texto": "Exemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "Comparar: opcao == \"1\" && tentativas < 3",
              "Converter e operar: int(saldo) - int(pagamento)",
              "Juntar texto: \"Seu saldo é \" + string(total)",
              "Texto: documento.startsWith(\"20\") || documento.size() == 8",
              "Escolher um valor: total > 1000 ? \"alto\" : \"baixo\""
            ]
          }
        ]
      },
      {
        "id": "reproducir",
        "titulo": "Reproduzir",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Reproduz um áudio na chamada. Nas contas de chat, videochamada e webcall chama-se «Enviar mensagem» e envia uma mensagem: texto, botões, uma lista de opções, um carrossel, uma imagem ou um arquivo."
          },
          {
            "tipo": "sub",
            "texto": "Opções"
          },
          {
            "tipo": "lista",
            "items": [
              "O que reproduz — Áudio. Texto para fala (TTS) ainda não está disponível. Em contas de texto é sempre Texto.",
              "Áudio — Envia-se um arquivo, que pode ser ouvido no próprio macroestado.",
              "Pode ser interrompido com uma tecla — Com a opção marcada, uma tecla corta o áudio e o fluxo segue na hora; a tecla é recebida pelo Capturar seguinte. Sem a opção marcada, o áudio é ouvido inteiro.",
              "Tipo de mensagem — Só em contas de texto: Texto, Modelo, Botões, Lista de opções, Carrossel ou Imagem ou arquivo. Cada tipo mostra seus próprios campos.",
              "Responder e-mail — Em contas de e-mail o macroestado responde o e-mail na mesma conversa, a partir da caixa da conta: uma resposta escrita ou um modelo de e-mail, com a assinatura da conta. O assunto é sempre o mesmo do e-mail do cliente, para que a resposta fique na mesma conversa. É enviado uma única vez por conversa e nunca para e-mails automáticos (fora do escritório, devoluções, envios de listas ou em massa, no-reply): nesses casos segue por Próximo sem enviar.",
              "Espera (s) — Com Botões, Lista de opções ou Carrossel: quanto tempo se espera a escolha antes de sair por Sem resposta.",
              "Mensagem — O texto que o cliente recebe. Em Botões e Lista de opções é o texto que acompanha as opções, e em Texto é a mensagem completa. Em Carrossel é a mensagem que acompanha os cartões."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Tipos de mensagem"
          },
          {
            "tipo": "lista",
            "items": [
              "Texto — Uma mensagem de texto.",
              "Botões — Os botões mostrados abaixo da mensagem. Cada um tem um título, que é o que a pessoa lê, e sua própria saída no macroestado. As opções são numeradas (1, 2, 3; no carrossel, cartão.botão: 1.1, 1.2, 2.1) e a saída leva esse número.",
              "Lista de opções — Um menu de opções. Preenche-se o texto do botão que abre a lista e, para cada opção, seu título e, se quiser, uma descrição. Cada opção tem sua própria saída no macroestado.",
              "Carrossel — Cartões que a pessoa percorre deslizando, com uma mensagem que os acompanha. Cada cartão tem uma imagem, um texto opcional e os botões que se quiser, cada um com seu título. Cada botão tem sua própria saída no macroestado, numerada cartão.botão.",
              "Modelo — Um dos modelos ativos do canal chat em Modelos de mensagens: envia-se seu texto e seus arquivos, com os dados do cliente já preenchidos.",
              "Imagem ou arquivo — Escolhe-se se é enviada uma Imagem ou um Arquivo, ele é enviado pelo próprio macroestado e pode-se adicionar um texto que o acompanhe. É usado, por exemplo, para fechar um caminho de autoatendimento com uma imagem de instruções ou um documento com os passos a seguir.",
              "Imagens aceitas — JPG, JPEG e PNG.",
              "Arquivos aceitos — PDF, DOC, DOCX, XLS, XLSX e TXT."
            ]
          },
          {
            "tipo": "p",
            "texto": "Com Botões, Lista de opções ou Carrossel o macroestado espera que a pessoa escolha, e o fluxo segue pela saída da opção que ela tocou: conecta-se cada saída ao passo correspondente, sem precisar de uma Condição nem de um Por valor. Cada mensagem chega como dados e quem integra a comunicação com o SDK do Atlas decide como mostrá-la."
          },
          {
            "tipo": "sub",
            "texto": "Saídas"
          },
          {
            "tipo": "lista",
            "items": [
              "Próximo — O áudio terminou ou foi interrompido, ou a mensagem foi enviada (Texto, Modelo, Imagem ou arquivo e Responder e-mail).",
              "Uma saída por opção — Com Botões, Lista de opções ou Carrossel: o fluxo segue pela saída do que a pessoa escolheu.",
              "Outra resposta — Com Botões, Lista de opções ou Carrossel: a pessoa escreveu em vez de escolher.",
              "Sem resposta — Com Botões, Lista de opções ou Carrossel: a espera passou sem que a pessoa escolhesse nem escrevesse.",
              "Erro — Não foi possível reproduzir ou enviar."
            ]
          }
        ]
      },
      {
        "id": "capturar",
        "titulo": "Capturar dígitos e Capturar texto",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Espera um dado do cliente e o guarda em uma variável. Na telefonia captura dígitos do teclado; em chat, videochamada e webcall captura a próxima mensagem de texto."
          },
          {
            "tipo": "sub",
            "texto": "Opções"
          },
          {
            "tipo": "lista",
            "items": [
              "Salvar na variável — Onde o dado fica.",
              "Dígitos mínimos — De 1 a 20. Só na telefonia.",
              "Tecla de fim — Nenhuma, # ou *. Com tecla de fim, a captura termina ao digitá-la (se já chegou ao mínimo); sem ela, ao chegar ao mínimo.",
              "Espera (s) — Telefonia: o silêncio máximo. Texto: quanto tempo se espera a mensagem.",
              "Tentativas — Quantas vezes a captura se repete antes de sair por Sem resposta."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Saídas"
          },
          {
            "tipo": "lista",
            "items": [
              "Completo — Já há dado.",
              "Sem resposta — A espera e as tentativas se esgotaram.",
              "Erro — Não foi possível capturar."
            ]
          }
        ]
      },
      {
        "id": "condicion",
        "titulo": "Condição",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Segue por Sim ou por Não conforme uma condição se cumpra. No modo Simples escolhem-se uma variável, um operador e um valor. No modo Avançado (CEL) escreve-se uma expressão que dá verdadeiro ou falso."
          },
          {
            "tipo": "sub",
            "texto": "Opções"
          },
          {
            "tipo": "lista",
            "items": [
              "Simples — Variável, operador (==, !=, >, <, >=, <= ou contém) e valor.",
              "Avançado (CEL) — Uma expressão que dá verdadeiro ou falso. Ver Fórmulas (expressões CEL)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Saídas"
          },
          {
            "tipo": "lista",
            "items": [
              "Sim — A condição se cumpre.",
              "Não — Não se cumpre."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "opcao == \"1\" && tentativas < 3",
              "resposta.status == 200 && resposta.body.saldo > 0"
            ]
          }
        ]
      },
      {
        "id": "segun-valor",
        "titulo": "Por valor",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Segue por uma saída diferente conforme o valor de uma variável, com uma saída para cada opção e mais uma para qualquer outro valor. Remover uma opção também remove sua conexão e não move as demais. No modo Avançado (CEL), o que se compara com as opções é o resultado de uma expressão."
          },
          {
            "tipo": "sub",
            "texto": "Opções"
          },
          {
            "tipo": "lista",
            "items": [
              "Opções — Cada uma com seu valor; cada uma tem sua saída."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Saídas"
          },
          {
            "tipo": "lista",
            "items": [
              "Outro valor — Quando nenhuma opção coincide."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "int(opcao) % 3"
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
            "texto": "Pede um dado a outro sistema da sua empresa (por exemplo, onde você guarda os saldos dos seus clientes) e guarda a resposta em uma variável. Serve para trazer um dado do cliente (um saldo, um estado) ou para avisar algo a esse sistema. «HTTP» é a forma padrão com que os sistemas pedem dados entre si; quem cuida dos seus sistemas passa para você o endereço e os dados que é preciso enviar. Funciona igual em todos os canais."
          },
          {
            "tipo": "p",
            "texto": "A resposta fica na variável como um par: status (o código da resposta) e body (o conteúdo da resposta, já organizado em campos quando o sistema o envia assim). É lida com um ponto: resposta.status, resposta.body.saldo."
          },
          {
            "tipo": "p",
            "texto": "Não tenta de novo: o que acontece quando falha é decidido por quem monta o fluxo, conectando Erro e Sem resposta."
          },
          {
            "tipo": "p",
            "texto": "Testar a consulta — Com o botão de reproduzir do cabeçalho do nó você abre um painel para testar a consulta antes de publicar o fluxo. Você preenche um valor de teste para cada variável, vê como a consulta fica com esses valores e, ao enviá-la, vê qual resposta chegou, por qual saída o fluxo seguiria e o conteúdo da resposta. Tocando em um campo da resposta, seu nome é copiado, pronto para usar em Condição, Por valor ou Calcular. Atenção: o teste vai ao serviço real, então com POST, PUT, PATCH ou DELETE ele pede confirmação antes. Só é possível consultar endereços https da internet, não endereços internos da sua rede. Os valores de teste não são salvos no fluxo."
          },
          {
            "tipo": "sub",
            "texto": "Opções"
          },
          {
            "tipo": "lista",
            "items": [
              "Método — GET, POST, PUT, PATCH ou DELETE.",
              "URL — O endereço do sistema ao qual o dado é pedido. Aceita variáveis: https://api.cliente.com/saldo/{{ documento }}.",
              "Cabeçalhos — Pares de nome e valor. O valor aceita variáveis.",
              "Corpo (JSON) — Os dados que você manda ao outro sistema, escritos em formato JSON. Só com POST, PUT e PATCH. Aceita variáveis.",
              "Guardar resposta em — A variável onde a resposta fica.",
              "Espera (s) — De 1 a 30. Por padrão, 5."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Saídas"
          },
          {
            "tipo": "lista",
            "items": [
              "Sucesso — O sistema respondeu que tudo deu certo (um código 2xx).",
              "Erro — Respondeu com outro código ou não foi possível conectar. Com outro código, a resposta fica na variável mesmo assim.",
              "Sem resposta — A espera venceu."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "GET  https://api.cliente.com/saldo/{{ documento }}  →  variável: resposta",
              "Depois, em uma Condição: resposta.status == 200 && resposta.body.saldo > 0"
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
            "texto": "Guarda em variáveis o resultado de fórmulas (expressões CEL). Serve para somar, subtrair, montar um texto ou trabalhar com datas a partir do que o fluxo já sabe."
          },
          {
            "tipo": "p",
            "texto": "Cada cálculo tem uma variável de destino e uma expressão. São avaliados em ordem: cada um vê o resultado dos anteriores. Se a variável já existe, é sobrescrita."
          },
          {
            "tipo": "p",
            "texto": "Se uma expressão falhar (por exemplo, um texto que não é um número), o macroestado sai por Erro e os cálculos anteriores são mantidos."
          },
          {
            "tipo": "sub",
            "texto": "Opções"
          },
          {
            "tipo": "lista",
            "items": [
              "Variável — Onde o resultado é guardado.",
              "Expressão — Uma expressão CEL sobre as variáveis do fluxo. Ver Fórmulas (expressões CEL)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Saídas"
          },
          {
            "tipo": "lista",
            "items": [
              "Próximo — Todos os cálculos foram feitos.",
              "Erro — Uma expressão não pôde ser avaliada."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemplos"
          },
          {
            "tipo": "codigo",
            "items": [
              "total = int(saldo) - int(pagamento)",
              "mensagem = \"Seu saldo é \" + string(total)",
              "parcela = double(total) / 3.0"
            ]
          }
        ]
      },
      {
        "id": "derivacion",
        "titulo": "Transferência",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Tira a interação do fluxo. Os destinos oferecidos dependem do canal do fluxo; «Campanha» vem selecionado."
          },
          {
            "tipo": "lista",
            "items": [
              "Telefonia SIP — Campanha e Número externo.",
              "Email — Campanha e Caixa externa.",
              "Chat, Videochamada e Webcall — Só campanha: o nó não mostra o seletor."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Campanha"
          },
          {
            "tipo": "p",
            "texto": "Envia a interação para uma campanha para um agente atender. É o fim do fluxo."
          },
          {
            "tipo": "lista",
            "items": [
              "Campanha — Escolhida entre suas campanhas.",
              "Fora do horário — Se a campanha está fechada ou é feriado, a interação não é encaminhada e segue por esta saída, por exemplo para outra campanha de plantão. Sem conectar, nenhum desvio é aplicado."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Número externo (Telefonia SIP)"
          },
          {
            "tipo": "p",
            "texto": "Com «Esperar que atenda» ligado (vem assim), liga para o número, espera que atenda e deixa o cliente falando com esse número. O Atlas sai da chamada: nenhum agente fica responsável e a chamada termina quando qualquer um desliga. A chamada sai pela conta da interação: o destino vê o número que essa conta mostra."
          },
          {
            "tipo": "lista",
            "items": [
              "Número — Somente dígitos, com + opcional, ou uma variável (por exemplo, um número devolvido por uma Consulta HTTP).",
              "Espera (s) — Quanto se espera que atenda, de 5 a 120. 30 por padrão.",
              "SIP headers — Ver abaixo.",
              "Não atende — Não atendeu no tempo, deu ocupado ou rejeitou. O cliente segue no fluxo.",
              "Erro — Não foi possível ligar (número inválido, conta sem linha, falha da operadora)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Caixa externa (Email)"
          },
          {
            "tipo": "p",
            "texto": "Reencaminha o e-mail recebido, com seus anexos, para a caixa. A interação termina; a resposta dessa caixa não volta ao cliente."
          },
          {
            "tipo": "lista",
            "items": [
              "Caixa de e-mail — Um endereço de e-mail ou uma variável."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Número externo sem esperar (transferência cega)"
          },
          {
            "tipo": "p",
            "texto": "Com «Esperar que atenda» desligado, transfere a chamada sem esperar: a operadora faz a nova chamada e o Atlas sai assim que ela aceita. Se depois ninguém atender, o Atlas não fica sabendo."
          },
          {
            "tipo": "lista",
            "items": [
              "Número e SIP headers — Igual a acima; não há Espera nem Não atende.",
              "Erro — A operadora rejeitou a transferência. O cliente segue no fluxo."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Sem esperar, a transferência precisa de uma operadora que aceite transferências SIP (REFER). Se não aceitar, sai sempre por Erro."
          },
          {
            "tipo": "sub",
            "texto": "SIP headers"
          },
          {
            "tipo": "p",
            "texto": "Um objeto JSON com os cabeçalhos que o destino recebe. Os valores aceitam variáveis. Abaixo do campo aparece como ficam."
          },
          {
            "tipo": "codigo",
            "items": [
              "{",
              "  \"X-Atlas-Documento\": \"{{cliente.documento}}\",",
              "  \"X-Atlas-Motivo\": \"reclamo\"",
              "}"
            ]
          },
          {
            "tipo": "lista",
            "items": [
              "Nome — Começa com X- e tem só letras, números e hífens.",
              "Valor — Texto de até 256 caracteres, sem quebras de linha.",
              "Quantidade — Até 10."
            ]
          },
          {
            "tipo": "p",
            "texto": "Esperando que atenda, vão no INVITE para o número. Sem esperar, vão no REFER e dentro do destino da transferência (Refer-To), para que a operadora os coloque na nova chamada; se chegam depende da operadora. O Atlas sempre soma X-Atlas-Interaction com o id da interação."
          }
        ]
      }
    ]
  },
  "ca": {
    "titulo": "Fluxos",
    "resumen": "Com es munta un flux, com es publica i es prepara amb esborranys, què fa cada macroestat, com es fan servir les variables i com s'escriuen expressions.",
    "secciones": [
      {
        "id": "como-se-arma",
        "titulo": "Com es munta un flux",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Un flux decideix com s'atén cada interacció dels comptes que el fan servir. Comença a «Inici de la interacció» i va de macroestat en macroestat fins que acaba, normalment en una «Transferència»."
          },
          {
            "tipo": "p",
            "texto": "Cada macroestat té sortides amb nom (per exemple Èxit i Error). Cada sortida va a una sola destinació: per obrir camins es fan servir Condició i Segons el valor. Una sortida sense connectar talla aquest camí."
          },
          {
            "tipo": "p",
            "texto": "El botó d'informació de cada macroestat obre la seva secció d'aquesta pàgina."
          },
          {
            "tipo": "p",
            "texto": "Un esborrany es pot publicar mig connectat. En publicar, si hi ha nodes amb una sortida sense connectar o als quals no arriba cap connexió, l'Olimpo avisa i els marca amb la vora vermella: pots revisar-los o publicar igualment i acabar després. Mentrestant, una interacció que arribi a una sortida sense connectar s'acaba allà. Els errors sí que bloquegen (transferència sense destinació, missatge sense text, opció sense títol, variable no vàlida): el diàleg de publicar els llista, marca aquests nodes i no deixa publicar fins que es corregeixin."
          }
        ]
      },
      {
        "id": "catalogo",
        "titulo": "El catàleg de fluxos",
        "bloques": [
          {
            "tipo": "p",
            "texto": "«Fluxos», al menú lateral, llista els fluxos de la teva empresa. Un flux existeix tot sol, sense comptes: cada compte en tria un de publicat del seu canal, i un mateix flux pot ser a diversos comptes."
          },
          {
            "tipo": "lista",
            "items": [
              "Nom — Únic a l'empresa. Es valida en crear, canviar el nom i duplicar.",
              "Canal — Telefonia SIP, Xat, Videotrucada o Webcall. Es tria en crear i no es canvia: els macroestats s'hi adapten (als canals de text, «Reprodueix» envia missatges).",
              "Estat — «Publicat vN» o «Sense publicar».",
              "Comptes que l'utilitzen — Els comptes assignats; amb més de dos, la resta es veu en tocar «+N».",
              "Última publicació i Creat per — Quan i qui va publicar la versió vigent, i qui va crear el flux."
            ]
          },
          {
            "tipo": "p",
            "texto": "Filtres per canal i per compte. Tocar la fila obre el flux. Accions de cada fila: «Obrir», «Duplica» (la còpia comença amb la versió publicada, sense historial, esborranys ni comptes) i «Elimina»."
          },
          {
            "tipo": "nota",
            "texto": "Un flux assignat a comptes no es pot eliminar: l'Olimpo diu a quants i a quins comptes està assignat. Primer cal assignar-los un altre flux."
          }
        ]
      },
      {
        "id": "versiones",
        "titulo": "L'espai de treball",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Obrir un flux mostra el llenç al centre, una capçalera i un panell a la dreta. La capçalera té el nom (amb el llapis per canviar-lo), el canal, l'estat, què estàs veient («El teu esborrany · Desat 14:32», «Esborrany de <usuario> · només lectura» o «vN · només lectura»), «Historial» (mostra o amaga el panell), «Publicar» i «…» amb «Duplicar flux» i «Eliminar flux»."
          },
          {
            "tipo": "p",
            "texto": "S'obre la versió publicada en només lectura. «Editar» obre el teu últim esborrany o, si no en tens, en crea un a partir de la publicada, i el panell passa a Esborranys. Un flux sense versió publicada obre el teu últim esborrany."
          },
          {
            "tipo": "lista",
            "items": [
              "Versions — Les últimes 10 publicades, la més nova a dalt, amb qui i quan. Tocar-ne una la mostra al llenç en només lectura; la barra de dalt ofereix «Restaurar aquesta versió», «Restaurar en un esborrany» i «Tornar al meu esborrany» (o «Sortir»). El menú de cada versió té les mateixes dues maneres de restaurar i «Duplicar com a flux nou». «Restaurar aquesta versió» la torna a posar a atendre sense passar per un esborrany; a la llista es veu amb el seu número i un asterisc (v2*).",
              "Esborranys — «Nou esborrany» i la llista, els teus primer, amb de quina versió surten i l'última edició. Els teus es reanomenen o s'eliminen des del seu menú.",
              "Comptes — Els comptes que fan servir el flux. Publicar canvia el que atenen tots."
            ]
          }
        ]
      },
      {
        "id": "borradores",
        "titulo": "Esborranys, combinació i publicar",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Tot esborrany surt de la versió publicada. Nom automàtic «Esborrany de <usuario> · <dd/mm hh:mm>». Es desa sol mentre edites. Els esborranys d'altres persones es veuen en només lectura."
          },
          {
            "tipo": "lista",
            "items": [
              "Combinar amb el meu esborrany — Des de l'esborrany d'una altra persona, combina els seus canvis amb el teu esborrany (si no en tens, se'n crea un). El llenç mostra el resultat: N verd és el que afegeix l'altre costat, M taronja el que modifica, D vermell el que esborra; els conflictes porten la vora taronja i «!». Al panell, toca un conflicte per centrar-lo i tria «Quedar-me aquest» al costat que queda. «Aplicar la combinació» s'habilita amb tot resolt; l'esborrany d'origen s'esborra.",
              "Eliminar esborrany — Amb el teu esborrany obert, al menú «…» de la capçalera; també des del menú de l'esborrany a la pestanya Esborranys. Se'n perden els canvis i la versió publicada no canvia.",
              "Portar canvis — Si algú ha publicat després que sortís el teu esborrany, una barra ho avisa i «Publicar» queda bloquejat fins que portis aquests canvis, amb la mateixa combinació.",
              "Publicar — Obre «Publicar vN» amb una descripció opcional, l'avís que substitueix la versió publicada i, si escau, els de nodes sense connectar i de comptes que canvien. Les interaccions en curs acaben amb la versió amb què van començar."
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
            "texto": "Una variable guarda una dada mentre dura la interacció. Neixen quan un macroestat les omple: Captura desa el que escriu o marca el client, Consulta HTTP desa la resposta del servei i Calcular desa el resultat d'una expressió."
          },
          {
            "tipo": "p",
            "texto": "El nom fa servir lletres, números i guió baix, i no comença amb un número."
          },
          {
            "tipo": "p",
            "texto": "Per fer servir una variable dins d'un text, una URL, una capçalera o un cos s'escriu entre claus dobles: {{ document }}. Dins d'una expressió CEL es fa servir només el nom: document."
          },
          {
            "tipo": "p",
            "texto": "El que captura el client sempre és text. Per comparar o calcular amb números cal convertir-ho: int(opcio)."
          },
          {
            "tipo": "p",
            "texto": "Les dades del client que ha trucat o escrit estan disponibles des de l'inici com a variables cliente.<camp>, amb els mateixos camps que la fitxa del client i que les plantilles de missatges: cliente.nombre, cliente.numero_identificacion, cliente.deuda… En escriure «cliente.» en un missatge, una URL, una capçalera, un cos, una expressió o el nom d'una variable es desplega la llista de camps; als textos queda {{ cliente.nombre }} i a les expressions cliente.nombre tal qual. Si el client no està identificat, cada camp val text buit."
          }
        ]
      },
      {
        "id": "cel",
        "titulo": "Fórmules (expressions CEL)",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Una expressió és una fórmula petita que calcula un valor a partir de les variables, sense canviar res pel seu compte. S'escriu en un llenguatge anomenat CEL; no cal conèixer-lo, amb els exemples d'aquesta pàgina n'hi ha prou per als casos més comuns. Es fa servir a Condició, Segons el valor (mode Avançat) i Calcular."
          },
          {
            "tipo": "p",
            "texto": "Operadors: + - * / % per als càlculs, == != < <= > >= per comparar, && (i), || (o) i ! (no). Per triar un valor segons una condició: condicio ? si_si : si_no."
          },
          {
            "tipo": "p",
            "texto": "Precaucions que eviten la majoria dels errors:\n• La divisió d'enters descarta els decimals: 10 / 4 dona 2. Per tenir decimals, fes servir números amb punt: 10.0 / 4.0.\n• No es barregen enters i decimals en un mateix càlcul: converteix amb int() o double().\n• El que arriba de Captura és text: int(opcio) abans de comparar amb un número.\n• Per unir textos es fa servir +, i els números es converteixen amb string().\n• Si el servei pot no retornar un camp, comprova-ho abans amb has(resposta.body.saldo)."
          },
          {
            "tipo": "p",
            "texto": "Si una expressió falla en avaluar-se, el macroestat surt per Error."
          },
          {
            "tipo": "sub",
            "texto": "Exemples"
          },
          {
            "tipo": "codigo",
            "items": [
              "Comparar: opcio == \"1\" && intents < 3",
              "Convertir i operar: int(saldo) - int(pagament)",
              "Unir text: \"El teu saldo és \" + string(total)",
              "Text: document.startsWith(\"20\") || document.size() == 8",
              "Triar un valor: total > 1000 ? \"alt\" : \"baix\""
            ]
          }
        ]
      },
      {
        "id": "reproducir",
        "titulo": "Reprodueix",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Reprodueix un àudio a la trucada. Als comptes de xat, videotrucada i webcall es diu «Envia missatge» i envia un missatge: text, botons, una llista d'opcions, un carrusel, una imatge o un fitxer."
          },
          {
            "tipo": "sub",
            "texto": "Opcions"
          },
          {
            "tipo": "lista",
            "items": [
              "Què reprodueix — Àudio. Text a veu (TTS) encara no està disponible. Als comptes de text sempre és Text.",
              "Àudio — Es puja un fitxer i es pot escoltar des del macroestat.",
              "Es pot interrompre prement una tecla — Amb la casella marcada, una tecla talla l'àudio i el flux continua a l'instant; la tecla la rep el Captura següent. Sense la casella marcada, l'àudio s'escolta sencer.",
              "Tipus de missatge — Només als comptes de text: Text, Plantilla, Botons, Llista d'opcions, Carrusel o Imatge o fitxer. Cada tipus mostra els seus propis camps.",
              "Respon el correu — Als comptes de correu el macroestat respon el correu al mateix fil, des de la bústia del compte: una resposta escrita o una plantilla de correu, amb la signatura del compte. L'assumpte és sempre el mateix del correu del client, perquè la resposta quedi a la mateixa conversa. S'envia una sola vegada per fil i mai a correus automàtics (fora de l'oficina, rebots, enviaments de llistes o massius, no-reply): en aquests casos continua per Següent sense enviar.",
              "Espera (s) — Amb Botons, Llista d'opcions o Carrusel: quant s'espera l'elecció abans de sortir per Sense resposta.",
              "Missatge — El text que rep el client. A Botons i Llista d'opcions és el text que acompanya les opcions, i a Text és el missatge complet. A Carrusel és el missatge que acompanya les targetes."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Tipus de missatge"
          },
          {
            "tipo": "lista",
            "items": [
              "Text — Un missatge de text.",
              "Botons — Els botons que es mostren sota el missatge. Cadascun té un títol, que és el que llegeix la persona, i la seva pròpia sortida al macroestat. Les opcions es numeren (1, 2, 3; al carrusel, targeta.botó: 1.1, 1.2, 2.1) i la sortida porta aquest número.",
              "Llista d'opcions — Un menú d'opcions. S'omple el text del botó que obre la llista i, per a cada opció, el seu títol i, si es vol, una descripció. Cada opció té la seva pròpia sortida al macroestat.",
              "Carrusel — Targetes que la persona recorre lliscant, amb un missatge que les acompanya. Cada targeta té una imatge, un text opcional i els botons que es vulgui, cadascun amb el seu títol. Cada botó té la seva pròpia sortida al macroestat, numerada targeta.botó.",
              "Plantilla — Una de les plantilles actives del canal xat de Plantilles de missatges: s'envien el seu text i els seus fitxers, amb les dades del client ja completades.",
              "Imatge o fitxer — Es tria si s'envia una Imatge o un Fitxer, es puja des del macroestat i s'hi pot afegir un text que l'acompanyi. Es fa servir, per exemple, per tancar un camí d'autogestió amb una imatge d'instruccions o un document amb els passos a seguir.",
              "Imatges admeses — JPG, JPEG i PNG.",
              "Fitxers admesos — PDF, DOC, DOCX, XLS, XLSX i TXT."
            ]
          },
          {
            "tipo": "p",
            "texto": "Amb Botons, Llista d'opcions o Carrusel el macroestat espera que la persona triï, i el flux continua per la sortida de l'opció que ha tocat: es connecta cada sortida al pas que correspon, sense necessitar una Condició ni un Segons el valor. Cada missatge arriba com a dades i qui integra la comunicació amb l'SDK d'Atlas decideix com mostrar-lo."
          },
          {
            "tipo": "sub",
            "texto": "Sortides"
          },
          {
            "tipo": "lista",
            "items": [
              "Següent — L'àudio ha acabat o s'ha interromput, o el missatge s'ha enviat (Text, Plantilla, Imatge o fitxer i Respon el correu).",
              "Una sortida per opció — Amb Botons, Llista d'opcions o Carrusel: el flux continua per la sortida del que ha triat la persona.",
              "Una altra resposta — Amb Botons, Llista d'opcions o Carrusel: la persona ha escrit en lloc de triar.",
              "Sense resposta — Amb Botons, Llista d'opcions o Carrusel: ha passat l'espera sense que la persona triés ni escrivís.",
              "Error — No s'ha pogut reproduir o enviar."
            ]
          }
        ]
      },
      {
        "id": "capturar",
        "titulo": "Captura dígits i Captura text",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Espera una dada del client i la desa en una variable. En telefonia captura dígits del teclat; en xat, videotrucada i webcall captura el missatge de text següent."
          },
          {
            "tipo": "sub",
            "texto": "Opcions"
          },
          {
            "tipo": "lista",
            "items": [
              "Desa a la variable — On queda la dada.",
              "Dígits mínims — De 1 a 20. Només en telefonia.",
              "Tecla de final — Cap, # o *. Amb tecla de final, la captura acaba en prémer-la (si ja ha arribat al mínim); sense, en arribar al mínim.",
              "Espera (s) — Telefonia: el silenci màxim. Text: quant s'espera el missatge.",
              "Reintents — Quantes vegades es repeteix la captura abans de sortir per Sense resposta."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Sortides"
          },
          {
            "tipo": "lista",
            "items": [
              "Complet — Ja hi ha dada.",
              "Sense resposta — S'han esgotat l'espera i els reintents.",
              "Error — No s'ha pogut capturar."
            ]
          }
        ]
      },
      {
        "id": "condicion",
        "titulo": "Condició",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Continua per Sí o per No segons si es compleix una condició. En mode Simple es tria una variable, un operador i un valor. En mode Avançat (CEL) s'escriu una expressió que dona cert o fals."
          },
          {
            "tipo": "sub",
            "texto": "Opcions"
          },
          {
            "tipo": "lista",
            "items": [
              "Simple — Variable, operador (==, !=, >, <, >=, <= o conté) i valor.",
              "Avançat (CEL) — Una expressió que dona cert o fals. Vegeu Fórmules (expressions CEL)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Sortides"
          },
          {
            "tipo": "lista",
            "items": [
              "Sí — La condició es compleix.",
              "No — No es compleix."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemples"
          },
          {
            "tipo": "codigo",
            "items": [
              "opcio == \"1\" && intents < 3",
              "resposta.status == 200 && resposta.body.saldo > 0"
            ]
          }
        ]
      },
      {
        "id": "segun-valor",
        "titulo": "Segons el valor",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Continua per una sortida diferent segons el valor d'una variable, amb una sortida per a cada opció i una més per a qualsevol altre valor. Treure una opció també en treu la connexió i no mou les altres. En mode Avançat (CEL), el que es compara amb les opcions és el resultat d'una expressió."
          },
          {
            "tipo": "sub",
            "texto": "Opcions"
          },
          {
            "tipo": "lista",
            "items": [
              "Opcions — Cadascuna amb el seu valor; cadascuna té la seva sortida."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Sortides"
          },
          {
            "tipo": "lista",
            "items": [
              "Un altre valor — Quan no coincideix cap opció."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemples"
          },
          {
            "tipo": "codigo",
            "items": [
              "int(opcio) % 3"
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
            "texto": "Demana una dada a un altre sistema de la teva empresa (per exemple, on guardes els saldos dels teus clients) i desa la resposta en una variable. Serveix per portar una dada del client (un saldo, un estat) o per avisar d'alguna cosa aquest sistema. «HTTP» és la manera estàndard amb què els sistemes es demanen dades entre ells; qui s'encarrega dels teus sistemes et passa l'adreça i les dades que cal enviar. Funciona igual a tots els canals."
          },
          {
            "tipo": "p",
            "texto": "La resposta queda a la variable com un parell: status (el codi de la resposta) i body (el contingut de la resposta, ja ordenat en camps quan el sistema l'envia així). Es llegeix amb un punt: resposta.status, resposta.body.saldo."
          },
          {
            "tipo": "p",
            "texto": "No reintenta: el que passa quan falla ho decideix qui munta el flux, connectant Error i Sense resposta."
          },
          {
            "tipo": "p",
            "texto": "Provar la consulta — Amb el botó de reproduir de la capçalera del node obres un panell per provar la consulta abans de publicar el flux. Omples un valor de prova per a cada variable, veus com queda la consulta amb aquests valors i, en enviar-la, veus quina resposta ha arribat, per quina sortida continuaria el flux i el contingut de la resposta. Tocant un camp de la resposta se'n copia el nom, a punt per fer-lo servir a Condició, Segons el valor o Calcular. Compte: la prova va al servei real, així que amb POST, PUT, PATCH o DELETE et demana confirmació abans. Només es poden consultar adreces https d'internet, no adreces internes de la teva xarxa. Els valors de prova no es desen al flux."
          },
          {
            "tipo": "sub",
            "texto": "Opcions"
          },
          {
            "tipo": "lista",
            "items": [
              "Mètode — GET, POST, PUT, PATCH o DELETE.",
              "URL — L'adreça del sistema al qual es demana la dada. Admet variables: https://api.client.com/saldo/{{ document }}.",
              "Capçaleres — Parells de nom i valor. El valor admet variables.",
              "Cos (JSON) — Les dades que envies a l'altre sistema, escrites en format JSON. Només amb POST, PUT i PATCH. Admet variables.",
              "Desa la resposta a — La variable on queda la resposta.",
              "Espera (s) — De 1 a 30. Per defecte, 5."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Sortides"
          },
          {
            "tipo": "lista",
            "items": [
              "Èxit — El sistema ha respost que tot ha anat bé (un codi 2xx).",
              "Error — Ha respost amb un altre codi o no s'hi ha pogut connectar. Amb un altre codi, la resposta igualment queda a la variable.",
              "Sense resposta — S'ha esgotat l'espera."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemples"
          },
          {
            "tipo": "codigo",
            "items": [
              "GET  https://api.client.com/saldo/{{ document }}  →  variable: resposta",
              "Després, en una Condició: resposta.status == 200 && resposta.body.saldo > 0"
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
            "texto": "Desa en variables el resultat de fórmules (expressions CEL). Serveix per sumar, restar, muntar un text o treballar amb dates a partir del que el flux ja sap."
          },
          {
            "tipo": "p",
            "texto": "Cada càlcul té una variable de destinació i una expressió. S'avaluen en ordre: cadascun veu el resultat dels anteriors. Si la variable ja existeix, se sobreescriu."
          },
          {
            "tipo": "p",
            "texto": "Si una expressió falla (per exemple, un text que no és un número), el macroestat surt per Error i els càlculs anteriors es conserven."
          },
          {
            "tipo": "sub",
            "texto": "Opcions"
          },
          {
            "tipo": "lista",
            "items": [
              "Variable — On es desa el resultat.",
              "Expressió — Una expressió CEL sobre les variables del flux. Vegeu Fórmules (expressions CEL)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Sortides"
          },
          {
            "tipo": "lista",
            "items": [
              "Següent — S'han fet tots els càlculs.",
              "Error — Una expressió no s'ha pogut avaluar."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Exemples"
          },
          {
            "tipo": "codigo",
            "items": [
              "total = int(saldo) - int(pagament)",
              "missatge = \"El teu saldo és \" + string(total)",
              "quota = double(total) / 3.0"
            ]
          }
        ]
      },
      {
        "id": "derivacion",
        "titulo": "Transferència",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Treu la interacció del flux. Les destinacions que ofereix depenen del canal del flux; «Campanya» ve triada."
          },
          {
            "tipo": "lista",
            "items": [
              "Telefonia SIP — Campanya i Número extern.",
              "Email — Campanya i Bústia externa.",
              "Xat, Videotrucada i Webcall — Només campanya: el node no mostra el selector."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Campanya"
          },
          {
            "tipo": "p",
            "texto": "Envia la interacció a una campanya perquè l'atengui un agent. És el final del flux."
          },
          {
            "tipo": "lista",
            "items": [
              "Campanya — Es tria entre les teves campanyes.",
              "Fora d'horari — Si la campanya és tancada o és festiu, la interacció no es deriva i segueix per aquesta sortida, per exemple cap a una altra campanya de guàrdia. Sense connectar, no s'aplica cap desviament."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Número extern (Telefonia SIP)"
          },
          {
            "tipo": "p",
            "texto": "Amb «Esperar que respongui» activat (ve així), truca al número, espera que respongui i deixa el client parlant amb aquest número. L'Atlas surt de la trucada: no queda cap agent al càrrec i la trucada s'acaba quan penja qualsevol dels dos. La trucada surt pel compte de la interacció: la destinació veu el número que mostra aquest compte."
          },
          {
            "tipo": "lista",
            "items": [
              "Número — Només dígits, amb + opcional, o una variable (per exemple, un número que ha retornat una Consulta HTTP).",
              "Espera (s) — Quant s'espera que respongui, de 5 a 120. 30 per defecte.",
              "SIP headers — Vegeu més avall.",
              "No respon — No ha respost a temps, comunicava o ha rebutjat. El client segueix al flux.",
              "Error — No s'ha pogut trucar (número no vàlid, compte sense línia, error de l'operador)."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Bústia externa (Email)"
          },
          {
            "tipo": "p",
            "texto": "Reenvia el correu rebut, amb els adjunts, a la bústia. La interacció s'acaba; la resposta d'aquesta bústia no torna al client."
          },
          {
            "tipo": "lista",
            "items": [
              "Bústia — Una adreça de correu o una variable."
            ]
          },
          {
            "tipo": "sub",
            "texto": "Número extern sense esperar (transferència cega)"
          },
          {
            "tipo": "p",
            "texto": "Amb «Esperar que respongui» desactivat, transfereix la trucada sense esperar: l'operador fa la trucada nova i l'Atlas surt tan bon punt l'accepta. Si després no responen, l'Atlas no se n'assabenta."
          },
          {
            "tipo": "lista",
            "items": [
              "Número i SIP headers — Igual que a dalt; no hi ha Espera ni No respon.",
              "Error — L'operador ha rebutjat la transferència. El client segueix al flux."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Sense esperar, la transferència necessita un operador que accepti transferències SIP (REFER). Si no les accepta, surt sempre per Error."
          },
          {
            "tipo": "sub",
            "texto": "SIP headers"
          },
          {
            "tipo": "p",
            "texto": "Un objecte JSON amb les capçaleres que rep la destinació. Els valors admeten variables. A sota del camp es veu com queden."
          },
          {
            "tipo": "codigo",
            "items": [
              "{",
              "  \"X-Atlas-Documento\": \"{{cliente.documento}}\",",
              "  \"X-Atlas-Motivo\": \"reclamo\"",
              "}"
            ]
          },
          {
            "tipo": "lista",
            "items": [
              "Nom — Comença amb X- i només té lletres, números i guions.",
              "Valor — Text de fins a 256 caràcters, sense salts de línia.",
              "Quantitat — Fins a 10."
            ]
          },
          {
            "tipo": "p",
            "texto": "Esperant que respongui, van a l'INVITE al número. Sense esperar, van al REFER i dins de la destinació de la transferència (Refer-To), perquè l'operador les posi a la trucada nova; que arribin depèn de l'operador. L'Atlas hi afegeix sempre X-Atlas-Interaction amb l'id de la interacció."
          }
        ]
      }
    ]
  }
};
