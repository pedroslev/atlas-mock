"use client";

import { useCallback } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "@/lib/tour/tour-theme.css";
import { orientationSteps } from "@/lib/tour/steps";
import { useT } from "@/lib/i18n";

// Tour de orientación general (driver.js): barra superior + menú lateral.
// Se inicia desde el menú del usuario, en cualquier sección de Olimpo. Es el primero de dos tours — el
// segundo ("armá tu primera campaña") todavía no existe.
//
// El texto de cada paso sale del diccionario de i18n (namespace "tour",
// dict/tour.ts) resolviendo `orientacion.<id>.titulo` / `.descripcion` con
// el idioma activo — así el tour respeta el selector de idioma del header
// en vez de tener copy fijo en un solo idioma.
export function useTour() {
  const t = useT();

  return useCallback(() => {
    const tour = driver({
      showProgress: true,
      progressText: t("tour.orientacion.controles.progreso"),
      nextBtnText: t("tour.orientacion.controles.siguiente"),
      prevBtnText: t("tour.orientacion.controles.atras"),
      doneBtnText: t("tour.orientacion.controles.listo"),
      popoverClass: "atlas-tour-popover",
      stagePadding: 6,
      stageRadius: 8,
      // driver.js espera title/description/side/align anidados en
      // "popover" — se arman acá resolviendo el texto por id de paso.
      // Se saltean los pasos cuyo elemento no está (un ítem del menú sin permiso).
      steps: orientationSteps.filter(({ element }) => document.querySelector(element)).map(({ id, element, side, align }) => ({
        element,
        popover: {
          title: t(`tour.orientacion.${id}.titulo`),
          description: t(`tour.orientacion.${id}.descripcion`),
          side,
          align,
        },
      })),
    });
    tour.drive();
  }, [t]);
}
