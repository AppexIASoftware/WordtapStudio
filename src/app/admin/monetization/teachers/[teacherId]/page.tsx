import { Suspense } from "react";
import { PageShellSkeleton } from "@/components/ui/page-skeleton";
import { TeacherFinanceDetailView } from "@/features/admin-monetization/views/teacher-finance-detail-view";

interface TeacherFinancePageProps {
  params: Promise<{ teacherId: string }>;
}

export default async function TeacherFinancePage({ params }: TeacherFinancePageProps) {
  const { teacherId } = await params;
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <TeacherFinanceDetailView teacherId={decodeURIComponent(teacherId)} />
    </Suspense>
  );
}
