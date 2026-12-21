"use client";

// Un gráfico de Apache ECharts con los colores del tema de Olimpo.
// Se dibuja en SVG: así la imagen del tablero entero (imagenDe) lo incluye.

import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import type { EChartsOption } from "echarts";

/** Lee un color del tema (`--primary`, `--border`, …): ECharts no entiende variables de CSS. */
export function colorDelTema(variable: string) {
  if (typeof window === "undefined") return "#888";
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || "#888";
}

/** Base común: tipografía, textos y líneas del eje con los colores de Olimpo. */
function base(): EChartsOption {
  const texto = colorDelTema("--muted-foreground");
  const borde = colorDelTema("--border");
  return {
    textStyle: { fontFamily: getComputedStyle(document.body).fontFamily, color: texto, fontSize: 11 },
    // Sin animación: un tablero se vuelve a dibujar con cada actualización.
    animation: false,
    tooltip: { confine: true },
    grid: { left: 8, right: 16, top: 28, bottom: 8, containLabel: true },
    legend: { top: 0, left: 0, icon: "circle", itemWidth: 10, itemHeight: 10, textStyle: { color: texto } },
    color: [colorDelTema("--primary")],
    xAxis: { axisLine: { lineStyle: { color: borde } }, splitLine: { lineStyle: { color: borde } } },
    yAxis: { axisLine: { lineStyle: { color: borde } }, splitLine: { lineStyle: { color: borde } } },
  };
}

/** Monta el gráfico, lo actualiza cuando cambia la opción y se ajusta al ancho del widget. */
export function GraficoEcharts({ opcion, alto, etiqueta }: { opcion: EChartsOption; alto: number; etiqueta: string }) {
  const lugar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = lugar.current;
    if (!el) return;
    const grafico = echarts.init(el, undefined, { renderer: "svg" });
    const ajustar = new ResizeObserver(() => grafico.resize());
    ajustar.observe(el);
    return () => {
      ajustar.disconnect();
      grafico.dispose();
    };
  }, []);
  useEffect(() => {
    const el = lugar.current;
    if (!el) return;
    // La opción de cada gráfico pisa la base; los ejes se combinan para no perder sus colores.
    const b = base();
    const ejes = (k: "xAxis" | "yAxis") => ({ ...(b[k] as object), ...(opcion[k] as object) });
    echarts.getInstanceByDom(el)?.setOption({ ...b, ...opcion, xAxis: ejes("xAxis"), yAxis: ejes("yAxis") }, true);
  }, [opcion]);
  return <div ref={lugar} role="img" aria-label={etiqueta} style={{ height: alto }} className="w-full" data-testid="grafico-echarts" />;
}

/** La imagen PNG del gráfico de un widget, si tiene uno. */
export function imagenDelGrafico(caja: HTMLElement): string | null {
  const el = caja.querySelector<HTMLElement>("[data-testid=grafico-echarts]");
  const grafico = el && echarts.getInstanceByDom(el);
  return grafico ? grafico.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: colorDelTema("--card") }) : null;
}
