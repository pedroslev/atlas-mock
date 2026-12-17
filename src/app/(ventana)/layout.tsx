import { AvisoCambiosProvider } from "@/components/layout/aviso-cambios";
import { InteraccionProvider } from "@/components/reporteria/interaccion-vista";
import { CampaniasProvider } from "@/lib/campanias-store";

// Una pantalla de Olimpo abierta sola en otra pestaña: sin la barra de arriba ni el menú.
export default function VentanaLayout({ children }: { children: React.ReactNode }) {
  return (
    <CampaniasProvider>
      <AvisoCambiosProvider>
        <InteraccionProvider>
          <main className="flex h-dvh flex-col gap-4 overflow-y-auto overscroll-none [scrollbar-gutter:stable] px-4 pb-4 sm:gap-6 sm:px-6 sm:pb-6">{children}</main>
        </InteraccionProvider>
      </AvisoCambiosProvider>
    </CampaniasProvider>
  );
}
