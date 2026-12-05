import { Metadata } from "next";
import { AdminDashboard } from "@/features/dashboard/components/admin-dashboard";

export const metadata: Metadata = {
  title: "Consola de Calidad & Moderación — Wordtap Studio",
  description: "Vista de solo lectura del ecosistema Wordtap para moderación.",
};

export default function ModeratorDashboardPage() {
  return (
    <div className="p-6 md:p-8 w-full">
      <AdminDashboard readOnly />
    </div>
  );
}
