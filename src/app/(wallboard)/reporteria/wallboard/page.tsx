"use client";

// Modo wallboard: pantalla completa y rotación entre tableros.
// MOCK: los datos son los del usuario conectado.
// REAL: igual, y la sesión no se corta por inactividad mientras se proyecta.

import { Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CLASE_ANCHO, WidgetVista } from "@/components/reporteria/widget-vista";
import { useMontado, useSegundos } from "@/components/reporteria/comunes";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { puedeVer, SIN_FILTROS, useReporteria } from "@/lib/mock-reporteria";
import { cn } from "@/lib/utils";

function Wallboard() {
  const t = useT();
  const router = useRouter();
  const q = useSearchParams();
  const montado = useMontado();
  const seg = useSegundos();
  const { tableros } = useReporteria();
  const ids = (q.get("ids") ?? "").split(",");
  const lista = ids.flatMap((id) => tableros.find((x) => x.id === id && puedeVer(x)) ?? []);
  const cada = Math.max(5, Number(q.get("s")) || 20);
  const volver = q.get("volver");
  const destino = volver ? `/reporteria/tableros/${volver}` : "/reporteria";

  useEffect(() => {
    const salir = () => router.push(destino);
    // En pantalla completa el navegador se queda con Esc: se sale al dejar la pantalla completa.
    const alCambiar = () => !document.fullscreenElement && salir();
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && !document.fullscreenElement && salir();
    document.addEventListener("fullscreenchange", alCambiar);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("fullscreenchange", alCambiar);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [router, destino]);

  function salir() {
    if (document.fullscreenElement) document.exitFullscreen();
    else router.push(destino);
  }

  if (!montado) return null;
  const i = lista.length ? Math.floor(seg / cada) % lista.length : 0;
  const actual = lista[i];

  return (
    <div className="flex h-dvh flex-col gap-4 overflow-hidden bg-background p-6" data-testid="wallboard">
      <header className="flex items-center gap-4">
        <h1 className="min-w-0 flex-1 truncate text-3xl font-semibold">{actual?.nombre ?? t("reporteria.wb.titulo")}</h1>
        {lista.length > 1 && (
          <ol className="flex gap-2" aria-label={`${i + 1} / ${lista.length}`}>
            {lista.map((x, n) => <li key={x.id} className={cn("h-1.5 w-8 rounded-full", n === i ? "bg-primary" : "bg-muted-foreground/30")} />)}
          </ol>
        )}
        <span className="text-3xl font-semibold tabular-nums">{new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
        <Button variant="ghost" onClick={salir}>{t("reporteria.wb.salir")}</Button>
      </header>
      {actual ? (
        <Ajustado key={actual.id}>
          {actual.widgets.map((w) => <WidgetVista key={w.id} widget={w} filtros={SIN_FILTROS} seg={seg} className={CLASE_ANCHO[w.ancho]} />)}
        </Ajustado>
      ) : (
        <p className="m-auto text-lg text-muted-foreground">{t("reporteria.wb.nada")}</p>
      )}
    </div>
  );
}

/** Agranda o achica el tablero para que entre entero: frente a un televisor nadie scrollea. */
function Ajustado({ children }: { children: ReactNode }) {
  const marco = useRef<HTMLDivElement>(null);
  const grilla = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ajustar = () => {
      if (!marco.current || !grilla.current) return;
      for (let z = 1.6; z >= 0.5; z -= 0.05) {
        grilla.current.style.zoom = z.toFixed(2);
        if (grilla.current.getBoundingClientRect().height <= marco.current.clientHeight) break;
      }
    };
    ajustar();
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, []);
  return (
    <div ref={marco} className="min-h-0 flex-1 overflow-y-auto p-px">
      <div ref={grilla} className="grid grid-cols-4 gap-4">{children}</div>
    </div>
  );
}

export default function WallboardPage() {
  return <Suspense><Wallboard /></Suspense>;
}
