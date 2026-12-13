"use client";

// Gráficos de los widgets: siempre una sola serie, un solo color y texto en los colores de texto.
// MOCK: dibujados a mano.
// REAL: los dibuja la herramienta de tableros que se elija.

import { useEffect, useRef, useState } from "react";
import { formatear, type Punto, type Unidad } from "@/lib/mock-reporteria";

const dia = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function Barras({ puntos, unidad, rotulo }: { puntos: Punto[]; unidad: Unidad; rotulo: (clave: string) => string }) {
  const max = Math.max(1, ...puntos.map((p) => p.valor));
  return (
    <ul className="flex flex-col gap-2">
      {puntos.map((p) => (
        <li key={p.clave} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-3 rounded-md px-1 py-0.5 hover:bg-muted" title={`${rotulo(p.clave)}: ${formatear(p.valor, unidad)}`}>
          <span className="truncate text-sm">{rotulo(p.clave)}</span>
          <span className="h-3.5">
            <span className="block h-full rounded-r-[4px] bg-chart-1 transition-[width] duration-500" style={{ width: `${(p.valor / max) * 100}%` }} />
          </span>
          <span className="min-w-14 text-right text-sm tabular-nums">{formatear(p.valor, unidad)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Techo redondo del eje para que las marcas sean números fáciles de leer. */
function techo(max: number, unidad: Unidad) {
  if (unidad === "porcentaje") return 100;
  if (unidad === "tiempo") return Math.ceil(max / 120) * 120;
  const p = 10 ** Math.floor(Math.log10(Math.max(1, max)));
  return ([1, 2, 4, 5, 10].find((m) => m * p >= max) ?? 10) * p;
}

export function Linea({ puntos, unidad, nombre }: { puntos: Punto[]; unidad: Unidad; nombre: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(480);
  const [sobre, setSobre] = useState<number | null>(null);
  useEffect(() => {
    if (!caja.current) return;
    const ro = new ResizeObserver(([e]) => setAncho(Math.max(200, e.contentRect.width)));
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  const alto = 200;
  const m = { izq: unidad === "tiempo" ? 64 : 46, der: 14, arriba: 10, abajo: 24 };
  const tope = techo(Math.max(...puntos.map((p) => p.valor)), unidad);
  const x = (i: number) => m.izq + (i * (ancho - m.izq - m.der)) / Math.max(1, puntos.length - 1);
  const y = (v: number) => alto - m.abajo - (v / tope) * (alto - m.arriba - m.abajo);
  const cada = Math.ceil(puntos.length / Math.max(2, Math.floor((ancho - m.izq) / 64)));

  return (
    <div ref={caja} className="relative w-full">
      <svg
        width={ancho}
        height={alto}
        role="img"
        aria-label={`${nombre}: ${puntos.map((p) => `${dia(p.clave)} ${formatear(p.valor, unidad)}`).join(", ")}`}
        className="block"
        onPointerLeave={() => setSobre(null)}
        onPointerMove={(e) => {
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
          const i = Math.round(((px - m.izq) / (ancho - m.izq - m.der)) * (puntos.length - 1));
          setSobre(Math.min(puntos.length - 1, Math.max(0, i)));
        }}
      >
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={m.izq} x2={ancho - m.der} y1={y(tope * f)} y2={y(tope * f)} className="stroke-border" strokeWidth={1} />
            <text x={m.izq - 8} y={y(tope * f) + 4} textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
              {formatear(tope * f, unidad)}
            </text>
          </g>
        ))}
        {puntos.map((p, i) =>
          (puntos.length - 1 - i) % cada === 0 ? (
            <text key={p.clave} x={x(i)} y={alto - 6} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              {dia(p.clave)}
            </text>
          ) : null
        )}
        {sobre !== null && <line x1={x(sobre)} x2={x(sobre)} y1={m.arriba} y2={alto - m.abajo} className="stroke-muted-foreground" strokeWidth={1} />}
        <polyline points={puntos.map((p, i) => `${x(i)},${y(p.valor)}`).join(" ")} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {[puntos.length - 1, sobre].map((i, n) =>
          i === null || !puntos[i] ? null : <circle key={n} cx={x(i)} cy={y(puntos[i].valor)} r={4} className="fill-chart-1 stroke-card" strokeWidth={2} />
        )}
      </svg>
      {sobre !== null && puntos[sobre] && (
        <div
          className="pointer-events-none absolute top-0 rounded-md bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap shadow-md ring-1 ring-foreground/10"
          style={x(sobre) > ancho / 2 ? { right: ancho - x(sobre) + 10 } : { left: x(sobre) + 10 }}
        >
          <strong className="font-semibold tabular-nums">{formatear(puntos[sobre].valor, unidad)}</strong>
          <span className="ml-2 text-muted-foreground">{dia(puntos[sobre].clave)}</span>
        </div>
      )}
    </div>
  );
}
