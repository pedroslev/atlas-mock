"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Plus,
  RefreshCw,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import type { CanalExclusion, ContactoExcluido, SentidoExclusion } from "@/lib/mock-data";
import {
  CANALES,
  CANALES_NUMERO,
  SENTIDOS,
  USUARIO_ACTUAL,
  clave,
  combinarSentido,
  descargarCsv,
  descargarEjemplo,
  nuevoId,
  clientesSinContactar,
  validarContacto,
  type Limpieza,
} from "@/lib/listas-exclusion";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { EleccionSentido, type DecisionSentido } from "./eleccion-sentido";
import { listas as listasDict } from "@/lib/i18n/dict/listas";

// Importar contactos y Quitar contactos por archivo (ATLAS-1444). Es el mismo
// asistente: Archivo → Limpieza (y Modo, al importar) → Vista previa. Se guarda
// al terminar, con barra de progreso cancelable.
// - Archivo: explica qué archivo se espera y ofrece uno de ejemplo. Si el archivo
//   no trae Canal, se elige para todo el archivo (un número puede ir a Llamada y
//   WhatsApp a la vez: queda un contacto por canal).
// - Vista previa: los no válidos se avisan (no se cargan) y se pueden descargar
//   con su motivo antes de confirmar.
// - Resultado: si se sumaron contactos que excluyen salientes, cuántos clientes
//   en curso de las campañas que usan la lista no se contactan por esos contactos.
// MOCK: el archivo se simula con los botones "Simular archivo"; las reglas de
// limpieza recordadas son de ejemplo.
// REAL: lee .txt, .csv, .xlsx y .xls (primera hoja); procesa en el servicio.

export type ModoArchivo = "importar" | "quitar";
type ModoImportar = "agregar" | "reemplazar";
type Simulado = "unaColumna" | "columnas" | "excel";
type Paso = "archivo" | "opciones" | "vista";
type Estado = "valido" | "repetido" | "invalido";
type Motivo = "canal" | "sentido" | "numero" | "email";
/** Canal elegido para todo el archivo cuando no trae la columna. */
type CanalTodo = CanalExclusion | "ambos";

const canalesDe = (c: CanalTodo): CanalExclusion[] => (c === "ambos" ? CANALES_NUMERO : [c]);

const ARCHIVOS: Record<Simulado, { nombre: string; columnas: string[]; filas: string[][] }> = {
  unaColumna: {
    nombre: "registro_no_llame_2026-11.txt",
    columnas: ["Contacto"],
    filas: [
      ["011 4222-3344"],
      ["(011) 4999-0000"],
      ["+54 11 4555-1122"],
      ["011.4300.7919"],
      ["011 4222-3344"],
      ["4300"],
      ["01147001234"],
      ["01147005678"],
    ],
  },
  columnas: {
    nombre: "excluidos_banco_sur.csv",
    columnas: ["Contacto", "Canal", "Sentido", "Fecha de alta"],
    filas: [
      ["+54 11 4222-3344", "Llamada", "Saliente", "02/11/2026"],
      ["+54 9 11 6011-2233", "whatsapp", "entrante", "02/11/2026"],
      ["reclamos@ejemplo.com", "EMAIL", "Saliente", ""],
      ["NUEVO@Ejemplo.com", "Email", "Bidireccional", ""],
      ["+54 11 4800-1122", "Llamada", "Salida", ""],
      ["+54 11 4800-3344", "Teléfono", "Saliente", ""],
      ["+54 11 4800-5566", "Llamada", "Saliente", ""],
    ],
  },
  excel: {
    nombre: "excluidos_banco_sur.xlsx",
    columnas: ["Contacto", "Canal", "Sentido", "Fecha de alta", "Usuario de alta"],
    filas: [
      ["5411 4555 1122", "Llamada", "Saliente", "02/11/2026", "Marina Acosta"],
      ["+54 9 11 7000-4455", "Llamada", "Saliente", "", ""],
      ["+54 9 11 6011-2233", "WhatsApp", "Saliente", "", ""],
      ["hola@ejemplo", "Email", "Saliente", "", ""],
    ],
  },
};

// MOCK: reglas de la última importación de la lista del registro nacional.
const REGLAS_RECORDADAS: Record<string, Limpieza> = {
  "dnc-1": { prefijos: [{ id: "r1", prefijo: "0", reemplazo: "54" }], caracteres: "." },
};

