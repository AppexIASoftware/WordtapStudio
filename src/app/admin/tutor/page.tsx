import { Suspense } from "react";
import { PageShellSkeleton } from "@/components/ui/page-skeleton";
import { TutorView } from "@/features/admin-tutor/views/tutor-view";

export default function AdminTutorPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <TutorView />
    </Suspense>
  );
}
