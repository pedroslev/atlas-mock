import type { ContenidoPagina } from "@/lib/docs/tipos";

// Clasificaciones: grupos, catálogo y clasificaciones de sistema.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Clasificaciones",
    resumen:
      "Cómo definir con qué resultado se cierra cada gestión, agruparlos para asignarlos a proyectos y campañas, y qué efecto tiene cada uno sobre el contacto.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una clasificación",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una clasificación es el resultado con el que se cierra una gestión: «Compromiso de pago», «Resuelto en el momento», «Rechaza contacto». Sirve para medir qué pasó con cada contacto y, por su «Efecto sobre el contacto», para decidir si se lo vuelve a buscar.",
          },
          {
            tipo: "p",
            texto:
              "Las clasificaciones se crean una sola vez en el «Catálogo» y se reutilizan: una misma clasificación puede estar en varios grupos. Un grupo es el conjunto de clasificaciones que ofrecés para trabajar; el grupo es lo que se asigna a un proyecto o a una campaña.",
          },
          {
            tipo: "p",
            texto:
              "Se relaciona con: «Proyectos» y «Campañas», donde se elige el «Grupo de clasificaciones» (la campaña puede heredarlo del proyecto), y con la estrategia de salida de cada campaña, que define cuándo y por qué canal se sigue según el efecto.",
          },
          {
            tipo: "p",
            texto:
              "La pantalla tiene tres solapas: «Grupos», «Catálogo» y «De sistema».",
          },
        ],
      },
      {
        id: "listado",
        titulo: "Los listados",
        bloques: [
          { tipo: "sub", texto: "Solapa «Grupos»" },
          {
            tipo: "lista",
            items: [
              "Grupo — Nombre del grupo. Al hacer click se abre su edición.",
              "Clasificaciones — Cuántas clasificaciones tiene el grupo.",
            ],
          },
          { tipo: "sub", texto: "Solapa «Catálogo»" },
          {
            tipo: "lista",
            items: [
              "Clasificación — Nombre. Las que tienen padre se muestran con una flecha «↳» adelante.",
              "Tipo — Una etiqueta de color distinto para cada tipo: «Exitoso», «No exitoso», «No efectivo» o «Neutro». Se puede filtrar por tipo.",
              "Efecto — «Seguir intentando», «Dejar este medio», «Dejar de contactar» o «Sin efecto». Se puede filtrar por efecto.",
            ],
          },
          { tipo: "sub", texto: "Solapa «De sistema»" },
          {
            tipo: "lista",
            items: [
              "Clasificación — Nombre, con un candado: son de solo lectura.",
              "Cuándo se asigna — Explica en qué situación la pone Atlas.",
              "Efecto — El efecto de cada una.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En las tres solapas hay un buscador arriba de la tabla, y los encabezados de columna permiten ordenar y filtrar. La tabla muestra todas las filas: si son muchas, se desplaza dentro de la misma tabla.",
          },
          { tipo: "sub", texto: "Acciones" },
          {
            tipo: "lista",
            items: [
              "«Nuevo grupo» — Botón arriba a la derecha, visible en la solapa «Grupos».",
              "«Nueva clasificación» — Botón arriba a la derecha, visible en la solapa «Catálogo».",
              "Menú de cada fila (los tres puntos) — «Editar» y «Eliminar». «Eliminar» siempre pide confirmación y se ve en rojo.",
              "Solapa «De sistema» — No tiene botón de alta ni menú por fila.",
            ],
          },
          {
            tipo: "p",
            texto:
              "No hay acciones masivas: cada grupo o clasificación se edita o elimina de a una.",
          },
        ],
      },
      {
        id: "crear-grupo",
        titulo: "Crear un grupo y completarlo",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En la solapa «Grupos», tocá «Nuevo grupo».",
              "Completá «Nombre» y, si querés, «Descripción». El nombre viene sugerido como «Nuevo grupo» (si ya existe, con un número: «Nuevo grupo (2)»).",
              "Tocá «Crear grupo». El botón está deshabilitado mientras el nombre esté vacío.",
              "El grupo nace vacío. Abrilo desde su nombre o desde «Editar» para agregarle clasificaciones.",
              "En «Clasificaciones del grupo», tocá «Agregar del catálogo», buscá con «Buscar clasificación...» y elegí. Repetí con cada una.",
              "Para sacar una clasificación del grupo, tocá la cruz «Quitar del grupo» de su fila. No se borra del catálogo.",
              "Tocá «Confirmar» arriba a la derecha (o «Cancelar» para salir).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio. Es lo que vas a elegir después en proyectos y campañas.",
              "Descripción — Opcional. Se carga al crear y se puede ver y editar en «Datos del grupo».",
            ],
          },
          {
            tipo: "p",
            texto:
              "En el grupo, las clasificaciones con padre se muestran sangradas debajo de su padre. Si agregás una clasificación hija pero no su padre, aparece suelta, al mismo nivel que las demás.",
          },
          {
            tipo: "p",
            texto:
              "En la lista de «Agregar del catálogo» solo aparecen las clasificaciones que todavía no están en el grupo. Las de sistema no aparecen nunca: no se agregan a grupos.",
          },
        ],
      },
      {
        id: "crear-clasificacion",
        titulo: "Crear y editar una clasificación",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En la solapa «Catálogo», tocá «Nueva clasificación». Para editar, abrí el menú de la fila y elegí «Editar»: el título dice «Editar» seguido del nombre.",
              "Completá «Nombre».",
              "Elegí el «Tipo» y el «Efecto sobre el contacto». Debajo se explica en una frase qué significa el efecto elegido.",
              "Si es una subclasificación, elegí su «Clasificación padre».",
              "Tocá «Crear clasificación» (o «Guardar» si estás editando).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio; sin él no se puede guardar. Ej: «Venta exitosa».",
              "ID externo — Opcional. Un código tuyo para identificarla; útil si la usás también en otros sistemas de tu empresa.",
              "Tipo — «Exitoso», «No exitoso», «No efectivo» o «Neutro». Por defecto «Neutro».",
              "Efecto sobre el contacto — Qué significa el resultado para el contacto, igual en todos los canales y campañas. Por defecto «Sin efecto». Ver la sección de efectos.",
              "Clasificación padre — Opcional. Por defecto «Sin padre (raíz)». Se busca con «Buscar clasificación...». Solo se ofrecen clasificaciones raíz (sin padre) y nunca la misma que estás editando: la jerarquía tiene un solo nivel de subclasificaciones.",
              "Descripción — Opcional.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En la ventana de alta no se elige a qué grupo pertenece la clasificación: eso se asigna desde cada grupo.",
          },
        ],
      },
      {
        id: "efectos",
        titulo: "Los efectos sobre el contacto",
        bloques: [
          {
            tipo: "p",
            texto:
              "El efecto dice qué significa el resultado para el contacto y vale para todos los canales. Cuándo y por qué canal se sigue lo decide cada campaña en su estrategia de salida.",
          },
          {
            tipo: "lista",
            items: [
              "Seguir intentando — No se logró el contacto, pero vale la pena insistir.",
              "Dejar este medio — Ese teléfono o mail ya no sirve: se marca como inválido en la ficha y se sigue por otro.",
              "Dejar de contactar — Se cierra el objetivo de contacto: no se lo vuelve a buscar.",
              "Sin efecto — Es informativa: no cambia qué pasa con el contacto.",
            ],
          },
        ],
      },
      {
        id: "sistema",
        titulo: "Clasificaciones de sistema",
        bloques: [
          {
            tipo: "p",
            texto:
              "Son resultados que Atlas asigna solo cuando la interacción no llega a un agente (nadie atiende, está ocupado, el número no existe…). Están en todas las campañas sin agregarlas a ningún grupo y no se pueden modificar ni eliminar.",
          },
          {
            tipo: "lista",
            items: [
              "No contesta — El teléfono sonó y nadie atendió. Efecto: «Seguir intentando».",
              "Ocupado — El teléfono estaba ocupado en otra llamada. Efecto: «Seguir intentando».",
              "Apagado o fuera de cobertura — Apagado, sin señal o no se pudo llegar por un momento. Efecto: «Seguir intentando».",
              "Rechazada — El contacto cortó sin atender o un bloqueador de spam filtró la llamada. Efecto: «Seguir intentando».",
              "Número inexistente — El número no existe o está mal formado. Efecto: «Dejar este medio».",
              "Número cambiado — El número ya no está en uso y fue reemplazado. Efecto: «Dejar este medio».",
              "No acepta llamadas — El teléfono tiene bloqueadas las llamadas entrantes. Efecto: «Dejar este medio».",
              "Fax o módem — Del otro lado atendió un fax o un módem. Efecto: «Dejar este medio».",
            ],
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
              "Reutilización — Una clasificación puede estar en varios grupos; quitarla de un grupo no la borra del catálogo.",
              "Eliminar un grupo — Se elimina el grupo; las clasificaciones del catálogo no se borran.",
              "Eliminar una clasificación — Se quita del catálogo y de todos los grupos que la usan. Si es una clasificación padre, también se eliminan del catálogo sus subclasificaciones.",
              "Nombres — La pantalla no impide repetir un nombre.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Al eliminar una clasificación padre también se eliminan sus subclasificaciones. Revisalas antes de borrar.",
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Classifications",
    resumen:
      "How to define the outcomes each interaction is closed with, group them to assign them to projects and campaigns, and what effect each one has on the contact.",
    secciones: [
      {
        id: "que-es",
        titulo: "What a classification is",
        bloques: [
          {
            tipo: "p",
            texto:
              "A classification is the outcome an interaction is closed with: «Compromiso de pago», «Resuelto en el momento», «Rechaza contacto». It lets you measure what happened with each contact and, through its «Effect on the contact», decide whether they are reached again.",
          },
          {
            tipo: "p",
            texto:
              "Classifications are created once in the «Catalog» and reused: the same classification can be in several groups. A group is the set of classifications you offer to work with; the group is what gets assigned to a project or a campaign.",
          },
          {
            tipo: "p",
            texto:
              "It is related to «Projects» and «Campaigns», where the «Classification group» is chosen (a campaign can inherit it from the project), and to each campaign's outbound strategy, which defines when and through which channel to continue depending on the effect.",
          },
          {
            tipo: "p",
            texto: "The screen has three tabs: «Groups», «Catalog» and «System».",
          },
        ],
      },
      {
        id: "listado",
        titulo: "The lists",
        bloques: [
          { tipo: "sub", texto: "«Groups» tab" },
          {
            tipo: "lista",
            items: [
              "Group — Name of the group. Click it to open its edit screen.",
              "Classifications — How many classifications the group has.",
            ],
          },
          { tipo: "sub", texto: "«Catalog» tab" },
          {
            tipo: "lista",
            items: [
              "Classification — Name. Those with a parent show an arrow «↳» in front.",
              "Type — A differently colored tag for each type: «Successful», «Unsuccessful», «Ineffective» or «Neutral». You can filter by type.",
              "Effect — «Keep trying», «Drop this channel», «Stop contacting» or «No effect». You can filter by effect.",
            ],
          },
          { tipo: "sub", texto: "«System» tab" },
          {
            tipo: "lista",
            items: [
              "Classification — Name, with a padlock: they are read-only.",
              "When it's assigned — Explains in which situation Atlas sets it.",
              "Effect — The effect of each one.",
            ],
          },
          {
            tipo: "p",
            texto:
              "All three tabs have a search box above the table, and the column headers let you sort and filter. The table shows every row: if there are many, it scrolls inside the table itself.",
          },
          { tipo: "sub", texto: "Actions" },
          {
            tipo: "lista",
            items: [
              "«New group» — Button at the top right, visible in the «Groups» tab.",
              "«New classification» — Button at the top right, visible in the «Catalog» tab.",
              "Row menu (the three dots) — «Edit» and «Delete». «Delete» always asks for confirmation and is shown in red.",
              "«System» tab — It has no create button and no row menu.",
            ],
          },
          {
            tipo: "p",
            texto:
              "There are no bulk actions: each group or classification is edited or deleted one at a time.",
          },
        ],
      },
      {
        id: "crear-grupo",
        titulo: "Creating a group and filling it",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In the «Groups» tab, click «New group».",
              "Fill in «Name» and, if you want, «Description». The name comes suggested as «New group» (if it already exists, with a number: «New group (2)»).",
              "Click «Create group». The button is disabled while the name is empty.",
              "The group starts empty. Open it from its name or from «Edit» to add classifications.",
              "In «Classifications in the group», click «Add from catalog», search with «Search classification...» and pick one. Repeat for each.",
              "To take a classification out of the group, click the cross «Remove from group» on its row. It is not deleted from the catalog.",
              "Click «Confirm» at the top right (or «Cancel» to leave).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — Required. It is what you will pick later in projects and campaigns.",
              "Description — Optional. It is entered when creating and can be seen and edited in «Group details».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Inside the group, classifications with a parent are shown indented under their parent. If you add a child classification but not its parent, it appears on its own, at the same level as the others.",
          },
          {
            tipo: "p",
            texto:
              "The «Add from catalog» list only shows classifications that are not in the group yet. System ones never appear: they are not added to groups.",
          },
        ],
      },
      {
        id: "crear-clasificacion",
        titulo: "Creating and editing a classification",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In the «Catalog» tab, click «New classification». To edit, open the row menu and choose «Edit»: the title reads «Edit» followed by the name.",
              "Fill in «Name».",
              "Choose the «Type» and the «Effect on the contact». Below, a sentence explains what the chosen effect means.",
              "If it is a sub-classification, choose its «Parent classification».",
              "Click «Create classification» (or «Save» if you are editing).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — Required; it can't be saved without it. E.g. «Successful sale».",
              "External ID — Optional. A code of your own to identify it; useful if you also use it in other systems of your company.",
              "Type — «Successful», «Unsuccessful», «Ineffective» or «Neutral». Default «Neutral».",
              "Effect on the contact — What the outcome means for the contact, the same in every channel and campaign. Default «No effect». See the section on effects.",
              "Parent classification — Optional. Default «No parent (root)». Searched with «Search classification...». Only root classifications (without a parent) are offered, and never the one you are editing: the hierarchy has a single level of sub-classifications.",
              "Description — Optional.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The creation window does not ask which group the classification belongs to: that is assigned from each group.",
          },
        ],
      },
      {
        id: "efectos",
        titulo: "Effects on the contact",
        bloques: [
          {
            tipo: "p",
            texto:
              "The effect says what the outcome means for the contact and applies to every channel. When and through which channel to continue is decided by each campaign in its outbound strategy.",
          },
          {
            tipo: "lista",
            items: [
              "Keep trying — The contact wasn't reached but it's worth trying again.",
              "Drop this channel — That phone or email no longer works: it's marked invalid in the record and another one is used.",
              "Stop contacting — The contact objective is closed: they're not reached out to again.",
              "No effect — Informational only: it doesn't change what happens with the contact.",
            ],
          },
        ],
      },
      {
        id: "sistema",
        titulo: "System classifications",
        bloques: [
          {
            tipo: "p",
            texto:
              "These are outcomes Atlas assigns automatically when the interaction doesn't reach an agent (nobody answers, the line is busy, the number doesn't exist…). They are in every campaign without adding them to any group and can't be modified or deleted.",
          },
          {
            tipo: "lista",
            items: [
              "No contesta — The phone rang and nobody answered. Effect: «Keep trying».",
              "Ocupado — The phone was busy on another call. Effect: «Keep trying».",
              "Apagado o fuera de cobertura — Switched off, no signal or unreachable for a moment. Effect: «Keep trying».",
              "Rechazada — The contact hung up without answering or a spam blocker filtered the call. Effect: «Keep trying».",
              "Número inexistente — The number doesn't exist or is malformed. Effect: «Drop this channel».",
              "Número cambiado — The number is no longer in use and was replaced. Effect: «Drop this channel».",
              "No acepta llamadas — The phone has incoming calls blocked. Effect: «Drop this channel».",
              "Fax o módem — A fax or a modem answered on the other end. Effect: «Drop this channel».",
            ],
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
              "Reuse — A classification can be in several groups; removing it from a group does not delete it from the catalog.",
              "Deleting a group — The group is deleted; the catalog classifications are not removed.",
              "Deleting a classification — It is removed from the catalog and from every group using it. If it is a parent classification, its sub-classifications are also deleted from the catalog.",
              "Names — The screen does not prevent repeating a name.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "When you delete a parent classification, its sub-classifications are deleted too. Review them before deleting.",
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Classificações",
    resumen:
      "Como definir com qual resultado cada atendimento é encerrado, agrupá-los para atribuí-los a projetos e campanhas, e qual efeito cada um tem sobre o contato.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é uma classificação",
        bloques: [
          {
            tipo: "p",
            texto:
              "Uma classificação é o resultado com o qual um atendimento é encerrado: «Compromiso de pago», «Resuelto en el momento», «Rechaza contacto». Serve para medir o que aconteceu com cada contato e, pelo seu «Efeito sobre o contato», para decidir se ele volta a ser procurado.",
          },
          {
            tipo: "p",
            texto:
              "As classificações são criadas uma única vez no «Catálogo» e reutilizadas: uma mesma classificação pode estar em vários grupos. Um grupo é o conjunto de classificações que você oferece para trabalhar; o grupo é o que se atribui a um projeto ou a uma campanha.",
          },
          {
            tipo: "p",
            texto:
              "Relaciona-se com: «Projetos» e «Campanhas», onde se escolhe o «Grupo de classificações» (a campanha pode herdá-lo do projeto), e com a estratégia de saída de cada campanha, que define quando e por qual canal se continua de acordo com o efeito.",
          },
          {
            tipo: "p",
            texto:
              "A tela tem três abas: «Grupos», «Catálogo» e «Do sistema».",
          },
        ],
      },
      {
        id: "listado",
        titulo: "As listagens",
        bloques: [
          { tipo: "sub", texto: "Aba «Grupos»" },
          {
            tipo: "lista",
            items: [
              "Grupo — Nome do grupo. Ao clicar, abre a edição.",
              "Classificações — Quantas classificações o grupo tem.",
            ],
          },
          { tipo: "sub", texto: "Aba «Catálogo»" },
          {
            tipo: "lista",
            items: [
              "Classificação — Nome. As que têm pai aparecem com uma seta «↳» na frente.",
              "Tipo — Uma etiqueta de cor diferente para cada tipo: «Bem-sucedido», «Malsucedido», «Não efetivo» ou «Neutro». É possível filtrar por tipo.",
              "Efeito — «Continuar tentando», «Deixar este meio», «Parar de contatar» ou «Sem efeito». É possível filtrar por efeito.",
            ],
          },
          { tipo: "sub", texto: "Aba «Do sistema»" },
          {
            tipo: "lista",
            items: [
              "Classificação — Nome, com um cadeado: são somente leitura.",
              "Quando é atribuída — Explica em que situação o Atlas a atribui.",
              "Efeito — O efeito de cada uma.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Nas três abas há um campo de pesquisa acima da tabela, e os cabeçalhos das colunas permitem ordenar e filtrar. A tabela mostra todas as linhas: se forem muitas, rola dentro da própria tabela.",
          },
          { tipo: "sub", texto: "Ações" },
          {
            tipo: "lista",
            items: [
              "«Novo grupo» — Botão no canto superior direito, visível na aba «Grupos».",
              "«Nova classificação» — Botão no canto superior direito, visível na aba «Catálogo».",
              "Menu de cada linha (os três pontos) — «Editar» e «Excluir». «Excluir» sempre pede confirmação e aparece em vermelho.",
              "Aba «Do sistema» — Não tem botão de criação nem menu por linha.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Não há ações em massa: cada grupo ou classificação é editado ou excluído um de cada vez.",
          },
        ],
      },
      {
        id: "crear-grupo",
        titulo: "Criar um grupo e preenchê-lo",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Na aba «Grupos», toque em «Novo grupo».",
              "Preencha «Nome» e, se quiser, «Descrição». O nome vem sugerido como «Novo grupo» (se já existir, com um número: «Novo grupo (2)»).",
              "Toque em «Criar grupo». O botão fica desabilitado enquanto o nome estiver vazio.",
              "O grupo nasce vazio. Abra-o pelo nome ou por «Editar» para adicionar classificações.",
              "Em «Classificações do grupo», toque em «Adicionar do catálogo», pesquise com «Buscar classificação...» e escolha. Repita com cada uma.",
              "Para tirar uma classificação do grupo, toque no X «Remover do grupo» da linha. Ela não é apagada do catálogo.",
              "Toque em «Confirmar» no canto superior direito (ou «Cancelar» para sair).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório. É o que você vai escolher depois em projetos e campanhas.",
              "Descrição — Opcional. É preenchida ao criar e pode ser vista e editada em «Dados do grupo».",
            ],
          },
          {
            tipo: "p",
            texto:
              "No grupo, as classificações com pai aparecem recuadas abaixo do pai. Se você adicionar uma classificação filha, mas não o pai dela, ela aparece solta, no mesmo nível das demais.",
          },
          {
            tipo: "p",
            texto:
              "Na lista de «Adicionar do catálogo» só aparecem as classificações que ainda não estão no grupo. As do sistema nunca aparecem: não são adicionadas a grupos.",
          },
        ],
      },
      {
        id: "crear-clasificacion",
        titulo: "Criar e editar uma classificação",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Na aba «Catálogo», toque em «Nova classificação». Para editar, abra o menu da linha e escolha «Editar»: o título diz «Editar» seguido do nome.",
              "Preencha «Nome».",
              "Escolha o «Tipo» e o «Efeito sobre o contato». Abaixo, uma frase explica o que significa o efeito escolhido.",
              "Se for uma subclassificação, escolha a «Classificação pai».",
              "Toque em «Criar classificação» (ou «Salvar» se estiver editando).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório; sem ele não é possível salvar. Ex.: «Venda bem-sucedida».",
              "ID externo — Opcional. Um código seu para identificá-la; útil se você também a usa em outros sistemas da sua empresa.",
              "Tipo — «Bem-sucedido», «Malsucedido», «Não efetivo» ou «Neutro». Por padrão, «Neutro».",
              "Efeito sobre o contato — O que o resultado significa para o contato, igual em todos os canais e campanhas. Por padrão, «Sem efeito». Veja a seção de efeitos.",
              "Classificação pai — Opcional. Por padrão, «Sem pai (raiz)». É pesquisada com «Buscar classificação...». Só são oferecidas classificações raiz (sem pai) e nunca a mesma que você está editando: a hierarquia tem um único nível de subclassificações.",
              "Descrição — Opcional.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Na janela de criação não se escolhe a qual grupo a classificação pertence: isso se atribui a partir de cada grupo.",
          },
        ],
      },
      {
        id: "efectos",
        titulo: "Os efeitos sobre o contato",
        bloques: [
          {
            tipo: "p",
            texto:
              "O efeito diz o que o resultado significa para o contato e vale para todos os canais. Quando e por qual canal se continua é decidido por cada campanha na sua estratégia de saída.",
          },
          {
            tipo: "lista",
            items: [
              "Continuar tentando — O contato não foi alcançado, mas vale a pena insistir.",
              "Deixar este meio — Esse telefone ou e-mail não serve mais: é marcado como inválido na ficha e segue-se por outro.",
              "Parar de contatar — O objetivo de contato é encerrado: não se volta a procurá-lo.",
              "Sem efeito — É informativa: não muda o que acontece com o contato.",
            ],
          },
        ],
      },
      {
        id: "sistema",
        titulo: "Classificações do sistema",
        bloques: [
          {
            tipo: "p",
            texto:
              "São resultados que o Atlas atribui sozinho quando a interação não chega a um agente (ninguém atende, está ocupado, o número não existe…). Estão em todas as campanhas sem precisar adicioná-las a nenhum grupo e não podem ser modificadas nem excluídas.",
          },
          {
            tipo: "lista",
            items: [
              "No contesta — O telefone tocou e ninguém atendeu. Efeito: «Continuar tentando».",
              "Ocupado — O telefone estava ocupado em outra chamada. Efeito: «Continuar tentando».",
              "Apagado o fuera de cobertura — Desligado, sem sinal ou inalcançável por um momento. Efeito: «Continuar tentando».",
              "Rechazada — O contato desligou sem atender ou um bloqueador de spam filtrou a chamada. Efeito: «Continuar tentando».",
              "Número inexistente — O número não existe ou está mal formado. Efeito: «Deixar este meio».",
              "Número cambiado — O número não está mais em uso e foi substituído. Efeito: «Deixar este meio».",
              "No acepta llamadas — O telefone tem as chamadas recebidas bloqueadas. Efeito: «Deixar este meio».",
              "Fax o módem — Do outro lado atendeu um fax ou um modem. Efeito: «Deixar este meio».",
            ],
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
              "Reutilização — Uma classificação pode estar em vários grupos; removê-la de um grupo não a apaga do catálogo.",
              "Excluir um grupo — O grupo é excluído; as classificações do catálogo não são apagadas.",
              "Excluir uma classificação — É removida do catálogo e de todos os grupos que a utilizam. Se for uma classificação pai, suas subclassificações também são excluídas do catálogo.",
              "Nomes — A tela não impede repetir um nome.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "Ao excluir uma classificação pai, suas subclassificações também são excluídas. Revise-as antes de apagar.",
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Classificacions",
    resumen:
      "Com definir amb quin resultat es tanca cada gestió, agrupar-los per assignar-los a projectes i campanyes, i quin efecte té cadascun sobre el contacte.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és una classificació",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una classificació és el resultat amb què es tanca una gestió: «Compromiso de pago», «Resuelto en el momento», «Rechaza contacto». Serveix per mesurar què ha passat amb cada contacte i, pel seu «Efecte sobre el contacte», per decidir si se'l torna a buscar.",
          },
          {
            tipo: "p",
            texto:
              "Les classificacions es creen una sola vegada al «Catàleg» i es reutilitzen: una mateixa classificació pot ser a diversos grups. Un grup és el conjunt de classificacions que ofereixes per treballar; el grup és el que s'assigna a un projecte o a una campanya.",
          },
          {
            tipo: "p",
            texto:
              "Es relaciona amb: «Projectes» i «Campanyes», on es tria el «Grup de classificacions» (la campanya el pot heretar del projecte), i amb l'estratègia de sortida de cada campanya, que defineix quan i per quin canal se segueix segons l'efecte.",
          },
          {
            tipo: "p",
            texto:
              "La pantalla té tres pestanyes: «Grups», «Catàleg» i «De sistema».",
          },
        ],
      },
      {
        id: "listado",
        titulo: "Els llistats",
        bloques: [
          { tipo: "sub", texto: "Pestanya «Grups»" },
          {
            tipo: "lista",
            items: [
              "Grup — Nom del grup. En fer-hi clic s'obre la seva edició.",
              "Classificacions — Quantes classificacions té el grup.",
            ],
          },
          { tipo: "sub", texto: "Pestanya «Catàleg»" },
          {
            tipo: "lista",
            items: [
              "Classificació — Nom. Les que tenen pare es mostren amb una fletxa «↳» al davant.",
              "Tipus — Una etiqueta d'un color diferent per a cada tipus: «Reeixit», «No reeixit», «No efectiu» o «Neutre». Es pot filtrar per tipus.",
              "Efecte — «Continuar intentant-ho», «Deixar aquest mitjà», «Deixar de contactar» o «Sense efecte». Es pot filtrar per efecte.",
            ],
          },
          { tipo: "sub", texto: "Pestanya «De sistema»" },
          {
            tipo: "lista",
            items: [
              "Classificació — Nom, amb un cadenat: són de només lectura.",
              "Quan s'assigna — Explica en quina situació l'assigna Atlas.",
              "Efecte — L'efecte de cadascuna.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A les tres pestanyes hi ha un cercador a sobre de la taula, i les capçaleres de columna permeten ordenar i filtrar. La taula mostra totes les files: si n'hi ha moltes, es desplaça dins de la mateixa taula.",
          },
          { tipo: "sub", texto: "Accions" },
          {
            tipo: "lista",
            items: [
              "«Grup nou» — Botó a dalt a la dreta, visible a la pestanya «Grups».",
              "«Classificació nova» — Botó a dalt a la dreta, visible a la pestanya «Catàleg».",
              "Menú de cada fila (els tres punts) — «Edita» i «Elimina». «Elimina» sempre demana confirmació i es veu en vermell.",
              "Pestanya «De sistema» — No té botó d'alta ni menú per fila.",
            ],
          },
          {
            tipo: "p",
            texto:
              "No hi ha accions massives: cada grup o classificació s'edita o s'elimina d'un en un.",
          },
        ],
      },
      {
        id: "crear-grupo",
        titulo: "Crear un grup i completar-lo",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "A la pestanya «Grups», toca «Grup nou».",
              "Completa «Nom» i, si vols, «Descripció». El nom ve suggerit com a «Grup nou» (si ja existeix, amb un número: «Grup nou (2)»).",
              "Toca «Crea el grup». El botó està deshabilitat mentre el nom estigui buit.",
              "El grup neix buit. Obre'l des del seu nom o des d'«Edita» per afegir-hi classificacions.",
              "A «Classificacions del grup», toca «Afegeix del catàleg», cerca amb «Cerca una classificació...» i tria. Repeteix-ho amb cadascuna.",
              "Per treure una classificació del grup, toca la creu «Treu del grup» de la seva fila. No s'esborra del catàleg.",
              "Toca «Confirma» a dalt a la dreta (o «Cancel·la» per sortir).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori. És el que triaràs després a projectes i campanyes.",
              "Descripció — Opcional. S'omple en crear-lo i es pot veure i editar a «Dades del grup».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Al grup, les classificacions amb pare es mostren sagnades a sota del seu pare. Si afegeixes una classificació filla però no el seu pare, apareix solta, al mateix nivell que les altres.",
          },
          {
            tipo: "p",
            texto:
              "A la llista d'«Afegeix del catàleg» només hi apareixen les classificacions que encara no són al grup. Les de sistema no hi apareixen mai: no s'afegeixen a grups.",
          },
        ],
      },
      {
        id: "crear-clasificacion",
        titulo: "Crear i editar una classificació",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "A la pestanya «Catàleg», toca «Classificació nova». Per editar, obre el menú de la fila i tria «Edita»: el títol diu «Edita» seguit del nom.",
              "Completa «Nom».",
              "Tria el «Tipus» i l'«Efecte sobre el contacte». A sota s'explica en una frase què significa l'efecte triat.",
              "Si és una subclassificació, tria la seva «Classificació pare».",
              "Toca «Crea la classificació» (o «Desa» si estàs editant).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori; sense ell no es pot desar. Ex.: «Venda reeixida».",
              "ID extern — Opcional. Un codi teu per identificar-la; útil si també la fas servir en altres sistemes de la teva empresa.",
              "Tipus — «Reeixit», «No reeixit», «No efectiu» o «Neutre». Per defecte, «Neutre».",
              "Efecte sobre el contacte — Què significa el resultat per al contacte, igual a tots els canals i campanyes. Per defecte, «Sense efecte». Vegeu la secció d'efectes.",
              "Classificació pare — Opcional. Per defecte, «Sense pare (arrel)». Es cerca amb «Cerca una classificació...». Només s'ofereixen classificacions arrel (sense pare) i mai la mateixa que estàs editant: la jerarquia té un sol nivell de subclassificacions.",
              "Descripció — Opcional.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A la finestra d'alta no es tria a quin grup pertany la classificació: això s'assigna des de cada grup.",
          },
        ],
      },
      {
        id: "efectos",
        titulo: "Els efectes sobre el contacte",
        bloques: [
          {
            tipo: "p",
            texto:
              "L'efecte diu què significa el resultat per al contacte i val per a tots els canals. Quan i per quin canal se segueix ho decideix cada campanya a la seva estratègia de sortida.",
          },
          {
            tipo: "lista",
            items: [
              "Continuar intentant-ho — No s'ha aconseguit el contacte, però val la pena insistir.",
              "Deixar aquest mitjà — Aquest telèfon o correu ja no serveix: es marca com a invàlid a la fitxa i se segueix per un altre.",
              "Deixar de contactar — Es tanca l'objectiu de contacte: no se'l torna a buscar.",
              "Sense efecte — És informativa: no canvia què passa amb el contacte.",
            ],
          },
        ],
      },
      {
        id: "sistema",
        titulo: "Classificacions de sistema",
        bloques: [
          {
            tipo: "p",
            texto:
              "Són resultats que Atlas assigna sol quan la interacció no arriba a un agent (ningú no respon, està ocupat, el número no existeix…). Són a totes les campanyes sense afegir-les a cap grup i no es poden modificar ni eliminar.",
          },
          {
            tipo: "lista",
            items: [
              "No contesta — El telèfon ha sonat i ningú no ha respost. Efecte: «Continuar intentant-ho».",
              "Ocupado — El telèfon estava ocupat en una altra trucada. Efecte: «Continuar intentant-ho».",
              "Apagado o fuera de cobertura — Apagat, sense senyal o no s'hi ha pogut arribar en aquell moment. Efecte: «Continuar intentant-ho».",
              "Rechazada — El contacte ha penjat sense respondre o un bloquejador de correu brossa ha filtrat la trucada. Efecte: «Continuar intentant-ho».",
              "Número inexistente — El número no existeix o està mal format. Efecte: «Deixar aquest mitjà».",
              "Número cambiado — El número ja no s'utilitza i s'ha substituït. Efecte: «Deixar aquest mitjà».",
              "No acepta llamadas — El telèfon té bloquejades les trucades entrants. Efecte: «Deixar aquest mitjà».",
              "Fax o módem — A l'altra banda ha respost un fax o un mòdem. Efecte: «Deixar aquest mitjà».",
            ],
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
              "Reutilització — Una classificació pot ser a diversos grups; treure-la d'un grup no l'esborra del catàleg.",
              "Eliminar un grup — S'elimina el grup; les classificacions del catàleg no s'esborren.",
              "Eliminar una classificació — Es treu del catàleg i de tots els grups que la fan servir. Si és una classificació pare, també s'eliminen del catàleg les seves subclassificacions.",
              "Noms — La pantalla no impedeix repetir un nom.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "En eliminar una classificació pare també s'eliminen les seves subclassificacions. Revisa-les abans d'esborrar.",
          },
        ],
      },
    ],
  },
};
