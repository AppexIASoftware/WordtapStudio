import { Suspense } from "react";
import { PageShellSkeleton } from "@/components/ui/page-skeleton";
import { TeacherMonetizationView } from "@/features/admin-monetization/views/teacher-monetization-view";

export default function TeacherMonetizationPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <TeacherMonetizationView />
    </Suspense>
  );
}
