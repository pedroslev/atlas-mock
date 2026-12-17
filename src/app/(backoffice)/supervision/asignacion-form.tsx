"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListaSeleccionable, type Opcion } from "@/components/asignacion/lista-seleccionable";
import { useT } from "@/lib/i18n";
import { agentes, campanias, gruposTrabajo, proyectos } from "@/lib/mock-data";
import { textoCampanias, textoPersonas } from "@/components/supervision/textos";
import { puedeModulo } from "@/lib/mock-claves-api";
import {
  agregarReglas,
  esGeneral,
  hayCruce,
  nombresDeGrupos,
  reemplazarReglasDe,
  usuario,
  useReglas,
  useSupervision,
  type Campanias,
  type Personas,
  type Regla,
} from "@/lib/mock-supervision";

/** Una asignación en edición (la supervisión general no es una asignación: es un check de toda la persona). */
type Bloque = {
  key: number;
  soloPersonas: boolean;
  personas: string[];
  soloCampanias: boolean;
  campanias: string[];
};

function aBloque(key: number, r?: Regla): Bloque {
  return {
    key,
    soloPersonas: Boolean(r?.personas),
    personas: [
      ...(r?.personas?.areaIds.map((id) => `area:${id}`) ?? []),
      ...(r?.personas?.grupoIds.map((id) => `grupo:${id}`) ?? []),
    ],
    soloCampanias: Boolean(r?.campanias),
    campanias: [
      ...(r?.campanias?.proyectoIds.map((id) => `proyecto:${id}`) ?? []),
      ...(r?.campanias?.campaniaIds.map((id) => `campania:${id}`) ?? []),
    ],
  };
}

function personasDe(b: Bloque): Personas {
  if (!b.soloPersonas) return null;
  return {
    areaIds: b.personas.filter((x) => x.startsWith("area:")).map((x) => x.slice(5)),
    grupoIds: b.personas.filter((x) => x.startsWith("grupo:")).map((x) => x.slice(6)),
  };
}

function campaniasDe(b: Bloque): Campanias {
  if (!b.soloCampanias) return null;
  return {
    proyectoIds: b.campanias.filter((x) => x.startsWith("proyecto:")).map((x) => x.slice(9)),
    campaniaIds: b.campanias.filter((x) => x.startsWith("campania:")).map((x) => x.slice(9)),
  };
}

/** Hay que limitar al menos una de las dos cosas, y lo limitado no puede quedar vacío. */
function incompleto(b: Bloque) {
  if (!b.soloPersonas && !b.soloCampanias) return true;
  return (b.soloPersonas && b.personas.length === 0) || (b.soloCampanias && b.campanias.length === 0);
}

