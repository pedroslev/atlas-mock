import type { ContenidoPagina } from "@/lib/docs/tipos";

// Estados auxiliares: catálogo de estados de no-atención, con alta y edición
// en un cuadro de diálogo sobre el mismo listado.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Estados auxiliares",
    resumen:
      "Cómo definir los estados que un asesor puede elegir cuando no está atendiendo, como pausa, capacitación o reunión.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es y para qué sirve",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un estado auxiliar es el motivo por el que un asesor deja de atender un rato: almuerzo, capacitación, reunión, descanso, baño, un problema técnico. Cada estado tiene un nombre, un color y un ícono, que es como el asesor lo ve en su pantalla de trabajo. Mientras está en uno, no recibe interacciones nuevas.",
          },
          {
            tipo: "p",
            texto:
              "Acá armás la lista de estados de tu empresa. Quién puede usar cuáles se decide en «Grupos y roles»: cada grupo habilita los que quiera de esta lista, y cada persona ve los de sus grupos (ver «Usuarios»).",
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
              "La tabla muestra todos los estados, sin páginas, con un cuadro de búsqueda arriba. El botón «Crear estado auxiliar» abre el cuadro para armar uno nuevo.",
          },
          {
            tipo: "lista",
            items: [
              "Estado — Un punto del color del estado y su nombre.",
              "Color — El código del color (por ejemplo #FFC107). Esta columna no se puede filtrar.",
              "Ícono — El dibujo del ícono, pintado con el color del estado.",
              "Productivo — «Sí» si el estado está marcado como productivo; «No» si no. Esta columna no se puede filtrar.",
              "Admite transferencias — «Sí» si otro asesor puede transferirle una interacción o agregarlo a una conferencia en ese estado; «No» si no. Esta columna no se puede filtrar.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El menú de tres puntos de cada fila tiene «Editar», que abre el cuadro con los datos cargados, y «Eliminar», que pide confirmación.",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Cómo crear y editar un estado",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Para crear, tocá «Crear estado auxiliar». Para editar, elegí «Editar» en el menú de la fila.",
              "Se abre el cuadro «Nuevo estado auxiliar» (o «Editar <nombre>»). Completá «Nombre».",
              "Elegí un «Color».",
              "Elegí un «Ícono» de la grilla.",
              "Tildá «Estado productivo» si la persona sigue trabajando mientras está en ese estado.",
              "Tildá «Admite transferencias y conferencias» si otro asesor le puede pasar una interacción mientras está en ese estado.",
              "Tocá «Crear estado» (o «Guardar» si estás editando). Para salir sin cambios, «Cancelar».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nombre — Obligatorio (por ejemplo, «Ej: Capacitación»). El botón para guardar queda apagado mientras el nombre esté vacío o tenga solo espacios. Es lo que lee el asesor, así que usá un nombre que se entienda solo.",
              "Color — Se elige con el selector de color. Por defecto es #0074B5. Ayuda a reconocer el estado de un vistazo: por ejemplo, verde para el descanso y rojo para un problema técnico.",
              "Ícono — Se elige con un clic en la grilla; no hay que escribir nada. Por defecto es el círculo. El elegido se resalta y toma el color del estado. Hay 22 opciones: círculo, cubiertos, café, birrete, personas, puerta, portapapeles, mensaje, llave, cama, campana, reloj, pausa, premio, maletín, libro, estetoscopio, auto, corazón, auriculares, luna y prohibido.",
              "Estado productivo — Casilla, por defecto destildada. Tildala cuando la persona sigue trabajando aunque no atienda en Hermes: una capacitación, una reunión o la atención desde otra herramienta. No cambia cómo se ve el estado ni quién puede usarlo: en un estado productivo tampoco se reciben interacciones nuevas. Sirve para decidir qué pasa si la persona bloquea la computadora (ver «Reglas y relaciones»).",
              "Admite transferencias y conferencias — Casilla, por defecto destildada. Es aparte de «Estado productivo». Con la casilla tildada, otro asesor puede consultar a la persona, transferirle una interacción o agregarla como participante. El sistema sigue sin derivarle interacciones en ese estado.",
            ],
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Eliminar un estado",
        bloques: [
          {
            tipo: "p",
            texto:
              "Elegí «Eliminar» en el menú de la fila y confirmá en «¿Confirmás la eliminación?». El estado sale del listado.",
          },
          {
            tipo: "nota",
            texto:
              "Antes de eliminar un estado que ya usan tus grupos, revisá «Grupos y roles» para no dejar a nadie sin él.",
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
              "Dónde se usan — Los grupos habilitan estados desde «Grupos y roles» (con un buscador, pensado para listas largas) y el asesor los elige en su pantalla de trabajo con su nombre, color e ícono.",
              "Nombres — Conviene no repetirlos: si dos estados se llaman igual, el asesor no los distingue.",
              "Bloqueo de la computadora — En un estado que no es productivo (baño, descanso), bloquear la computadora no cambia nada: la persona sigue en el estado, con la sesión abierta y el tiempo corriendo. En un estado productivo, cada grupo elige en «Grupos y roles», solapa «Config. Hermes», entre tres opciones: sigue en el estado, pasa a No disponible o se cierra la sesión.",
            ],
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Auxiliary states",
    resumen:
      "How to define the states an agent can pick while not handling interactions, such as break, training or meeting.",
    secciones: [
      {
        id: "que-es",
        titulo: "What it is and what it is for",
        bloques: [
          {
            tipo: "p",
            texto:
              "An auxiliary state is the reason why an agent stops handling interactions for a while: lunch, training, a meeting, a break, the restroom, a technical problem. Each state has a name, a color and an icon, which is how the agent sees it on their work screen. While in one, they do not receive new interactions.",
          },
          {
            tipo: "p",
            texto:
              "Here you build your company's list of states. Who can use which is decided in “Groups and roles”: each group enables the ones it wants from this list, and each person sees those of their groups (see “Users”).",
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
              "The table shows all states, without pages, with a search box on top. The “Create auxiliary state” button opens the dialog to build a new one.",
          },
          {
            tipo: "lista",
            items: [
              "State — A dot in the state's color and its name.",
              "Color — The color code (for example #FFC107). This column cannot be filtered.",
              "Icon — The icon drawing, painted in the state's color.",
              "Productive — “Yes” if the state is marked as productive; “No” otherwise. This column cannot be filtered.",
              "Accepts transfers — “Yes” if another agent can transfer an interaction to them or add them to a conference in that state; “No” otherwise. This column can’t be filtered.",
            ],
          },
          {
            tipo: "p",
            texto:
              "Each row's three-dot menu has “Edit”, which opens the dialog with the data loaded, and “Delete”, which asks for confirmation.",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "How to create and edit a state",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "To create, click “Create auxiliary state”. To edit, choose “Edit” in the row menu.",
              "The “New auxiliary state” dialog opens (or “Edit <name>”). Fill in “Name”.",
              "Choose a “Color”.",
              "Choose an “Icon” from the grid.",
              "Check “Productive state” if the person keeps working while in that state.",
              "Check “Accepts transfers and conferences” if another agent can hand them an interaction while in that state.",
              "Click “Create state” (or “Save” if you are editing). To leave with no changes, “Cancel”.",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Name — Required (for example, “E.g.: Training”). The save button stays off while the name is empty or only spaces. It is what the agent reads, so use a name that explains itself.",
              "Color — Chosen with the color picker. The default is #0074B5. It helps recognize the state at a glance: for example, green for a break and red for a technical problem.",
              "Icon — Chosen with one click on the grid; there is nothing to type. The default is the circle. The chosen one is highlighted and takes the state's color. There are 22 options: circle, utensils, coffee, graduation cap, people, door, clipboard, message, wrench, bed, bell, clock, pause, award, briefcase, book, stethoscope, car, heart, headphones, moon and ban.",
              "Productive state — Checkbox, unchecked by default. Check it when the person keeps working even though they are not handling interactions in Hermes: a training session, a meeting or handling customers from another tool. It does not change how the state looks or who can use it: no new interactions arrive in a productive state either. It decides what happens if the person locks the computer (see “Rules and relations”).",
              "Accepts transfers and conferences — Checkbox, unchecked by default. It is separate from “Productive state”. When checked, another agent can consult the person, transfer an interaction to them or add them as a participant. The system still does not route interactions to them in that state.",
            ],
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Delete a state",
        bloques: [
          {
            tipo: "p",
            texto:
              "Choose “Delete” in the row menu and confirm in “Confirm deletion?”. The state leaves the list.",
          },
          {
            tipo: "nota",
            texto:
              "Before deleting a state your groups already use, check “Groups and roles” so nobody is left without it.",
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
              "Where they are used — Groups enable states from “Groups and roles” (with a search box, built for long lists) and the agent picks them on their work screen with their name, color and icon.",
              "Names — Better not to repeat them: if two states have the same name, the agent cannot tell them apart.",
              "Computer lock — In a state that is not productive (restroom, break), locking the computer changes nothing: the person stays in the state, with the session open and the time running. In a productive state, each group chooses in “Groups and roles”, “Config. Hermes” tab, among three options: stays in the state, switches to Not available or the session is closed.",
            ],
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Estados auxiliares",
    resumen:
      "Como definir os estados que um atendente pode escolher quando não está em atendimento, como pausa, treinamento ou reunião.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é e para que serve",
        bloques: [
          {
            tipo: "p",
            texto:
              "Um estado auxiliar é o motivo pelo qual um atendente deixa de atender por um tempo: almoço, treinamento, reunião, descanso, banheiro, um problema técnico. Cada estado tem um nome, uma cor e um ícone, que é como o atendente o vê na tela de trabalho. Enquanto está em um deles, não recebe interações novas.",
          },
          {
            tipo: "p",
            texto:
              "Aqui você monta a lista de estados da sua empresa. Quem pode usar quais é definido em «Grupos e funções»: cada grupo habilita os que quiser desta lista, e cada pessoa vê os dos seus grupos (veja «Usuários»).",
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
              "A tabela mostra todos os estados, sem páginas, com uma caixa de busca em cima. O botão «Criar estado auxiliar» abre a caixa de diálogo para montar um novo.",
          },
          {
            tipo: "lista",
            items: [
              "Estado — Um ponto da cor do estado e o nome dele.",
              "Cor — O código da cor (por exemplo #FFC107). Esta coluna não pode ser filtrada.",
              "Ícone — O desenho do ícone, pintado com a cor do estado.",
              "Produtivo — «Sim» se o estado está marcado como produtivo; «Não» se não está. Esta coluna não pode ser filtrada.",
              "Aceita transferências — «Sim» se outro atendente pode transferir uma interação para ele ou adicioná-lo a uma conferência nesse estado; «Não» se não pode. Esta coluna não pode ser filtrada.",
            ],
          },
          {
            tipo: "p",
            texto:
              "O menu de três pontos de cada linha tem «Editar», que abre a caixa de diálogo com os dados carregados, e «Excluir», que pede confirmação.",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Como criar e editar um estado",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Para criar, clique em «Criar estado auxiliar». Para editar, escolha «Editar» no menu da linha.",
              "Abre a caixa de diálogo «Novo estado auxiliar» (ou «Editar <nome>»). Preencha «Nome».",
              "Escolha uma «Cor».",
              "Escolha um «Ícone» da grade.",
              "Marque «Estado produtivo» se a pessoa continua trabalhando enquanto está nesse estado.",
              "Marque «Aceita transferências e conferências» se outro atendente pode passar uma interação para ela enquanto está nesse estado.",
              "Clique em «Criar estado» (ou «Salvar» se estiver editando). Para sair sem alterações, «Cancelar».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nome — Obrigatório (por exemplo, «Ex.: Treinamento»). O botão para salvar fica desativado enquanto o nome estiver vazio ou tiver só espaços. É o que o atendente lê, então use um nome que se entenda sozinho.",
              "Cor — Escolhida com o seletor de cor. O padrão é #0074B5. Ajuda a reconhecer o estado de relance: por exemplo, verde para o descanso e vermelho para um problema técnico.",
              "Ícone — Escolhido com um clique na grade; não é preciso digitar nada. O padrão é o círculo. O escolhido fica destacado e assume a cor do estado. Há 22 opções: círculo, talheres, café, capelo, pessoas, porta, prancheta, mensagem, chave, cama, sino, relógio, pausa, prêmio, maleta, livro, estetoscópio, carro, coração, fones de ouvido, lua e proibido.",
              "Estado produtivo — Caixa de seleção, desmarcada por padrão. Marque quando a pessoa continua trabalhando mesmo sem atender no Hermes: um treinamento, uma reunião ou o atendimento por outra ferramenta. Não muda como o estado aparece nem quem pode usá-lo: em um estado produtivo também não se recebem interações novas. Serve para decidir o que acontece se a pessoa bloquear o computador (veja «Regras e relações»).",
              "Aceita transferências e conferências — Caixa de seleção, desmarcada por padrão. É independente de «Estado produtivo». Com a caixa marcada, outro atendente pode consultar a pessoa, transferir uma interação para ela ou adicioná-la como participante. O sistema continua sem encaminhar interações para ela nesse estado.",
            ],
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Excluir um estado",
        bloques: [
          {
            tipo: "p",
            texto:
              "Escolha «Excluir» no menu da linha e confirme em «Confirma a exclusão?». O estado sai da listagem.",
          },
          {
            tipo: "nota",
            texto:
              "Antes de excluir um estado que seus grupos já usam, confira «Grupos e funções» para não deixar ninguém sem ele.",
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
              "Onde são usados — Os grupos habilitam estados em «Grupos e funções» (com uma busca, pensada para listas longas) e o atendente os escolhe na tela de trabalho com nome, cor e ícone.",
              "Nomes — É melhor não repeti-los: se dois estados têm o mesmo nome, o atendente não consegue diferenciá-los.",
              "Bloqueio do computador — Em um estado que não é produtivo (banheiro, descanso), bloquear o computador não muda nada: a pessoa continua no estado, com a sessão aberta e o tempo correndo. Em um estado produtivo, cada grupo escolhe em «Grupos e funções», aba «Config. Hermes», entre três opções: continua no estado, passa para Não disponível ou a sessão é encerrada.",
            ],
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Estats auxiliars",
    resumen:
      "Com definir els estats que un agent pot triar quan no està atenent, com ara pausa, formació o reunió.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és i per a què serveix",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un estat auxiliar és el motiu pel qual un agent deixa d'atendre una estona: dinar, formació, reunió, descans, lavabo, un problema tècnic. Cada estat té un nom, un color i una icona, que és com l'agent el veu a la seva pantalla de treball. Mentre hi és, no rep interaccions noves.",
          },
          {
            tipo: "p",
            texto:
              "Aquí muntes la llista d'estats de la teva empresa. Qui pot fer servir quins es decideix a «Grups i rols»: cada grup habilita els que vulgui d'aquesta llista, i cada persona veu els dels seus grups (consulta «Usuaris»).",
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
              "La taula mostra tots els estats, sense pàgines, amb un quadre de cerca a dalt. El botó «Crea un estat auxiliar» obre el quadre per crear-ne un de nou.",
          },
          {
            tipo: "lista",
            items: [
              "Estat — Un punt del color de l'estat i el seu nom.",
              "Color — El codi del color (per exemple #FFC107). Aquesta columna no es pot filtrar.",
              "Icona — El dibuix de la icona, pintat amb el color de l'estat.",
              "Productiu — «Sí» si l'estat està marcat com a productiu; «No» si no ho està. Aquesta columna no es pot filtrar.",
              "Admet transferències — «Sí» si un altre agent li pot transferir una interacció o afegir-lo a una conferència en aquest estat; «No» si no. Aquesta columna no es pot filtrar.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El menú de tres punts de cada fila té «Edita», que obre el quadre amb les dades carregades, i «Elimina», que demana confirmació.",
          },
        ],
      },
      {
        id: "crear-editar",
        titulo: "Com crear i editar un estat",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Per crear-ne un, fes clic a «Crea un estat auxiliar». Per editar-lo, tria «Edita» al menú de la fila.",
              "S'obre el quadre «Nou estat auxiliar» (o «Edita <nom>»). Omple «Nom».",
              "Tria un «Color».",
              "Tria una «Icona» de la graella.",
              "Marca «Estat productiu» si la persona continua treballant mentre és en aquest estat.",
              "Marca «Admet transferències i conferències» si un altre agent li pot passar una interacció mentre és en aquest estat.",
              "Fes clic a «Crea l'estat» (o «Desa» si estàs editant). Per sortir sense canvis, «Cancel·la».",
            ],
          },
          {
            tipo: "lista",
            items: [
              "Nom — Obligatori (per exemple, «Ex.: Formació»). El botó per desar queda desactivat mentre el nom estigui buit o només tingui espais. És el que llegeix l'agent, així que fes servir un nom que s'entengui sol.",
              "Color — Es tria amb el selector de color. Per defecte és #0074B5. Ajuda a reconèixer l'estat d'un cop d'ull: per exemple, verd per al descans i vermell per a un problema tècnic.",
              "Icona — Es tria amb un clic a la graella; no cal escriure res. Per defecte és el cercle. La triada es ressalta i agafa el color de l'estat. Hi ha 22 opcions: cercle, coberts, cafè, birret, persones, porta, porta-retalls, missatge, clau, llit, campana, rellotge, pausa, premi, maletí, llibre, estetoscopi, cotxe, cor, auriculars, lluna i prohibit.",
              "Estat productiu — Casella, desmarcada per defecte. Marca-la quan la persona continua treballant encara que no atengui a Hermes: una formació, una reunió o l'atenció des d'una altra eina. No canvia com es veu l'estat ni qui el pot fer servir: en un estat productiu tampoc no es reben interaccions noves. Serveix per decidir què passa si la persona bloqueja l'ordinador (consulta «Regles i relacions»).",
              "Admet transferències i conferències — Casella, desmarcada per defecte. És independent d'«Estat productiu». Amb la casella marcada, un altre agent pot consultar la persona, transferir-li una interacció o afegir-la com a participant. El sistema continua sense derivar-li interaccions en aquest estat.",
            ],
          },
        ],
      },
      {
        id: "eliminar",
        titulo: "Eliminar un estat",
        bloques: [
          {
            tipo: "p",
            texto:
              "Tria «Elimina» al menú de la fila i confirma a «Confirmes l'eliminació?». L'estat surt del llistat.",
          },
          {
            tipo: "nota",
            texto:
              "Abans d'eliminar un estat que ja fan servir els teus grups, revisa «Grups i rols» per no deixar ningú sense.",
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
              "On es fan servir — Els grups habiliten estats des de «Grups i rols» (amb un cercador, pensat per a llistes llargues) i l'agent els tria a la seva pantalla de treball amb el seu nom, color i icona.",
              "Noms — Convé no repetir-los: si dos estats es diuen igual, l'agent no els distingeix.",
              "Bloqueig de l'ordinador — En un estat que no és productiu (lavabo, descans), bloquejar l'ordinador no canvia res: la persona continua en l'estat, amb la sessió oberta i el temps corrent. En un estat productiu, cada grup tria a «Grups i rols», pestanya «Config. Hermes», entre tres opcions: continua en l'estat, passa a No disponible o es tanca la sessió.",
            ],
          },
        ],
      },
    ],
  },
};
