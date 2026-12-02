import { Suspense } from "react";
import { Metadata } from "next";
import { StudentsAccessGate } from "@/features/admin-students/views/students-access-gate";

export const metadata: Metadata = {
  title: "Alumnos — Wordtap Studio",
  description: "Supervisión del directorio de estudiantes según permisos configurados.",
};

export default function ModeratorStudentsPage() {
  return (
    <Suspense fallback={<div className="p-6 md:p-8 max-w-7xl mx-auto h-96 animate-pulse rounded-2xl bg-card" />}>
      <StudentsAccessGate />
    </Suspense>
  );
}
