import type { ContenidoPagina } from "@/lib/docs/tipos";

// Marcas: catálogo y grupos de marcas.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Marcas",
    resumen:
      "Cómo definir las marcas que los asesores pueden dejar sobre una gestión y agruparlas para asignarlas a tus campañas.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una marca",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una marca es una etiqueta que los asesores pueden dejar sobre una gestión para destacar algo del contacto o del caso: «Cliente VIP», «Reclamo activo», «Contacto sensible».",
          },
          {
            tipo: "p",
            texto:
              "Las marcas se crean una sola vez en el «Catálogo» y se reutilizan. Un grupo de marcas es el conjunto que ofrecés para trabajar, y el grupo es lo que se asigna a un proyecto o a una campaña: en «Proyectos» y en «Campañas», el campo «Grupo de marcas» te deja elegirlo. Si la campaña no tiene uno, hereda el del proyecto.",
          },
          { tipo: "p", texto: "La pantalla tiene dos solapas: «Grupos» y «Catálogo»." },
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
              "Marcas — Cuántas marcas tiene el grupo.",
            ],
          },
          { tipo: "sub", texto: "Solapa «Catálogo»" },
          {
            tipo: "lista",
            items: [
              "Marca — Nombre.",
              "Descripción — Lo que escribiste al crearla; si no tiene, muestra «—».",
            ],
          },
          {
            tipo: "p",
            texto:
              "En las dos solapas hay un buscador arriba de la tabla, y los encabezados de columna permiten ordenar y filtrar. La tabla muestra todas las filas y se desplaza si son muchas.",
          },
          { tipo: "sub", texto: "Acciones" },
          {
            tipo: "lista",
            items: [
              "«Nuevo grupo» — Botón arriba a la derecha, en la solapa «Grupos».",
              "«Nueva marca» — Botón arriba a la derecha, en la solapa «Catálogo».",
              "Menú de cada fila (los tres puntos) — «Editar» y «Eliminar». «Eliminar» pide confirmación.",
            ],
          },
          { tipo: "p", texto: "No hay acciones masivas." },
        ],
      },
      {
        id: "crear-marca",
        titulo: "Crear y editar una marca",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En la solapa «Catálogo», tocá «Nueva marca». Para editar, abrí el menú de la fila y elegí «Editar».",
              "Escribí el «Nombre».",
              "Si querés, completá «Descripción» e «Instrucciones para asistencia con IA».",
              "Tocá «Crear marca» (o «Guardar» si estás editando).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio; sin él no se puede guardar. Ej: «Cliente VIP».",
              "Descripción — Opcional. Para explicarle al equipo cuándo usarla (por ejemplo, «Requiere atención prioritaria»).",
              "Instrucciones para asistencia con IA — Opcional. Texto libre donde podés indicar cómo querés que la asistencia automática entienda y use esta marca.",
            ],
          },
          {
            tipo: "p",
            texto:
              "La ventana de alta no pregunta a qué grupo pertenece la marca: eso se asigna desde cada grupo.",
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
              "Escribí el «Nombre». Viene sugerido como «Nuevo grupo» (si ya existe, con un número: «Nuevo grupo (2)»).",
              "Tocá «Crear grupo». Está deshabilitado mientras el nombre esté vacío.",
              "El grupo nace vacío. Abrilo desde su nombre o desde «Editar».",
              "En «Marcas del grupo», tocá «Agregar del catálogo», buscá con «Buscar marca…» y elegí. Repetí con cada una.",
              "Para sacar una marca del grupo, tocá la cruz «Quitar del grupo». No se borra del catálogo.",
              "Tocá «Confirmar» (o «Cancelar» para salir).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio. Es lo que vas a elegir después en la campaña.",
            ],
          },
          {
            tipo: "p",
            texto:
              "En la lista del grupo cada marca muestra su nombre y, abajo, su descripción. En «Agregar del catálogo» solo aparecen las marcas que todavía no están en el grupo.",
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
              "Reutilización — Una marca puede estar en varios grupos; quitarla de un grupo no la borra del catálogo.",
              "Eliminar un grupo — Se elimina el grupo; las marcas del catálogo no se borran.",
              "Eliminar una marca — Se quita del catálogo y de todos los grupos que la usan.",
              "Nombres — La pantalla no impide repetir un nombre.",
              "Dónde se usa — El grupo de marcas se asigna en «Proyectos» y en «Campañas». La campaña puede heredar el del proyecto o elegir otro.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Bookmarks",
    resumen:
      "How to define the bookmarks agents can leave on an interaction and group them to assign them to your campaigns.",
    secciones: [
      {
        id: "que-es",
        titulo: "What a bookmark is",
        bloques: [
          {
            tipo: "p",
            texto:
              "A bookmark is a label agents can leave on an interaction to highlight something about the contact or the case: «Cliente VIP», «Reclamo activo», «Contacto sensible».",
          },
          {
            tipo: "p",
            texto:
              "Bookmarks are created once in the «Catalog» and reused. A bookmark group is the set you offer to work with, and the group is what gets assigned to a project or a campaign: in «Projects» and in «Campaigns», the «Bookmark group» field lets you choose it. If the campaign has none, it inherits the project's.",
          },
          { tipo: "p", texto: "The screen has two tabs: «Groups» and «Catalog»." },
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
              "Bookmarks — How many bookmarks the group has.",
            ],
          },
          { tipo: "sub", texto: "«Catalog» tab" },
          {
            tipo: "lista",
            items: [
              "Bookmark — Name.",
              "Description — What you wrote when creating it; if it has none, it shows «—».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Both tabs have a search box above the table, and the column headers let you sort and filter. The table shows every row and scrolls if there are many.",
          },
          { tipo: "sub", texto: "Actions" },
          {
            tipo: "lista",
            items: [
              "«New group» — Button at the top right, in the «Groups» tab.",
              "«New bookmark» — Button at the top right, in the «Catalog» tab.",
              "Row menu (the three dots) — «Edit» and «Delete». «Delete» asks for confirmation.",
            ],
          },
          { tipo: "p", texto: "There are no bulk actions." },
        ],
      },
      {
        id: "crear-marca",
        titulo: "Creating and editing a bookmark",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In the «Catalog» tab, click «New bookmark». To edit, open the row menu and choose «Edit».",
              "Type the «Name».",
              "If you want, fill in «Description» and «Instructions for AI assistance».",
              "Click «Create bookmark» (or «Save» if you are editing).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — Required; it can't be saved without it. E.g. «Cliente VIP».",
              "Description — Optional. To tell the team when to use it (for example, «Requiere atención prioritaria»).",
              "Instructions for AI assistance — Optional. Free text where you can say how you want the automatic assistance to understand and use this bookmark.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The creation window does not ask which group the bookmark belongs to: that is assigned from each group.",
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
              "Type the «Name». It comes suggested as «New group» (if it already exists, with a number: «New group (2)»).",
              "Click «Create group». It is disabled while the name is empty.",
              "The group starts empty. Open it from its name or from «Edit».",
              "In «Bookmarks in this group», click «Add from catalog», search with «Search bookmark…» and pick one. Repeat for each.",
              "To take a bookmark out of the group, click the cross «Remove from group». It is not deleted from the catalog.",
              "Click «Confirm» (or «Cancel» to leave).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — Required. It is what you will pick later in the campaign.",
            ],
          },
          {
            tipo: "p",
            texto:
              "In the group's list each bookmark shows its name and, below it, its description. «Add from catalog» only shows bookmarks that are not in the group yet.",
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
              "Reuse — A bookmark can be in several groups; removing it from a group does not delete it from the catalog.",
              "Deleting a group — The group is deleted; the catalog bookmarks are not removed.",
              "Deleting a bookmark — It is removed from the catalog and from every group that uses it.",
              "Names — The screen does not prevent repeating a name.",
              "Where it is used — The bookmark group is assigned in «Projects» and in «Campaigns». A campaign can inherit the project's group or choose another one.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Marcas",
    resumen:
      "Como definir as marcas que os atendentes podem deixar em um atendimento e agrupá-las para atribuí-las às suas campanhas.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é uma marca",
        bloques: [
          {
            tipo: "p",
            texto:
              "Uma marca é uma etiqueta que os atendentes podem deixar em um atendimento para destacar algo do contato ou do caso: «Cliente VIP», «Reclamo activo», «Contacto sensible».",
          },
          {
            tipo: "p",
            texto:
              "As marcas são criadas uma única vez no «Catálogo» e reutilizadas. Um grupo de marcas é o conjunto que você oferece para trabalhar, e o grupo é o que se atribui a um projeto ou a uma campanha: em «Projetos» e em «Campanhas», o campo «Grupo de marcas» permite escolhê-lo. Se a campanha não tiver um, herda o do projeto.",
          },
          { tipo: "p", texto: "A tela tem duas abas: «Grupos» e «Catálogo»." },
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
              "Marcas — Quantas marcas o grupo tem.",
            ],
          },
          { tipo: "sub", texto: "Aba «Catálogo»" },
          {
            tipo: "lista",
            items: [
              "Marca — Nome.",
              "Descrição — O que você escreveu ao criá-la; se não tiver, mostra «—».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Nas duas abas há um campo de pesquisa acima da tabela, e os cabeçalhos das colunas permitem ordenar e filtrar. A tabela mostra todas as linhas e rola se forem muitas.",
          },
          { tipo: "sub", texto: "Ações" },
          {
            tipo: "lista",
            items: [
              "«Novo grupo» — Botão no canto superior direito, na aba «Grupos».",
              "«Nova marca» — Botão no canto superior direito, na aba «Catálogo».",
              "Menu de cada linha (os três pontos) — «Editar» e «Excluir». «Excluir» pede confirmação.",
            ],
          },
          { tipo: "p", texto: "Não há ações em massa." },
        ],
      },
      {
        id: "crear-marca",
        titulo: "Criar e editar uma marca",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Na aba «Catálogo», toque em «Nova marca». Para editar, abra o menu da linha e escolha «Editar».",
              "Escreva o «Nome».",
              "Se quiser, preencha «Descrição» e «Instruções para assistência com IA».",
              "Toque em «Criar marca» (ou «Salvar» se estiver editando).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório; sem ele não é possível salvar. Ex.: «Cliente VIP».",
              "Descrição — Opcional. Para explicar à equipe quando usá-la (por exemplo, «Requer atenção prioritária»).",
              "Instruções para assistência com IA — Opcional. Texto livre onde você pode indicar como quer que a assistência automática entenda e use esta marca.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A janela de criação não pergunta a qual grupo a marca pertence: isso se atribui a partir de cada grupo.",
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
              "Escreva o «Nome». Vem sugerido como «Novo grupo» (se já existir, com um número: «Novo grupo (2)»).",
              "Toque em «Criar grupo». Fica desabilitado enquanto o nome estiver vazio.",
              "O grupo nasce vazio. Abra-o pelo nome ou por «Editar».",
              "Em «Marcas do grupo», toque em «Adicionar do catálogo», pesquise com «Pesquisar marca…» e escolha. Repita com cada uma.",
              "Para tirar uma marca do grupo, toque no X «Remover do grupo». Ela não é apagada do catálogo.",
              "Toque em «Confirmar» (ou «Cancelar» para sair).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório. É o que você vai escolher depois na campanha.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Na lista do grupo, cada marca mostra o nome e, abaixo, a descrição. Em «Adicionar do catálogo» só aparecem as marcas que ainda não estão no grupo.",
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
              "Reutilização — Uma marca pode estar em vários grupos; removê-la de um grupo não a apaga do catálogo.",
              "Excluir um grupo — O grupo é excluído; as marcas do catálogo não são apagadas.",
              "Excluir uma marca — É removida do catálogo e de todos os grupos que a utilizam.",
              "Nomes — A tela não impede repetir um nome.",
              "Onde é usado — O grupo de marcas é atribuído em «Projetos» e em «Campanhas». A campanha pode herdar o do projeto ou escolher outro.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Marques",
    resumen:
      "Com definir les marques que els agents poden deixar sobre una gestió i agrupar-les per assignar-les a les teves campanyes.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és una marca",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una marca és una etiqueta que els agents poden deixar sobre una gestió per destacar alguna cosa del contacte o del cas: «Cliente VIP», «Reclamo activo», «Contacto sensible».",
          },
          {
            tipo: "p",
            texto:
              "Les marques es creen una sola vegada al «Catàleg» i es reutilitzen. Un grup de marques és el conjunt que ofereixes per treballar, i el grup és el que s'assigna a un projecte o a una campanya: a «Projectes» i a «Campanyes», el camp «Grup de marques» et deixa triar-lo. Si la campanya no en té cap, hereta el del projecte.",
          },
          { tipo: "p", texto: "La pantalla té dues pestanyes: «Grups» i «Catàleg»." },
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
              "Marques — Quantes marques té el grup.",
            ],
          },
          { tipo: "sub", texto: "Pestanya «Catàleg»" },
          {
            tipo: "lista",
            items: [
              "Marca — Nom.",
              "Descripció — El que vas escriure en crear-la; si no en té, mostra «—».",
            ],
          },
          {
            tipo: "p",
            texto:
              "A les dues pestanyes hi ha un cercador a sobre de la taula, i les capçaleres de columna permeten ordenar i filtrar. La taula mostra totes les files i es desplaça si n'hi ha moltes.",
          },
          { tipo: "sub", texto: "Accions" },
          {
            tipo: "lista",
            items: [
              "«Nou grup» — Botó a dalt a la dreta, a la pestanya «Grups».",
              "«Nova marca» — Botó a dalt a la dreta, a la pestanya «Catàleg».",
              "Menú de cada fila (els tres punts) — «Edita» i «Elimina». «Elimina» demana confirmació.",
            ],
          },
          { tipo: "p", texto: "No hi ha accions massives." },
        ],
      },
      {
        id: "crear-marca",
        titulo: "Crear i editar una marca",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "A la pestanya «Catàleg», toca «Nova marca». Per editar, obre el menú de la fila i tria «Edita».",
              "Escriu el «Nom».",
              "Si vols, completa «Descripció» i «Instruccions per a l'assistència amb IA».",
              "Toca «Crea la marca» (o «Desa» si estàs editant).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori; sense ell no es pot desar. Ex.: «Cliente VIP».",
              "Descripció — Opcional. Per explicar a l'equip quan s'ha de fer servir (per exemple, «Requereix atenció prioritària»).",
              "Instruccions per a l'assistència amb IA — Opcional. Text lliure on pots indicar com vols que l'assistència automàtica entengui i faci servir aquesta marca.",
            ],
          },
          {
            tipo: "p",
            texto:
              "La finestra d'alta no pregunta a quin grup pertany la marca: això s'assigna des de cada grup.",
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
              "A la pestanya «Grups», toca «Nou grup».",
              "Escriu el «Nom». Ve suggerit com a «Nou grup» (si ja existeix, amb un número: «Nou grup (2)»).",
              "Toca «Crea el grup». Està deshabilitat mentre el nom estigui buit.",
              "El grup neix buit. Obre'l des del seu nom o des d'«Edita».",
              "A «Marques del grup», toca «Afegeix del catàleg», cerca amb «Cerca una marca…» i tria. Repeteix-ho amb cadascuna.",
              "Per treure una marca del grup, toca la creu «Treu del grup». No s'esborra del catàleg.",
              "Toca «Confirma» (o «Cancel·la» per sortir).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori. És el que triaràs després a la campanya.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A la llista del grup cada marca mostra el seu nom i, a sota, la seva descripció. A «Afegeix del catàleg» només hi apareixen les marques que encara no són al grup.",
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
              "Reutilització — Una marca pot ser a diversos grups; treure-la d'un grup no l'esborra del catàleg.",
              "Eliminar un grup — S'elimina el grup; les marques del catàleg no s'esborren.",
              "Eliminar una marca — Es treu del catàleg i de tots els grups que la fan servir.",
              "Noms — La pantalla no impedeix repetir un nom.",
              "On es fa servir — El grup de marques s'assigna a «Projectes» i a «Campanyes». La campanya pot heretar el del projecte o triar-ne un altre.",
            ],
          },
        ],
      },
    ],
  },
};
