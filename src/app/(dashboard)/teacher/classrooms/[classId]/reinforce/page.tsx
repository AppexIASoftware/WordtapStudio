"use client";

import { use } from "react";
import { useSearchParams } from "next/navigation";
import { ClassroomReinforceView } from "@/features/classrooms/views/classroom-reinforce-view";

export default function TeacherClassroomReinforcePage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = use(params);
  const searchParams = useSearchParams();
  const initialCourseId = searchParams.get("courseId") || "";
  const rawMinFail = searchParams.get("minFail");
  const parsedMinFail = rawMinFail !== null ? Number(rawMinFail) : undefined;
  const initialMinFail =
    typeof parsedMinFail === "number" && Number.isFinite(parsedMinFail)
      ? parsedMinFail
      : undefined;

  return (
    <ClassroomReinforceView
      classroomId={classId}
      initialCourseId={initialCourseId}
      initialMinFail={initialMinFail}
    />
  );
}
