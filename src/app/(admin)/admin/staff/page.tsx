"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EtiquetaAlternada } from "@/components/layout/etiqueta-alternada";
import { RowActions } from "@/components/data-table/row-actions";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScopeBadge } from "@/components/admin/staff/scope-badge";
import { EffectivePermissionsSummary } from "@/components/admin/staff/effective-permissions";
import {
  effectivePermissions,
  staffStatusBadge,
  type PermissionGroup,
  type StaffUser,
} from "@/lib/mock-staff";
import { staffActions, useStaffStore, type StaffTab } from "@/lib/staff-store";
import { useT } from "@/lib/i18n";

// Control de acceso del staff de Mitrol a Zeus, en una sola pantalla con dos
// pestañas (mismo patrón que /clasificaciones): "Personas" (traídas del
// directorio, con su estado en Zeus) y "Grupos de permisos". El alta/edición de
// cada una es una pantalla de detalle (/admin/staff/[id], /admin/staff/grupos/[id]).
//
// MOCK: personas y grupos salen del store en memoria (lib/staff-store.ts), así
// que lo que se hace en los detalles se ve acá al instante. Una persona tiene
// UN solo grupo. "Deshabilitar" cambia el estado; borrar un grupo solo se
// permite sin personas asignadas (si no, se avisa que hay que reasignarlas).
// Se pierde al recargar la página.
// REAL (`zeus-api`): GET /staff-users devuelve solo las personas ACTIVAS del
// directorio LDAP de Mitrol en cada sincronización (solo lectura), con su
// estado en Zeus. Quien deja de estar activo en el directorio desaparece de la
// lista: el job de sincronización revoca su acceso en el realm `mitrol`.
// La sincronización corre una vez por noche y además se puede pedir a mano con
// el botón "Sincronizar con el directorio" (ver `sincronizar` abajo). No hay
// alta desde un selector: se habilita desde la fila o el detalle de cada
// persona No habilitada. Deshabilitar =
// POST /staff-users/{directoryId}/disable. GET /staff-groups y
// DELETE /staff-groups/{id} para los grupos: 409 `group_has_members` si el
// grupo tiene personas asignadas (hay que reasignarlas primero). Listar requiere `zeus.staff.read`; modificar `zeus.staff.write`
// (403 si falta); 404 si la persona o el grupo no existen.
export default function StaffPage() {
  const t = useT();
  const { users, groups, tab } = useStaffStore();
  const [efectivosDe, setEfectivosDe] = useState<StaffUser | null>(null);
  // Grupo que no se pudo borrar por tener personas asignadas.
  const [bloqueado, setBloqueado] = useState<PermissionGroup | null>(null);
  // Sincronización manual: en curso, y su resultado (personas sincronizadas o error).
  const [sincronizando, setSincronizando] = useState(false);
  const [resultadoSync, setResultadoSync] = useState<{ ok: true; n: number } | { ok: false } | null>(null);

  // MOCK: espera un momento y responde al azar; 1 de cada 4 veces simula que el
  // directorio no respondió. Si sale bien, solo cambia "Última sincronización".
  // REAL: POST /staff-users/sync (`zeus.staff.write`), síncrono: corre la misma
  // sincronización que la nocturna y responde 200 { lastSuccessAt, userCount };
  // después se vuelve a pedir GET /staff-users. 502 `directory_sync_failed` si
  // el directorio no respondió o devolvió una lista anómala (nadie pierde el
  // acceso); 409 `sync_in_progress` si ya hay una corriendo.
  function sincronizar() {
    setSincronizando(true);
    setTimeout(() => {
      if (Math.random() < 0.25) {
        setResultadoSync({ ok: false });
      } else {
        const d = new Date();
        const dos = (n: number) => String(n).padStart(2, "0");
        const cuando = `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
        setResultadoSync({ ok: true, n: staffActions.syncDirectory(cuando) });
      }
      setSincronizando(false);
    }, 1200);
  }

  const columnasPersonas = useMemo<MRT_ColumnDef<StaffUser>[]>(() => {
    const groupName = (id: string) => groups.find((g) => g.id === id)?.name;
    return [
      {
        accessorKey: "name",
        header: t("staff.col.nombre"),
        Cell: ({ row }) => (
          <Link
            href={`/admin/staff/${row.original.directoryId}`}
            data-testid={`staff-persona-${row.original.directoryId}`}
            className="font-medium hover:underline"
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: "email",
        header: t("staff.col.mail"),
        Cell: ({ cell }) => (
          <span className="text-muted-foreground">{cell.getValue<string>()}</span>
        ),
      },
      {
        id: "estado",
        header: t("staff.col.estado"),
        accessorFn: (u) => t(`staff.estado.${u.status}`),
        filterVariant: "select",
        Cell: ({ row }) => (
          <Badge
            variant={staffStatusBadge[row.original.status]}
            data-testid={`staff-estado-${row.original.directoryId}`}
          >
            {t(`staff.estado.${row.original.status}`)}
          </Badge>
        ),
      },
      {
        id: "grupos",
        header: t("staff.col.grupo"),
        accessorFn: (u) => (u.groupId ? groupName(u.groupId) : "") ?? "",
        filterVariant: "select",
        filterSelectOptions: groups.map((g) => g.name),
        Cell: ({ row }) =>
          row.original.groupId ? (
            <Badge variant="secondary">{groupName(row.original.groupId)}</Badge>
          ) : (
            <span className="text-muted-foreground">{t("staff.sinGrupos")}</span>
          ),
      },
      {
        accessorKey: "lastSync",
        header: t("staff.col.sync"),
        enableColumnFilter: false,
        Cell: ({ cell }) => (
          <span className="tabular-nums text-muted-foreground">{cell.getValue<string>()}</span>
        ),
      },
    ];
  }, [t, groups]);

  const columnasGrupos = useMemo<MRT_ColumnDef<PermissionGroup>[]>(
    () => [
      // Anchos fijados para que la tabla entre en el ancho del contenido sin
      // scroll horizontal (el default de 180 px por columna la desbordaba).
      {
        accessorKey: "name",
        header: t("staff.grupos.col.nombre"),
        size: 220,
        Cell: ({ row }) => (
          <Link
            href={`/admin/staff/grupos/${row.original.id}`}
            data-testid={`grupo-${row.original.id}`}
            className="font-medium hover:underline"
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: "description",
        header: t("staff.grupos.col.descripcion"),
        size: 360,
        Cell: ({ cell }) => (
          <span className="text-muted-foreground">{cell.getValue<string>()}</span>
        ),
      },
      {
        id: "permisos",
        header: t("staff.grupos.col.permisos"),
        size: 110,
        accessorFn: (g) => g.permissions.length,
      },
      {
        id: "personas",
        header: t("staff.grupos.col.usuarios"),
        size: 110,
        accessorFn: (g) => users.filter((u) => u.groupId === g.id).length,
      },
      {
        id: "alcance",
        header: t("staff.grupos.col.alcance"),
        size: 170,
        enableColumnFilter: false,
        accessorFn: (g) => (g.defaultScope === "all" ? 0 : g.defaultScope.length),
        Cell: ({ row }) => <ScopeBadge scope={row.original.defaultScope} />,
      },
    ],
    [t, users],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader title={t("staff.titulo")} description={t("staff.descripcion")} />

      {/* Una sola tabla por vez; la acción de alta de cada pestaña queda a la
          derecha de la lista de tabs, como en /clasificaciones. */}
      <Tabs
        value={tab}
        onValueChange={(v) => staffActions.setTab(v as StaffTab)}
        className="min-h-0 flex-1 gap-4"
      >
        <div className="flex items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="personas" data-testid="staff-tab-personas">
              {t("staff.tab.personas")}
            </TabsTrigger>
            <TabsTrigger value="grupos" data-testid="staff-tab-grupos">
              {t("staff.tab.grupos")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="personas" className="contents">
            <Button data-testid="staff-sincronizar" disabled={sincronizando} onClick={sincronizar}>
              <RefreshCw className={sincronizando ? "animate-spin" : undefined} />
              {/* Ancho fijo al pasar a "En curso" (ver EtiquetaAlternada). */}
              <EtiquetaAlternada
                activa={sincronizando}
                si={t("staff.sync.enCurso")}
                no={t("staff.sync.boton")}
              />
            </Button>
          </TabsContent>
          <TabsContent value="grupos" className="contents">
            <Button asChild data-testid="grupo-nuevo">
              <Link href="/admin/staff/grupos/nuevo">
                <Plus />
                {t("staff.grupos.nuevo")}
              </Link>
            </Button>
          </TabsContent>
        </div>

        <TabsContent value="personas" className="flex min-h-0 flex-col">
          <MitrolTable
            columns={columnasPersonas}
            data={users}
            options={{
              enableRowActions: true,
              renderRowActions: ({ row }) => {
                const u = row.original;
                const habilitable = u.status === "no-habilitado" || u.status === "deshabilitado";
                const deshabilitable = u.status === "invitado" || u.status === "activo";
                return (
                  <RowActions
                    actions={[
                      ...(habilitable
                        ? [{ label: t("staff.accion.habilitar"), href: `/admin/staff/${u.directoryId}` }]
                        : []),
                      ...(u.status === "invitado" || u.status === "activo"
                        ? [{ label: t("staff.accion.editar"), href: `/admin/staff/${u.directoryId}` }]
                        : []),
                      ...(u.status !== "no-habilitado"
                        ? [{ label: t("staff.accion.efectivos"), onSelect: () => setEfectivosDe(u) }]
                        : []),
                      ...(deshabilitable
                        ? [
                            {
                              label: t("staff.accion.deshabilitar"),
                              destructive: true,
                              separatorBefore: true,
                              // Misma confirmación que al apagar el interruptor en el detalle.
                              confirmTitle: t("staff.accion.deshabilitarTitulo", { nombre: u.name }),
                              confirmDescription: t("staff.accion.deshabilitarDescripcion", {
                                nombre: u.name,
                              }),
                              onSelect: () =>
                                staffActions.updateUser(u.directoryId, { status: "deshabilitado" }),
                            },
                          ]
                        : []),
                    ]}
                  />
                );
              },
            }}
          />
        </TabsContent>

        <TabsContent value="grupos" className="flex min-h-0 flex-col">
          <MitrolTable
            columns={columnasGrupos}
            data={groups}
            options={{
              enableRowActions: true,
              renderRowActions: ({ row }) => (
                <RowActions
                  actions={[
                    {
                      label: t("common.acciones.editar"),
                      href: `/admin/staff/grupos/${row.original.id}`,
                    },
                    // Con personas asignadas no se puede borrar: se avisa que hay
                    // que reasignarlas primero. Sin personas, borra con confirmación.
                    users.some((u) => u.groupId === row.original.id)
                      ? {
                          label: t("common.acciones.eliminar"),
                          separatorBefore: true,
                          onSelect: () => setBloqueado(row.original),
                        }
                      : {
                          label: t("common.acciones.eliminar"),
                          destructive: true,
                          separatorBefore: true,
                          confirmDescription: t("staff.grupos.eliminarDescripcion", {
                            nombre: row.original.name,
                          }),
                          onSelect: () => staffActions.deleteGroup(row.original.id),
                        },
                  ]}
                />
              ),
            }}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={bloqueado !== null} onOpenChange={(open) => !open && setBloqueado(null)}>
        <DialogContent data-testid="grupo-no-eliminable">
          <DialogHeader>
            <DialogTitle>{t("staff.grupos.noEliminableTitulo")}</DialogTitle>
            <DialogDescription>
              {t("staff.grupos.noEliminable", {
                nombre: bloqueado?.name ?? "",
                n: users.filter((u) => u.groupId === bloqueado?.id).length,
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setBloqueado(null)}>{t("common.acciones.cerrar")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resultado de la sincronización manual (bien o mal). */}
      <Dialog open={resultadoSync !== null} onOpenChange={(open) => !open && setResultadoSync(null)}>
        <DialogContent data-testid="staff-sync-resultado">
          <DialogHeader>
            <DialogTitle>{t(resultadoSync?.ok ? "staff.sync.okTitulo" : "staff.sync.errorTitulo")}</DialogTitle>
            <DialogDescription>
              {resultadoSync?.ok
                ? t("staff.sync.ok", { n: resultadoSync.n })
                : t("staff.sync.error")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button data-testid="staff-sync-cerrar" onClick={() => setResultadoSync(null)}>
              {t("common.acciones.cerrar")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={efectivosDe !== null} onOpenChange={(open) => !open && setEfectivosDe(null)}>
        <DialogContent data-testid="staff-efectivos-dialogo" className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {t("staff.efectivos.dialogoTitulo", { nombre: efectivosDe?.name ?? "" })}
            </DialogTitle>
            <DialogDescription>{t("staff.efectivos.descripcion")}</DialogDescription>
          </DialogHeader>
          {efectivosDe && (
            <EffectivePermissionsSummary
              effective={effectivePermissions(
                groups.find((g) => g.id === efectivosDe.groupId),
              )}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
