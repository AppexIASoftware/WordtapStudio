import { AdminStudentsView } from "@/features/admin-students/views/students-view";

export default function StudentsPage() {
  return (
    <AdminStudentsView
      canConfigureSm2
      basePath="/admin/students"
    />
  );
}
