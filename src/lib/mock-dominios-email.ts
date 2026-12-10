"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { cuentas } from "@/lib/mock-data";

// Dominios de envío del tenant (Configuración → Dominios de email). Toda cuenta
// de email envía con un dominio del tenant, nunca con uno de Mitrol
// (ADR-IDIGITALES-001 §Email): el tenant publica en su DNS los registros que
// muestra esta pantalla y la cuenta no envía hasta que el dominio se verifica.
// Proveedor por dominio: Amazon SES o SendGrid. El dominio se da de alta en el
// proveedor elegido, que entrega los registros; acá solo se muestran y se
// verifican. Las cuentas que envían con el dominio salen por ese proveedor.

export type EstadoDominio = "pendiente" | "verificado" | "error";
export type ProveedorEmail = "ses" | "sendgrid";
export const PROVEEDORES_EMAIL: ProveedorEmail[] = ["ses", "sendgrid"];

/** Un registro que el tenant publica en el DNS de su dominio. */
export type RegistroDns = {
  // Para qué sirve: firma (DKIM), autorización de envío (SPF), política
  // (DMARC) o dirección de rebotes (return-path).
  uso: "dkim" | "spf" | "dmarc" | "rebotes";
  tipo: "CNAME" | "TXT" | "MX";
  nombre: string;
  valor: string;
  // Resultado de la última verificación de este registro.
  ok: boolean;
};

export type DominioEmail = {
  id: string;
  dominio: string;
  proveedor: ProveedorEmail;
  estado: EstadoDominio;
  registros: RegistroDns[];
  creadoEl: string;
  verificadoEl?: string;
  ultimaVerificacion?: string;
};

/** Registros que pide el proveedor para un dominio nuevo. */
export function registrosPara(dominio: string, proveedor: ProveedorEmail, ok = false): RegistroDns[] {
  return proveedor === "ses" ? registrosSes(dominio, ok) : registrosSendgrid(dominio, ok);
}

// SendGrid (domain authentication): dos CNAME de DKIM y uno para la dirección
// de rebotes, que además cubre SPF. `u1234567.wl123` es la cuenta de ejemplo.
function registrosSendgrid(dominio: string, ok: boolean): RegistroDns[] {
  const cuenta = "u1234567.wl123.sendgrid.net";
  return [
    { uso: "dkim", tipo: "CNAME", nombre: `s1._domainkey.${dominio}`, valor: `s1.domainkey.${cuenta}`, ok },
    { uso: "dkim", tipo: "CNAME", nombre: `s2._domainkey.${dominio}`, valor: `s2.domainkey.${cuenta}`, ok },
    { uso: "rebotes", tipo: "CNAME", nombre: `em1234.${dominio}`, valor: cuenta, ok },
    { uso: "dmarc", tipo: "TXT", nombre: `_dmarc.${dominio}`, valor: "v=DMARC1; p=none;", ok },
  ];
}

// Amazon SES: DKIM fácil (tres CNAME), MAIL FROM propio (MX y SPF) y DMARC.
function registrosSes(dominio: string, ok: boolean): RegistroDns[] {
  // En SES los selectores DKIM son tokens que genera SES; acá van fijos de ejemplo.
  const dkim = ["k7q2x", "m3p9z", "t5w1c"].map<RegistroDns>((token) => ({
    uso: "dkim",
    tipo: "CNAME",
    nombre: `${token}._domainkey.${dominio}`,
    valor: `${token}.dkim.amazonses.com`,
    ok,
  }));
  return [
    ...dkim,
    // MAIL FROM propio: los rebotes vuelven a un subdominio del tenant.
    { uso: "rebotes", tipo: "MX", nombre: `rebotes.${dominio}`, valor: "10 feedback-smtp.us-east-1.amazonses.com", ok },
    { uso: "spf", tipo: "TXT", nombre: `rebotes.${dominio}`, valor: "v=spf1 include:amazonses.com ~all", ok },
    { uso: "dmarc", tipo: "TXT", nombre: `_dmarc.${dominio}`, valor: "v=DMARC1; p=none;", ok },
  ];
}

const semilla: DominioEmail[] = [
  {
    id: "dom-1",
    dominio: "bancosur.com",
    proveedor: "ses",
    estado: "verificado",
    registros: registrosPara("bancosur.com", "ses", true),
    creadoEl: "2026-11-02T10:00:00-03:00",
    verificadoEl: "2026-11-02T10:40:00-03:00",
    ultimaVerificacion: "2026-12-10T08:00:00-03:00",
  },
  {
    id: "dom-2",
    dominio: "promos.bancosur.com",
    proveedor: "sendgrid",
    estado: "pendiente",
    // Ya publicó la firma pero todavía no SPF, DMARC ni rebotes.
    registros: registrosPara("promos.bancosur.com", "sendgrid").map((r) => (r.uso === "dkim" ? { ...r, ok: true } : r)),
    creadoEl: "2026-12-09T16:00:00-03:00",
    ultimaVerificacion: "2026-12-10T08:00:00-03:00",
  },
];

const store = createMockStore("atlas-dominios-email-v2", semilla);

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
  const agregar = useCallback((dominio: string, proveedor: ProveedorEmail) => {
    const nuevo: DominioEmail = {
      id: `dom-${Date.now()}`,
      dominio,
      proveedor,
      estado: "pendiente",
      registros: registrosPara(dominio, proveedor),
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
