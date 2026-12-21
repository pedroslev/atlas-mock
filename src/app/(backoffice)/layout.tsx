import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { EnviarNotificacion } from "@/components/notificaciones/enviar-notificacion";
import { AtajosDeBotones } from "@/components/layout/atajos-de-botones";
import { FueraDeVentana } from "@/components/layout/fuera-de-ventana";
import { AvisoCambiosProvider } from "@/components/layout/aviso-cambios";
import { InteraccionProvider } from "@/components/reporteria/interaccion-vista";
import { CampaniasProvider } from "@/lib/campanias-store";

// SidebarProvider ahora envuelve todo (header incluido) para que AppHeader
// tenga acceso a useSidebar() y pueda mostrar el trigger mobile — pero se
// fuerza flex-col para que el header siga punta a punta (todo el ancho) y
// el sidebar arranque debajo, no al costado.
export default function BackofficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CampaniasProvider>
      <AtajosDeBotones>
      <AvisoCambiosProvider>
      {/* La interacción abierta vive acá para seguir en un cuadro flotante al cambiar de pantalla. */}
      <InteraccionProvider>
      <SidebarProvider className="h-dvh w-full flex-col">
        {/* Sin barra, la ventana de Notificar sobre un agente se monta sola. */}
        <FueraDeVentana sino={<EnviarNotificacion sinBoton />}><AppHeader /></FueraDeVentana>
        <div className="flex min-h-0 flex-1">
          <FueraDeVentana><AppSidebar /></FueraDeVentana>
          {/* min-w-0: sin esto una tabla ancha (ej. Objetivos de contacto)
              agranda el inset más allá de la pantalla en vez de scrollear. */}
          <SidebarInset className="min-w-0">
            {/* [scrollbar-gutter:stable]: el lugar de la barra de scroll queda
              reservado aunque el contenido no scrollee, así el ancho no salta
              al pasar de una pantalla corta a una larga. h-dvh (arriba): alto
              real del viewport en mobile, sin el salto de h-screen cuando
              aparece o se va la barra del navegador. */}
            <main className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-none [scrollbar-gutter:stable] px-4 pb-4 sm:gap-6 sm:px-6 sm:pb-6">
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
      </InteraccionProvider>
      </AvisoCambiosProvider>
      </AtajosDeBotones>
    </CampaniasProvider>
  );
}
