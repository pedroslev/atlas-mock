"use client";

// Alta de un área (ATLAS-1620). Los supervisores se asignan después, desde la
// edición del área.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { seRepite } from "@/lib/campos-unicos";
import { useT } from "@/lib/i18n";
import { guardarArea, useSupervision } from "@/lib/mock-supervision";

export default function NuevaAreaPage() {
  const t = useT();
  const router = useRouter();
  const s = useSupervision();
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  // «Sin área» es el rótulo de los grupos sin área: no se puede usar como nombre.
  const repetido = seRepite(nombre, [t("supervision.area.sin"), ...s.areas.map((a) => a.nombre)]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("supervision.area.nueva")}
        description={t("supervision.area.descripcionNueva")}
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
              onClick={() => {
                guardarArea({ id: `area-${Date.now()}`, nombre: nombre.trim(), descripcion: descripcion.trim() || undefined });
                router.push("/grupos-de-trabajo");
              }}
            >
              {t("supervision.area.crear")}
            </Button>
          </>
        }
      />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>{t("grupos.infoGeneral")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nombre">{t("common.comunes.nombre")}</Label>
            <Input
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={t("supervision.area.nombrePlaceholder")}
              aria-invalid={repetido}
            />
            <span className="block min-h-4">{repetido && <MensajeRepetido />}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="descripcion">{t("common.comunes.descripcion")}</Label>
            <Textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              placeholder={t("common.comunes.opcional")}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
