import type { ContenidoPagina } from "@/lib/docs/tipos";

// Usuarios: listado, alta, detalle y eliminación.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Usuarios",
    resumen:
      "Cómo dar de alta a las personas que usan la plataforma, habilitarlas o deshabilitarlas y ver qué permisos tienen en total.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es y para qué sirve",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Usuarios» es la lista de personas de tu empresa que pueden entrar a la plataforma: asesores, supervisores, administradores. Acá cargás quién es cada una (nombre y email) y decidís si puede entrar o no.",
          },
          {
            tipo: "p",
            texto:
              "Lo que cada persona puede hacer no se define acá, sino en «Grupos y roles». Cada usuario pertenece a uno o más grupos de trabajo (por ejemplo «Cobranzas») y recibe los permisos y los estados auxiliares de esos grupos. Esta pantalla te muestra el resultado, pero no lo cambia.",
          },
          {
            tipo: "nota",
            texto:
              "Una persona sin grupo puede iniciar sesión, pero no tiene permisos ni estados auxiliares hasta que la asignes a un grupo.",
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
              "La tabla muestra a todas las personas, sin páginas: si no entran en pantalla, te desplazás hacia abajo. Arriba tiene un cuadro de búsqueda y podés filtrar cada columna.",
          },
          { tipo: "sub", texto: "Columnas" },
          {
            tipo: "lista",
            items: [
              "Usuario — Las iniciales y el nombre de la persona. Tocá el nombre para abrir su detalle. Si apoyás el mouse sobre él, aparece una tarjeta con el email, si está habilitada o deshabilitada y los grupos a los que pertenece.",
              "Email — La dirección de correo de la persona.",
              "Estado — «Habilitado» o «Deshabilitado». Podés filtrar por uno de los dos.",
            ],
          },
          { tipo: "sub", texto: "Acciones" },
          {
            tipo: "p",
            texto:
              "El botón «Nuevo usuario» (arriba a la derecha) abre el formulario de alta. En cada fila, el menú de tres puntos tiene «Editar», que abre el detalle de la persona, y «Eliminar», que pide confirmación. «Eliminar» solo se puede usar si la persona está deshabilitada.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "Cómo crear un usuario",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En «Usuarios», tocá «Nuevo usuario».",
              "Completá «Nombre» y «Email».",
              "Si querés, elegí un «Grupo de trabajo». Podés buscarlo escribiendo en el desplegable.",
              "Tocá «Crear usuario». Si te arrepentís, tocá «Cancelar».",
            ],
          },
          { tipo: "sub", texto: "Campos de «Datos del usuario»" },
          {
            tipo: "lista",
            items: [
              "Nombre — Nombre y apellido de la persona (por ejemplo, «Ej: Marina Acosta»). Con él se arman las iniciales que se ven en el listado.",
              "Email — El correo de la persona (por ejemplo, «Ej: marina.acosta@bancosur.com»). Es el dato que identifica a la persona en el listado.",
              "Grupo de trabajo — Opcional. Arranca en «Sin asignar». Es una lista con buscador («Buscar grupo de trabajo...»). Si nada coincide, dice «No se encontró ningún grupo de trabajo.». Elegís un solo grupo; si la persona tiene que estar en más, sumala después desde «Grupos y roles».",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "Cómo editar un usuario",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En el listado, tocá el nombre de la persona o elegí «Editar» en el menú de la fila.",
              "Cambiá «Nombre», «Email» o el interruptor «Habilitado».",
              "Tocá «Guardar». Para volver sin cambios, «Cancelar».",
            ],
          },
          { tipo: "sub", texto: "Tarjeta «Usuario»" },
          {
            tipo: "lista",
            items: [
              "Nombre — Viene cargado con el nombre actual.",
              "Email — Viene cargado con el correo actual.",
              "Habilitado — Interruptor que muestra si la persona puede entrar. Si lo apagás, se le bloquea el acceso pero no se pierde su historial ni sus asignaciones, y lo podés volver a encender cuando quieras. Es lo ideal para una licencia o una baja temporal.",
            ],
          },
          { tipo: "sub", texto: "Tarjeta «Permisos y estados auxiliares»" },
          {
            tipo: "p",
            texto:
              "Es solo para consultar. Te dice cuántos grupos tiene la persona y muestra todo lo que puede hacer en total:",
          },
          {
            tipo: "lista",
            items: [
              "Permisos — Una etiqueta por sección con lo que puede hacer (por ejemplo «Campañas: Lectura, Escritura»). Si no tiene ninguno dice «Sin permisos asignados.».",
              "Estados auxiliares — Una etiqueta por cada estado que puede elegir cuando no está atendiendo, con su color. Si no tiene ninguno dice «Sin estados auxiliares asignados.».",
            ],
          },
          {
            tipo: "p",
            texto:
              "Lo que ves es la suma de lo que dan todos sus grupos, más lo que se le haya dado a esa persona en particular. Nunca se resta: los permisos solo se agregan. Los estados auxiliares dados a la persona en particular llevan la marca «+ individual».",
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Deshabilitar y eliminar",
        bloques: [
          {
            tipo: "p",
            texto:
              "Son dos acciones distintas, a propósito. Deshabilitar se puede deshacer: bloquea el acceso pero guarda el historial y las asignaciones. Eliminar es definitivo: se pierde el registro de la persona. Por eso solo se puede eliminar a alguien que ya está deshabilitado.",
          },
          {
            tipo: "pasos",
            items: [
              "Abrí el detalle de la persona y apagá el interruptor «Habilitado».",
              "Bajá hasta la tarjeta «Zona de peligro» y tocá «Eliminar usuario». Mientras la persona siga habilitada, el botón está apagado y, si apoyás el mouse, dice «Deshabilitá el usuario antes de poder eliminarlo».",
              "Confirmá en el cuadro «¿Eliminar a <nombre>?». Te avisa que la acción es permanente y no se puede deshacer.",
            ],
          },
          {
            tipo: "p",
            texto:
              "También podés eliminar desde el menú de la fila del listado. Si la persona está habilitada, la opción aparece apagada.",
          },
          {
            tipo: "nota",
            texto:
              "Ante la duda, deshabilitá. Eliminar no tiene vuelta atrás.",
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
              "Grupos — Una persona puede estar en más de un grupo y sus permisos se suman. Se asigna desde «Grupos y roles», en la solapa «General» del grupo.",
              "Estados auxiliares — Los que ve una persona salen de sus grupos. Se crean en «Estados auxiliares».",
              "Eliminar — Solo con la persona deshabilitada.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Users",
    resumen:
      "How to add the people who use the platform, enable or disable them and see which permissions they have overall.",
    secciones: [
      {
        id: "que-es",
        titulo: "What it is and what it is for",
        bloques: [
          {
            tipo: "p",
            texto:
              "“Users” is the list of people in your company who can sign in to the platform: agents, supervisors, administrators. Here you enter who each person is (name and email) and decide whether they can sign in.",
          },
          {
            tipo: "p",
            texto:
              "What each person can do is not defined here, but in “Groups and roles”. Every user belongs to one or more working groups (for example “Cobranzas”) and receives the permissions and auxiliary states of those groups. This screen shows you the result, but does not change it.",
          },
          {
            tipo: "nota",
            texto:
              "A person without a group can sign in, but has no permissions or auxiliary states until you assign them to a group.",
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
              "The table shows everybody, without pages: if they do not fit on screen, you scroll down. It has a search box on top and you can filter each column.",
          },
          { tipo: "sub", texto: "Columns" },
          {
            tipo: "lista",
            items: [
              "User — The person's initials and name. Click the name to open their detail. If you hover over it, a card shows the email, whether they are enabled or disabled and the groups they belong to.",
              "Email — The person's email address.",
              "State — “Enabled” or “Disabled”. You can filter by either one.",
            ],
          },
          { tipo: "sub", texto: "Actions" },
          {
            tipo: "p",
            texto:
              "The “New user” button (top right) opens the creation form. On each row, the three-dot menu has “Edit”, which opens the person's detail, and “Delete”, which asks for confirmation. “Delete” can only be used if the person is disabled.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "How to create a user",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In “Users”, click “New user”.",
              "Fill in “Name” and “Email”.",
              "If you want, pick a “Working group”. You can search it by typing in the dropdown.",
              "Click “Create user”. If you change your mind, click “Cancel”.",
            ],
          },
          { tipo: "sub", texto: "Fields in “User details”" },
          {
            tipo: "lista",
            items: [
              "Name — The person's full name (for example, “e.g. Marina Acosta”). It is used to build the initials shown in the list.",
              "Email — The person's email (for example, “e.g. marina.acosta@bancosur.com”). It is the data that identifies the person in the list.",
              "Working group — Optional. It starts at “Unassigned”. It is a list with a search box (“Search working group...”). If nothing matches, it says “No working group found.”. You choose one group; if the person has to be in more, add them later from “Groups and roles”.",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "How to edit a user",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In the list, click the person's name or choose “Edit” in the row menu.",
              "Change “Name”, “Email” or the “Enabled” switch.",
              "Click “Save”. To go back with no changes, “Cancel”.",
            ],
          },
          { tipo: "sub", texto: "“User” card" },
          {
            tipo: "lista",
            items: [
              "Name — Loaded with the current name.",
              "Email — Loaded with the current email.",
              "Enabled — Switch that shows whether the person can sign in. If you turn it off, their access is blocked but their history and assignments are kept, and you can turn it on again whenever you want. It is ideal for a leave or a temporary absence.",
            ],
          },
          { tipo: "sub", texto: "“Permissions and auxiliary states” card" },
          {
            tipo: "p",
            texto:
              "It is for consultation only. It tells you how many groups the person has and shows everything they can do in total:",
          },
          {
            tipo: "lista",
            items: [
              "Permissions — One tag per section with what they can do (for example “Campaigns: Read, Write”). If they have none it says “No permissions assigned.”.",
              "Auxiliary states — One tag for each state they can pick when they are not handling interactions, with its color. If they have none it says “No auxiliary states assigned.”.",
            ],
          },
          {
            tipo: "p",
            texto:
              "What you see is the sum of what all their groups give, plus whatever was given to that person in particular. Nothing is ever subtracted: permissions are only added. Auxiliary states given to the person in particular carry the “+ individual” mark.",
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Disable and delete",
        bloques: [
          {
            tipo: "p",
            texto:
              "They are two different actions, on purpose. Disabling can be undone: it blocks access but keeps the history and assignments. Deleting is final: the person's record is lost. That is why you can only delete someone who is already disabled.",
          },
          {
            tipo: "pasos",
            items: [
              "Open the person's detail and turn off the “Enabled” switch.",
              "Scroll to the “Danger zone” card and click “Delete user”. While the person is still enabled, the button is off and, if you hover over it, it says “Disable the user before you can delete them”.",
              "Confirm in the “Delete <name>?” dialog. It warns you that the action is permanent and cannot be undone.",
            ],
          },
          {
            tipo: "p",
            texto:
              "You can also delete from the row menu in the list. If the person is enabled, the option appears turned off.",
          },
          {
            tipo: "nota",
            texto: "When in doubt, disable. Deleting cannot be undone.",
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
              "Groups — A person can be in more than one group and their permissions add up. It is assigned from “Groups and roles”, in the group's “General” tab.",
              "Auxiliary states — The ones a person sees come from their groups. They are created in “Auxiliary states”.",
              "Delete — Only with the person disabled.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Usuários",
    resumen:
      "Como cadastrar as pessoas que usam a plataforma, habilitá-las ou desabilitá-las e ver quais permissões elas têm no total.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é e para que serve",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Usuários» é a lista de pessoas da sua empresa que podem entrar na plataforma: atendentes, supervisores, administradores. Aqui você cadastra quem é cada uma (nome e e-mail) e decide se pode entrar ou não.",
          },
          {
            tipo: "p",
            texto:
              "O que cada pessoa pode fazer não é definido aqui, mas em «Grupos e funções». Cada usuário pertence a um ou mais grupos de trabalho (por exemplo «Cobranzas») e recebe as permissões e os estados auxiliares desses grupos. Esta tela mostra o resultado, mas não o altera.",
          },
          {
            tipo: "nota",
            texto:
              "Uma pessoa sem grupo consegue fazer login, mas não tem permissões nem estados auxiliares até que você a atribua a um grupo.",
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
              "A tabela mostra todas as pessoas, sem páginas: se não couberem na tela, você rola para baixo. No topo há um campo de pesquisa e você pode filtrar cada coluna.",
          },
          { tipo: "sub", texto: "Colunas" },
          {
            tipo: "lista",
            items: [
              "Usuário — As iniciais e o nome da pessoa. Toque no nome para abrir o detalhe. Se você passar o mouse sobre ele, aparece um cartão com o e-mail, se está habilitada ou desabilitada e os grupos aos quais pertence.",
              "E-mail — O endereço de e-mail da pessoa.",
              "Situação — «Habilitado» ou «Desabilitado». Você pode filtrar por um dos dois.",
            ],
          },
          { tipo: "sub", texto: "Ações" },
          {
            tipo: "p",
            texto:
              "O botão «Novo usuário» (no canto superior direito) abre o formulário de cadastro. Em cada linha, o menu de três pontos tem «Editar», que abre o detalhe da pessoa, e «Excluir», que pede confirmação. «Excluir» só pode ser usado se a pessoa estiver desabilitada.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "Como criar um usuário",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Em «Usuários», toque em «Novo usuário».",
              "Preencha «Nome» e «E-mail».",
              "Se quiser, escolha um «Grupo de trabalho». Você pode pesquisá-lo digitando na lista suspensa.",
              "Toque em «Criar usuário». Se mudar de ideia, toque em «Cancelar».",
            ],
          },
          { tipo: "sub", texto: "Campos de «Dados do usuário»" },
          {
            tipo: "lista",
            items: [
              "Nome — Nome e sobrenome da pessoa (por exemplo, «Ex.: Marina Acosta»). Com ele são formadas as iniciais que aparecem na listagem.",
              "E-mail — O e-mail da pessoa (por exemplo, «Ex.: marina.acosta@bancosur.com»). É o dado que identifica a pessoa na listagem.",
              "Grupo de trabalho — Opcional. Começa em «Sem atribuição». É uma lista com pesquisa («Pesquisar grupo de trabalho...»). Se nada coincidir, diz «Nenhum grupo de trabalho encontrado.». Você escolhe um único grupo; se a pessoa precisar estar em mais, adicione-a depois em «Grupos e funções».",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "Como editar um usuário",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Na listagem, toque no nome da pessoa ou escolha «Editar» no menu da linha.",
              "Altere «Nome», «E-mail» ou o interruptor «Habilitado».",
              "Toque em «Salvar». Para voltar sem alterações, «Cancelar».",
            ],
          },
          { tipo: "sub", texto: "Cartão «Usuário»" },
          {
            tipo: "lista",
            items: [
              "Nome — Vem preenchido com o nome atual.",
              "E-mail — Vem preenchido com o e-mail atual.",
              "Habilitado — Interruptor que mostra se a pessoa pode entrar. Se você desligá-lo, o acesso é bloqueado, mas o histórico e as atribuições não se perdem, e você pode ligá-lo de novo quando quiser. É o ideal para uma licença ou um afastamento temporário.",
            ],
          },
          { tipo: "sub", texto: "Cartão «Permissões e estados auxiliares»" },
          {
            tipo: "p",
            texto:
              "É só para consulta. Mostra quantos grupos a pessoa tem e tudo o que ela pode fazer no total:",
          },
          {
            tipo: "lista",
            items: [
              "Permissões — Uma etiqueta por seção com o que ela pode fazer (por exemplo «Campanhas: Leitura, Escrita»). Se não tiver nenhuma, diz «Sem permissões atribuídas.».",
              "Estados auxiliares — Uma etiqueta para cada estado que ela pode escolher quando não está atendendo, com sua cor. Se não tiver nenhum, diz «Sem estados auxiliares atribuídos.».",
            ],
          },
          {
            tipo: "p",
            texto:
              "O que você vê é a soma do que todos os grupos dela concedem, mais o que tiver sido concedido a essa pessoa em particular. Nunca se subtrai: as permissões só se somam. Os estados auxiliares concedidos à pessoa em particular levam a marca «+ individual».",
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Desabilitar e excluir",
        bloques: [
          {
            tipo: "p",
            texto:
              "São duas ações diferentes, de propósito. Desabilitar pode ser desfeito: bloqueia o acesso, mas guarda o histórico e as atribuições. Excluir é definitivo: o registro da pessoa é perdido. Por isso só é possível excluir alguém que já está desabilitado.",
          },
          {
            tipo: "pasos",
            items: [
              "Abra o detalhe da pessoa e desligue o interruptor «Habilitado».",
              "Desça até o cartão «Zona de perigo» e toque em «Excluir usuário». Enquanto a pessoa continuar habilitada, o botão fica desativado e, se você passar o mouse, diz «Desabilite o usuário antes de poder excluí-lo».",
              "Confirme na janela «Excluir <nome>?». Ela avisa que a ação é permanente e não pode ser desfeita.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Você também pode excluir pelo menu da linha na listagem. Se a pessoa estiver habilitada, a opção aparece desativada.",
          },
          {
            tipo: "nota",
            texto:
              "Na dúvida, desabilite. Excluir não tem volta.",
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
              "Grupos — Uma pessoa pode estar em mais de um grupo e suas permissões se somam. É atribuída em «Grupos e funções», na aba «Geral» do grupo.",
              "Estados auxiliares — Os que uma pessoa vê vêm dos seus grupos. São criados em «Estados auxiliares».",
              "Excluir — Só com a pessoa desabilitada.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Usuaris",
    resumen:
      "Com donar d'alta les persones que fan servir la plataforma, habilitar-les o deshabilitar-les i veure quins permisos tenen en total.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és i per a què serveix",
        bloques: [
          {
            tipo: "p",
            texto:
              "«Usuaris» és la llista de persones de la teva empresa que poden entrar a la plataforma: agents, supervisors, administradors. Aquí hi carregues qui és cadascuna (nom i correu electrònic) i decideixes si pot entrar o no.",
          },
          {
            tipo: "p",
            texto:
              "El que pot fer cada persona no es defineix aquí, sinó a «Grups i rols». Cada usuari pertany a un o més grups de treball (per exemple «Cobranzas») i rep els permisos i els estats auxiliars d'aquests grups. Aquesta pantalla et mostra el resultat, però no el canvia.",
          },
          {
            tipo: "nota",
            texto:
              "Una persona sense grup pot iniciar la sessió, però no té permisos ni estats auxiliars fins que l'assignis a un grup.",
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
              "La taula mostra totes les persones, sense pàgines: si no hi caben a la pantalla, et desplaces cap avall. A dalt hi ha un quadre de cerca i pots filtrar cada columna.",
          },
          { tipo: "sub", texto: "Columnes" },
          {
            tipo: "lista",
            items: [
              "Usuari — Les inicials i el nom de la persona. Toca el nom per obrir-ne el detall. Si hi passes el ratolí per sobre, apareix una targeta amb el correu, si està habilitada o deshabilitada i els grups als quals pertany.",
              "Correu electrònic — L'adreça de correu de la persona.",
              "Estat — «Habilitat» o «Deshabilitat». Pots filtrar per un dels dos.",
            ],
          },
          { tipo: "sub", texto: "Accions" },
          {
            tipo: "p",
            texto:
              "El botó «Nou usuari» (a dalt a la dreta) obre el formulari d'alta. A cada fila, el menú de tres punts té «Edita», que obre el detall de la persona, i «Elimina», que demana confirmació. «Elimina» només es pot fer servir si la persona està deshabilitada.",
          },
        ],
      },
      {
        id: "crear",
        titulo: "Com crear un usuari",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "A «Usuaris», toca «Nou usuari».",
              "Completa «Nom» i «Correu electrònic».",
              "Si vols, tria un «Grup de treball». El pots cercar escrivint al desplegable.",
              "Toca «Crea usuari». Si t'ho repenses, toca «Cancel·la».",
            ],
          },
          { tipo: "sub", texto: "Camps de «Dades de l'usuari»" },
          {
            tipo: "lista",
            items: [
              "Nom — Nom i cognom de la persona (per exemple, «Ex.: Marina Acosta»). Amb ell es formen les inicials que es veuen al llistat.",
              "Correu electrònic — El correu de la persona (per exemple, «Ex.: marina.acosta@bancosur.com»). És la dada que identifica la persona al llistat.",
              "Grup de treball — Opcional. Comença a «Sense assignar». És una llista amb cercador («Cerca un grup de treball...»). Si no coincideix res, diu «No s'ha trobat cap grup de treball.». Tries un sol grup; si la persona ha de ser a més grups, afegeix-la després des de «Grups i rols».",
            ],
          },
        ],
      },
      {
        id: "editar",
        titulo: "Com editar un usuari",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Al llistat, toca el nom de la persona o tria «Edita» al menú de la fila.",
              "Canvia «Nom», «Correu electrònic» o l'interruptor «Habilitat».",
              "Toca «Desa». Per tornar sense canvis, «Cancel·la».",
            ],
          },
          { tipo: "sub", texto: "Targeta «Usuari»" },
          {
            tipo: "lista",
            items: [
              "Nom — Ve carregat amb el nom actual.",
              "Correu electrònic — Ve carregat amb el correu actual.",
              "Habilitat — Interruptor que mostra si la persona pot entrar. Si l'apagues, se li bloqueja l'accés però no se'n perden l'historial ni les assignacions, i el pots tornar a encendre quan vulguis. És l'ideal per a una baixa temporal o un permís.",
            ],
          },
          { tipo: "sub", texto: "Targeta «Permisos i estats auxiliars»" },
          {
            tipo: "p",
            texto:
              "És només de consulta. Et diu quants grups té la persona i mostra tot el que pot fer en total:",
          },
          {
            tipo: "lista",
            items: [
              "Permisos — Una etiqueta per secció amb el que pot fer (per exemple «Campanyes: Lectura, Escriptura»). Si no en té cap, diu «Sense permisos assignats.».",
              "Estats auxiliars — Una etiqueta per cada estat que pot triar quan no està atenent, amb el seu color. Si no en té cap, diu «Sense estats auxiliars assignats.».",
            ],
          },
          {
            tipo: "p",
            texto:
              "El que veus és la suma del que donen tots els seus grups, més el que s'hagi donat a aquesta persona en particular. Mai no es resta: els permisos només s'afegeixen. Els estats auxiliars donats a la persona en particular porten la marca «+ individual».",
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Deshabilitar i eliminar",
        bloques: [
          {
            tipo: "p",
            texto:
              "Són dues accions diferents, expressament. Deshabilitar es pot desfer: bloqueja l'accés però conserva l'historial i les assignacions. Eliminar és definitiu: es perd el registre de la persona. Per això només es pot eliminar algú que ja està deshabilitat.",
          },
          {
            tipo: "pasos",
            items: [
              "Obre el detall de la persona i apaga l'interruptor «Habilitat».",
              "Baixa fins a la targeta «Zona de perill» i toca «Elimina l'usuari». Mentre la persona continuï habilitada, el botó està desactivat i, si hi passes el ratolí, diu «Deshabilita l'usuari abans de poder-lo eliminar».",
              "Confirma al quadre «Vols eliminar <nom>?». T'avisa que l'acció és permanent i no es pot desfer.",
            ],
          },
          {
            tipo: "p",
            texto:
              "També pots eliminar des del menú de la fila del llistat. Si la persona està habilitada, l'opció apareix desactivada.",
          },
          {
            tipo: "nota",
            texto:
              "En cas de dubte, deshabilita. Eliminar no té marxa enrere.",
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
              "Grups — Una persona pot ser a més d'un grup i els seus permisos se sumen. S'assigna des de «Grups i rols», a la pestanya «General» del grup.",
              "Estats auxiliars — Els que veu una persona surten dels seus grups. Es creen a «Estats auxiliars».",
              "Eliminar — Només amb la persona deshabilitada.",
            ],
          },
        ],
      },
    ],
  },
};
