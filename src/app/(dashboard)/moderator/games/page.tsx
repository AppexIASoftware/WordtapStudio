import { Suspense } from "react";
import { Metadata } from "next";
import { PageShellSkeleton } from "@/components/ui/page-skeleton";
import { AdminGamificationView } from "@/features/games/views/admin-gamification-view";

export const metadata: Metadata = {
  title: "Minijuegos Globales — Wordtap Studio",
  description: "Gestión de juegos globales de la plataforma según el permiso de minijuegos del rol.",
};

export default function ModeratorGamesPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      {/* AdminGamificationView no trae padding propio (en /admin lo aporta el layout); el shell del moderador no, así que se aplica acá el mismo respiro. */}
      <div className="p-6 md:p-8">
        <AdminGamificationView />
      </div>
    </Suspense>
  );
}
