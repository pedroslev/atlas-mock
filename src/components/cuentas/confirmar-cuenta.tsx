"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useWorkflowElegido } from "@/components/cuentas/workflow-cuenta";
import { useT } from "@/lib/i18n";
import { useWorkflows } from "@/lib/mock-workflows";

// «Confirmar» del alta y del detalle de cuenta.
// - Sin workflow elegido (cuando la cuenta recibe interacciones) no deja
//   guardar: una cuenta no se crea sin workflow.
// - Si en una cuenta existente se cambió el workflow, avisa antes de guardar
//   que las llamadas nuevas van a usar el nuevo desde ese momento.
// `data-guarda-cambios` le dice al aviso de cambios sin guardar que este link
// es la salida que guarda.
export function ConfirmarCuenta({
  href,
  // Clave del texto del botón: «Confirmar» en el detalle, «Crear cuenta» en el alta.
  etiqueta = "common.acciones.confirmar",
}: {
  href: string;
  etiqueta?: string;
}) {
  const t = useT();
  const { requerido, elegido, inicial, faltaDato } = useWorkflowElegido();
  const workflows = useWorkflows();

  if ((requerido && !elegido) || faltaDato) {
    return (
      <Button atajo="confirmar" disabled data-testid="confirmar-cuenta">
        {t(etiqueta)}
      </Button>
    );
  }

  if (!inicial || elegido === inicial) {
    return (
      <Button atajo="confirmar" asChild data-guarda-cambios data-testid="confirmar-cuenta">
        <Link href={href}>{t(etiqueta)}</Link>
      </Button>
    );
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button atajo="confirmar" data-testid="confirmar-cuenta">{t(etiqueta)}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-testid="cambio-flujo">
        <AlertDialogHeader>
          <AlertDialogTitle>{t("cuentas.workflow.cambio.titulo")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("cuentas.workflow.cambio.descripcion", {
              workflow: workflows.find((w) => w.id === elegido)?.nombre ?? "",
            })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
          <AlertDialogAction asChild data-guarda-cambios data-testid="confirmar-cambio-flujo">
            <Link href={href}>{t("common.acciones.confirmar")}</Link>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
