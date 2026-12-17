"use client";

// MOCK: lee y cambia el catálogo de localStorage (mock-workflows.ts).
// REAL: API de workflows de olimpo-api: detalle, versiones (hasta 10),
// borradores con autoguardado, merge y publicar; cuentas asignadas.

import { useCallback, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, History, MoreHorizontal, Pencil } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { seRepite } from "@/lib/campos-unicos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { infoCanal } from "@/components/cuentas/tipos";
import { EliminarFlujo, NombreDialog } from "@/components/workflow/dialogos-catalogo";
import { useEstadoConexiones, marcarSinConectar } from "@/components/workflow/estado-conexiones";
import { WorkflowEditor } from "@/components/workflow/workflow-editor";
import { useT } from "@/lib/i18n";
import { puedeModulo, usuarioActual } from "@/lib/mock-claves-api";
import { campanias, type Workflow } from "@/lib/mock-data";
import {
  borrarBorrador,
  borrarWorkflow,
  crearBorrador,
  cuentasDe,
  duplicarWorkflow,
  estaAlDia,
  fechaCorta,
  flujoVacio,
  guardarBorrador,
  mergear,
  mergearBorradores,
  nombreDeNumero,
  nombreRepetido,
  nombreUsuario,
  nombreVersion,
  publicada,
  publicarBorrador,
  renombrarBorrador,
  renombrarWorkflow,
  restaurarDirecto,
  restaurarVersion,
  siguienteEtiqueta,
  erroresDeFlujo,
  traerCambios,
  useWorkflow,
  useWorkflows,
  type Borrador,
  type Lado,
  type VersionWorkflow,
} from "@/lib/mock-workflows";
import { cn } from "@/lib/utils";
import { PanelFlujo, PanelMerge, type Solapa } from "./panel-flujo";
import { PublicarDialogo } from "./publicar-dialogo";

const opcionesCampania = campanias.map((c) => ({ id: c.id, nombre: c.nombre }));
const hora = (iso: string) => fechaCorta(iso).split(" ")[1];

// Qué muestra el lienzo: un borrador, una versión o nada (sin versión ni borrador).
type Vista = { tipo: "borrador"; b: Borrador } | { tipo: "version"; v: VersionWorkflow } | { tipo: "vacio" };
// Merge en curso: un borrador ajeno hacia el propio, o la publicada hacia el borrador abierto.
type Merge = { tipo: "borrador"; origen: Borrador } | { tipo: "publicada" };

