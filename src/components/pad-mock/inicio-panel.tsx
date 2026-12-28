"use client";

import { useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MitrolTable,
  type MRT_ColumnDef,
} from "@/components/data-table/mitrol-table";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { NuevaInteraccionForm } from "@/components/pad-mock/nueva-interaccion-form";
import { LlamadaInternaDirectorio } from "@/components/pad-mock/llamada-interna-directorio";
import { ConversacionChatDialog } from "@/components/pad-mock/conversacion-chat";
import { ConversacionMailDialog } from "@/components/pad-mock/conversacion-mail";
import { Switch } from "@/components/ui/switch";
import { EstadoFallido, codigoDe, nuevoRequestId } from "@/components/reporte-error/reporte-error";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cambiarPermisoNotificar, usePuedeNotificar } from "@/lib/notificaciones";
import { useNow, formatDuration } from "@/lib/pad-mock/use-now";
import {
  CANAL_ICON,
  CANAL_LABEL,
  campaniasAgenteMock,
  estadoAgenteMock,
  estadosAgenteDisponibles,
  type AgenteDirectorio,
  type CampaniaSaliente,
  type CuentaSaliente,
  type HistorialAgenteEntrada,
  type InteraccionEntrante,
} from "@/lib/pad-mock/data";

// Pantalla de inicio del pad — se ve al entrar (sin interacción activa) y,
// desde el menú, es el destino fijo que unifica lo que antes eran "Mi
// turno" e "Historial" como solapas separadas (a pedido). NO es un estado
// vacío tipo error/404 — es la casa del agente, así que va con contenido a
// lo ancho, alineado a la izquierda, en 4 secciones apiladas, TODAS al
// mismo ancho (a pedido — antes 1-2 tenían un ancho distinto de 3-4 y no
// alineaban):
// 1. Datos del agente.
// 2. Nueva interacción saliente.
// 3. Campañas — grid responsive (auto-fill): usa el ancho disponible para
//    sumar columnas en vez de amontonar filas de a 2 fijas.
// 4. Historial — sin scroll propio: es la última sección, así que "seguir
//    bajando" es simplemente seguir bajando la página (como una landing
//    page), no un scroll anidado.
export function InicioPanel({
  estadoAgenteId,
  estadoAgenteDesde,
  onEstadoAgenteChange,
  campaniaIdInicial,
  cuentaIdInicial,
  onContactar,
  onLlamarInterno,
  onChatearInterno,
  onSimularEntrante,
  onSimularChatEntrante,
  entrantesSimulables = [],
  onSimularEntranteCliente,
  onSimularConsulta,
  historial,
}: {
  estadoAgenteId: string;
  estadoAgenteDesde: number;
  onEstadoAgenteChange: (id: string) => void;
  campaniaIdInicial?: string;
  cuentaIdInicial?: string;
  onContactar: (campania: CampaniaSaliente, cuenta: CuentaSaliente, numero: string) => void;
  onLlamarInterno: (agente: AgenteDirectorio) => void;
  onChatearInterno: (agente: AgenteDirectorio) => void;
  onSimularEntrante: () => void;
  onSimularChatEntrante: () => void;
  /** Botones temporales del mock: cada interacción que el sistema puede
   *  derivar, y si hoy podría llegar (capacidad del asesor). */
  entrantesSimulables?: { entrante: InteraccionEntrante; disponible: boolean }[];
  onSimularEntranteCliente?: (id: string) => void;
  /** Otro asesor lo consulta por esa interacción (ATLAS-1639). */
  onSimularConsulta?: (id: string) => void;
  /** Vive en pad-mock-shell.tsx: las llamadas internas que terminan se suman acá. */
  historial: HistorialAgenteEntrada[];
}) {
  const t = useT();
  const puedeNotificar = usePuedeNotificar();
  // Solo para probar el mock (ATLAS-1864): con la llave prendida, iniciar una
  // interacción saliente "falla". Es una escritura: el Fallido va como aviso
  // no bloqueante y el formulario queda con lo cargado (ADR-RESILIENCIA-003).
  const [fallaContactar, setFallaContactar] = useState(false);
  const [codigoFallo, setCodigoFallo] = useState<string | null>(null);
  const contactar: typeof onContactar = (...args) =>
    fallaContactar ? setCodigoFallo(codigoDe(nuevoRequestId())) : onContactar(...args);
  const estado =
    estadosAgenteDisponibles.find((e) => e.id === estadoAgenteId) ?? estadosAgenteDisponibles[0];
  const disponible = estado.id === "disponible";
  const now = useNow(true);
  const cronometro = formatDuration(Math.max(0, Math.floor((now - estadoAgenteDesde) / 1000)));

  const [conversacionId, setConversacionId] = useState<string | null>(null);

  const columnasHistorial = useMemo<MRT_ColumnDef<HistorialAgenteEntrada>[]>(
    () => [
      {
        id: "canal",
        header: t("padMock.inicio.colCanal"),
        size: 140,
        accessorFn: (h) => CANAL_LABEL[h.canal],
        filterVariant: "select",
        Cell: ({ row }) => {
          const Icon = CANAL_ICON[row.original.canal];
          return (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Icon className="size-4" aria-hidden />
              {CANAL_LABEL[row.original.canal]}
            </span>
          );
        },
      },
      {
        id: "fecha",
        header: t("padMock.inicio.colFecha"),
        size: 150,
        // Clave ordenable (aaaa-mm-dd hh:mm): la tabla arranca por la más reciente.
        accessorFn: (h) => `${h.fecha.split("/").reverse().join("-")} ${h.hora}`,
        Cell: ({ row }) => (
          <span className="flex flex-col font-mono text-xs tabular-nums">
            <span>{row.original.fecha}</span>
            <span className="text-muted-foreground">{row.original.hora}</span>
          </span>
        ),
      },
      {
        id: "cliente",
        header: t("padMock.inicio.colCliente"),
        accessorFn: (h) => h.nombreCliente ?? h.numeroCliente,
        Cell: ({ row }) =>
          row.original.interno ? (
            // Llamada interna: el otro agente en lugar del cliente.
            <div className="flex flex-col">
              <span className="text-sm font-medium">{row.original.numeroCliente}</span>
              <span className="text-xs text-muted-foreground">{t("padMock.llamadaInterna.titulo")}</span>
            </div>
          ) : (
            <div className="flex flex-col">
              {row.original.nombreCliente && (
                <span className="text-sm font-medium">{row.original.nombreCliente}</span>
              )}
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {row.original.numeroCliente}
              </span>
            </div>
          ),
      },
      {
        // Tomada de hermes-front: la campaña por la que pasó la interacción.
        id: "campania",
        header: t("padMock.inicio.colCampania"),
        accessorFn: (h) => h.campania ?? "",
        filterVariant: "select",
        Cell: ({ row }) =>
          row.original.campania ? (
            <span className="text-sm">{row.original.campania}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: "duracion",
        header: t("padMock.inicio.colDuracion"),
        size: 130,
        Cell: ({ cell }) => (
          <span className="font-mono text-xs tabular-nums">{cell.getValue<string>()}</span>
        ),
      },
      {
        accessorKey: "tipificacion",
        header: t("padMock.inicio.colTipificacion"),
        Cell: ({ row, cell }) =>
          row.original.interno ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            <Badge variant="neutral">{cell.getValue<string>()}</Badge>
          ),
      },
      {
        // Solo los chats: abre lo conversado en un modal.
        id: "conversacion",
        header: "",
        size: 150,
        enableSorting: false,
        enableColumnFilter: false,
        enableColumnActions: false,
        Cell: ({ row }) =>
          (row.original.canal === "chat" && row.original.conversacion) ||
          (row.original.canal === "mail" && row.original.hiloMail) ? (
            <button
              type="button"
              onClick={() => setConversacionId(row.original.id)}
              className="flex items-center gap-1 text-xs font-medium whitespace-nowrap text-primary hover:underline"
            >
              <MessageCircle className="size-3.5" />
              {t("padMock.historial.verConversacion")}
            </button>
          ) : null,
      },
    ],
    [t]
  );
  const conversacion = historial.find((h) => h.id === conversacionId);

  return (
    // min-w-0: sin esto, el ancho natural del historial (la tabla) estira el
    // panel más allá del espacio que deja el menú, y la pantalla queda
    // recortada a la derecha. Con min-w-0 el panel se ajusta y la tabla
    // scrollea adentro si no entra.
    <div className="h-full min-h-0 w-full min-w-0 flex-1 overflow-y-auto bg-muted/30">
      <div className="flex w-full flex-col gap-8 p-6 sm:p-8">
        <div className="flex w-full flex-col gap-6">
          {/* 1. Datos del agente — nombre, estado y cronómetro. Sin saludo
              ("Hola"): a pedido, empalaga en una herramienta de uso diario. */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1 className="font-heading text-2xl font-semibold">{estadoAgenteMock.nombre}</h1>
            <div className="flex items-center gap-2 text-sm">
              <span className={cn("size-2 shrink-0 rounded-full", estado.dotClass)} aria-hidden />
              <estado.icon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="font-medium">{estado.nombre}</span>
              <span className="font-mono text-muted-foreground tabular-nums">{cronometro}</span>
            </div>
          </div>

          {/* Franja de estado — la acción vive EN el mensaje, no manda al
              agente a resolverlo en otro lado. */}
          {disponible ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-sm">
              <span className="relative flex size-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-success" />
              </span>
              {t("padMock.inicio.esperando")}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
              {t("padMock.inicio.noRecibiendo")}
              <Button size="sm" onClick={() => onEstadoAgenteChange("disponible")}>
                {t("padMock.inicio.pasarADisponible")}
              </Button>
            </div>
          )}

          {/* Solo para probar el mock (a pedido del PO): hace llegar cada
              tipo de interacción sin tener que cambiar de estado. No es
              parte de la pantalla. Deshabilitado si la capacidad del asesor
              no lo permite (una llamada, webcall o videollamada en curso). */}
          {onSimularEntranteCliente && entrantesSimulables.length > 0 && (
            <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-3">
              <span className="text-xs font-medium text-muted-foreground">{t("padMock.inicio.simularTitulo")}</span>
              <div className="flex flex-wrap gap-2">
                {entrantesSimulables.map(({ entrante: e, disponible: puede }) => {
                  const Icono = CANAL_ICON[e.canal];
                  return (
                    <Button
                      key={e.id}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!puede}
                      title={puede ? undefined : t("padMock.inicio.simularOcupado")}
                      onClick={() => onSimularEntranteCliente(e.id)}
                      className="gap-1.5"
                    >
                      <Icono className="size-3.5" />
                      {CANAL_LABEL[e.canal]}
                      {(e.canal === "webcall" || e.canal === "videollamada") && (
                        <span className="text-muted-foreground">
                          · {e.chatEnLlamada ? t("padMock.inicio.simularConChat") : t("padMock.inicio.simularSinChat")}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        ·{" "}
                        {e.atencionForzada
                          ? t("padMock.inicio.simularForzada")
                          : e.canal === "chat"
                            ? t("padMock.inicio.simularNoForzadaChat")
                            : t("padMock.inicio.simularNoForzada")}
                      </span>
                    </Button>
                  );
                })}
              </div>
              {onSimularConsulta && (
                <>
                  <span className="text-xs font-medium text-muted-foreground">{t("conferencia.recibida.simularTitulo")}</span>
                  <div className="flex flex-wrap gap-2">
                    {entrantesSimulables
                      // Una de cada tipo de contacto, con y sin chat.
                      .filter(
                        ({ entrante: e }, i) =>
                          entrantesSimulables.findIndex(
                            ({ entrante: x }) => x.canal === e.canal && !!x.chatEnLlamada === !!e.chatEnLlamada
                          ) === i
                      )
                      .map(({ entrante: e, disponible: puede }) => {
                        const Icono = CANAL_ICON[e.canal];
                        return (
                          <Button
                            key={e.id}
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!puede}
                            title={puede ? undefined : t("padMock.inicio.simularOcupado")}
                            onClick={() => onSimularConsulta(e.id)}
                            className="gap-1.5"
                          >
                            <Icono className="size-3.5" />
                            {t("conferencia.recibida.simularPor", { canal: CANAL_LABEL[e.canal] })}
                            {(e.canal === "webcall" || e.canal === "videollamada") && (
                              <span className="text-muted-foreground">
                                · {e.chatEnLlamada ? t("padMock.inicio.simularConChat") : t("padMock.inicio.simularSinChat")}
                              </span>
                            )}
                          </Button>
                        );
                      })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Solo para probar el mock: ver Hermes como agente o como
              supervisor con permiso para enviar notificaciones. */}
          <label className="flex items-center gap-2 rounded-xl border border-dashed border-border p-3 text-xs font-medium text-muted-foreground">
            <Switch
              size="sm"
              checked={puedeNotificar}
              onCheckedChange={cambiarPermisoNotificar}
              data-testid="mock-permiso-notificar"
            />
            {t("notificaciones.simularPermiso")}
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-dashed border-border p-3 text-xs font-medium text-muted-foreground">
            <Switch
              size="sm"
              checked={fallaContactar}
              onCheckedChange={setFallaContactar}
              data-testid="mock-simular-fallo-escritura"
            />
            {t("reporteError.simular.escritura")}
          </label>

          {/* 2. Nueva interacción saliente — misma lógica que el modal del
              "+", en una barra ancha en vez de una card angosta. Foco en
              Número al montar, Enter contacta (NuevaInteraccionForm es un
              <form>). */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("padMock.inicio.nuevaInteraccion")}
            </span>
            {codigoFallo && <EstadoFallido codigo={codigoFallo} onCerrar={() => setCodigoFallo(null)} />}
            <div className="rounded-xl border border-border bg-card p-3">
              <Tabs defaultValue="externo">
                <TabsList>
                  <TabsTrigger value="externo">{t("padMock.newInteractionDialog.externo")}</TabsTrigger>
                  <TabsTrigger value="interno">{t("padMock.newInteractionDialog.interno")}</TabsTrigger>
                </TabsList>
                <TabsContent value="externo" className="pt-2">
                  <NuevaInteraccionForm
                    idPrefix="si"
                    layout="row"
                    campaniaIdInicial={campaniaIdInicial}
                    cuentaIdInicial={cuentaIdInicial}
                    onContactar={contactar}
                  />
                </TabsContent>
                <TabsContent value="interno" className="pt-2">
                  <LlamadaInternaDirectorio
                    compacto
                    onLlamar={onLlamarInterno}
                    onChatear={onChatearInterno}
                    onSimularEntrante={onSimularEntrante}
                    onSimularChatEntrante={onSimularChatEntrante}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {/* 3. Campañas — a todo el ancho. Grid auto-fit (no columnas fijas):
            suma tantas columnas como el ancho disponible permita a partir
            de ~260px por card, así con más campañas asignadas no se
            amontona todo en filas de a 2-3 — usa el ancho que tiene.
            auto-fit y no auto-fill: con auto-fill, si la última fila no se
            completa, las columnas vacías igual reservan su ancho (1fr) y
            las cards que sí tienen contenido quedan angostas con un hueco
            invisible al final — auto-fit colapsa esas columnas vacías y
            estira las cards reales para ocupar el ancho real. */}
        <div className="flex w-full flex-col gap-2">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("padMock.inicio.campanias")}
          </span>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3">
            {campaniasAgenteMock.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
              >
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.nombre}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {c.canales.map((canal) => {
                    const Icon = CANAL_ICON[canal];
                    return <Icon key={canal} className="size-4 text-muted-foreground" />;
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Historial — a todo el ancho. Sin scroll propio ni cabecera
            sticky: es la última sección de la página, así que "ver más" es
            seguir bajando la página entera (como una landing page), no un
            recuadro con scroll interno aparte. Absorbe lo que antes era
            "Últimas interacciones" (esa sección se sacó) y la vieja solapa
            "Historial". */}
        <div className="flex w-full flex-col gap-2">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("padMock.inicio.historial")}
          </span>
          <MitrolTable
            columns={columnasHistorial}
            data={historial}
            options={{
              enableStickyHeader: false,
              muiTableContainerProps: { sx: {} },
              // Lo más reciente arriba (tomado de hermes-front).
              initialState: { sorting: [{ id: "fecha", desc: true }] },
            }}
          />
          {conversacion?.hiloMail && (
            <ConversacionMailDialog
              open
              onOpenChange={(o) => !o && setConversacionId(null)}
              titulo={`${t("padMock.centerColumn.mail")} · ${conversacion.fecha} ${conversacion.hora} · ${conversacion.nombreCliente ?? conversacion.numeroCliente}`}
              hilo={conversacion.hiloMail}
            />
          )}
          {conversacion?.conversacion && (
            <ConversacionChatDialog
              open
              onOpenChange={(o) => !o && setConversacionId(null)}
              titulo={`${t("padMock.historial.chat")} · ${conversacion.fecha} ${conversacion.hora} · ${conversacion.nombreCliente ?? conversacion.numeroCliente}`}
              mensajes={conversacion.conversacion}
            />
          )}
        </div>
      </div>
    </div>
  );
}
