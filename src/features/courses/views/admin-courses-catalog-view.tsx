"use client";

import { useState } from "react";
import { useAdminCatalog } from "../hooks/use-admin-catalog";
import { CatalogHeader } from "../components/catalog/catalog-header";
import { CatalogTabs } from "../components/catalog/catalog-tabs";
import { CoursesTable } from "../components/catalog/courses-table";
import { CourseOrderList } from "../components/catalog/order-list";
import { NewCourseModal } from "../components/new-course-modal";
import { EditCourseModal } from "../components/edit-course-modal";
import { PricingModal } from "../components/builder/pricing-modal";
import { ToastNotification } from "@/components/ui/toast-notification";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";

interface AdminCoursesCatalogViewProps {
  basePath?: string;
}

export function AdminCoursesCatalogView({ basePath = "/admin/courses" }: AdminCoursesCatalogViewProps = {}) {
  const catalog = useAdminCatalog(basePath);
  const [catalogMode, setCatalogMode] = useState<"grid" | "order">("grid");
  const editing = catalog.editingDetailsCourse;
  const pendingPublish = catalog.pendingPublishCourse;
  const isPendingPublished = pendingPublish?.status === "published";

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-canvas p-4 sm:p-6 lg:p-8 space-y-6">
      <ToastNotification message={catalog.toastMessage} variant="emerald" />
      <CatalogHeader
        totalCourses={catalog.courses.length}
        publishedCount={catalog.publishedCount}
        platformPublishedCount={catalog.platformPublishedCount}
        teacherPublishedCount={catalog.teacherPublishedCount}
        proCount={catalog.proCount}
        freeCount={catalog.freeCount}
        teacherCount={catalog.teacherCourses.length}
        tabTotal={catalog.currentTabCourses.length}
        tabPublishedCount={catalog.tabPublishedCount}
        tabDraftCount={catalog.tabDraftCount}
        tabInReviewCount={catalog.tabInReviewCount}
        searchQuery={catalog.searchQuery}
        onSearchChange={catalog.setSearchQuery}
        selectedLevel={catalog.selectedLevel}
        onLevelChange={catalog.setSelectedLevel}
        selectedStatus={catalog.selectedStatus}
        onStatusChange={catalog.setSelectedStatus}
        onOpenNewCourseModal={() => catalog.setShowNewCourseModal(true)}
      />
      <CatalogTabs
        activeTab={catalog.activeTab}
        onChangeTab={catalog.setActiveTab}
        platformCount={catalog.platformCourses.length}
        teacherCount={catalog.teacherCourses.length}
      />
      {catalog.activeTab === "platform" && (
        <div className="flex items-center gap-2" role="group" aria-label="Vista del catálogo de plataforma">
          <button
            type="button"
            aria-pressed={catalogMode === "grid"}
            onClick={() => setCatalogMode("grid")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${catalogMode === "grid" ? "bg-emerald-brand text-canvas" : "border border-border-default text-slate-muted hover:text-white"}`}
          >
            Catálogo
          </button>
          <button
            type="button"
            aria-pressed={catalogMode === "order"}
            onClick={() => setCatalogMode("order")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${catalogMode === "order" ? "bg-emerald-brand text-canvas" : "border border-border-default text-slate-muted hover:text-white"}`}
          >
            Ordenar en la app
          </button>
        </div>
      )}
      {catalogMode === "order" && catalog.activeTab === "platform" ? (
        <CourseOrderList
          courses={catalog.platformCourses.filter((c) => c.status === "published")}
          onSave={catalog.handleReorderCourses}
          onSaved={() => setCatalogMode("grid")}
          onCancel={() => setCatalogMode("grid")}
        />
      ) : (
        <CoursesTable
        activeTab={catalog.activeTab}
        selectedStatus={catalog.selectedStatus}
        selectedLevel={catalog.selectedLevel}
        searchQuery={catalog.searchQuery}
        otherTabPublishedCount={catalog.otherTabPublishedCount}
        isLoading={catalog.isLoading}
        totalCourses={catalog.courses.length}
        courses={catalog.filteredCourses}
        orderPositionById={catalog.catalogOrderById}
        returnUrl={catalog.currentCatalogUrl}
        editorHref={(course) =>
          catalog.currentCatalogUrl
            ? `${basePath}/${course.id}?from=${encodeURIComponent(catalog.currentCatalogUrl)}`
            : `${basePath}/${course.id}`
        }
        onChangeTab={catalog.setActiveTab}
        onCreate={() => catalog.setShowNewCourseModal(true)}
        onEditDetails={catalog.setEditingDetailsCourse}
        onEditPricing={catalog.setEditingPricingCourse}
          onTogglePublish={catalog.handleTogglePublish}
        />
      )}
      <NewCourseModal
        isOpen={catalog.showNewCourseModal}
        isAdmin={true}
        canCreateCategory
        onClose={() => catalog.setShowNewCourseModal(false)}
        onCreated={catalog.handleCourseCreated}
      />
      {catalog.selectedCourseForModal && (
        <PricingModal
          isOpen={true}
          course={catalog.selectedCourseForModal}
          isAdmin={true}
          onClose={() => catalog.setEditingPricingCourse(null)}
          onSavePrice={catalog.handleSavePrice}
        />
      )}
      {editing && (
        <EditCourseModal
          isOpen={true}
          course={{
            id: editing.id,
            title: editing.title,
            description: editing.description,
            level: editing.level,
            categoryId: editing.category_id,
            sourceLang: editing.source_lang,
            targetLang: editing.target_lang,
            tier: editing.access_tier === "subscription" ? "subscription" : editing.access_tier === "course" ? "course" : "free",
            price: (editing.price_cents ?? 0) / 100,
            sortOrder: editing.sort_order,
            currency: "PEN",
            author: editing.author?.name || "Wordtap Core",
            lessons: [],
          }}
          isAdmin={true}
          canCreateCategory
          occupiedOrders={catalog.platformCourses.map((c) => ({
            courseId: c.id,
            title: c.title,
            sortOrder: c.sort_order,
            accessTier: c.access_tier,
          }))}
          onClose={() => catalog.setEditingDetailsCourse(null)}
          onSave={catalog.handleSaveCourseDetails}
          onDelete={catalog.handleDeleteCourse}
        />
      )}
      <ConfirmActionModal
        isOpen={!!pendingPublish}
        title={isPendingPublished ? "Mover curso a borrador" : "Publicar curso"}
        entityLabel={pendingPublish?.title}
        description={
          isPendingPublished
            ? "El curso dejará de estar visible en la app móvil y volverá a estado de borrador."
            : "El curso se publicará y quedará visible de inmediato en el catálogo de la app móvil."
        }
        confirmLabel={isPendingPublished ? "Mover a borrador" : "Publicar curso"}
        submittingLabel="Actualizando..."
        variant={
          isPendingPublished
            ? CONFIRM_ACTION_VARIANT.WARNING
            : CONFIRM_ACTION_VARIANT.SUCCESS
        }
        isSubmitting={catalog.isTogglingPublish}
        errorMsg={catalog.publishError}
        onClose={catalog.handleCancelTogglePublish}
        onConfirm={catalog.handleConfirmTogglePublish}
      />
    </div>
  );
}
