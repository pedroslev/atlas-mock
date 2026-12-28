import type { ContenidoPagina } from "@/lib/docs/tipos";

// Primera página de la documentación: qué es Olimpo y cómo se organiza.
export const contenido: ContenidoPagina = {
  "es": {
    "titulo": "Qué es Olimpo",
    "resumen": "Olimpo es donde tu equipo configura todo lo que la operación necesita para atender a tus clientes.",
    "secciones": [
      {
        "id": "que-es",
        "titulo": "Qué es y para qué sirve",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Olimpo es la aplicación donde se administra la operación de atención. Quienes supervisan y administran la usan para definir cómo se atiende a los clientes: qué campañas existen, por qué cuentas entran y salen, a quién se atiende y quiénes lo hacen."
          },
          {
            "tipo": "p",
            "texto": "Lo que se configura acá es lo que después usan los agentes en Hermes, la aplicación donde se atienden las interacciones en vivo."
          }
        ]
      },
      {
        "id": "moverse",
        "titulo": "Cómo moverte por la aplicación",
        "bloques": [
          {
            "tipo": "lista",
            "items": [
              "Menú lateral — Lista las secciones de Olimpo. Se contrae y se expande con el botón de arriba o con ⌘B (Ctrl+B). Al pie están Documentación y Configuración.",
              "Buscar — En la barra superior, o con ⌘K (Ctrl+K): llega a cualquier sección o a un registro puntual por su nombre, sin importar dónde estés.",
              "Modo claro u oscuro — Cambia cómo se ve la interfaz.",
              "Idioma — Español, inglés, portugués o catalán. Se aplica al instante y solo para vos.",
              "Aplicaciones — El selector de la barra superior para pasar de una aplicación a otra.",
              "Cuenta — Abre tu perfil y permite cerrar la sesión."
            ]
          }
        ]
      },
      {
        "id": "reportar-un-problema",
        "titulo": "Reportar un problema",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Si algo no funcionó como esperabas, tocá el ícono de reportar en la barra superior (está en Olimpo y en Hermes), contá qué pasó y enviá. Se guarda con la hora, la pantalla y la aplicación en la que estabas."
          },
          {
            "tipo": "p",
            "texto": "Cuando algo falla de nuestro lado, la pantalla muestra un código. Copialo y mandáselo a tu administrador o a soporte; el botón Reportar de ese mismo aviso envía el reporte con ese código."
          },
          {
            "tipo": "nota",
            "texto": "Reportar no abre un ticket: deja registrado el momento para que soporte lo revise. Si necesitás una respuesta, contactá a soporte y pasale el código."
          }
        ]
      },
      {
        "id": "secciones",
        "titulo": "Las secciones de Olimpo",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Esta documentación sigue el orden del menú, agrupada por tema:"
          },
          {
            "tipo": "lista",
            "items": [
              "Campañas — Tus campañas, agrupadas por proyecto.",
              "Clientes — La base de clientes.",
              "Cuentas — Las cuentas por las que entran y salen las interacciones, y el flujo con el que se atiende cada una.",
              "Clasificaciones y Marcas — Cómo se califican las interacciones.",
              "Feriados y Listas de exclusión — Los calendarios y las restricciones de contacto.",
              "Usuarios, Grupos y roles y Estados auxiliares — Quiénes operan, con qué permisos y qué estados pueden tomar.",
              "Claves de acceso API — Las claves que permiten que otro sistema de tu empresa, como tu página web, se conecte."
            ]
          }
        ]
      },
      {
        "id": "relaciones",
        "titulo": "Qué se relaciona con qué",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Las secciones no son islas: configurar una suele depender de otra. Las relaciones más importantes:"
          },
          {
            "tipo": "lista",
            "items": [
              "Cuenta → Campaña — En el flujo de una cuenta, la Derivación a campaña elige entre tus campañas. Antes de armar el flujo conviene que la campaña de destino exista.",
              "Campaña → Cuenta saliente — Para salir, una campaña usa cuentas; el detalle está en la documentación de Campañas.",
              "Clave de acceso API → Tu sistema — Las capacidades de una clave (chat, videollamada, webcall, clientes) definen qué puede hacer el sistema que la usa."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Cada página de esta documentación explica, además, de qué depende su sección y qué otras se ven afectadas al cambiarla."
          }
        ]
      },
      {
        "id": "ayuda-en-pantalla",
        "titulo": "Ayuda dentro de las pantallas",
        "bloques": [
          {
            "tipo": "p",
            "texto": "En el editor de flujo de una cuenta, cada macroestado tiene un botón con una «i»: abre en otra pestaña la sección de esa documentación que lo explica, sin que pierdas el flujo que estás armando."
          }
        ]
      }
    ]
  },
  "en": {
    "titulo": "What Olimpo is",
    "resumen": "Olimpo is where your team configures everything the operation needs to serve your customers.",
    "secciones": [
      {
        "id": "que-es",
        "titulo": "What it is and what it is for",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Olimpo is the application where the service operation is managed. The people who supervise and manage it use it to define how customers are served: which campaigns exist, which accounts interactions come in and go out through, who is served and who serves them."
          },
          {
            "tipo": "p",
            "texto": "What is configured here is what agents later use in Hermes, the application where interactions are handled live."
          }
        ]
      },
      {
        "id": "moverse",
        "titulo": "Getting around the application",
        "bloques": [
          {
            "tipo": "lista",
            "items": [
              "Side menu — Lists Olimpo's sections. It collapses and expands with the button at the top or with ⌘B (Ctrl+B). Documentation and Settings are at the bottom.",
              "Search — In the top bar, or with ⌘K (Ctrl+K): reaches any section or a specific record by name, wherever you are.",
              "Light or dark mode — Changes how the interface looks.",
              "Language — Spanish, English, Portuguese or Catalan. It applies instantly and only for you.",
              "Applications — The top bar selector to switch from one application to another.",
              "Account — Opens your profile and lets you sign out."
            ]
          }
        ]
      },
      {
        "id": "reportar-un-problema",
        "titulo": "Report a problem",
        "bloques": [
          {
            "tipo": "p",
            "texto": "If something didn't work as expected, tap the report icon in the top bar (it's in Olimpo and in Hermes), describe what happened and send it. It's saved with the time, the screen and the application you were in."
          },
          {
            "tipo": "p",
            "texto": "When something fails on our side, the screen shows a code. Copy it and send it to your administrator or to support; the Report button of that same notice sends the report with that code."
          },
          {
            "tipo": "nota",
            "texto": "Reporting doesn't open a ticket: it records the moment so support can review it. If you need an answer, contact support and give them the code."
          }
        ]
      },
      {
        "id": "secciones",
        "titulo": "Olimpo's sections",
        "bloques": [
          {
            "tipo": "p",
            "texto": "This documentation follows the menu order, grouped by topic:"
          },
          {
            "tipo": "lista",
            "items": [
              "Campaigns — Your campaigns, grouped by project.",
              "Customers — The customer base.",
              "Accounts — The accounts interactions come in and go out through, and the flow each one is handled with.",
              "Classifications and Bookmarks — How interactions are qualified.",
              "Holidays and Exclusion lists — Calendars and contact restrictions.",
              "Users, Groups and roles and Auxiliary states — Who operates, with which permissions and which states they can take.",
              "API access keys — The keys that let another system of your company, such as your website, connect."
            ]
          }
        ]
      },
      {
        "id": "relaciones",
        "titulo": "What relates to what",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Sections are not islands: configuring one often depends on another. The most important relationships:"
          },
          {
            "tipo": "lista",
            "items": [
              "Account → Campaign — In an account's flow, Campaign routing picks among your campaigns. It is best for the destination campaign to exist before building the flow.",
              "Campaign → Outbound account — To place calls out, a campaign uses accounts; the details are in the Campaigns documentation.",
              "API access key → Your system — A key's capabilities (chat, video call, webcall, customers) define what the system that uses it can do."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Each page of this documentation also explains what its section depends on and which others are affected when it changes."
          }
        ]
      },
      {
        "id": "ayuda-en-pantalla",
        "titulo": "Help inside the screens",
        "bloques": [
          {
            "tipo": "p",
            "texto": "In an account's flow editor, each macrostate has a button with an «i»: it opens, in another tab, the section of this documentation that explains it, without losing the flow you are building."
          }
        ]
      }
    ]
  },
  "pt": {
    "titulo": "O que é o Olimpo",
    "resumen": "O Olimpo é onde sua equipe configura tudo o que a operação precisa para atender seus clientes.",
    "secciones": [
      {
        "id": "que-es",
        "titulo": "O que é e para que serve",
        "bloques": [
          {
            "tipo": "p",
            "texto": "O Olimpo é a aplicação onde a operação de atendimento é administrada. Quem supervisiona e administra a usa para definir como os clientes são atendidos: quais campanhas existem, por quais contas as interações entram e saem, quem é atendido e quem atende."
          },
          {
            "tipo": "p",
            "texto": "O que é configurado aqui é o que depois os agentes usam no Hermes, a aplicação onde as interações são atendidas ao vivo."
          }
        ]
      },
      {
        "id": "moverse",
        "titulo": "Como se movimentar pela aplicação",
        "bloques": [
          {
            "tipo": "lista",
            "items": [
              "Menu lateral — Lista as seções do Olimpo. Recolhe e expande com o botão de cima ou com ⌘B (Ctrl+B). No rodapé ficam Documentação e Configurações.",
              "Pesquisar — Na barra superior, ou com ⌘K (Ctrl+K): chega a qualquer seção ou a um registro específico pelo nome, não importa onde você esteja.",
              "Modo claro ou escuro — Muda a aparência da interface.",
              "Idioma — Espanhol, inglês, português ou catalão. Aplica-se na hora e só para você.",
              "Aplicações — O seletor da barra superior para passar de uma aplicação para outra.",
              "Conta — Abre seu perfil e permite sair da sessão."
            ]
          }
        ]
      },
      {
        "id": "reportar-un-problema",
        "titulo": "Reportar um problema",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Se algo não funcionou como esperado, toque no ícone de reportar na barra superior (está no Olimpo e no Hermes), conte o que aconteceu e envie. Fica registrado com a hora, a tela e a aplicação em que você estava."
          },
          {
            "tipo": "p",
            "texto": "Quando algo falha do nosso lado, a tela mostra um código. Copie-o e envie ao seu administrador ou ao suporte; o botão Reportar desse mesmo aviso envia o reporte com esse código."
          },
          {
            "tipo": "nota",
            "texto": "Reportar não abre um chamado: registra o momento para que o suporte o revise. Se precisar de resposta, contate o suporte e informe o código."
          }
        ]
      },
      {
        "id": "secciones",
        "titulo": "As seções do Olimpo",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Esta documentação segue a ordem do menu, agrupada por tema:"
          },
          {
            "tipo": "lista",
            "items": [
              "Campanhas — Suas campanhas, agrupadas por projeto.",
              "Clientes — A base de clientes.",
              "Contas — As contas por onde as interações entram e saem, e o fluxo com que cada uma é atendida.",
              "Classificações e Marcas — Como as interações são qualificadas.",
              "Feriados e Listas de exclusão — Os calendários e as restrições de contato.",
              "Usuários, Grupos e funções e Estados auxiliares — Quem opera, com quais permissões e quais estados pode assumir.",
              "Chaves de acesso API — As chaves que permitem que outro sistema da sua empresa, como seu site, se conecte."
            ]
          }
        ]
      },
      {
        "id": "relaciones",
        "titulo": "O que se relaciona com o quê",
        "bloques": [
          {
            "tipo": "p",
            "texto": "As seções não são ilhas: configurar uma costuma depender de outra. As relações mais importantes:"
          },
          {
            "tipo": "lista",
            "items": [
              "Conta → Campanha — No fluxo de uma conta, o Encaminhamento para campanha escolhe entre suas campanhas. Antes de montar o fluxo, convém que a campanha de destino exista.",
              "Campanha → Conta de saída — Para sair, uma campanha usa contas; o detalhe está na documentação de Campanhas.",
              "Chave de acesso API → Seu sistema — As capacidades de uma chave (chat, videochamada, webcall, clientes) definem o que o sistema que a usa pode fazer."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Cada página desta documentação também explica de que sua seção depende e quais outras são afetadas ao alterá-la."
          }
        ]
      },
      {
        "id": "ayuda-en-pantalla",
        "titulo": "Ajuda dentro das telas",
        "bloques": [
          {
            "tipo": "p",
            "texto": "No editor de fluxo de uma conta, cada macroestado tem um botão com um «i»: abre em outra aba a seção desta documentação que o explica, sem que você perca o fluxo que está montando."
          }
        ]
      }
    ]
  },
  "ca": {
    "titulo": "Què és l'Olimpo",
    "resumen": "L'Olimpo és on el teu equip configura tot el que l'operació necessita per atendre els teus clients.",
    "secciones": [
      {
        "id": "que-es",
        "titulo": "Què és i per a què serveix",
        "bloques": [
          {
            "tipo": "p",
            "texto": "L'Olimpo és l'aplicació on s'administra l'operació d'atenció. Qui supervisa i administra la fa servir per definir com s'atén els clients: quines campanyes hi ha, per quins comptes entren i surten les interaccions, a qui s'atén i qui ho fa."
          },
          {
            "tipo": "p",
            "texto": "El que es configura aquí és el que després fan servir els agents a l'Hermes, l'aplicació on s'atenen les interaccions en directe."
          }
        ]
      },
      {
        "id": "moverse",
        "titulo": "Com moure't per l'aplicació",
        "bloques": [
          {
            "tipo": "lista",
            "items": [
              "Menú lateral — Llista les seccions de l'Olimpo. Es contreu i s'expandeix amb el botó de dalt o amb ⌘B (Ctrl+B). Al peu hi ha Documentació i Configuració.",
              "Cerca — A la barra superior, o amb ⌘K (Ctrl+K): arriba a qualsevol secció o a un registre concret pel seu nom, siguis on siguis.",
              "Mode clar o fosc — Canvia com es veu la interfície.",
              "Idioma — Castellà, anglès, portuguès o català. S'aplica a l'instant i només per a tu.",
              "Aplicacions — El selector de la barra superior per passar d'una aplicació a una altra.",
              "Compte — Obre el teu perfil i permet tancar la sessió."
            ]
          }
        ]
      },
      {
        "id": "reportar-un-problema",
        "titulo": "Informar d'un problema",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Si alguna cosa no ha funcionat com esperaves, toca la icona d'informar a la barra superior (és a Olimpo i a Hermes), explica què ha passat i envia-ho. Es guarda amb l'hora, la pantalla i l'aplicació on eres."
          },
          {
            "tipo": "p",
            "texto": "Quan alguna cosa falla per part nostra, la pantalla mostra un codi. Copia'l i envia'l al teu administrador o a suport; el botó Informar d'aquest mateix avís envia l'informe amb aquest codi."
          },
          {
            "tipo": "nota",
            "texto": "Informar no obre cap tiquet: deixa registrat el moment perquè suport el revisi. Si necessites resposta, contacta amb suport i dona'ls el codi."
          }
        ]
      },
      {
        "id": "secciones",
        "titulo": "Les seccions de l'Olimpo",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Aquesta documentació segueix l'ordre del menú, agrupada per tema:"
          },
          {
            "tipo": "lista",
            "items": [
              "Campanyes — Les teves campanyes, agrupades per projecte.",
              "Clients — La base de clients.",
              "Comptes — Els comptes per on entren i surten les interaccions, i el flux amb què s'atén cadascun.",
              "Classificacions i Marques — Com es qualifiquen les interaccions.",
              "Festius i Llistes d'exclusió — Els calendaris i les restriccions de contacte.",
              "Usuaris, Grups i rols i Estats auxiliars — Qui opera, amb quins permisos i quins estats pot prendre.",
              "Claus d'accés API — Les claus que permeten que un altre sistema de la teva empresa, com la teva pàgina web, s'hi connecti."
            ]
          }
        ]
      },
      {
        "id": "relaciones",
        "titulo": "Què es relaciona amb què",
        "bloques": [
          {
            "tipo": "p",
            "texto": "Les seccions no són illes: configurar-ne una sol dependre d'una altra. Les relacions més importants:"
          },
          {
            "tipo": "lista",
            "items": [
              "Compte → Campanya — Al flux d'un compte, la Derivació a campanya tria entre les teves campanyes. Abans de muntar el flux convé que la campanya de destinació existeixi.",
              "Campanya → Compte de sortida — Per sortir, una campanya fa servir comptes; el detall és a la documentació de Campanyes.",
              "Clau d'accés API → El teu sistema — Les capacitats d'una clau (xat, videotrucada, webcall, clients) defineixen què pot fer el sistema que la fa servir."
            ]
          },
          {
            "tipo": "nota",
            "texto": "Cada pàgina d'aquesta documentació explica, a més, de què depèn la seva secció i quines altres es veuen afectades en canviar-la."
          }
        ]
      },
      {
        "id": "ayuda-en-pantalla",
        "titulo": "Ajuda dins de les pantalles",
        "bloques": [
          {
            "tipo": "p",
            "texto": "A l'editor de flux d'un compte, cada macroestat té un botó amb una «i»: obre en una altra pestanya la secció d'aquesta documentació que l'explica, sense que perdis el flux que estàs muntant."
          }
        ]
      }
    ]
  }
};
