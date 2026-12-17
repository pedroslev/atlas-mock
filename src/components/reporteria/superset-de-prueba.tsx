"use client";

// Las dos puntas del tablero embebido (ATLAS-1585), con la librería real de Superset.
//
// En Olimpo, TableroEmbebido llama a `embedDashboard` de @superset-ui/embedded-sdk, como en
// producción: la librería arma la ventana embebida, le pasa el canal de mensajes y el permiso de
// invitado (guest token). La librería no dibuja nada: todo lo dibuja el servidor de Superset.
//
// MOCK: no hay servidor de Superset. La ventana apunta a /superset-de-prueba, una página de este
// mismo mock que responde como respondería Superset y dibuja el tablero con datos de ejemplo
// (SupersetDePrueba). El permiso de invitado es inventado.
// REAL: `supersetDomain` es el Superset de Atlas, y el permiso de invitado lo pide el backend de
// Olimpo a Superset para el usuario conectado, con sus datos (lo que supervisa). Los links de las
// tablas (Ver detalle, Monitorear) abren Olimpo: en el mock la página le avisa a Olimpo con un
// mensaje; con Superset real, a confirmar cómo (link a la página entera o mensaje).

import { useEffect, useRef, useState } from "react";
import { embedDashboard } from "@superset-ui/embedded-sdk";
import { useAviso, useMontado, useSegundos } from "@/components/reporteria/comunes";
import { SupersetEmbebido } from "@/components/reporteria/superset-embebido";
import { DialogoAgente, PedirAOlimpo, type AbrirInteraccion, type AccionAgente } from "@/components/reporteria/acciones-agente";
import { indicadorDe, SIN_FILTROS, useReporteria, type Filtros } from "@/lib/mock-reporteria";

const DOMINIO = "/superset-de-prueba";
/** Lo que la página falsa le dice a Olimpo. */
type Aviso = { atlasMock: true; tipo: "abrir"; id: string; aparte?: boolean } | { atlasMock: true; tipo: "avisar"; texto: string } | { atlasMock: true; tipo: "agente"; accion: AccionAgente; agente: { id: string; nombre: string } };

/** Un permiso de invitado con forma de JWT y vencimiento, que la librería sabe leer. MOCK: no lo firma nadie. */
function permisoDeInvitado() {
  const b64 = (x: object) => btoa(JSON.stringify(x)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${b64({ alg: "none", typ: "JWT" })}.${b64({ user: { username: "mock" }, exp: Math.floor(Date.now() / 1000) + 3600 })}.mock`;
}

// --- En Olimpo ----------------------------------------------------------------

export function TableroEmbebido({ tableroId, abrir, avisar }: { tableroId: string; abrir: AbrirInteraccion; avisar: (texto: string) => void }) {
  const lugar = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  // Lo que el tablero pidió hacer sobre un agente: la ventana va en Olimpo, sobre toda la pantalla.
  const [pedido, setPedido] = useState<{ accion: AccionAgente; agente: { id: string; nombre: string } } | null>(null);
  // La ventana ocupa lo que queda de pantalla y el tablero se desplaza adentro, como se embebe Superset:
  // la ruedita del mouse no pasa de una ventana embebida a la página.
  const [alto, setAlto] = useState(600);
  useEffect(() => {
    const medir = () => {
      const arriba = caja.current?.getBoundingClientRect().top ?? 0;
      setAlto(Math.max(480, window.innerHeight - arriba - 24));
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);
  useEffect(() => {
    const destino = lugar.current;
    if (!destino) return;
    let desmontar: (() => void) | undefined;
    embedDashboard({
      id: tableroId,
      supersetDomain: `${window.location.origin}${DOMINIO}`,
      mountPoint: destino,
      fetchGuestToken: async () => permisoDeInvitado(),
      dashboardUiConfig: { hideTitle: true },
      iframeTitle: "Tablero",
    }).then((d) => {
      desmontar = d.unmount;
    });
    return () => desmontar?.();
  }, [tableroId]);
  useEffect(() => {
    function recibir(e: MessageEvent<Aviso>) {
      if (e.origin !== window.location.origin || !e.data?.atlasMock) return;
      if (e.data.tipo === "abrir") abrir(e.data.id, e.data.aparte);
      if (e.data.tipo === "avisar") avisar(e.data.texto);
      if (e.data.tipo === "agente") setPedido({ accion: e.data.accion, agente: e.data.agente });
    }
    window.addEventListener("message", recibir);
    return () => window.removeEventListener("message", recibir);
  }, [abrir, avisar]);
  // La ventana embebida no tiene borde ni fondo: el tablero queda sobre el fondo de Olimpo. La librería
  // reemplaza todo lo que hay en `lugar`: el alto va en el contenedor de afuera.
  return (
    <div ref={caja} className="[&_iframe]:block [&_iframe]:h-(--alto) [&_iframe]:w-full [&_iframe]:border-0" style={{ ["--alto" as string]: `${alto}px` }} data-testid="superset-embebido">
      <div ref={lugar} />
      {pedido && <DialogoAgente agente={pedido.agente} accion={pedido.accion} avisar={avisar} onCerrar={() => setPedido(null)} />}
    </div>
  );
}

// --- La página falsa de Superset ------------------------------------------------

const claveFiltros = (id: string) => `atlas-mock-reporteria-filtros-${id}`;
function filtrosDe(id: string): Filtros {
  try {
    return { ...SIN_FILTROS, ...JSON.parse(window.sessionStorage.getItem(claveFiltros(id)) ?? "{}") };
  } catch {
    return SIN_FILTROS;
  }
}
const aOlimpo = (aviso: Aviso) => window.parent.postMessage(aviso, window.location.origin);

export function SupersetDePrueba({ id }: { id: string }) {
  const montado = useMontado();
  const { tableros } = useReporteria();
  const tablero = tableros.find((x) => x.id === id);
  if (!montado || !tablero) return null;
  return <Pagina key={id} tablero={tablero} />;
}

function Pagina({ tablero }: { tablero: NonNullable<ReturnType<typeof useReporteria>["tableros"][number]> }) {
  const [filtros, ponerFiltros] = useState<Filtros>(() => filtrosDe(tablero.id));
  const seg = useSegundos(tablero.widgets.some((w) => indicadorDe(w.indicador).vivo));
  const { avisar: avisarAca, nodo } = useAviso();

  // Lo que hace Superset al cargar: recibe el canal de mensajes de la librería. MOCK: lo acepta y nada más.
  useEffect(() => {
    function recibir(e: MessageEvent) {
      if (e.data?.type === "__embedded_comms__" && e.ports[0]) e.ports[0].start();
    }
    window.addEventListener("message", recibir);
    return () => window.removeEventListener("message", recibir);
  }, []);

  return (
    <div className="h-dvh overflow-y-auto bg-background p-px">
      <PedirAOlimpo.Provider value={(accion, agente) => aOlimpo({ atlasMock: true, tipo: "agente", accion, agente })}>
      <SupersetEmbebido
        tablero={tablero}
        filtros={filtros}
        setFiltros={(f) => {
          window.sessionStorage.setItem(claveFiltros(tablero.id), JSON.stringify(f));
          ponerFiltros(f);
        }}
        seg={seg}
        abrir={(id, aparte) => aOlimpo({ atlasMock: true, tipo: "abrir", id, aparte })}
        avisar={(texto) => {
          avisarAca(texto);
          aOlimpo({ atlasMock: true, tipo: "avisar", texto });
        }}
      />
      </PedirAOlimpo.Provider>
      {nodo}
    </div>
  );
}
