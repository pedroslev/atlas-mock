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
};
