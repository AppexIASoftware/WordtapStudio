"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GlobalReinforceView } from "@/features/admin-students/views/global-reinforce-view";

function AdminReinforceContent() {
  const searchParams = useSearchParams();
  const initialCourseId = searchParams.get("courseId") || "";
  const initialLevel = searchParams.get("level") || "";
  const rawMinFail = searchParams.get("minFail");
  const parsedMinFail = rawMinFail !== null ? Number(rawMinFail) : undefined;
  const initialMinFail =
    typeof parsedMinFail === "number" && Number.isFinite(parsedMinFail)
      ? parsedMinFail
      : undefined;

  return (
    <GlobalReinforceView
      backHref="/admin/students?tab=diagnostics"
      initialCourseId={initialCourseId}
      initialLevel={initialLevel}
      initialMinFail={initialMinFail}
    />
  );
}

export default function AdminGlobalReinforcePage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-6 h-96 animate-pulse rounded-2xl bg-card" />}>
      <AdminReinforceContent />
    </Suspense>
  );
}