// Canal y Sentido se reconocen por su nombre en cualquier idioma de Atlas, así
// se puede volver a importar una lista descargada con la pantalla en otro idioma.
const nombresEn = (clave: string) =>
  Object.values(listasDict).map((d) => (d as Record<string, string>)[clave]?.trim().toLowerCase()).filter(Boolean);
const canalDeTexto = (v: string): CanalExclusion | null =>
  CANALES.find((c) => nombresEn(`canal.${c}`).includes(v.trim().toLowerCase())) ?? null;
const sentidoDeTexto = (v: string): SentidoExclusion | null =>
  SENTIDOS.find((s) => nombresEn(`sentido.${s}`).includes(v.trim().toLowerCase())) ?? null;

type Fila = {
  original: string;
  limpio: string;
  /** Uno, o Llamada y WhatsApp si se eligieron los dos para todo el archivo. */
  canales: CanalExclusion[] | null;
  sentido: SentidoExclusion | null;
  estado: Estado;
  motivo?: Motivo;
  /** Canales en los que ya está en la lista, con su sentido actual. */
  existentes: { canal: CanalExclusion; sentido: SentidoExclusion }[];
};

type Resultado = {
  agregados: number;
  yaEstaban: number;
  actualizados: number;
  quitados: number;
  noEstaban: number;
  noValidos: number;
  sinContactar: number;
  cancelado: boolean;
};

