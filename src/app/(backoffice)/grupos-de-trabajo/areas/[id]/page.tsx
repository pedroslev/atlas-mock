"use client";

// Edición de un área (ATLAS-1620): nombre y descripción, y la consulta de quién
// la supervisa. Qué grupos tiene se ve en el listado y el área se elige en cada
// grupo. Un área con grupos no se elimina.
// REAL: eliminarla la saca de las asignaciones de supervisión.

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { QuienSupervisa } from "@/components/supervision/quien-supervisa";
import { seRepite } from "@/lib/campos-unicos";
import { useT } from "@/lib/i18n";
import { eliminarArea, gruposDeArea, guardarArea, useSupervision, type Area } from "@/lib/mock-supervision";

export default function EditarAreaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useT();
  const s = useSupervision();
  const area = s.areas.find((a) => a.id === id);
  if (!area) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("supervision.area.columna")} backHref="/grupos-de-trabajo" />
      </div>
    );
  }
  return <Editor key={area.id} area={area} />;
}

function Editor({ area }: { area: Area }) {
  const t = useT();
  const router = useRouter();
  const s = useSupervision();
  // null = sin tocar: se muestra lo guardado, que llega después del primer dibujo.
  const [nombreEditado, setNombre] = useState<string | null>(null);
  const [descripcionEditada, setDescripcion] = useState<string | null>(null);
  const nombre = nombreEditado ?? area.nombre;
  const descripcion = descripcionEditada ?? area.descripcion ?? "";
  const [eliminando, setEliminando] = useState(false);
  const repetido = seRepite(nombre, [t("supervision.area.sin"), ...s.areas.filter((a) => a.id !== area.id).map((a) => a.nombre)]);
  const grupos = gruposDeArea(s, area.id);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("supervision.area.una", { nombre: area.nombre })}
        backHref="/grupos-de-trabajo"
        actions={
          <>
            <Button atajo="cancelar" variant="outline" asChild>
              <Link href="/grupos-de-trabajo">{t("common.acciones.cancelar")}</Link>
            </Button>
            <Button
              atajo="confirmar"
              data-guarda-cambios
              disabled={!nombre.trim() || repetido}
              onClick={() => guardarArea({ id: area.id, nombre: nombre.trim(), descripcion: descripcion.trim() || undefined })}
            >
              {t("common.acciones.confirmar")}
            </Button>
          </>
        }
      />

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">{t("grupos.tab.general")}</TabsTrigger>
          <TabsTrigger value="supervisores">{t("supervision.tab")}</TabsTrigger>
        </TabsList>

        <TabsContent value="general" forceMount className="flex flex-col gap-6 data-[state=inactive]:hidden">
          <Card>
            <CardHeader>
              <CardTitle>{t("grupos.infoGeneral")}</CardTitle>
            </CardHeader>
            <CardContent className="flex max-w-xl flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nombre">{t("common.comunes.nombre")}</Label>
                <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={repetido} />
                <span className="block min-h-4">{repetido && <MensajeRepetido />}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="descripcion">{t("common.comunes.descripcion")}</Label>
                <Textarea id="descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-destructive">{t("supervision.area.eliminar")}</CardTitle>
              <CardDescription>
                {grupos.length > 0
                  ? t("supervision.area.eliminarBloqueado", { n: grupos.length })
                  : t("supervision.area.eliminarAyuda")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button atajo="eliminar" variant="destructive" disabled={grupos.length > 0} onClick={() => setEliminando(true)}>
                <Trash2 />
                {t("supervision.area.eliminar")}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="supervisores" forceMount className="data-[state=inactive]:hidden">
          <QuienSupervisa tipo="area" destinoId={area.id} />
        </TabsContent>
      </Tabs>

      <AlertDialog open={eliminando} onOpenChange={setEliminando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("supervision.area.eliminarTitulo", { nombre: area.nombre })}</AlertDialogTitle>
            <AlertDialogDescription>{t("supervision.area.eliminarAyuda")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                router.push("/grupos-de-trabajo");
                eliminarArea(area.id);
                              }}
            >
              {t("supervision.area.eliminar")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
