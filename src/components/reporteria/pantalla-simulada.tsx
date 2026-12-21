import { cn } from "@/lib/utils";

// Dibujo que hace de pantalla del agente. No es una captura: en producción va el video.
export function PantallaSimulada({ lleno, otra }: { lleno?: boolean; otra?: boolean }) {
  return (
    <div aria-hidden className={cn("flex w-full overflow-hidden bg-muted", lleno ? "h-full" : "aspect-video rounded-lg ring-1 ring-foreground/10")}>
      {otra ? (
        // Segundo monitor: una planilla.
        <div className="flex flex-1 flex-col gap-[4%] bg-card p-[4%]">
          <span className="h-[7%] w-1/3 rounded bg-foreground/25" />
          <div className="grid flex-1 grid-cols-5 grid-rows-7 gap-px bg-border">
            {Array.from({ length: 35 }, (_, i) => <span key={i} className={cn("bg-card", i < 5 && "bg-accent", i === 17 && "bg-primary/20")} />)}
          </div>
        </div>
      ) : (
        <>
          <div className="flex w-[7%] flex-col items-center gap-[4%] bg-header py-[3%]">
            {[0, 1, 2, 3].map((i) => <span key={i} className="aspect-square w-1/2 rounded bg-header-foreground/25" />)}
          </div>
          <div className="flex w-1/3 flex-col gap-[3%] border-r bg-card p-[2%]">
            <span className="h-[5%] w-2/3 rounded bg-foreground/25" />
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-[10%] rounded bg-muted" />)}
          </div>
          <div className="flex flex-1 flex-col gap-[5%] p-[3%]">
            <span className="h-[6%] w-1/3 rounded bg-foreground/25" />
            <div className="grid h-2/5 grid-cols-2 gap-[5%]">
              {[0, 1, 2, 3].map((i) => <span key={i} className="rounded bg-card ring-1 ring-foreground/10" />)}
            </div>
            <span className="mt-auto h-[12%] w-1/3 self-end rounded bg-primary/70" />
          </div>
        </>
      )}
    </div>
  );
}