export function ArchivoDialog({
  modo,
  listaId,
  contactos,
  campanias,
  onClose,
  onGuardado,
}: {
  modo: ModoArchivo;
  listaId: string;
  contactos: ContactoExcluido[];
  /** Campañas que usan la lista (propia o heredada del proyecto). */
  campanias: number;
  onClose: () => void;
  onGuardado: (nuevos: ContactoExcluido[]) => void;
}) {
  const t = useT();
  const [paso, setPaso] = useState<Paso>("archivo");
  const [simulado, setSimulado] = useState<Simulado>("unaColumna");
  const [cargado, setCargado] = useState(false);
  const [canalTodo, setCanalTodo] = useState<CanalTodo>("calline");
  const [sentidoTodo, setSentidoTodo] = useState<SentidoExclusion>("saliente");
  const recordadas = REGLAS_RECORDADAS[listaId];
  const [limpieza, setLimpieza] = useState<Limpieza>(recordadas ?? { prefijos: [], caracteres: "" });
  const [modoImp, setModoImp] = useState<ModoImportar>("agregar");
  const [filtro, setFiltro] = useState<"todos" | Estado | "enLista" | "noEnLista" | "otroSentido">("todos");
  // Importar en modo Agregar: qué pasa con los que ya están con otro sentido.
  const [decision, setDecision] = useState<DecisionSentido | null>(null);
  const [confirmarReemplazo, setConfirmarReemplazo] = useState(false);
  const [progreso, setProgreso] = useState<{ hecho: number; total: number } | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const cancelar = useRef(false);

  const archivo = ARCHIVOS[simulado];
  const iCanal = archivo.columnas.indexOf("Canal");
  const iSentido = archivo.columnas.indexOf("Sentido");

  const filas = useMemo<Fila[]>(() => {
    const vistos = new Set<string>();
    const enLista = new Map(contactos.map((c) => [clave(c), c.sentido]));
    return archivo.filas.map((f): Fila => {
      const canalFila = iCanal >= 0 ? canalDeTexto(f[iCanal]) : null;
      const canales = iCanal >= 0 ? (canalFila ? [canalFila] : null) : canalesDe(canalTodo);
      // Al quitar, el sentido no importa: se quita el contacto de ese canal.
      const sentido = modo === "quitar" ? sentidoTodo : iSentido >= 0 ? sentidoDeTexto(f[iSentido]) : sentidoTodo;
      const base = { original: f[0], canales, sentido, existentes: [] };
      if (!canales) return { ...base, limpio: "", estado: "invalido", motivo: "canal" };
      const v = validarContacto(f[0], canales[0], limpieza);
      if (!v.ok) return { ...base, limpio: "", estado: "invalido", motivo: v.motivo };
      if (!sentido) return { ...base, limpio: v.valor, estado: "invalido", motivo: "sentido" };
      const k = canales.map((c) => clave({ contacto: v.valor, canal: c })).join("+");
      const estado: Estado = vistos.has(k) ? "repetido" : "valido";
      vistos.add(k);
      const existentes = canales.flatMap((c) => {
        const s = enLista.get(clave({ contacto: v.valor, canal: c }));
        return s ? [{ canal: c, sentido: s }] : [];
      });
      return { ...base, limpio: v.valor, estado, existentes };
    });
  }, [archivo, iCanal, iSentido, canalTodo, sentidoTodo, limpieza, contactos, modo]);

  const validas = filas.filter((f) => f.estado === "valido");
  // Ya está en la lista con otro sentido y elegir cambia el resultado (si el
  // archivo trae Bidireccional, las dos opciones dan lo mismo).
  const conOtroSentido = (f: Fila) => f.existentes.find((e) => e.sentido !== f.sentido);
  const otroSentido = (f: Fila) =>
    modo === "importar" &&
    modoImp === "agregar" &&
    f.estado === "valido" &&
    f.sentido !== "bidireccional" &&
    !!conOtroSentido(f);
  const cuenta = {
    todos: filas.length,
    valido: validas.length,
    repetido: filas.filter((f) => f.estado === "repetido").length,
    invalido: filas.filter((f) => f.estado === "invalido").length,
    enLista: validas.filter((f) => f.existentes.length > 0).length,
    noEnLista: validas.filter((f) => f.existentes.length === 0).length,
    otroSentido: validas.filter(otroSentido).length,
  };
  const orden: Record<Estado, number> = { invalido: 0, repetido: 1, valido: 2 };
  const visibles = [...filas]
    .sort((a, b) => orden[a.estado] - orden[b.estado])
    .filter((f) =>
      filtro === "todos"
        ? true
        : filtro === "enLista"
          ? f.estado === "valido" && f.existentes.length > 0
          : filtro === "noEnLista"
            ? f.estado === "valido" && f.existentes.length === 0
            : filtro === "otroSentido"
              ? otroSentido(f)
              : f.estado === filtro
    );

  const combinaciones = [
    ...new Set(validas.flatMap((f) => (f.canales ?? []).map((c) => `${c}|${f.sentido}`))),
  ];
  const textoCombinaciones = combinaciones
    .map((c) => {
      const [canal, sentido] = c.split("|");
      return `${t(`listas.canal.${canal}`)} · ${t(`listas.sentido.${sentido}`)}`;
    })
    .join(", ");

  const textoMotivo = (m?: Motivo) =>
    m === "canal" || m === "sentido" ? t(`listas.imp.motivo.${m}`) : m ? t(`listas.contactos.invalido.${m}`) : "";
  const textoCanales = (cs: CanalExclusion[] | null) =>
    cs ? cs.map((c) => t(`listas.canal.${c}`)).join(", ") : "—";

  // Procesa de a una fila por paso: cancelar guarda lo procesado hasta ahí.
  function procesar() {
    cancelar.current = false;
    const lista = [...contactos];
    const r: Resultado = {
      agregados: 0,
      yaEstaban: 0,
      actualizados: 0,
      quitados: 0,
      noEstaban: 0,
      noValidos: cuenta.invalido,
      sinContactar: 0,
      cancelado: false,
    };
    const enArchivo = new Set<string>();
    let i = 0;
    setProgreso({ hecho: 0, total: validas.length });
    const paso = () => {
      if (cancelar.current) return terminar(true);
      if (i >= validas.length) return terminar(false);
      const f = validas[i++];
      const sentido = f.sentido as SentidoExclusion;
      for (const canal of f.canales ?? []) {
        const k = clave({ contacto: f.limpio, canal });
        enArchivo.add(k);
        const j = lista.findIndex((c) => clave(c) === k);
        if (modo === "quitar") {
          if (j >= 0) {
            lista.splice(j, 1);
            r.quitados++;
          } else r.noEstaban++;
        } else if (j >= 0) {
          const nuevo =
            modoImp === "agregar" && decision !== "nuevo" ? combinarSentido(lista[j].sentido, sentido) : sentido;
          if (nuevo !== lista[j].sentido) r.actualizados++;
          else r.yaEstaban++;
          lista[j] = { ...lista[j], sentido: nuevo };
        } else {
          lista.unshift({
            id: nuevoId(),
            contacto: f.limpio,
            canal,
            sentido,
            fechaAlta: new Date().toISOString(),
            usuarioAlta: USUARIO_ACTUAL,
          });
          r.agregados++;
        }
      }
      setProgreso({ hecho: i, total: validas.length });
      setTimeout(paso, 350);
    };
    const terminar = (cancelado: boolean) => {
      let final = lista;
      // Reemplazar: se quitan los de las combinaciones del archivo que no vienen.
      if (!cancelado && modo === "importar" && modoImp === "reemplazar") {
        final = lista.filter((c) => {
          const quitar = combinaciones.includes(`${c.canal}|${c.sentido}`) && !enArchivo.has(clave(c));
          if (quitar) r.quitados++;
          return !quitar;
        });
      }
      // Quitar contactos no deja a nadie sin contactar: si el cliente sigue en curso, se lo vuelve a intentar.
      if (modo === "importar") r.sinContactar = clientesSinContactar(contactos, final, campanias);
      onGuardado(final);
      setProgreso(null);
      setResultado({ ...r, cancelado });
    };
    setTimeout(paso, 350);
  }

  // Contacto tal como venía en el archivo y el motivo, para corregir y volver a cargar.
  function descargarNoValidos() {
    const comillas = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [["Contacto", "Motivo"]]
      .concat(filas.filter((f) => f.estado === "invalido").map((f) => [f.original, textoMotivo(f.motivo)]))
      .map((fila) => fila.map(comillas).join(";"))
      .join("\n");
    descargarCsv("no-validos.csv", csv);
  }

  const procesando = progreso !== null;
  const PASOS: Paso[] = ["archivo", "opciones", "vista"];
  const idx = PASOS.indexOf(paso);

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && !procesando && onClose()}>
      <DialogContent className="sm:max-w-3xl" showCloseButton={!procesando}>
        <DialogHeader>
          <DialogTitle>{t(modo === "importar" ? "listas.imp.tituloImportar" : "listas.imp.tituloQuitar")}</DialogTitle>
          {!resultado && !procesando && (
            <DialogDescription asChild>
              <ol className="flex items-center gap-2 text-xs">
                {PASOS.map((p, i) => (
                  <li key={p} className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full text-[11px] font-semibold",
                        i <= idx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {i < idx ? <Check className="size-3" /> : i + 1}
                    </span>
                    <span className={i === idx ? "font-medium text-foreground" : ""}>
                      {t(p === "opciones" && modo === "quitar" ? "listas.imp.limpieza" : `listas.imp.paso.${p}`)}
                    </span>
                    {i < PASOS.length - 1 && <span aria-hidden className="h-px w-6 bg-border" />}
                  </li>
                ))}
              </ol>
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto">
          {resultado ? (
            <ResultadoVista
              modo={modo}
              r={resultado}
              modoImp={modoImp}
              campanias={campanias}
              onDescargar={descargarNoValidos}
            />
          ) : procesando ? (
            <div className="flex flex-col gap-3 py-6">
              <span className="text-sm">{t("listas.imp.procesando", { hecho: progreso.hecho, total: progreso.total })}</span>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progreso.total ? (progreso.hecho / progreso.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ) : paso === "archivo" ? (
            <PasoArchivo
              cargado={cargado}
              simulado={simulado}
              onSimular={setSimulado}
              onCargar={() => setCargado(true)}
              onCambiar={() => setCargado(false)}
              canalTodo={canalTodo}
              setCanalTodo={setCanalTodo}
              sentidoTodo={sentidoTodo}
              setSentidoTodo={setSentidoTodo}
              modo={modo}
            />
          ) : paso === "opciones" ? (
            <div className="flex flex-col gap-6">
              <PasoLimpieza limpieza={limpieza} setLimpieza={setLimpieza} recordadas={!!recordadas} />
              {modo === "importar" && (
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-sm font-medium">{t("listas.imp.modo")}</legend>
                  {(["agregar", "reemplazar"] as ModoImportar[]).map((m) => (
                    <label
                      key={m}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-lg border p-3",
                        modoImp === m && "border-primary bg-primary/5"
                      )}
                    >
                      <input
                        type="radio"
                        name="modo-importar"
                        className="mt-1 accent-primary"
                        checked={modoImp === m}
                        onChange={() => setModoImp(m)}
                      />
                      <span className="flex flex-col">
                        <span className="font-medium">{t(`listas.imp.modo.${m}`)}</span>
                        <span className="text-xs text-muted-foreground">{t(`listas.imp.modo.${m}Desc`)}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {(modo === "quitar"
                  ? (["todos", "enLista", "noEnLista", "repetido", "invalido"] as const)
                  : cuenta.otroSentido > 0
                    ? (["todos", "valido", "otroSentido", "repetido", "invalido"] as const)
                    : (["todos", "valido", "repetido", "invalido"] as const)
                ).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={filtro === k}
                    onClick={() => setFiltro(k)}
                    className={cn(
                      "flex flex-col rounded-lg border px-3 py-2 text-left",
                      filtro === k ? "border-primary bg-primary/5" : "hover:bg-muted"
                    )}
                  >
                    <span className="text-lg font-semibold">{cuenta[k].toLocaleString("es-AR")}</span>
                    <span className="text-xs text-muted-foreground">
                      {t(
                        {
                          todos: "listas.imp.total",
                          valido: "listas.imp.validos",
                          repetido: "listas.imp.repetidos",
                          invalido: "listas.imp.noValidos",
                          enLista: "listas.imp.enLista",
                          noEnLista: "listas.imp.noEnLista",
                          otroSentido: "listas.imp.otroSentido",
                        }[k]
                      )}
                    </span>
                  </button>
                ))}
              </div>
              {cuenta.invalido > 0 && (
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm">
                  <span className="flex flex-1 items-start gap-2">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                    {t(
                      "listas.imp.noValidosAviso" + (modo === "importar" ? "Importar" : "Quitar") + (cuenta.invalido === 1 ? "Uno" : ""),
                      { n: cuenta.invalido }
                    )}
                  </span>
                  <Button variant="outline" size="sm" onClick={descargarNoValidos}>
                    <Download />
                    {t("listas.imp.descargarNoValidos")}
                  </Button>
                </div>
              )}
              {modo === "importar" && modoImp === "reemplazar" && combinaciones.length > 0 && (
                <p className="flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/10 px-3 py-2 text-sm">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                  {t("listas.imp.reemplazarAviso", { combinaciones: textoCombinaciones })}
                </p>
              )}
              {cuenta.otroSentido > 0 && (
                <div className="flex flex-col gap-2 rounded-lg border border-warning/50 bg-warning/10 p-3">
                  <p className="flex items-start gap-2 text-sm">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                    {t(cuenta.otroSentido === 1 ? "listas.imp.otroSentidoAvisoUno" : "listas.imp.otroSentidoAviso", {
                      n: cuenta.otroSentido,
                    })}
                  </p>
                  <EleccionSentido
                    name="decision-sentido-archivo"
                    etiquetaNuevo={t("listas.imp.dejarDelArchivo")}
                    decision={decision}
                    onChange={setDecision}
                  />
                </div>
              )}
              <div className="overflow-x-auto rounded-lg ring-1 ring-foreground/10">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("listas.imp.original")}</TableHead>
                      <TableHead>{t("listas.imp.limpio")}</TableHead>
                      <TableHead>{t("listas.contactos.canal")}</TableHead>
                      {modo === "importar" && <TableHead>{t("listas.contactos.sentido")}</TableHead>}
                      <TableHead>{t("listas.imp.estado")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibles.map((f, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-mono text-xs">{f.original}</TableCell>
                        <TableCell className="font-mono text-xs">{f.limpio || "—"}</TableCell>
                        <TableCell>{textoCanales(f.canales)}</TableCell>
                        {modo === "importar" && (
                          <TableCell>{f.sentido ? t(`listas.sentido.${f.sentido}`) : "—"}</TableCell>
                        )}
                        <TableCell>
                          {f.estado === "invalido" ? (
                            <ActionTooltip label={textoMotivo(f.motivo)}>
                              <Badge variant="destructive" tabIndex={0} className="cursor-help">
                                {t("listas.imp.est.invalido")}
                              </Badge>
                            </ActionTooltip>
                          ) : f.estado === "repetido" ? (
                            <Badge variant="warning">{t("listas.imp.est.repetido")}</Badge>
                          ) : otroSentido(f) ? (
                            <Badge variant="info">
                              {t("listas.imp.est.otroSentido", {
                                sentido: t(`listas.sentido.${conOtroSentido(f)?.sentido}`),
                              })}
                            </Badge>
                          ) : modo === "quitar" ? (
                            <Badge variant={f.existentes.length > 0 ? "info" : "neutral"}>
                              {t(f.existentes.length > 0 ? "listas.imp.est.enLista" : "listas.imp.est.noEnLista")}
                            </Badge>
                          ) : (
                            <Badge variant="success">{t("listas.imp.est.valido")}</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          {resultado ? (
            <Button data-guarda-cambios onClick={onClose}>
              {t("listas.imp.cerrar")}
            </Button>
          ) : procesando ? (
            <Button variant="outline" onClick={() => (cancelar.current = true)}>
              {t("listas.imp.cancelarProceso")}
            </Button>
          ) : (
            <>
              {idx > 0 && (
                <Button variant="outline" className="sm:mr-auto" onClick={() => setPaso(PASOS[idx - 1])}>
                  {t("listas.imp.anterior")}
                </Button>
              )}
              <Button variant="outline" onClick={onClose}>
                {t("common.acciones.cancelar")}
              </Button>
              {paso === "vista" ? (
                <Button
                  variant={modo === "quitar" ? "destructive" : "default"}
                  disabled={
                    modo === "quitar" ? cuenta.enLista === 0 : cuenta.valido === 0 || (cuenta.otroSentido > 0 && !decision)
                  }
                  onClick={() => (modo === "importar" && modoImp === "reemplazar" ? setConfirmarReemplazo(true) : procesar())}
                >
                  {modo === "quitar"
                    ? t("listas.imp.confirmarQuitar", { n: cuenta.enLista })
                    : t("listas.imp.confirmarImportar", { n: cuenta.valido })}
                </Button>
              ) : (
                <Button disabled={paso === "archivo" && !cargado} onClick={() => setPaso(PASOS[idx + 1])}>
                  {t("listas.imp.siguiente")}
                </Button>
              )}
            </>
          )}
        </DialogFooter>

        <AlertDialog open={confirmarReemplazo} onOpenChange={setConfirmarReemplazo}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("listas.imp.reemplazoTitulo")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("listas.imp.reemplazarAviso", { combinaciones: textoCombinaciones })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  setConfirmarReemplazo(false);
                  procesar();
                }}
              >
                {t("listas.imp.confirmarReemplazo")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}

// Qué archivo se espera, con un archivo de ejemplo para descargar.
function FormatoEsperado() {
  const t = useT();
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3 text-sm">
      <span className="font-medium">{t("listas.imp.formato.titulo")}</span>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-muted-foreground">
        <li>{t("listas.imp.formato.unaColumna")}</li>
        <li>{t("listas.imp.formato.columnas")}</li>
        <li>{t("listas.imp.formato.descargado")}</li>
      </ul>
      <Button variant="outline" size="sm" className="self-start" onClick={descargarEjemplo}>
        <Download />
        {t("listas.imp.formato.ejemplo")}
      </Button>
    </div>
  );
}

function PasoArchivo({
  cargado,
  simulado,
  onSimular,
  onCargar,
  onCambiar,
  canalTodo,
  setCanalTodo,
  sentidoTodo,
  setSentidoTodo,
  modo,
}: {
  cargado: boolean;
  simulado: Simulado;
  onSimular: (s: Simulado) => void;
  onCargar: () => void;
  onCambiar: () => void;
  canalTodo: CanalTodo;
  setCanalTodo: (c: CanalTodo) => void;
  sentidoTodo: SentidoExclusion;
  setSentidoTodo: (s: SentidoExclusion) => void;
  modo: ModoArchivo;
}) {
  const t = useT();
  const archivo = ARCHIVOS[simulado];
  const unaColumna = archivo.columnas.length === 1;
  // Al quitar se busca por contacto y canal: el sentido no importa.
  const usadas = modo === "quitar" ? ["Contacto", "Canal"] : ["Contacto", "Canal", "Sentido"];

  if (!cargado) {
    return (
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onCargar}
          className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-sm text-muted-foreground hover:border-primary hover:bg-accent/40"
        >
          <Upload className="size-6" />
          <span className="font-medium text-foreground">{t("listas.imp.soltar")}</span>
          <span className="text-xs">{t("listas.imp.formatos")}</span>
        </button>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{t("listas.imp.simular")}</span>
          {(Object.keys(ARCHIVOS) as Simulado[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={simulado === s}
              onClick={() => onSimular(s)}
              className={cn(
                "rounded-full border px-2.5 py-0.5 font-medium",
                simulado === s ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
              )}
            >
              {t(`listas.imp.sim.${s}`)}
            </button>
          ))}
        </div>
        <FormatoEsperado />
      </div>
    );
  }

  const Icono = simulado === "excel" ? FileSpreadsheet : FileText;
  const faltaCanal = !archivo.columnas.includes("Canal");
  const faltaSentido = !archivo.columnas.includes("Sentido");
  const opcionesCanal: CanalTodo[] = ["calline", "wsp", "ambos", "email"];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 rounded-lg border p-3">
        <Icono className="size-5 text-success" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{archivo.nombre}</span>
          <span className="text-xs text-muted-foreground">{t("listas.imp.filas", { n: archivo.filas.length })}</span>
        </div>
        <Button variant="outline" size="sm" onClick={onCambiar}>
          <RefreshCw />
          {t("listas.imp.cambiar")}
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        {t(unaColumna ? "listas.imp.unaColumnaNota" : modo === "quitar" ? "listas.imp.columnasNotaQuitar" : "listas.imp.columnasNota")}
      </p>
      {!unaColumna && (
        <div className="flex flex-wrap gap-2">
          {archivo.columnas.map((c) => (
            <Badge key={c} variant={usadas.includes(c) ? "info" : "neutral"}>
              {c} · {t(usadas.includes(c) ? "listas.imp.columnaUsada" : "listas.imp.columnaIgnorada")}
            </Badge>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="imp-canal">{t("listas.contactos.canal")}</Label>
          {faltaCanal ? (
            <>
              <Select value={canalTodo} onValueChange={(v) => setCanalTodo(v as CanalTodo)}>
                <SelectTrigger id="imp-canal" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {opcionesCanal.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c === "ambos" ? t("listas.imp.canalAmbos") : t(`listas.canal.${c}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-xs text-muted-foreground">
                {t("listas.imp.paraTodoAyuda")}
                {canalTodo === "ambos" && ` ${t("listas.contactos.canalesAyuda")}`}
              </span>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">{t("listas.imp.deCadaFila")}</span>
          )}
        </div>
        {/* Al quitar, el sentido no importa: se quita el contacto del canal. */}
        {modo === "importar" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="imp-sentido">{t("listas.contactos.sentido")}</Label>
            {faltaSentido ? (
              <>
                <Select value={sentidoTodo} onValueChange={(v) => setSentidoTodo(v as SentidoExclusion)}>
                  <SelectTrigger id="imp-sentido" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SENTIDOS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {t(`listas.sentido.${s}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground">{t("listas.imp.paraTodoAyuda")}</span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">{t("listas.imp.deCadaFila")}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PasoLimpieza({
  limpieza,
  setLimpieza,
  recordadas,
}: {
  limpieza: Limpieza;
  setLimpieza: (l: Limpieza) => void;
  recordadas: boolean;
}) {
  const t = useT();
  const upd = (id: string, cambios: Partial<Limpieza["prefijos"][number]>) =>
    setLimpieza({ ...limpieza, prefijos: limpieza.prefijos.map((p) => (p.id === id ? { ...p, ...cambios } : p)) });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{t("listas.imp.limpieza")}</span>
        <span className="text-xs text-muted-foreground">{t("listas.imp.limpiezaAyuda")}</span>
        {recordadas && <span className="text-xs text-info">{t("listas.imp.recordadas")}</span>}
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
        {limpieza.prefijos.map((p) => (
          <div key={p.id} className="flex items-end gap-2">
            <div className="flex flex-col gap-1">
              <Label className="text-xs">{t("listas.imp.prefijo")}</Label>
              <Input className="w-28 font-mono" value={p.prefijo} onChange={(e) => upd(p.id, { prefijo: e.target.value })} />
            </div>
            <span className="pb-2 text-muted-foreground">→</span>
            <div className="flex flex-col gap-1">
              <Label className="text-xs">{t("listas.imp.reemplazarPor")}</Label>
              <Input className="w-28 font-mono" value={p.reemplazo} onChange={(e) => upd(p.id, { reemplazo: e.target.value })} />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive"
              aria-label={t("listas.imp.quitarRegla")}
              onClick={() => setLimpieza({ ...limpieza, prefijos: limpieza.prefijos.filter((x) => x.id !== p.id) })}
            >
              <X />
            </Button>
          </div>
        ))}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setLimpieza({
                ...limpieza,
                prefijos: [...limpieza.prefijos, { id: `r-${Date.now()}`, prefijo: "", reemplazo: "" }],
              })
            }
          >
            <Plus />
            {t("listas.imp.agregarRegla")}
          </Button>
          <span className="text-xs text-muted-foreground">{t("listas.imp.prefijoAyuda")}</span>
        </div>
        <CaracteresAQuitar
          caracteres={limpieza.caracteres}
          onChange={(caracteres) => setLimpieza({ ...limpieza, caracteres })}
        />
      </div>
    </div>
  );
}

// Caracteres a quitar: cada carácter que se escribe queda como una etiqueta que
// se puede borrar, y un ejemplo en vivo muestra el efecto en un número.
function CaracteresAQuitar({ caracteres, onChange }: { caracteres: string; onChange: (c: string) => void }) {
  const t = useT();
  const lista = [...new Set([...caracteres.replace(/\s/g, "")])];
  const [a, b] = [lista[0], lista[1] ?? lista[0]];
  const antes = a ? `11${a}4222${b}3344` : "";
  const v = a ? validarContacto(antes, "calline", { prefijos: [], caracteres }) : null;
  return (
    <div className="mt-2 flex flex-col gap-1.5">
      <Label htmlFor="imp-caracteres" className="text-xs">
        {t("listas.imp.caracteres")}
      </Label>
      <div className="flex min-h-9 w-full max-w-sm flex-wrap items-center gap-1.5 rounded-md border bg-background px-2 py-1">
        {lista.map((c) => (
          <Badge key={c} variant="neutral" className="gap-1 font-mono">
            {c}
            <button
              type="button"
              aria-label={t("listas.imp.caracteresQuitar", { c })}
              onClick={() => onChange(lista.filter((x) => x !== c).join(""))}
              className="rounded-sm hover:text-destructive"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
        <input
          id="imp-caracteres"
          className="min-w-12 flex-1 bg-transparent font-mono text-sm outline-none"
          placeholder={lista.length === 0 ? ".#*" : ""}
          value=""
          onChange={(e) => onChange([...new Set([...lista, ...e.target.value.replace(/\s/g, "")])].join(""))}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && lista.length > 0) onChange(lista.slice(0, -1).join(""));
          }}
        />
      </div>
      <span className="text-xs text-muted-foreground">{t("listas.imp.caracteresAyuda")}</span>
      {v?.ok && (
        <span className="font-mono text-xs text-info">
          {t("listas.imp.caracteresEjemplo", { antes, despues: v.valor })}
        </span>
      )}
      <span className="text-xs text-muted-foreground">{t("listas.imp.caracteresSiempre")}</span>
    </div>
  );
}

function ResultadoVista({
  modo,
  r,
  modoImp,
  campanias,
  onDescargar,
}: {
  modo: ModoArchivo;
  r: Resultado;
  modoImp: ModoImportar;
  campanias: number;
  onDescargar: () => void;
}) {
  const t = useT();
  const items =
    modo === "quitar"
      ? [
          ["listas.imp.res.quitados", r.quitados],
          ["listas.imp.res.noEstaban", r.noEstaban],
          ["listas.imp.res.noValidos", r.noValidos],
        ]
      : [
          ["listas.imp.res.agregados", r.agregados],
          ["listas.imp.res.yaEstaban", r.yaEstaban],
          ["listas.imp.res.actualizados", r.actualizados],
          ...(modoImp === "reemplazar" ? [["listas.imp.res.quitados", r.quitados]] : []),
          ["listas.imp.res.noValidos", r.noValidos],
        ];
  return (
    <div className="flex flex-col gap-4">
      <span className="text-sm font-medium">{t("listas.imp.resultado")}</span>
      <div className="flex flex-wrap gap-2">
        {items.map(([k, n]) => (
          <div key={k as string} className="flex flex-col rounded-lg border px-3 py-2">
            <span className="text-lg font-semibold">{(n as number).toLocaleString("es-AR")}</span>
            <span className="text-xs text-muted-foreground">{t(k as string)}</span>
          </div>
        ))}
        {r.sinContactar > 0 && (
          <div className="flex flex-col rounded-lg border px-3 py-2">
            <span className="text-lg font-semibold">
              {r.sinContactar.toLocaleString("es-AR")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({t(campanias === 1 ? "listas.imp.res.sinContactarCampaniasUna" : "listas.imp.res.sinContactarCampanias", { k: campanias })})
              </span>
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {t("listas.imp.res.sinContactar")}
              <ActionTooltip label={t("listas.sinContactar.ayuda")}>
                <button type="button" aria-label={t("listas.sinContactar.ayuda")} className="flex">
                  <Info className="size-3.5" />
                </button>
              </ActionTooltip>
            </span>
          </div>
        )}
      </div>
      {r.cancelado && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/10 px-3 py-2 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
          {t("listas.imp.cancelado")}
        </p>
      )}
      <p className="text-sm text-muted-foreground">{t("listas.imp.guardado")}</p>
      {r.noValidos > 0 && (
        <Button variant="outline" size="sm" className="self-start" onClick={onDescargar}>
          <Download />
          {t("listas.imp.descargarNoValidos")}
        </Button>
      )}
    </div>
  );
}
