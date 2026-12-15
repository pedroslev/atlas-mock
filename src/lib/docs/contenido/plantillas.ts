// MOCK: ayuda de la sección Plantillas de mensajes.
// REAL: igual; es contenido de documentación del front, no hay endpoint.

import type { ContenidoPagina } from "@/lib/docs/tipos";

// Plantillas de mensajes: catálogo, grupos, editor y uso desde Hermes.
export const contenido: ContenidoPagina = {
  es: {
    titulo: "Plantillas de mensajes",
    resumen:
      "Cómo dejar precargados los mensajes que tus asesores usan todo el tiempo en chat, email y SMS, agruparlos y asignarlos a tus campañas.",
    secciones: [
      {
        id: "que-es",
        titulo: "Qué es una plantilla de mensaje",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una plantilla es un mensaje escrito de antemano que el asesor carga en el cuadro de mensaje de Hermes con un clic o escribiendo «/», lo ajusta si hace falta y lo envía: el saludo inicial, un pedido de datos, un aviso de demora, una propuesta con su archivo adjunto.",
          },
          {
            tipo: "p",
            texto:
              "Las plantillas se crean una sola vez en el «Catálogo» y se reutilizan. Un grupo de plantillas es el conjunto que ofrecés para trabajar, y el grupo es lo que se asigna a una campaña: en «Campañas», el campo «Grupo de plantillas» te deja elegirlo. Si no se asigna, la campaña hereda el del proyecto.",
          },
          { tipo: "p", texto: "La pantalla tiene dos solapas: «Grupos» y «Catálogo»." },
        ],
      },
      {
        id: "editor",
        titulo: "Crear o editar una plantilla",
        bloques: [
          {
            tipo: "p",
            texto:
              "La pantalla tiene dos partes: «Datos» (nombre, descripción, si está activa y en qué canales se ofrece) y «Mensaje» (el texto, las variables y los archivos). El mensaje se escribe una vez y Atlas lo adapta a lo que admite cada canal: en chat web y WhatsApp va con negrita, cursiva, tachado, listas y enlaces; en SMS y en las redes sociales va solo el texto; el email es texto plano o HTML. La vista previa queda al lado del mensaje y muestra cómo lo recibe el cliente («Chat y WhatsApp», «Redes», «Email», «SMS»), mientras lo escribís.",
          },
          { tipo: "sub", texto: "Campos" },
          {
            tipo: "lista",
            items: [
              "Nombre — Lo que busca el asesor en el selector.",
              "Descripción — Cuándo conviene usarla. El asesor la ve debajo del nombre.",
              "Activa — Inactiva no se ofrece al asesor, pero no se pierde.",
              "Canales en los que se ofrece — Tres grupos: Email (solo), SMS (solo) y mensajería (Chat, WhatsApp, Instagram, Facebook, TikTok, X, Telegram y LinkedIn), que se combinan entre sí. Al marcar Email o SMS se desmarcan los demás canales solos; al marcar uno de mensajería se desmarcan Email y SMS. En mensajería, el botón «Tildar todos» / «Destildar todos» marca o desmarca los ocho a la vez. Una plantilla nueva nace con toda la mensajería marcada.",
              "Asunto — Solo para email. Puede llevar variables.",
              "Formato del cuerpo — Solo en email: texto plano (por defecto) o HTML. Con HTML, el cuadro de texto es el código del cuerpo, en dos pestañas: «HTML» (el contenido del cuerpo) y «CSS» (los estilos). Al elegir HTML la barra lateral se cierra y la vista previa se agranda; con «Escritorio» y «Móvil» ves el correo a 600 y a 375 píxeles. La vista previa no ejecuta scripts.",
              "Mensaje — El texto, en mensajería, con la barra de formato (negrita, cursiva, tachado, lista, lista numerada, enlace y emoji) y los botones «Insertar variable» e «Insertar archivo». En SMS es texto plano, sin barra de formato ni archivos. En email no hay barra de formato: se escribe en texto plano o en HTML y los archivos van adjuntos.",
              "Largo del mensaje — Debajo del cuadro hay un contador por cada canal marcado, con el texto ya con las variables de ejemplo: Chat, WhatsApp y Telegram 4.096 caracteres; Instagram 1.000 bytes (un acento ocupa 2 y un emoji 4); Facebook 2.000; TikTok 6.000; X y LinkedIn 10.000. En SMS se cuentan segmentos (160 caracteres, o 153 por segmento si hay más de uno; con acentos como «á» o con emojis pasa a 70 y 67), hasta 10. Si un canal se pasa, el contador se pone en rojo con «excede en N», y no se puede guardar hasta recortar el texto o desmarcar ese canal. El email no tiene tope.",
              "Validación del email — En una plantilla de email con HTML, el panel «Validación» avisa de lo que impide guardar: etiquetas como script, iframe o form, atributos como onclick, enlaces con esquemas no permitidos, CSS con @import o expression(), y etiquetas, comillas o llaves sin cerrar. También avisa, sin bloquear, de estilos que muchos clientes de correo no soportan (position, float, flex, grid), imágenes sin texto alternativo y anchos de más de 600 px. Tocá un problema para ir a su línea. La vista previa siempre limpia el HTML y el CSS antes de mostrarlos.",
              "Enlace — En mensajería, el enlace debe empezar con http://, https://, mailto: o tel:.",
              "Archivos — «Insertar archivo» abre el selector de archivos de tu equipo y deja el archivo dentro del texto, donde está el cursor. En chat sale como mensaje aparte en ese punto (texto, archivo, texto); en email va adjunto; SMS no los admite.",
            ],
          },
          { tipo: "sub", texto: "Variables" },
          {
            tipo: "p",
            texto:
              "Una variable es un dato que Atlas completa solo al cargar la plantilla: el nombre del cliente, su deuda, el nombre de la campaña, el del asesor. Se eligen de la lista «Insertar variable», agrupadas por origen (datos básicos, formas de contacto e información adicional del cliente; campaña; asesor); también podés escribir «cliente.» (o «client.» si usás Atlas en inglés o catalán) al comienzo de una palabra, en el asunto o en el mensaje, y elegir de la lista que aparece, que se filtra mientras seguís escribiendo (flechas para moverte, Enter o Tab para elegir, Esc para cerrar). Todas quedan escritas como «{{cliente.nombre}}», «{{campania.nombre}}» o «{{asesor.nombre}}». Las variables del cliente son los campos de su ficha, y ves solo los que tu grupo de trabajo puede ver en «Ficha del cliente».",
          },
          {
            tipo: "p",
            texto:
              "Si el cliente no tiene ese dato, la variable queda visible en el mensaje tal cual, igual que la ves en el editor, y Hermes la reemplaza por el nombre del dato entre corchetes, por ejemplo [NOMBRE] o [EMAIL], lo avisa sobre el cuadro de mensaje (con una ayuda al pasar por encima de cada uno) y no deja enviar hasta que el asesor lo completa a mano. Hermes tampoco deja enviar un mensaje que pase el límite del chat (4.096 caracteres).",
          },
        ],
      },
      {
        id: "grupos",
        titulo: "Grupos y campañas",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un grupo reúne plantillas del catálogo. Desde la edición del grupo, «Agregar del catálogo» suma plantillas existentes y la cruz las quita del grupo sin borrarlas. Una misma plantilla puede estar en varios grupos.",
          },
          {
            tipo: "p",
            texto:
              "Cada campaña tiene, como mucho, un grupo de plantillas. En la campaña, además, elegís la «Plantilla por defecto» para cada canal: Hermes la deja precargada en el cuadro de mensaje al abrir la conversación, con las variables ya resueltas. El asesor la revisa y la envía; nunca se envía sola.",
          },
          {
            tipo: "nota",
            texto:
              "Eliminar un grupo no borra sus plantillas, pero las campañas que lo usaban quedan sin grupo de plantillas hasta que les asignes otro.",
          },
        ],
      },
      {
        id: "hermes",
        titulo: "Cómo la usa el asesor",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "En el cuadro de mensaje, escribe «/» (con el cuadro vacío) o toca el botón «Plantillas».",
              "Busca por nombre o por una palabra del mensaje. Ve las plantillas del grupo de la campaña, con su descripción y la cantidad de archivos.",
              "Elige una: el texto entra con los datos del cliente ya puestos y los archivos en su lugar, que al enviar salen como mensaje aparte. Si ya había texto escrito, elige entre «Insertar debajo» o «Reemplazar»: Enter reemplaza, Shift+Enter inserta debajo.",
              "Ajusta lo que quiera y envía con Enter.",
            ],
          },
          {
            tipo: "p",
            texto:
              "El asesor ve solo las plantillas activas del grupo de la campaña que se ofrecen en el canal de esa conversación.",
          },
        ],
      },
    ],
  },
  en: {
    titulo: "Message templates",
    resumen:
      "How to preload the messages your agents use all the time on chat, email and SMS, group them and assign them to your campaigns.",
    secciones: [
      {
        id: "que-es",
        titulo: "What a message template is",
        bloques: [
          {
            tipo: "p",
            texto:
              "A template is a message written in advance that the agent loads into the Hermes message box with one click or by typing «/», adjusts if needed and sends: the opening greeting, a request for details, a delay notice, an offer with its attached file.",
          },
          {
            tipo: "p",
            texto:
              "Templates are created once in the «Catalog» and reused. A template group is the set you offer to work with, and the group is what gets assigned to a campaign: in «Campaigns», the «Template group» field lets you choose it. If none is assigned, the campaign inherits the project's.",
          },
          { tipo: "p", texto: "The screen has two tabs: «Groups» and «Catalog»." },
        ],
      },
      {
        id: "editor",
        titulo: "Create or edit a template",
        bloques: [
          {
            tipo: "p",
            texto:
              "The screen has two parts: «Details» (name, description, whether it's active and on which channels it's offered) and «Message» (the text, the variables and the files). The message is written once and Atlas adapts it to what each channel supports: on web chat and WhatsApp it goes with bold, italics, strikethrough, lists and links; on SMS and social networks only the text goes; email is plain text or HTML. The preview sits next to the message and shows how the customer receives it («Chat & WhatsApp», «Social», «Email», «SMS») while you write.",
          },
          { tipo: "sub", texto: "Fields" },
          {
            tipo: "lista",
            items: [
              "Name — What the agent searches for in the picker.",
              "Description — When it's worth using. The agent sees it below the name.",
              "Active — An inactive template isn't offered to the agent, but it isn't lost.",
              "Offered on channels — Three groups: Email (on its own), SMS (on its own) and messaging (Chat, WhatsApp, Instagram, Facebook, TikTok, X, Telegram and LinkedIn), which can be combined with each other. Checking Email or SMS unchecks the other channels automatically; checking a messaging one unchecks Email and SMS. In messaging, the «Check all» / «Uncheck all» button checks or unchecks all eight at once. A new template starts with all messaging checked.",
              "Subject — Email only. It can contain variables.",
              "Body format — Email only: plain text (default) or HTML. With HTML, the text box is the body's code, in two tabs: «HTML» (the body content) and «CSS» (the styles). Choosing HTML closes the sidebar and enlarges the preview; with «Desktop» and «Mobile» you see the email at 600 and 375 pixels. The preview doesn't run scripts.",
              "Message — The text, in messaging, with the formatting bar (bold, italics, strikethrough, list, numbered list, link and emoji) and the «Insert variable» and «Insert file» buttons. On SMS it's plain text, with no formatting bar or files. On email there's no formatting bar: you write in plain text or HTML and files go as attachments.",
              "Message length — Below the box there's a counter for each checked channel, with the text already using the sample variables: Chat, WhatsApp and Telegram 4,096 characters; Instagram 1,000 bytes (an accented letter takes 2 and an emoji 4); Facebook 2,000; TikTok 6,000; X and LinkedIn 10,000. On SMS segments are counted (160 characters, or 153 per segment if there's more than one; with accents like «á» or with emojis it drops to 70 and 67), up to 10. If a channel goes over, the counter turns red with «over by N», and you can't save until you trim the text or uncheck that channel. Email has no limit.",
              "Email validation — In an HTML email template, the «Validation» panel warns about what prevents saving: tags like script, iframe or form, attributes like onclick, links with disallowed schemes, CSS with @import or expression(), and unclosed tags, quotes or braces. It also warns, without blocking, about styles many email clients don't support (position, float, flex, grid), images without alt text and widths over 600 px. Tap a problem to jump to its line. The preview always cleans the HTML and CSS before showing them.",
              "Link — In messaging, the link must start with http://, https://, mailto: or tel:.",
              "Files — «Insert file» opens your computer's file picker and places the file inside the text, where the cursor is. In chat it goes out as a separate message at that point (text, file, text); in email it goes as an attachment; SMS doesn't accept them.",
            ],
          },
          { tipo: "sub", texto: "Variables" },
          {
            tipo: "p",
            texto:
              "A variable is a piece of data Atlas fills in automatically when the template is loaded: the customer's name, their debt, the campaign name, the agent's name. You pick them from the «Insert variable» list, grouped by source (basic data, contact methods and additional information about the customer; campaign; agent); you can also type «client.» (or «cliente.» if you use Atlas in Spanish or Portuguese) at the start of a word, in the subject or in the message, and pick from the list that appears, which filters as you keep typing (arrows to move, Enter or Tab to pick, Esc to close). They're all written as «{{cliente.nombre}}», «{{campania.nombre}}» or «{{asesor.nombre}}». The customer variables are the fields of their record, and you only see the ones your working group can see in «Customer record».",
          },
          {
            tipo: "p",
            texto:
              "If the customer doesn't have that data, the variable stays visible in the message as is, just as you see it in the editor, and Hermes replaces it with the data name in brackets, for example [NOMBRE] or [EMAIL], flags it above the message box (with a tooltip when hovering over each one) and doesn't allow sending until the agent fills it in by hand. Hermes also doesn't allow sending a message over the chat limit (4,096 characters).",
          },
        ],
      },
      {
        id: "grupos",
        titulo: "Groups and campaigns",
        bloques: [
          {
            tipo: "p",
            texto:
              "A group brings together templates from the catalog. From the group's edit screen, «Add from catalog» adds existing templates and the X removes them from the group without deleting them. The same template can be in several groups.",
          },
          {
            tipo: "p",
            texto:
              "Each campaign has at most one template group. In the campaign you also choose the «Default template» for each channel: Hermes preloads it in the message box when the conversation opens, with the variables already resolved. The agent reviews it and sends it; it's never sent on its own.",
          },
          {
            tipo: "nota",
            texto:
              "Deleting a group doesn't delete its templates, but the campaigns that used it are left without a template group until you assign them another one.",
          },
        ],
      },
      {
        id: "hermes",
        titulo: "How the agent uses it",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "In the message box, they type «/» (with the box empty) or tap the «Templates» button.",
              "They search by name or by a word in the message. They see the templates in the campaign's group, with their description and number of files.",
              "They pick one: the text comes in with the customer's data already filled in and the files in place, which go out as a separate message when sent. If there was already text written, they choose between «Insert below» or «Replace»: Enter replaces, Shift+Enter inserts below.",
              "They adjust whatever they want and send with Enter.",
            ],
          },
          {
            tipo: "p",
            texto:
              "The agent only sees the active templates in the campaign's group that are offered on that conversation's channel.",
          },
        ],
      },
    ],
  },
  pt: {
    titulo: "Modelos de mensagens",
    resumen:
      "Como deixar pré-carregadas as mensagens que seus atendentes usam o tempo todo em chat, e-mail e SMS, agrupá-las e atribuí-las às suas campanhas.",
    secciones: [
      {
        id: "que-es",
        titulo: "O que é um modelo de mensagem",
        bloques: [
          {
            tipo: "p",
            texto:
              "Um modelo é uma mensagem escrita de antemão que o atendente carrega na caixa de mensagem do Hermes com um clique ou digitando «/», ajusta se for preciso e envia: a saudação inicial, um pedido de dados, um aviso de demora, uma proposta com seu arquivo anexo.",
          },
          {
            tipo: "p",
            texto:
              "Os modelos são criados uma única vez no «Catálogo» e reutilizados. Um grupo de modelos é o conjunto que você oferece para trabalhar, e o grupo é o que se atribui a uma campanha: em «Campanhas», o campo «Grupo de modelos» permite escolhê-lo. Se não for atribuído, a campanha herda o do projeto.",
          },
          { tipo: "p", texto: "A tela tem duas abas: «Grupos» e «Catálogo»." },
        ],
      },
      {
        id: "editor",
        titulo: "Criar ou editar um modelo",
        bloques: [
          {
            tipo: "p",
            texto:
              "A tela tem duas partes: «Dados» (nome, descrição, se está ativo e em quais canais é oferecido) e «Mensagem» (o texto, as variáveis e os arquivos). A mensagem é escrita uma vez e o Atlas a adapta ao que cada canal suporta: no chat web e no WhatsApp vai com negrito, itálico, tachado, listas e links; no SMS e nas redes sociais vai só o texto; o e-mail é texto simples ou HTML. A pré-visualização fica ao lado da mensagem e mostra como o cliente a recebe («Chat e WhatsApp», «Redes», «E-mail», «SMS») enquanto você escreve.",
          },
          { tipo: "sub", texto: "Campos" },
          {
            tipo: "lista",
            items: [
              "Nome — O que o atendente procura no seletor.",
              "Descrição — Quando convém usá-lo. O atendente a vê abaixo do nome.",
              "Ativo — Inativo não é oferecido ao atendente, mas não se perde.",
              "Canais em que é oferecido — Três grupos: E-mail (sozinho), SMS (sozinho) e mensagens (Chat, WhatsApp, Instagram, Facebook, TikTok, X, Telegram e LinkedIn), que se combinam entre si. Ao marcar E-mail ou SMS, os demais canais são desmarcados automaticamente; ao marcar um de mensagens, E-mail e SMS são desmarcados. Em mensagens, o botão «Marcar todos» / «Desmarcar todos» marca ou desmarca os oito de uma vez. Um modelo novo nasce com todas as mensagens marcadas.",
              "Assunto — Só para e-mail. Pode conter variáveis.",
              "Formato do corpo — Só no e-mail: texto simples (padrão) ou HTML. Com HTML, a caixa de texto é o código do corpo, em duas abas: «HTML» (o conteúdo do corpo) e «CSS» (os estilos). Ao escolher HTML, a barra lateral se fecha e a pré-visualização aumenta; com «Desktop» e «Celular» você vê o e-mail a 600 e a 375 pixels. A pré-visualização não executa scripts.",
              "Mensagem — O texto, em mensagens, com a barra de formatação (negrito, itálico, tachado, lista, lista numerada, link e emoji) e os botões «Inserir variável» e «Inserir arquivo». No SMS é texto simples, sem barra de formatação nem arquivos. No e-mail não há barra de formatação: escreve-se em texto simples ou em HTML e os arquivos vão anexados.",
              "Tamanho da mensagem — Abaixo da caixa há um contador para cada canal marcado, com o texto já com as variáveis de exemplo: Chat, WhatsApp e Telegram 4.096 caracteres; Instagram 1.000 bytes (um acento ocupa 2 e um emoji 4); Facebook 2.000; TikTok 6.000; X e LinkedIn 10.000. No SMS contam-se segmentos (160 caracteres, ou 153 por segmento se houver mais de um; com acentos como «á» ou com emojis passa a 70 e 67), até 10. Se um canal passar do limite, o contador fica vermelho com «excede em N», e não é possível salvar até encurtar o texto ou desmarcar esse canal. O e-mail não tem limite.",
              "Validação do e-mail — Em um modelo de e-mail com HTML, o painel «Validação» avisa o que impede salvar: tags como script, iframe ou form, atributos como onclick, links com esquemas não permitidos, CSS com @import ou expression(), e tags, aspas ou chaves sem fechar. Também avisa, sem bloquear, sobre estilos que muitos clientes de e-mail não suportam (position, float, flex, grid), imagens sem texto alternativo e larguras de mais de 600 px. Toque em um problema para ir à linha dele. A pré-visualização sempre limpa o HTML e o CSS antes de mostrá-los.",
              "Link — Em mensagens, o link deve começar com http://, https://, mailto: ou tel:.",
              "Arquivos — «Inserir arquivo» abre o seletor de arquivos do seu computador e deixa o arquivo dentro do texto, onde está o cursor. No chat sai como mensagem separada nesse ponto (texto, arquivo, texto); no e-mail vai anexado; o SMS não os admite.",
            ],
          },
          { tipo: "sub", texto: "Variáveis" },
          {
            tipo: "p",
            texto:
              "Uma variável é um dado que o Atlas preenche sozinho ao carregar o modelo: o nome do cliente, a dívida dele, o nome da campanha, o do atendente. Elas são escolhidas na lista «Inserir variável», agrupadas por origem (dados básicos, formas de contato e informação adicional do cliente; campanha; atendente); você também pode digitar «cliente.» (ou «client.» se usar o Atlas em inglês ou catalão) no começo de uma palavra, no assunto ou na mensagem, e escolher na lista que aparece, que vai sendo filtrada enquanto você digita (setas para se mover, Enter ou Tab para escolher, Esc para fechar). Todas ficam escritas como «{{cliente.nombre}}», «{{campania.nombre}}» ou «{{asesor.nombre}}». As variáveis do cliente são os campos da ficha dele, e você vê só os que o seu grupo de trabalho pode ver em «Ficha do cliente».",
          },
          {
            tipo: "p",
            texto:
              "Se o cliente não tiver esse dado, a variável fica visível na mensagem tal como está, igual a como você a vê no editor, e o Hermes a substitui pelo nome do dado entre colchetes, por exemplo [NOMBRE] ou [EMAIL], avisa sobre isso acima da caixa de mensagem (com uma ajuda ao passar o mouse sobre cada um) e não deixa enviar até que o atendente o complete manualmente. O Hermes também não deixa enviar uma mensagem que passe do limite do chat (4.096 caracteres).",
          },
        ],
      },
      {
        id: "grupos",
        titulo: "Grupos e campanhas",
        bloques: [
          {
            tipo: "p",
            texto:
              "Um grupo reúne modelos do catálogo. Na edição do grupo, «Adicionar do catálogo» soma modelos existentes e o X os remove do grupo sem excluí-los. Um mesmo modelo pode estar em vários grupos.",
          },
          {
            tipo: "p",
            texto:
              "Cada campanha tem, no máximo, um grupo de modelos. Na campanha, além disso, você escolhe o «Modelo padrão» para cada canal: o Hermes o deixa pré-carregado na caixa de mensagem ao abrir a conversa, com as variáveis já resolvidas. O atendente o revisa e o envia; nunca é enviado sozinho.",
          },
          {
            tipo: "nota",
            texto:
              "Excluir um grupo não apaga seus modelos, mas as campanhas que o usavam ficam sem grupo de modelos até que você lhes atribua outro.",
          },
        ],
      },
      {
        id: "hermes",
        titulo: "Como o atendente o usa",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Na caixa de mensagem, digita «/» (com a caixa vazia) ou toca no botão «Modelos».",
              "Pesquisa pelo nome ou por uma palavra da mensagem. Vê os modelos do grupo da campanha, com sua descrição e a quantidade de arquivos.",
              "Escolhe um: o texto entra com os dados do cliente já preenchidos e os arquivos no lugar, que ao enviar saem como mensagem separada. Se já havia texto escrito, escolhe entre «Inserir abaixo» ou «Substituir»: Enter substitui, Shift+Enter insere abaixo.",
              "Ajusta o que quiser e envia com Enter.",
            ],
          },
          {
            tipo: "p",
            texto:
              "O atendente vê só os modelos ativos do grupo da campanha que são oferecidos no canal dessa conversa.",
          },
        ],
      },
    ],
  },
  ca: {
    titulo: "Plantilles de missatges",
    resumen:
      "Com deixar precarregats els missatges que els teus agents fan servir tot el temps al xat, al correu i als SMS, agrupar-los i assignar-los a les teves campanyes.",
    secciones: [
      {
        id: "que-es",
        titulo: "Què és una plantilla de missatge",
        bloques: [
          {
            tipo: "p",
            texto:
              "Una plantilla és un missatge escrit per endavant que l'agent carrega al quadre de missatge d'Hermes amb un clic o escrivint «/», l'ajusta si cal i l'envia: la salutació inicial, una petició de dades, un avís de retard, una proposta amb el seu fitxer adjunt.",
          },
          {
            tipo: "p",
            texto:
              "Les plantilles es creen un sol cop al «Catàleg» i es reutilitzen. Un grup de plantilles és el conjunt que ofereixes per treballar, i el grup és el que s'assigna a una campanya: a «Campanyes», el camp «Grup de plantilles» et permet triar-lo. Si no se n'assigna cap, la campanya hereta el del projecte.",
          },
          { tipo: "p", texto: "La pantalla té dues pestanyes: «Grups» i «Catàleg»." },
        ],
      },
      {
        id: "editor",
        titulo: "Crear o editar una plantilla",
        bloques: [
          {
            tipo: "p",
            texto:
              "La pantalla té dues parts: «Dades» (nom, descripció, si està activa i en quins canals s'ofereix) i «Missatge» (el text, les variables i els fitxers). El missatge s'escriu un cop i Atlas l'adapta al que admet cada canal: al xat web i a WhatsApp va amb negreta, cursiva, ratllat, llistes i enllaços; a l'SMS i a les xarxes socials només hi va el text; el correu és text pla o HTML. La vista prèvia queda al costat del missatge i mostra com el rep el client («Xat i WhatsApp», «Xarxes», «Correu», «SMS») mentre l'escrius.",
          },
          { tipo: "sub", texto: "Camps" },
          {
            tipo: "lista",
            items: [
              "Nom — El que l'agent cerca al selector.",
              "Descripció — Quan convé fer-la servir. L'agent la veu sota el nom.",
              "Activa — Inactiva no s'ofereix a l'agent, però no es perd.",
              "Canals en què s'ofereix — Tres grups: Correu (sol), SMS (sol) i missatgeria (Xat, WhatsApp, Instagram, Facebook, TikTok, X, Telegram i LinkedIn), que es combinen entre ells. En marcar Correu o SMS es desmarquen sols els altres canals; en marcar-ne un de missatgeria es desmarquen Correu i SMS. A missatgeria, el botó «Marcar tots» / «Desmarcar tots» marca o desmarca els vuit alhora. Una plantilla nova neix amb tota la missatgeria marcada.",
              "Assumpte — Només per al correu. Pot portar variables.",
              "Format del cos — Només al correu: text pla (per defecte) o HTML. Amb HTML, el quadre de text és el codi del cos, en dues pestanyes: «HTML» (el contingut del cos) i «CSS» (els estils). En triar HTML la barra lateral es tanca i la vista prèvia s'amplia; amb «Escriptori» i «Mòbil» veus el correu a 600 i a 375 píxels. La vista prèvia no executa scripts.",
              "Missatge — El text, a missatgeria, amb la barra de format (negreta, cursiva, ratllat, llista, llista numerada, enllaç i emoji) i els botons «Insereix una variable» i «Insereix fitxer». A l'SMS és text pla, sense barra de format ni fitxers. Al correu no hi ha barra de format: s'escriu en text pla o en HTML i els fitxers van adjunts.",
              "Llargada del missatge — Sota el quadre hi ha un comptador per cada canal marcat, amb el text ja amb les variables d'exemple: Xat, WhatsApp i Telegram 4.096 caràcters; Instagram 1.000 bytes (un accent n'ocupa 2 i un emoji 4); Facebook 2.000; TikTok 6.000; X i LinkedIn 10.000. A l'SMS es compten segments (160 caràcters, o 153 per segment si n'hi ha més d'un; amb accents com «á» o amb emojis passa a 70 i 67), fins a 10. Si un canal es passa, el comptador es posa vermell amb «excedeix en N», i no es pot desar fins que retallis el text o desmarquis aquest canal. El correu no té límit.",
              "Validació del correu — En una plantilla de correu amb HTML, el panell «Validació» avisa del que impedeix desar: etiquetes com script, iframe o form, atributs com onclick, enllaços amb esquemes no permesos, CSS amb @import o expression(), i etiquetes, cometes o claus sense tancar. També avisa, sense bloquejar, d'estils que molts clients de correu no suporten (position, float, flex, grid), imatges sense text alternatiu i amplades de més de 600 px. Toca un problema per anar a la seva línia. La vista prèvia sempre neteja l'HTML i el CSS abans de mostrar-los.",
              "Enllaç — A missatgeria, l'enllaç ha de començar amb http://, https://, mailto: o tel:.",
              "Fitxers — «Insereix fitxer» obre el selector de fitxers del teu equip i deixa el fitxer dins del text, on hi ha el cursor. Al xat surt com a missatge a part en aquell punt (text, fitxer, text); al correu va adjunt; l'SMS no els admet.",
            ],
          },
          { tipo: "sub", texto: "Variables" },
          {
            tipo: "p",
            texto:
              "Una variable és una dada que Atlas completa sol en carregar la plantilla: el nom del client, el seu deute, el nom de la campanya, el de l'agent. Es trien de la llista «Insereix una variable», agrupades per origen (dades bàsiques, formes de contacte i informació addicional del client; campanya; agent); també pots escriure «client.» (o «cliente.» si fas servir Atlas en castellà o portuguès) al començament d'una paraula, a l'assumpte o al missatge, i triar de la llista que apareix, que es filtra mentre continues escrivint (fletxes per moure't, Enter o Tab per triar, Esc per tancar). Totes queden escrites com «{{cliente.nombre}}», «{{campania.nombre}}» o «{{asesor.nombre}}». Les variables del client són els camps de la seva fitxa, i només veus els que el teu grup de treball pot veure a «Fitxa del client».",
          },
          {
            tipo: "p",
            texto:
              "Si el client no té aquesta dada, la variable queda visible al missatge tal qual, igual que la veus a l'editor, i Hermes la substitueix pel nom de la dada entre claudàtors, per exemple [NOMBRE] o [EMAIL], ho avisa sobre el quadre de missatge (amb una ajuda en passar per sobre de cadascuna) i no deixa enviar fins que l'agent la completa a mà. Hermes tampoc no deixa enviar un missatge que passi del límit del xat (4.096 caràcters).",
          },
        ],
      },
      {
        id: "grupos",
        titulo: "Grups i campanyes",
        bloques: [
          {
            tipo: "p",
            texto:
              "Un grup reuneix plantilles del catàleg. Des de l'edició del grup, «Afegeix del catàleg» hi suma plantilles existents i la creu les treu del grup sense esborrar-les. Una mateixa plantilla pot ser a diversos grups.",
          },
          {
            tipo: "p",
            texto:
              "Cada campanya té, com a màxim, un grup de plantilles. A la campanya, a més, tries la «Plantilla per defecte» per a cada canal: Hermes la deixa precarregada al quadre de missatge en obrir la conversa, amb les variables ja resoltes. L'agent la revisa i l'envia; mai no s'envia sola.",
          },
          {
            tipo: "nota",
            texto:
              "Eliminar un grup no n'esborra les plantilles, però les campanyes que el feien servir queden sense grup de plantilles fins que els n'assignis un altre.",
          },
        ],
      },
      {
        id: "hermes",
        titulo: "Com la fa servir l'agent",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Al quadre de missatge, escriu «/» (amb el quadre buit) o toca el botó «Plantilles».",
              "Cerca per nom o per una paraula del missatge. Veu les plantilles del grup de la campanya, amb la seva descripció i la quantitat de fitxers.",
              "En tria una: el text entra amb les dades del client ja posades i els fitxers al seu lloc, que en enviar surten com a missatge a part. Si ja hi havia text escrit, tria entre «Insereix a sota» o «Substitueix»: Enter substitueix, Shift+Enter insereix a sota.",
              "Ajusta el que vulgui i envia amb Enter.",
            ],
          },
          {
            tipo: "p",
            texto:
              "L'agent només veu les plantilles actives del grup de la campanya que s'ofereixen al canal d'aquella conversa.",
          },
        ],
      },
    ],
  },
};
