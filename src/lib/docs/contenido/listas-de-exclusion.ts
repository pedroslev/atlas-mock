import type { ContenidoPagina } from "@/lib/docs/tipos";

// Listas de exclusión: listas de contactos que no deben ser contactados.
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
              "Una lista de exclusión reúne teléfonos, WhatsApp o mails a los que no se debe contactar. Cada lista tiene un «Tipo»:",
          },
          {
            tipo: "lista",
            items: [
              "Exclusión de tareas — Una lista propia: por ejemplo, contactos que pidieron no ser llamados este trimestre.",
              "Gubernamental — Un registro oficial de no-llame.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Se asigna en «Campañas», en el campo «Lista de exclusión». Cada campaña usa una sola lista, y si no elegís ninguna queda «Sin asignar».",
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
              "Nombre — Nombre de la lista. Al hacer click se abre su edición.",
              "Tipo — «Exclusión de tareas» o «Gubernamental». Se puede filtrar por tipo.",
              "Contactos — Cantidad de contactos excluidos.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Arriba de la tabla hay un buscador, y los encabezados permiten ordenar y filtrar. El botón «Nueva lista» está arriba a la derecha. El menú de cada fila (los tres puntos) ofrece «Editar», «Descargar» y «Eliminar» (en rojo, con confirmación). No hay acciones masivas.",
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
              "En «Datos de la lista», escribí el «Nombre» y elegí el «Tipo».",
              "Tocá «Crear lista» (o «Confirmar» si estás editando). «Cancelar» sale sin guardar.",
              "Cargá los contactos excluidos desde la edición de la lista (ver la sección siguiente).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Ej: «Excluidos Cobranzas Q4». Es lo que vas a elegir después en la campaña.",
              "Tipo — «Exclusión de tareas» o «Gubernamental». Por defecto, «Exclusión de tareas».",
            ],
          },
          {
            tipo: "p",
            texto:
              "La pantalla de alta solo pide estos dos datos: los contactos se agregan después, abriendo la lista.",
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
              "En la edición de la lista, la tarjeta «Contactos excluidos» muestra cuántos hay («1 contacto excluido», «2 contactos excluidos») y una tabla con «Contacto» y «Tipo». Si la lista está vacía dice «Todavía no hay contactos excluidos en esta lista.».",
          },
          {
            tipo: "pasos",
            items: [
              "Tocá «Agregar contacto».",
              "Escribí el «Contacto»: un teléfono (+54 11 4000-0000) o un mail (email@ejemplo.com).",
              "Elegí el «Tipo»: «Llamada», «WhatsApp» o «Email». Por defecto, «Llamada».",
              "Tocá «Agregar». El botón está deshabilitado mientras el contacto esté vacío.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Buscar — El buscador «Buscar por contacto o tipo…» filtra la tabla mientras escribís. Si nada coincide, dice «No hay contactos que coincidan con» lo que escribiste. Solo aparece cuando la lista tiene contactos.",
              "Quitar — La cruz roja «Quitar contacto» de cada fila lo saca de la lista, sin pedir confirmación.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "El tipo del contacto lo elegís vos: la pantalla no revisa que el texto sea coherente con el tipo (por ejemplo, un mail marcado como «Llamada») ni que el contacto no esté repetido.",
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
              "Dónde se usa — En «Proyectos» y en «Campañas»: una lista en cada uno. La campaña puede heredar la del proyecto o elegir otra.",
              "La descripción de la lista no se edita en estas pantallas.",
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
              "An exclusion list gathers phones, WhatsApp numbers or emails that must not be contacted. Each list has a «Type»:",
          },
          {
            tipo: "lista",
            items: [
              "Exclusión de tareas (task exclusion) — Your own list: for example, contacts who asked not to be called this quarter.",
              "Gubernamental (government) — An official do-not-call registry.",
            ],
          },
          {
            tipo: "p",
            texto:
              "It is assigned in «Campaigns», in the «Exclusion list» field. Each campaign uses a single list, and if you pick none it stays «Unassigned».",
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
              "Name — Name of the list. Click it to open its edit screen.",
              "Type — «Exclusión de tareas» or «Gubernamental». You can filter by type.",
              "Contacts — Number of excluded contacts.",
            ],
          },
          {
            tipo: "p",
            texto:
              "There is a search box above the table, and the headers let you sort and filter. The «New list» button is at the top right. Each row's menu (the three dots) offers «Edit», «Download» and «Delete» (in red, with confirmation). There are no bulk actions.",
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
              "In «List details», type the «Name» and choose the «Type».",
              "Click «Create list» (or «Confirm» if you are editing). «Cancel» leaves without saving.",
              "Load the excluded contacts from the list's edit screen (see the next section).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — E.g. «Excluidos Cobranzas Q4». It is what you will pick later in the campaign.",
              "Type — «Task exclusion» or «Government». Default «Task exclusion».",
            ],
          },
          {
            tipo: "p",
            texto:
              "The creation screen only asks for these two fields: contacts are added afterwards, by opening the list.",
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
              "On the list's edit screen, the «Excluded contacts» card shows how many there are («1 excluded contact», «2 excluded contacts») and a table with «Contact» and «Type». If the list is empty it says «There are no excluded contacts in this list yet.».",
          },
          {
            tipo: "pasos",
            items: [
              "Click «Add contact».",
              "Type the «Contact»: a phone (+54 11 4000-0000) or an email (email@ejemplo.com).",
              "Choose the «Type»: «Call», «WhatsApp» or «Email». Default «Call».",
              "Click «Add». The button is disabled while the contact is empty.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Search — The «Search by contact or type…» box filters the table as you type. If nothing matches, it says «No contacts match» followed by what you typed. It only appears when the list has contacts.",
              "Remove — The red cross «Remove contact» on each row takes it off the list, without asking for confirmation.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "You choose the contact's type: the screen does not check that the text matches the type (for example, an email marked as «Call») nor that the contact isn't repeated.",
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
              "Where it is used — In «Projects» and in «Campaigns»: one list in each. A campaign can inherit the project's list or choose another one.",
              "The list's description is not edited on these screens.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Listas de exclusão",
    resumen:
      "Como gerenciar os contatos que não devem ser contatados nas suas campanhas, seja por decisão própria ou por registros oficiais de não perturbe.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é uma lista de exclusão",
        bloques: [
          {
            tipo: "p",
            texto:
              "Uma lista de exclusão reúne telefones, WhatsApp ou e-mails que não devem ser contatados. Cada lista tem um «Tipo»:",
          },
          {
            tipo: "lista",
            items: [
              "Exclusão de tarefas — Uma lista própria: por exemplo, contatos que pediram para não receber ligações neste trimestre.",
              "Governamental — Um registro oficial de não perturbe.",
            ],
          },
          {
            tipo: "p",
            texto:
              "É atribuída em «Campanhas», no campo «Lista de exclusão». Cada campanha usa uma única lista e, se você não escolher nenhuma, fica «Sem atribuição».",
          },
        ],
      },
      {
        id: "listado",
        titulo: "A listagem",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Nome — Nome da lista. Ao clicar, abre a edição dela.",
              "Tipo — «Exclusão de tarefas» ou «Governamental». É possível filtrar por tipo.",
              "Contatos — Quantidade de contatos excluídos.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Acima da tabela há uma busca, e os cabeçalhos permitem ordenar e filtrar. O botão «Nova lista» fica no canto superior direito. O menu de cada linha (os três pontos) oferece «Editar», «Baixar» e «Excluir» (em vermelho, com confirmação). Não há ações em massa.",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Criar e editar uma lista",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Clique em «Nova lista». Para editar uma existente, clique no nome dela ou em «Editar».",
              "Em «Dados da lista», digite o «Nome» e escolha o «Tipo».",
              "Clique em «Criar lista» (ou «Confirmar» se estiver editando). «Cancelar» sai sem salvar.",
              "Carregue os contatos excluídos na edição da lista (veja a seção seguinte).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Ex.: «Excluidos Cobranzas Q4». É o que você vai escolher depois na campanha.",
              "Tipo — «Exclusão de tarefas» ou «Governamental». Por padrão, «Exclusão de tarefas».",
            ],
          },
          {
            tipo: "p",
            texto:
              "A tela de cadastro pede só esses dois dados: os contatos são adicionados depois, abrindo a lista.",
          },
        ],
      },
      {
        id: "contactos",
        titulo: "Os contatos excluídos",
        bloques: [
          {
            tipo: "p",
            texto:
              "Na edição da lista, o cartão «Contatos excluídos» mostra quantos há («1 contato excluído», «2 contatos excluídos») e uma tabela com «Contato» e «Tipo». Se a lista estiver vazia, aparece «Ainda não há contatos excluídos nesta lista.».",
          },
          {
            tipo: "pasos",
            items: [
              "Clique em «Adicionar contato».",
              "Digite o «Contato»: um telefone (+54 11 4000-0000) ou um e-mail (email@ejemplo.com).",
              "Escolha o «Tipo»: «Chamada», «WhatsApp» ou «E-mail». Por padrão, «Chamada».",
              "Clique em «Adicionar». O botão fica desativado enquanto o contato estiver vazio.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Pesquisar — A busca «Pesquisar por contato ou tipo…» filtra a tabela enquanto você digita. Se nada corresponder, aparece «Nenhum contato corresponde a» o que você digitou. Só aparece quando a lista tem contatos.",
              "Remover — O X vermelho «Remover contato» de cada linha tira o contato da lista, sem pedir confirmação.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "O tipo do contato é você quem escolhe: a tela não verifica se o texto combina com o tipo (por exemplo, um e-mail marcado como «Chamada») nem se o contato está repetido.",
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
              "Onde é usada — Em «Projetos» e em «Campanhas»: uma lista em cada um. A campanha pode herdar a do projeto ou escolher outra.",
              "A descrição da lista não é editada nessas telas.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Llistes d'exclusió",
    resumen:
      "Com gestionar els contactes que no s'han de contactar a les teves campanyes, ja sigui per decisió pròpia o per registres oficials de no trucar.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és una llista d'exclusió",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una llista d'exclusió reuneix telèfons, WhatsApp o correus als quals no s'ha de contactar. Cada llista té un «Tipus»:",
          },
          {
            tipo: "lista",
            items: [
              "Exclusió de tasques — Una llista pròpia: per exemple, contactes que han demanat que no se'ls truqui aquest trimestre.",
              "Governamental — Un registre oficial de no trucar.",
            ],
          },
          {
            tipo: "p",
            texto:
              "S'assigna a «Campanyes», al camp «Llista d'exclusió». Cada campanya fa servir una sola llista i, si no en tries cap, queda «Sense assignar».",
          },
        ],
      },
      {
        id: "listado",
        titulo: "El llistat",
        bloques: [
          {
            tipo: "lista",
            items: [
              "Nom — Nom de la llista. En fer-hi clic s'obre la seva edició.",
              "Tipus — «Exclusió de tasques» o «Governamental». Es pot filtrar per tipus.",
              "Contactes — Quantitat de contactes exclosos.",
            ],
          },
          {
            tipo: "p",
            texto:
              "A sobre de la taula hi ha un cercador, i les capçaleres permeten ordenar i filtrar. El botó «Nova llista» és a dalt a la dreta. El menú de cada fila (els tres punts) ofereix «Edita», «Descarrega» i «Elimina» (en vermell, amb confirmació). No hi ha accions massives.",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Crear i editar una llista",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Fes clic a «Nova llista». Per editar-ne una d'existent, fes clic al seu nom o a «Edita».",
              "A «Dades de la llista», escriu el «Nom» i tria el «Tipus».",
              "Fes clic a «Crea la llista» (o «Confirma» si estàs editant). «Cancel·la» surt sense desar.",
              "Carrega els contactes exclosos des de l'edició de la llista (consulta la secció següent).",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Ex.: «Excluidos Cobranzas Q4». És el que triaràs després a la campanya.",
              "Tipus — «Exclusió de tasques» o «Governamental». Per defecte, «Exclusió de tasques».",
            ],
          },
          {
            tipo: "p",
            texto:
              "La pantalla d'alta només demana aquestes dues dades: els contactes s'afegeixen després, obrint la llista.",
          },
        ],
      },
      {
        id: "contactos",
        titulo: "Els contactes exclosos",
        bloques: [
          {
            tipo: "p",
            texto:
              "A l'edició de la llista, la targeta «Contactes exclosos» mostra quants n'hi ha («1 contacte exclòs», «2 contactes exclosos») i una taula amb «Contacte» i «Tipus». Si la llista és buida, diu «Encara no hi ha contactes exclosos en aquesta llista.».",
          },
          {
            tipo: "pasos",
            items: [
              "Fes clic a «Afegeix un contacte».",
              "Escriu el «Contacte»: un telèfon (+54 11 4000-0000) o un correu (email@ejemplo.com).",
              "Tria el «Tipus»: «Trucada», «WhatsApp» o «Correu». Per defecte, «Trucada».",
              "Fes clic a «Afegeix». El botó està desactivat mentre el contacte estigui buit.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Cercar — El cercador «Cerca per contacte o tipus…» filtra la taula mentre escrius. Si no hi coincideix res, diu «Cap contacte no coincideix amb» el que has escrit. Només apareix quan la llista té contactes.",
              "Treure — La creu vermella «Treu el contacte» de cada fila el treu de la llista, sense demanar confirmació.",
            ],
          },
          {
            tipo: "nota",
            texto:
              "El tipus del contacte el tries tu: la pantalla no comprova que el text sigui coherent amb el tipus (per exemple, un correu marcat com a «Trucada») ni que el contacte no estigui repetit.",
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
              "On es fa servir — A «Projectes» i a «Campanyes»: una llista a cadascun. La campanya pot heretar la del projecte o triar-ne una altra.",
              "La descripció de la llista no s'edita en aquestes pantalles.",
            ],
          },
        ],
      },
    ],
  },
};