function Opciones({
  nombre,
  checked,
  onChange,
  children,
}: {
  nombre: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="radio" name={nombre} className="size-4 accent-primary" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}

/** Igual para la misma asignación aunque se haya elegido en otro orden. */
const claveDe = (b: Bloque) =>
  JSON.stringify([b.soloPersonas && [...b.personas].sort(), b.soloCampanias && [...b.campanias].sort()]);

/** Lo que ya viene elegido al entrar desde un área, grupo, proyecto, campaña o usuario. */
export type Inicial = { area?: string; grupo?: string; proyecto?: string; campania?: string; usuario?: string };

function bloqueInicial(inicial?: Inicial): Bloque {
  if (!inicial) return aBloque(1);
  const { area, grupo, proyecto, campania } = inicial;
  return aBloque(1, {
    id: "",
    usuarioId: "",
    personas: area || grupo ? { areaIds: area ? [area] : [], grupoIds: grupo ? [grupo] : [] } : null,
    campanias: proyecto || campania ? { proyectoIds: proyecto ? [proyecto] : [], campaniaIds: campania ? [campania] : [] } : null,
  });
}

/**
 * Alta de supervisión (uno o varios supervisores a la vez) o edición de toda la
 * supervisión de una persona: cada persona tiene una sola pantalla, con una o más asignaciones.
 */
export function AsignacionForm({ usuarioId, inicial }: { usuarioId?: string; inicial?: Inicial }) {
  const router = useRouter();
  const t = useT();
  const s = useSupervision();
  const reglas = useReglas();

  const [usuarios, setUsuarios] = useState<string[]>(() => {
    const id = usuarioId ?? (usuario(inicial?.usuario ?? "")?.habilitado ? inicial?.usuario : undefined);
    return id ? [id] : [];
  });
  const propias = usuarioId ? reglas.filter((r) => r.usuarioId === usuarioId) : [];
  const [general, setGeneral] = useState(() => propias.some(esGeneral));
  const [bloques, setBloques] = useState<Bloque[]>(() => {
    const limitadas = propias.filter((r) => !esGeneral(r));
    return limitadas.length > 0 ? limitadas.map((r, i) => aBloque(i + 1, r)) : [bloqueInicial(inicial)];
  });

  const opcionesUsuarios: Opcion[] = useMemo(
    () => agentes.filter((a) => a.habilitado).map((a) => ({ id: a.id, nombre: a.nombre, detalle: nombresDeGrupos(a.id) })),
    []
  );
  const opcionesPersonas: Opcion[] = [
    ...s.areas.map((a) => ({ id: `area:${a.id}`, nombre: a.nombre, grupo: { id: "areas", nombre: t("supervision.form.areas") } })),
    ...gruposTrabajo.map((g) => ({ id: `grupo:${g.id}`, nombre: g.nombre, grupo: { id: "grupos", nombre: t("supervision.form.grupos") } })),
  ];
  const opcionesCampanias: Opcion[] = [
    ...proyectos.map((p) => ({ id: `proyecto:${p.id}`, nombre: p.nombre, grupo: { id: "proyectos", nombre: t("supervision.form.proyectos") } })),
    ...campanias.map((c) => ({ id: `campania:${c.id}`, nombre: c.nombre, grupo: { id: "campanias", nombre: t("supervision.form.listaCampanias") } })),
  ];

  // Con varias asignaciones se ven plegadas: el título ya dice qué cubre cada una.
  const [abiertas, setAbiertas] = useState<number[]>([]);
  const estaAbierta = (b: Bloque) => bloques.length === 1 || abiertas.includes(b.key) || incompleto(b);
  const alternar = (key: number) =>
    setAbiertas((a) => (a.includes(key) ? a.filter((x) => x !== key) : [...a, key]));
  const agregar = () => {
    const key = Math.max(0, ...bloques.map((x) => x.key)) + 1;
    setBloques((bs) => [...bs, aBloque(key)]);
    setAbiertas((a) => [...a, key]);
  };

  const cambiar = (key: number, cambio: Partial<Bloque>) => {
    // Lo que se está editando no se pliega solo al quedar completo.
    setAbiertas((a) => (a.includes(key) ? a : [...a, key]));
    setBloques((bs) => bs.map((b) => (b.key === key ? { ...b, ...cambio } : b)));
  };

  const copiables = [...new Set(reglas.map((r) => r.usuarioId))].filter((id) => !usuarios.includes(id));

  /** Suma a lo que está en pantalla lo que tiene otro supervisor. */
  function copiarDe(origen: string) {
    const suyas = reglas.filter((r) => r.usuarioId === origen);
    if (suyas.some(esGeneral)) return setGeneral(true);
    setBloques((bs) => {
      const actuales = bs.filter((b) => !incompleto(b));
      const claves = new Set(actuales.map(claveDe));
      let key = Math.max(0, ...bs.map((b) => b.key));
      const nuevos = suyas.map((r) => aBloque(++key, r)).filter((b) => !claves.has(claveDe(b)));
      return [...actuales, ...nuevos];
    });
  }

  function titulo(b: Bloque) {
    if (incompleto(b)) return t("supervision.form.sinDefinir");
    return `${textoPersonas(t, s, { personas: personasDe(b) })} · ${textoCampanias(t, { campanias: campaniasDe(b) })}`;
  }

  const faltan = usuarios.length === 0 || (!general && bloques.some(incompleto));
  const yaGenerales = usuarioId
    ? []
    : usuarios.filter((id) => reglas.some((r) => r.usuarioId === id && esGeneral(r)));

  function guardar() {
    const nuevas = (uid: string): Regla[] =>
      general
        ? [{ id: `r${Date.now()}${uid}`, usuarioId: uid, personas: null, campanias: null }]
        : bloques.map((b, i) => ({
            id: `r${Date.now()}${uid}${i}`,
            usuarioId: uid,
            personas: personasDe(b),
            campanias: campaniasDe(b),
          }));
    if (usuarioId) reemplazarReglasDe(usuarioId, nuevas(usuarioId));
    else agregarReglas(usuarios.flatMap(nuevas));
    router.push("/supervision");
  }

  if (!puedeModulo("Supervisión", "escritura")) {
    return <p className="py-6 text-sm text-muted-foreground">{t("supervision.sinPermiso")}</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          usuarioId
            ? t("supervision.form.tituloEditar", { nombre: usuario(usuarioId)?.nombre ?? "" })
            : t("supervision.form.tituloNueva")
        }
        backHref="/supervision"
        actions={
          <>
            <Button atajo="cancelar" variant="outline" asChild>
              <Link href="/supervision">{t("common.acciones.cancelar")}</Link>
            </Button>
            <Button atajo="confirmar" data-guarda-cambios disabled={faltan} onClick={guardar}>
              {t("supervision.form.guardar")}
            </Button>
          </>
        }
      />

      {!usuarioId && (
        <Card>
          <CardHeader>
            <CardTitle>{t("supervision.form.supervisores")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ListaSeleccionable
              opciones={opcionesUsuarios}
              elegidos={usuarios}
              onChange={setUsuarios}
              placeholder={t("supervision.form.buscar")}
              vacio={t("supervision.form.sinUsuarios")}
            />
            {yaGenerales.length > 0 && !general && (
              <p role="alert" className="mt-2 text-sm text-muted-foreground">
                {t("supervision.form.yaGeneral", { nombres: yaGenerales.map((id) => usuario(id)?.nombre ?? id).join(", ") })}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="flex items-start gap-2">
          <Checkbox
            id="supervision-general"
            checked={general}
            onCheckedChange={(v) => setGeneral(v === true)}
            className="mt-0.5"
          />
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="supervision-general">{t("supervision.form.general")}</Label>
            <p className="text-xs text-muted-foreground">{t("supervision.form.generalAyuda")}</p>
          </div>
        </CardContent>
      </Card>

      {!general && (
        <>
          {copiables.length > 0 && (
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Label htmlFor="copiar-de">{t("supervision.form.copiar")}</Label>
              <Select value="" onValueChange={copiarDe}>
                <SelectTrigger id="copiar-de" className="w-64" data-testid="copiar-de">
                  <SelectValue placeholder={t("supervision.form.copiarElegir")} />
                </SelectTrigger>
                <SelectContent>
                  {copiables.map((id) => (
                    <SelectItem key={id} value={id}>{usuario(id)?.nombre ?? id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

      {bloques.map((b) => (
        // Cada bloque es una fila: quitar y abrir/cerrar responden con el foco en él.
        <Card key={b.key} data-testid="asignacion" data-fila>
          <CardHeader className="items-center">
            <CardTitle>{titulo(b)}</CardTitle>
            {bloques.length > 1 && (
              <CardAction className="flex items-center gap-1 self-center">
                <ActionTooltip label={t("supervision.form.quitarBloque")} atajo="eliminar" fila>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("supervision.form.quitarBloque")}
                    onClick={() => setBloques((bs) => bs.filter((x) => x.key !== b.key))}
                  >
                    <Trash2 />
                  </Button>
                </ActionTooltip>
                <ActionTooltip
                  label={t(estaAbierta(b) ? "supervision.form.cerrar" : "supervision.form.abrir")}
                  atajo="contraerNodo"
                  fila
                >
                  <Button data-no-vigilar variant="ghost" size="sm" aria-expanded={estaAbierta(b)} disabled={incompleto(b)} onClick={() => alternar(b.key)}>
                    <ChevronDown className={estaAbierta(b) ? "rotate-180" : undefined} />
                    {t(estaAbierta(b) ? "supervision.form.cerrar" : "supervision.form.abrir")}
                  </Button>
                </ActionTooltip>
              </CardAction>
            )}
          </CardHeader>
          {/* Se oculta en vez de desmontarse, para que plegar no cuente como cambio sin guardar. */}
          <CardContent className={estaAbierta(b) ? "flex flex-col gap-4" : "hidden"}>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium">{t("supervision.form.personas")}</p>
                  <Opciones nombre={`personas-${b.key}`} checked={!b.soloPersonas} onChange={() => cambiar(b.key, { soloPersonas: false })}>
                    {t("supervision.form.personasTodos")}
                  </Opciones>
                  <Opciones nombre={`personas-${b.key}`} checked={b.soloPersonas} onChange={() => cambiar(b.key, { soloPersonas: true })}>
                    {t("supervision.form.personasSolo")}
                  </Opciones>
                  {b.soloPersonas && (
                    <ListaSeleccionable
                      opciones={opcionesPersonas}
                      elegidos={b.personas}
                      onChange={(personas) => cambiar(b.key, { personas })}
                      placeholder={t("supervision.form.buscarAreaGrupo")}
                      vacio={t("supervision.form.sinOpciones")}
                    />
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium">{t("supervision.form.campanias")}</p>
                  <Opciones nombre={`campanias-${b.key}`} checked={!b.soloCampanias} onChange={() => cambiar(b.key, { soloCampanias: false })}>
                    {t("supervision.form.campaniasTodas")}
                  </Opciones>
                  <Opciones nombre={`campanias-${b.key}`} checked={b.soloCampanias} onChange={() => cambiar(b.key, { soloCampanias: true })}>
                    {t("supervision.form.campaniasSolo")}
                  </Opciones>
                  {b.soloCampanias && (
                    <ListaSeleccionable
                      opciones={opcionesCampanias}
                      elegidos={b.campanias}
                      onChange={(campaniasElegidas) => cambiar(b.key, { campanias: campaniasElegidas })}
                      placeholder={t("supervision.form.buscarProyectoCampania")}
                      vacio={t("supervision.form.sinOpciones")}
                    />
                  )}
                </div>
              </div>

            {!b.soloPersonas && !b.soloCampanias && (
              <p className="text-sm text-muted-foreground">{t("supervision.form.falta")}</p>
            )}
          </CardContent>
          {!incompleto(b) && !hayCruce(personasDe(b), campaniasDe(b), s.areaDeGrupo) && (
            <CardContent>
              <p role="alert" className="text-sm text-destructive">{t("supervision.form.sinCruce")}</p>
            </CardContent>
          )}
        </Card>
      ))}

      <div>
        <Button atajo="agregar" variant="outline" onClick={agregar}>
          <Plus />
          {t("supervision.form.agregar")}
        </Button>
      </div>
        </>
      )}
    </div>
  );
}
