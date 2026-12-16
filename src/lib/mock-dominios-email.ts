"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { cuentas } from "@/lib/mock-data";

// Dominios de envío del tenant (Configuración → Dominios de email). Toda cuenta
// de email envía con un dominio del tenant, nunca con uno de Mitrol
// (ADR-IDIGITALES-001 §Email): el tenant publica en su DNS los registros que
// muestra esta pantalla y la cuenta no envía hasta que el dominio se verifica.
// El tenant no elige ni conoce el proveedor: Mitrol envía por Amazon SES. Al
// agregar el dominio, la plataforma lo da de alta en SES, que entrega los
// registros; acá solo se muestran y se verifican. Todo es autoservicio: el
// tenant agrega el dominio, carga los registros en su DNS y la verificación es
// automática, sin intervención de Mitrol.

export type EstadoDominio = "pendiente" | "verificado" | "error";

/** Un registro que el tenant publica en el DNS de su dominio. */
export type RegistroDns = {
  // Para qué sirve: firma (DKIM), política (DMARC) o propiedad del dominio.
  uso: "dkim" | "dmarc" | "propiedad";
  tipo: "CNAME" | "TXT";
  nombre: string;
  valor: string;
  // Resultado de la última verificación de este registro.
  ok: boolean;
};

export type DominioEmail = {
  id: string;
  dominio: string;
  estado: EstadoDominio;
  registros: RegistroDns[];
  creadoEl: string;
  verificadoEl?: string;
  ultimaVerificacion?: string;
};

/**
 * Lo mínimo que el tenant carga en su DNS para verificar el dominio:
 * - Tres CNAME de DKIM (Easy DKIM). Alcanzan para que SPF y DMARC den bien
 *   alineados por DKIM, así que no se pide MAIL FROM propio ni SPF.
 * - DMARC solo si el dominio (o su dominio padre) no tiene uno: Gmail y Yahoo
 *   lo exigen para envío masivo. Si ya existe, no se pide.
 * - Un TXT de propiedad, siempre: lleva un código distinto por tenant y dominio.
 *   SES repite los DKIM de un dominio aunque lo agregue otro tenant, así que
 *   los DKIM solos no demuestran quién es el dueño.
 * Los tokens DKIM los genera SES y el código, la plataforma; acá van de ejemplo.
 */
export function registrosPara(dominio: string, ok = false, pedirDmarc = true): RegistroDns[] {
  const dkim = ["k7q2x", "m3p9z", "t5w1c"].map<RegistroDns>((token) => ({
    uso: "dkim",
    tipo: "CNAME",
    nombre: `${token}._domainkey.${dominio}`,
    valor: `${token}.dkim.amazonses.com`,
    ok,
  }));
  const dmarc: RegistroDns = { uso: "dmarc", tipo: "TXT", nombre: `_dmarc.${dominio}`, valor: "v=DMARC1; p=none;", ok };
  const propiedad: RegistroDns = {
    uso: "propiedad",
    tipo: "TXT",
    nombre: `_atlas.${dominio}`,
    valor: "atlas-verificacion=4ade2ff5ce955976a32b6dc2f0b53060",
    ok,
  };
  return [...dkim, ...(pedirDmarc ? [dmarc] : []), propiedad];
}

const semilla: DominioEmail[] = [
  {
    id: "dom-1",
    dominio: "bancosur.com",
    estado: "verificado",
    // Ya tenía DMARC: se le pidieron los tres DKIM y el de propiedad.
    registros: registrosPara("bancosur.com", true, false),
    creadoEl: "2026-11-02T10:00:00-03:00",
    verificadoEl: "2026-11-02T10:40:00-03:00",
    ultimaVerificacion: "2026-12-10T08:00:00-03:00",
  },
  {
    id: "dom-2",
    dominio: "promos.bancosur.com",
    estado: "pendiente",
    // Subdominio: hereda el DMARC de bancosur.com. Cargó dos de los tres DKIM; falta el de propiedad.
    registros: registrosPara("promos.bancosur.com", false, false).map((r, i) => (i < 2 ? { ...r, ok: true } : r)),
    creadoEl: "2026-12-09T16:00:00-03:00",
    ultimaVerificacion: "2026-12-10T08:00:00-03:00",
  },
];

const store = createMockStore("atlas-dominios-email-v5", semilla);

/** Cuentas de email que envían con el dominio. */
export function cuentasDelDominio(id: string) {
  return cuentas.filter((c) => c.tipo === "Email" && c.email?.dominioId === id);
}

/** Formato de dominio aceptado: etiquetas DNS separadas por punto, sin esquema ni @. */
export function dominioValido(valor: string) {
  return /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/.test(valor);
}

/** Dominios del tenant en vivo y las operaciones de la pantalla. */
export function useDominiosEmail() {
  const dominios = useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);

  // Alta: el proveedor devuelve los registros a publicar; el dominio queda
  // pendiente hasta la primera verificación exitosa.
  const agregar = useCallback((dominio: string) => {
    const nuevo: DominioEmail = {
      id: `dom-${Date.now()}`,
      dominio,
      estado: "pendiente",
      registros: registrosPara(dominio),
      creadoEl: new Date().toISOString(),
    };
    store.write([...store.read(), nuevo]);
    return nuevo.id;
  }, []);

  // Verificar consulta el DNS. En el mock, la verificación encuentra todos los
  // registros publicados.
  const verificar = useCallback((id: string) => {
    const ahora = new Date().toISOString();
    store.write(
      store.read().map((d) =>
        d.id === id
          ? {
              ...d,
              estado: "verificado",
              registros: d.registros.map((r) => ({ ...r, ok: true })),
              verificadoEl: d.verificadoEl ?? ahora,
              ultimaVerificacion: ahora,
            }
          : d
      )
    );
  }, []);

  const eliminar = useCallback((id: string) => {
    store.write(store.read().filter((d) => d.id !== id));
  }, []);

  return { dominios, agregar, verificar, eliminar };
}
