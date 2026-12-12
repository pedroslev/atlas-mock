// Dibujo que hace de pantalla del agente. No es una captura: en producción va el video.
export function PantallaSimulada() {
  return (
    <div aria-hidden className="flex aspect-video w-full overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10">
      <div className="flex w-12 flex-col items-center gap-3 bg-header py-3">
        {[0, 1, 2, 3].map((i) => <span key={i} className="size-5 rounded-md bg-header-foreground/25" />)}
      </div>
      <div className="flex w-1/3 flex-col gap-2 border-r bg-card p-3">
        <span className="h-3 w-2/3 rounded bg-foreground/25" />
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-7 rounded-md bg-muted" />)}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <span className="h-4 w-1/3 rounded bg-foreground/25" />
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => <span key={i} className="h-10 rounded-md bg-card ring-1 ring-foreground/10" />)}
        </div>
        <span className="mt-auto h-8 w-1/3 self-end rounded-md bg-primary/70" />
      </div>
    </div>
  );
}
