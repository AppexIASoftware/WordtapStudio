"use client";

import { use } from "react";
import {
  getTeacherStudentDetailApi,
  getTeacherStudentVocabularyApi,
  reinforceTeacherStudentApi,
} from "@/services/api";
import { StudentFullView } from "@/features/admin-students/views/student-full-view";

export default function TeacherStudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = use(params);
  return (
    <StudentFullView
      studentId={studentId}
      basePath="/teacher/students"
      canManageStatus={false}
      canSendReinforce
      showDeviceCounters={false}
      showClassrooms
      fetchDetail={getTeacherStudentDetailApi}
      fetchVocabulary={getTeacherStudentVocabularyApi}
      sendReinforce={reinforceTeacherStudentApi}
    />
  );
}
