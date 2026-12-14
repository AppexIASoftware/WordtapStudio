import { TeacherReportsView } from "@/features/moderation/views/teacher-reports-view";

export const metadata = {
  title: "Reportes — Wordtap Studio",
  description: "Incidencias enviadas por tus alumnos sobre tus lecciones, juegos y aulas.",
};

export default function Page() {
  return <TeacherReportsView />;
}
