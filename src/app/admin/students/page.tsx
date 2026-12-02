import { Suspense } from "react";
import { AdminStudentsView } from "@/features/admin-students/views/students-view";

export default function StudentsPage() {
  return (
    <Suspense fallback={<div className="p-6 md:p-8 max-w-7xl mx-auto h-96 animate-pulse rounded-2xl bg-card" />}>
      <AdminStudentsView
        canConfigureSm2
        canSendReinforce
        basePath="/admin/students"
      />
    </Suspense>
  );
}
