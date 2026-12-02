"use client";

import { Checkbox } from "@/components/ui/checkbox";

// Tilde "Enviar token del asesor" de una URL de Hermes. Lo comparten las URLs
// por interacción (campaña) y los accesos rápidos (grupo de trabajo). Mismo
// estilo que la tarjeta de "Cerrar al finalizar la interacción". Recibe los
// textos ya traducidos para no atarse a un namespace de i18n.
export function TildeTokenAsesor({
  id,
  checked,
  onChange,
  titulo,
  descripcion,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  titulo: string;
  descripcion: string;
}) {
  return (
    <label htmlFor={id} className="flex items-start gap-2 rounded-md p-2 ring-1 ring-foreground/10">
      <Checkbox
        id={id}
        data-testid={id}
        className="mt-0.5"
        checked={checked}
        onCheckedChange={(c) => onChange(c === true)}
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{titulo}</span>
        <span className="text-xs text-muted-foreground">{descripcion}</span>
      </span>
    </label>
  );
}

// Error de variables de una URL de Hermes, en rojo debajo del campo. `id` lo
// referencia el Input con aria-describedby. La línea está siempre (min-h-4 =
// alto de una línea text-xs) para que el error, al aparecer o irse, no empuje
// lo que sigue; role="alert" solo cuando hay mensaje.
export function ErrorUrlHermes({ id, mensaje }: { id: string; mensaje: string | null }) {
  return (
    <p
      id={id}
      data-testid={id}
      role={mensaje ? "alert" : undefined}
      className="min-h-4 text-xs text-destructive"
    >
      {mensaje}
    </p>
  );
}