// Espacio de trabajo de un flujo, al estilo n8n: el lienzo en el centro, el
// encabezado con lo que se está viendo y las acciones, y el panel lateral con
// versiones, borradores y cuentas. El estado es linkeable: `?borrador=<id>` o
// `?version=<n|publicada>`. Sin parámetros abre la versión publicada en solo
// lectura; sin versión, el último borrador propio.
export default function FlujoPage() {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const { wf, listo } = useWorkflow(id);
  const todos = useWorkflows();
  const { sinConectar } = useEstadoConexiones();

  const [panelAbierto, setPanelAbierto] = useState(true);
  const [solapa, setSolapa] = useState<Solapa>("versiones");
  // Versión que se está por restaurar directo (diálogo abierto).
  const [restaurando, setRestaurando] = useState<VersionWorkflow | null>(null);
  const [merge, setMerge] = useState<Merge | null>(null);
  const [elecciones, setElecciones] = useState<Record<string, Lado>>({});
  const [enfoque, setEnfoque] = useState<{ id: string }>();
  const [publicando, setPublicando] = useState(false);
  // Desde que se intenta publicar, los nodos con errores quedan marcados.
  const [mostrarErrores, setMostrarErrores] = useState(false);
  const [renombrando, setRenombrando] = useState<string | null>(null);
  const [renombrandoBorrador, setRenombrandoBorrador] = useState<Borrador | null>(null);
  // Duplicar el flujo (sin número) o una versión del historial (con número).
  const [duplicando, setDuplicando] = useState<{ numero?: number } | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [eliminandoBorrador, setEliminandoBorrador] = useState<Borrador | null>(null);

  const autoguardar = useCallback(
    (borradorId: string) => (workflow: Workflow) => guardarBorrador(id, borradorId, workflow),
    [id],
  );

  // Navega dentro del espacio de trabajo (estado en la URL).
  const ir = (q?: { borrador?: string; version?: number | "publicada" }) => {
    const qs = q?.borrador ? `?borrador=${q.borrador}` : q?.version ? `?version=${q.version}` : "";
    setMerge(null);
    router.push(`/flujos/${id}${qs}`, { scroll: false });
  };

  if (!wf) {
    return listo ? (
      <div className="flex flex-col gap-4 pt-6">
        <h1 className="text-xl font-semibold">{t("workflows.noExiste")}</h1>
        <Button atajo="cancelar" variant="outline" className="w-fit" asChild>
          <Link href="/flujos">{t("workflows.volver")}</Link>
        </Button>
      </div>
    ) : (
      // Hidratando un flujo creado en el navegador (todavía no se sabe si
      // existe): esqueleto con la misma geometría del espacio de trabajo
      // (encabezado de min-h-14, lienzo y panel de 340px abierto por defecto)
      // para que al aparecer el flujo nada se corra.
      <div
        className="-mx-4 -mb-4 flex min-h-0 flex-1 flex-col sm:-mx-6 sm:-mb-6"
        data-testid="espacio-flujo-cargando"
        aria-busy
      >
        <div className="min-h-14 border-b" />
        <div className="flex min-h-0 flex-1">
          <div className="min-h-0 flex-1 p-2">
            <div className="h-full animate-pulse rounded-xl bg-muted/40 ring-1 ring-foreground/10" />
          </div>
          <div className="w-[340px] shrink-0 border-l" />
        </div>
      </div>
    );
  }

  const vigente = publicada(wf);
  // Sin Flujos.escritura el espacio de trabajo es solo lectura: no hay editar,
  // publicar, restaurar, combinar, renombrar ni duplicar. Eliminar el flujo
  // exige Flujos.eliminacion.
  const escribe = puedeModulo("Flujos", "escritura");
  const elimina = puedeModulo("Flujos", "eliminacion");
  const cuentas = cuentasDe(wf.id);
  const canal = infoCanal(wf.canal);
  const propios = wf.borradores
    .filter((b) => b.duenoId === usuarioActual.id)
    .sort((a, b) => a.editadoEl.localeCompare(b.editadoEl));
  const ultimoPropio = propios.at(-1);

  // Lo pedido en la URL; si ya no existe (se publicó, se mergeó o se borró),
  // cae al comportamiento por defecto.
  const pedidaVersion = params.get("version");
  const versionPedida =
    pedidaVersion === "publicada" ? vigente : wf.versiones.find((v) => String(v.numero) === pedidaVersion);
  const borradorPedido = wf.borradores.find((b) => b.id === params.get("borrador"));
  const vista: Vista = versionPedida
    ? { tipo: "version", v: versionPedida }
    : borradorPedido
      ? { tipo: "borrador", b: borradorPedido }
      : vigente
        ? { tipo: "version", v: vigente }
        : ultimoPropio
          ? { tipo: "borrador", b: ultimoPropio }
          : { tipo: "vacio" };

  const propio = vista.tipo === "borrador" && vista.b.duenoId === usuarioActual.id ? vista.b : undefined;
  // Errores que bloquean publicar el borrador propio abierto.
  const errores = propio ? erroresDeFlujo(propio.workflow, wf.canal !== "sipcall", wf.canal === "email") : [];
  const nombreNodo = (n: { type: string; data?: Record<string, unknown> }) =>
    (n.data?.titulo as string | undefined) ||
    t(
      n.type === "play" && wf.canal === "email"
        ? "cuentas.flujo.play.email.titulo"
        : n.type === "play" && wf.canal !== "sipcall"
          ? "cuentas.flujo.play.texto.titulo"
          : `cuentas.flujo.${n.type}`
    );
  const desactualizado = propio && !estaAlDia(wf, propio);

  // --- Merge -------------------------------------------------------------
  // Destino: el borrador propio abierto (traer cambios) o el último propio. Sin
  // borrador propio, se previsualiza contra la publicada y el borrador se crea
  // al aplicar.
  const destino = merge?.tipo === "publicada" ? propio : ultimoPropio;
  const calcular = (m: Merge, el: Record<string, Lado>) => {
    const d = m.tipo === "publicada" ? propio : ultimoPropio;
    return mergear(
      d?.base ?? vigente?.workflow ?? flujoVacio(),
      d?.workflow ?? vigente?.workflow ?? flujoVacio(),
      m.tipo === "publicada" ? (vigente?.workflow ?? flujoVacio()) : m.origen.workflow,
      el,
    );
  };
  const calculo = merge && calcular(merge, elecciones);
  const pendientes = calculo ? calculo.conflictos.filter((c) => !elecciones[c.nodoId]).length : 0;
  const otroLado =
    merge?.tipo === "borrador"
      ? nombreUsuario(merge.origen.duenoId)
      : t("workflows.conflictos.publicada", { usuario: vigente ? nombreUsuario(vigente.publicadaPor) : "" });

  // Al entrar al merge, el lienzo se centra en el primer conflicto.
  function empezarMerge(m: Merge) {
    setElecciones({});
    const primero = calcular(m, {}).conflictos[0]?.nodoId;
    setEnfoque(primero ? { id: primero } : undefined);
    setMerge(m);
    setPanelAbierto(true);
  }

  function aplicarMerge() {
    if (!merge) return;
    if (merge.tipo === "publicada") {
      if (propio) traerCambios(wf!.id, propio.id, elecciones);
      setMerge(null);
      return;
    }
    const destinoId = destino?.id ?? crearBorrador(wf!.id);
    if (!destinoId) return;
    mergearBorradores(wf!.id, merge.origen.id, destinoId, elecciones);
    ir({ borrador: destinoId });
  }

  // --- Qué ve el lienzo ----------------------------------------------------
  const contenido: Workflow | undefined = calculo
    ? { nodes: [...calculo.resultado.nodes, ...calculo.borrados], edges: calculo.resultado.edges }
    : vista.tipo === "borrador"
      ? vista.b.workflow
      : vista.tipo === "version"
        ? vista.v.workflow
        : undefined;
  const claveLienzo = calculo
    ? `merge-${JSON.stringify(elecciones)}`
    : vista.tipo === "borrador"
      ? `b-${vista.b.id}-${vista.b.revision}`
      : vista.tipo === "version"
        ? `v-${vista.v.numero}`
        : "vacio";
  const editable = !!propio && !merge;

  // Texto del encabezado: qué se está viendo.
  const viendo = merge
    ? t(merge.tipo === "publicada" ? "workflows.viendo.traer" : "workflows.viendo.merge")
    : vista.tipo === "borrador"
      ? propio
        ? t("workflows.viendo.tuBorrador", { hora: hora(propio.editadoEl) })
        : t("workflows.viendo.ajeno", { usuario: nombreUsuario(vista.b.duenoId) })
      : vista.tipo === "version"
        ? t("workflows.viendo.version", { n: nombreVersion(vista.v) })
        : t("workflows.viendo.vacio");

  // «Editar» aparece mientras no se ve un borrador propio: abre el último
  // borrador propio o, si no hay, crea uno desde la publicada (o vacío). El
  // lienzo queda editable en el lugar y el panel pasa a Borradores.
  const puedeEditar = escribe && !propio && !merge;
  const nuevoBorrador = () => {
    const nuevo = crearBorrador(wf.id);
    if (nuevo) ir({ borrador: nuevo });
  };
  const editar = () => {
    setSolapa("borradores");
    setPanelAbierto(true);
    if (ultimoPropio) ir({ borrador: ultimoPropio.id });
    else nuevoBorrador();
  };

  function publicar(descripcion: string) {
    if (!propio) return;
    setPublicando(false);
    // Primero la URL (versión publicada) y después el cambio: el borrador
    // publicado deja de existir sin pasar por una pantalla de «no existe».
    ir({ version: "publicada" });
    publicarBorrador(wf!.id, propio.id, descripcion);
  }

  // La barra arriba del lienzo tiene atajos propios: Esc es del editor de flujo
  // (data-esc-propio), así que salir de la barra usa ⌘⌥2, su acción principal
  // ⌘⌥5 y la secundaria ⌘⌥8, combinaciones que el editor no usa.
  const salirOVolver = ultimoPropio ? (
    <Button atajo="salirBarra" size="sm" variant="ghost" onClick={() => ir({ borrador: ultimoPropio.id })} data-testid="barra-volver">
      {t("workflows.barra.volver")}
    </Button>
  ) : (
    <Button atajo="salirBarra" size="sm" variant="ghost" onClick={() => ir()} data-testid="barra-salir">
      {t("workflows.barra.salir")}
    </Button>
  );

  // Restaurar una versión en un borrador propio nuevo y abrirlo.
  function restaurar(numero: number) {
    const nuevo = restaurarVersion(wf!.id, numero);
    if (nuevo) ir({ borrador: nuevo });
  }

  // Restaurar directo: abre el diálogo con la versión en el lienzo, para que
  // los avisos de nodos sin conectar y los errores se lean sobre ella.
  function pedirRestaurarDirecto(numero: number) {
    const v = wf!.versiones.find((x) => x.numero === numero);
    if (!v) return;
    ir({ version: numero });
    marcarSinConectar();
    setMostrarErrores(true);
    setRestaurando(v);
  }
  const erroresRestaurar = restaurando ? erroresDeFlujo(restaurando.workflow, wf.canal !== "sipcall", wf.canal === "email") : [];

  function confirmarRestaurarDirecto(descripcion: string) {
    if (!restaurando) return;
    setRestaurando(null);
    ir({ version: "publicada" });
    restaurarDirecto(wf!.id, restaurando.numero, descripcion);
  }

  // Barra fina arriba del lienzo: una sola a la vez, según lo que pasa.
  let barra: React.ReactNode = null;
  const textoMerge = !merge
    ? ""
    : merge.tipo === "borrador"
      ? t("workflows.barra.merge", { nombre: merge.origen.nombre, usuario: otroLado })
      : t("workflows.barra.traerMerge", {
          n: vigente ? nombreVersion(vigente) : "",
          usuario: vigente ? nombreUsuario(vigente.publicadaPor) : "",
        });
  if (merge && calculo) {
    barra = (
      <BarraLienzo tono="merge" testid="barra-merge">
        {/* Un renglón: el texto se corta con «…» y se lee entero al pasar el mouse. */}
        <span className="min-w-0 flex-1 truncate" title={textoMerge}>
          {textoMerge}
        </span>
        <strong className="shrink-0 whitespace-nowrap">
          {pendientes > 0 ? t("workflows.barra.pendientes", { n: pendientes }) : t("workflows.barra.sinPendientes")}
        </strong>
        <Button atajo="salirBarra" size="sm" variant="ghost" onClick={() => setMerge(null)} data-testid="merge-cancelar">
          {t("common.acciones.cancelar")}
        </Button>
        <Button atajo="confirmar" size="sm" disabled={pendientes > 0} onClick={aplicarMerge} data-testid="merge-aplicar">
          {t("workflows.barra.aplicar")}
        </Button>
      </BarraLienzo>
    );
  } else if (desactualizado && vigente) {
    barra = (
      <BarraLienzo tono="aviso" testid="barra-desactualizado">
        <span className="min-w-0 flex-1">
          {t("workflows.barra.desactualizado", { n: nombreVersion(vigente), usuario: nombreUsuario(vigente.publicadaPor) })}
        </span>
        <Button atajo="principalBarra" size="sm" onClick={() => empezarMerge({ tipo: "publicada" })} data-testid="barra-traer">
          {t("workflows.barra.traer")}
        </Button>
      </BarraLienzo>
    );
  } else if (vista.tipo === "version" && (vista.v.numero !== vigente?.numero || ultimoPropio)) {
    const esVigente = vista.v.numero === vigente?.numero;
    barra = (
      <BarraLienzo tono="info" testid="barra-version">
        <span className="min-w-0 flex-1">
          {t(esVigente ? "workflows.barra.versionVigente" : "workflows.barra.version", { n: nombreVersion(vista.v) })}
        </span>
        {!esVigente && escribe && (
          <>
            <Button atajo="principalBarra" size="sm" onClick={() => pedirRestaurarDirecto(vista.v.numero)} data-testid="barra-restaurar-directo">
              {t("workflows.barra.restaurarDirecto")}
            </Button>
            <Button atajo="secundariaBarra" size="sm" variant="outline" onClick={() => restaurar(vista.v.numero)} data-testid="barra-restaurar">
              {t("workflows.barra.restaurar")}
            </Button>
          </>
        )}
        {salirOVolver}
      </BarraLienzo>
    );
  } else if (vista.tipo === "borrador" && !propio) {
    const ajeno = vista.b;
    barra = (
      <BarraLienzo tono="info" testid="barra-ajeno">
        <span className="min-w-0 flex-1">{t("workflows.barra.ajeno", { usuario: nombreUsuario(ajeno.duenoId) })}</span>
        {escribe && (
          <Button atajo="principalBarra" size="sm" onClick={() => empezarMerge({ tipo: "borrador", origen: ajeno })} data-testid="mergear-en-mio">
            {t("workflows.mergear.titulo")}
          </Button>
        )}
        {salirOVolver}
      </BarraLienzo>
    );
  }

  const renombreRepetido = renombrando !== null && seRepite(renombrando, todos.filter((w) => w.id !== wf.id).map((w) => w.nombre));
  const terminarRenombre = () => {
    if (renombrando !== null && renombrando.trim() && !renombreRepetido) renombrarWorkflow(wf.id, renombrando);
    setRenombrando(null);
  };

  return (
    // Ocupa todo el alto disponible, sin scroll de página: sale del relleno del <main>.
    <div className="-mx-4 -mb-4 flex min-h-0 flex-1 flex-col sm:-mx-6 sm:-mb-6" data-testid="espacio-flujo">
      {/* Encabezado: una fila compacta. */}
      <header className="flex min-h-14 items-center gap-2 border-b px-3 py-2">
        <ActionTooltip label={t("workflows.volver")}>
          <Button variant="ghost" size="icon-sm" asChild aria-label={t("workflows.volver")}>
            <Link href="/flujos">
              <ArrowLeft />
            </Link>
          </Button>
        </ActionTooltip>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          {renombrando !== null ? (
            <div className="relative">
              <Input
                autoFocus
                value={renombrando}
                aria-label={t("workflows.renombrar.titulo")}
                aria-invalid={renombreRepetido || !renombrando.trim()}
                className="h-8 w-56"
                data-testid="renombrar-flujo-campo"
                onChange={(e) => setRenombrando(e.target.value)}
                // Escape descarta: marca el campo para que el blur no guarde.
                onBlur={(e) => (e.currentTarget.dataset.cancelado ? setRenombrando(null) : terminarRenombre())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") {
                    e.currentTarget.dataset.cancelado = "1";
                    e.currentTarget.blur();
                  }
                }}
              />
              {renombreRepetido && (
                <span className="absolute top-full left-0 z-10 mt-1 w-64 rounded-md bg-popover p-2 text-xs text-destructive shadow-md ring-1 ring-foreground/10">
                  {t("common.repetido.nombre")}
                </span>
              )}
            </div>
          ) : (
            <>
              {/* El nombre se corta último: antes se achica «qué estás viendo». */}
              <h1 className="max-w-xs shrink-0 truncate text-base font-semibold" title={wf.nombre}>
                {wf.nombre}
              </h1>
              {escribe && (
                <ActionTooltip label={t("workflows.renombrar.titulo")} atajo="renombrar">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("workflows.renombrar.titulo")}
                    onClick={() => setRenombrando(wf.nombre)}
                    data-testid="renombrar-flujo"
                  >
                    <Pencil />
                  </Button>
                </ActionTooltip>
              )}
            </>
          )}
          <Badge variant="outline" className="shrink-0">
            <canal.icon />
            {t(canal.tKey)}
          </Badge>
          {vigente ? (
            <Badge className="shrink-0 bg-success/15 text-success">{t("workflows.estado.publicado", { n: nombreVersion(vigente) })}</Badge>
          ) : (
            <Badge variant="secondary" className="shrink-0">{t("workflows.estado.sinPublicar")}</Badge>
          )}
          <span
            className="flex min-w-0 items-center gap-1 truncate text-sm text-muted-foreground"
            title={vista.tipo === "borrador" ? vista.b.nombre : undefined}
            data-testid="viendo"
          >
            {propio && <Check className="size-4 shrink-0" />}
            <span className="truncate">{viendo}</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ActionTooltip label={t("workflows.historial")} atajo="historial">
            <Button
              variant={panelAbierto ? "secondary" : "ghost"}
              size="icon-sm"
              aria-label={t("workflows.historial")}
              aria-pressed={panelAbierto}
              onClick={() => setPanelAbierto((a) => !a)}
              disabled={!!merge}
              data-testid="alternar-panel"
            >
              <History />
            </Button>
          </ActionTooltip>
          {puedeEditar && (
            <Button atajo="editar" size="sm" variant="outline" onClick={editar} data-testid="editar-flujo">
              <Pencil />
              {t("workflows.editar")}
            </Button>
          )}
          {escribe && (
          <Button
            // En el merge, Publicar está deshabilitado y ⌘↵ es de Aplicar.
            atajo={merge ? undefined : "confirmar"}
            size="sm"
            disabled={!propio || !!merge || !!desactualizado}
            onClick={() => {
              marcarSinConectar();
              setMostrarErrores(true);
              setPublicando(true);
            }}
            data-testid="publicar"
          >
            {t("workflows.publicar")}
          </Button>
          )}
          {(escribe || elimina) && (
          <DropdownMenu>
            <ActionTooltip label={t("inicio.tabla.masAcciones")} atajo="acciones">
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label={t("inicio.tabla.masAcciones")} data-testid="menu-flujo">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
            </ActionTooltip>
            <DropdownMenuContent align="end" className="w-max">
              {escribe && (
                <DropdownMenuItem onSelect={() => setDuplicando({})}>{t("workflows.menu.duplicar")}</DropdownMenuItem>
              )}
              {escribe && elimina && <DropdownMenuSeparator />}
              {elimina && (
                <DropdownMenuItem variant="destructive" onSelect={() => setEliminando(true)}>
                  {t("workflows.menu.eliminar")}
                </DropdownMenuItem>
              )}
              {/* Viendo un borrador propio: eliminarlo, a la vista. */}
              {propio && !merge && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setEliminandoBorrador(propio)}
                    data-testid="eliminar-borrador"
                  >
                    {t("workflows.menu.eliminarBorrador")}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Lienzo */}
        <div className="flex min-w-0 flex-1 flex-col">
          {barra}
          <div className="min-h-0 flex-1 p-2">
            {contenido ? (
              <WorkflowEditor
                key={claveLienzo}
                initialWorkflow={contenido}
                campanias={opcionesCampania}
                soloTexto={wf.canal !== "sipcall"}
                email={wf.canal === "email"}
                soloLectura={!editable}
                onChange={editable ? autoguardar(propio.id) : undefined}
                marcas={calculo?.marcas}
                enfocar={merge || mostrarErrores ? enfoque : undefined}
                conError={editable && mostrarErrores ? errores.map((e) => e.nodo.id) : undefined}
                llenar
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl text-center ring-1 ring-foreground/10">
                <p className="max-w-sm text-sm text-muted-foreground">{t("workflows.vacio")}</p>
                {escribe && <Button onClick={editar}>{t("workflows.editar")}</Button>}
              </div>
            )}
          </div>
        </div>

        {/* Panel lateral: scroll propio. En modo merge muestra el merge. */}
        {(panelAbierto || merge) && (
          <aside className="flex w-[340px] shrink-0 flex-col border-l" data-testid="panel-flujo">
            {merge && calculo ? (
              <PanelMerge
                marcas={calculo.marcas}
                conflictos={calculo.conflictos}
                elecciones={elecciones}
                otroLado={otroLado}
                enfocado={enfoque?.id}
                onEnfocar={(nodo) => setEnfoque({ id: nodo })}
                onElegir={(nodo, lado) => {
                  setElecciones((e) => ({ ...e, [nodo]: lado }));
                  setEnfoque({ id: nodo });
                }}
              />
            ) : (
              <PanelFlujo
                wf={wf}
                cuentas={cuentas}
                seleccion={
                  vista.tipo === "version"
                    ? { tipo: "version", numero: vista.v.numero }
                    : vista.tipo === "borrador"
                      ? { tipo: "borrador", id: vista.b.id }
                      : null
                }
                onVerVersion={(numero) => ir({ version: numero })}
                onAbrirBorrador={(borrador) => ir({ borrador })}
                escribe={escribe}
                solapa={solapa}
                onSolapa={setSolapa}
                onNuevoBorrador={nuevoBorrador}
                onRestaurarDirecto={pedirRestaurarDirecto}
                onRestaurar={restaurar}
                onDuplicarVersion={(numero) => setDuplicando({ numero })}
                onRenombrarBorrador={setRenombrandoBorrador}
                onEliminarBorrador={(b) => borrarBorrador(wf.id, b.id)}
              />
            )}
          </aside>
        )}
      </div>

      {propio && (
        <PublicarDialogo
          open={publicando}
          onOpenChange={setPublicando}
          numero={String(siguienteEtiqueta(wf))}
          reemplaza={vigente && nombreVersion(vigente)}
          sinConectar={sinConectar}
          cuentas={cuentas}
          errores={errores.map((e) => ({
            id: e.nodo.id,
            nombre: nombreNodo(e.nodo),
            errores: e.errores.map((x) => t(`workflows.error.${x}`)),
          }))}
          onIrANodo={(id) => {
            // Cierra el diálogo y centra el lienzo en el nodo con el error.
            setPublicando(false);
            setEnfoque({ id });
          }}
          onPublicar={publicar}
        />
      )}

      {/* Restaurar directo: el mismo diálogo de publicar, sobre la versión elegida. */}
      <PublicarDialogo
        open={restaurando !== null}
        onOpenChange={(abre) => !abre && setRestaurando(null)}
        restaurar
        numero={restaurando ? `${restaurando.etiqueta ?? restaurando.numero}*` : ""}
        reemplaza={vigente && nombreVersion(vigente)}
        sinConectar={sinConectar}
        cuentas={cuentas}
        errores={erroresRestaurar.map((e) => ({
          id: e.nodo.id,
          nombre: nombreNodo(e.nodo),
          errores: e.errores.map((x) => t(`workflows.error.${x}`)),
        }))}
        onIrANodo={(id) => {
          setRestaurando(null);
          setEnfoque({ id });
        }}
        onPublicar={confirmarRestaurarDirecto}
      />

      <NombreDialog
        open={duplicando !== null}
        onOpenChange={(abre) => !abre && setDuplicando(null)}
        titulo={
          duplicando?.numero
            ? t("workflows.duplicarVersion.titulo", { n: nombreDeNumero(wf, duplicando.numero) })
            : t("workflows.duplicar.titulo")
        }
        descripcion={duplicando?.numero ? t("workflows.duplicarVersion.descripcion") : t("workflows.duplicar.descripcion")}
        inicial={t("workflows.copia", { nombre: wf.nombre })}
        accion={t("common.acciones.duplicar")}
        repetido={(nombre) => nombreRepetido(nombre)}
        onConfirmar={(nombre) => {
          const nuevo = duplicarWorkflow(wf.id, nombre, duplicando?.numero);
          setDuplicando(null);
          if (nuevo) router.push(`/flujos/${nuevo}`);
        }}
      />

      <NombreDialog
        open={renombrandoBorrador !== null}
        onOpenChange={(abre) => !abre && setRenombrandoBorrador(null)}
        titulo={t("workflows.borradores.renombrar")}
        inicial={renombrandoBorrador?.nombre ?? ""}
        accion={t("common.acciones.guardar")}
        onConfirmar={(nombre) => {
          if (renombrandoBorrador) renombrarBorrador(wf.id, renombrandoBorrador.id, nombre);
          setRenombrandoBorrador(null);
        }}
      />

      {/* Eliminar el borrador abierto: después se carga lo que corresponde al abrir. */}
      <AlertDialog open={eliminandoBorrador !== null} onOpenChange={(abre) => !abre && setEliminandoBorrador(null)}>
        <AlertDialogContent className="sm:max-w-md" data-testid="eliminar-borrador-dialogo">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("workflows.eliminarBorrador.titulo")}</AlertDialogTitle>
            <AlertDialogDescription>{t("workflows.eliminarBorrador.descripcion")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              data-testid="eliminar-borrador-confirmar"
              onClick={() => {
                if (!eliminandoBorrador) return;
                ir();
                borrarBorrador(wf.id, eliminandoBorrador.id);
              }}
            >
              {t("common.acciones.eliminar")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <EliminarFlujo
        open={eliminando}
        onOpenChange={setEliminando}
        cuentas={cuentas}
        onEliminar={() => {
          router.push("/flujos");
          borrarWorkflow(wf.id);
        }}
      />
    </div>
  );
}

// Barra fina arriba del lienzo, con el texto que envuelve y los botones a la derecha.
function BarraLienzo({
  tono,
  testid,
  children,
}: {
  tono: "info" | "aviso" | "merge";
  testid: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid={testid}
      className={cn(
        "flex min-h-11 items-center gap-2 border-b px-3 py-1.5 text-sm",
        tono === "info" && "bg-muted/60",
        tono === "aviso" && "bg-amber-100 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100",
        tono === "merge" && "bg-orange-100 text-orange-950 dark:bg-orange-950/40 dark:text-orange-100",
      )}
    >
      {tono !== "info" && <AlertTriangle className="size-4 shrink-0" />}
      {children}
    </div>
  );
}
