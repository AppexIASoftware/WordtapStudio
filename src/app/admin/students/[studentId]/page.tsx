import { StudentFullView } from "@/features/admin-students/views/student-full-view";

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  return (
    <StudentFullView
      studentId={studentId}
      basePath="/admin/students"
      canManageStatus
      canSendReinforce
    />
  );
}
