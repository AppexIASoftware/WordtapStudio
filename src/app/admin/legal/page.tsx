import { Suspense } from "react";
import { PageShellSkeleton } from "@/components/ui/page-skeleton";
import { LegalView } from "@/features/admin-legal/views/legal-view";

export default function AdminLegalPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <LegalView />
    </Suspense>
  );
}
