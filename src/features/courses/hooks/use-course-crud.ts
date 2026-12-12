"use client";

import { Dispatch, SetStateAction } from "react";
import { Course, Lesson } from "@/features/courses/types";
import {
  updateCourseApi,
  deleteCourseApi,
  updateLessonApi,
  deleteLessonApi,
  createLessonApi,
  ApiCourse,
} from "@/services/api";

interface UseCourseCrudProps {
  currentCourseId: string;
  currentLessonId: string;
  courses: Record<string, Course>;
  setCourses: Dispatch<SetStateAction<Record<string, Course>>>;
  setCurrentCourseId: Dispatch<SetStateAction<string>>;
  syncSelectedLesson: (lesson: Lesson | null) => void;
  triggerToast: (msg: string) => void;
  userName?: string;
}

export function useCourseCrud({
  currentCourseId,
  currentLessonId,
  courses,
  setCourses,
  setCurrentCourseId,
  syncSelectedLesson,
  triggerToast,
  userName,
}: UseCourseCrudProps) {
  const handleEditCourse = async (updated: {
    title: string;
    description?: string;
    level: string;
    categoryId?: string | null;
    price: number;
    tier?: "free" | "course" | "subscription";
    sourceLang?: string;
    targetLang?: string;
    sortOrder?: number;
  }) => {
    const currentCourse = courses[currentCourseId];
    const finalTier =
      updated.tier ||
      (currentCourse?.tier === "subscription"
        ? "subscription"
        : updated.price > 0
        ? "course"
        : "free");
    const priceCents = finalTier === "subscription" ? 0 : Math.round(updated.price * 100);

    const res = await updateCourseApi(currentCourseId, {
      title: updated.title,
      description: updated.description,
      level: updated.level,
      category_id: updated.categoryId,
      access_tier: finalTier,
      price_cents: priceCents,
      source_lang: updated.sourceLang,
      target_lang: updated.targetLang,
      sort_order: updated.sortOrder,
    });
    if (res.error || !res.data)
      throw new Error(res.error || "La API no confirmó la actualización del curso");
    setCourses((prev) => ({
      ...prev,
      [currentCourseId]: {
        ...prev[currentCourseId],
        title: res.data!.title,
        description: res.data!.description,
        level: res.data!.level,
        categoryId: res.data!.category_id,
        categoryName: res.data!.category?.name ??
          (res.data!.category_id && res.data!.category_id === prev[currentCourseId]?.categoryId
            ? prev[currentCourseId].categoryName
            : undefined),
        sourceLang: res.data!.source_lang,
        targetLang: res.data!.target_lang,
        price: (res.data!.price_cents ?? 0) / 100,
        tier:
          res.data!.access_tier === "subscription"
            ? "subscription"
            : res.data!.access_tier === "course"
            ? "course"
            : "free",
        status: res.data!.status,
        hasPendingDraft:
          Boolean(res.data!.has_pending_draft) || prev[currentCourseId]?.hasPendingDraft,
        sortOrder: res.data!.sort_order,
      },
    }));
    triggerToast(
      res.data?.status === "in_review"
        ? "Curso actualizado y enviado a revisión"
        : "Curso actualizado con éxito"
    );
  };

  const handleDeleteCourse = async () => {
    const res = await deleteCourseApi(currentCourseId);
    if (res.error || !res.data)
      throw new Error(res.error || "La API no confirmó la eliminación del curso");

    const nextCourses = { ...courses };
    delete nextCourses[currentCourseId];
    setCourses(nextCourses);

    const remainingKeys = Object.keys(nextCourses);
    const nextId = remainingKeys[0] || "";
    setCurrentCourseId(nextId);
    const nextLesson = nextCourses[nextId]?.lessons[0] || null;
    syncSelectedLesson(nextLesson);
    triggerToast("Curso eliminado correctamente");
  };

  const handleSaveLesson = async (
    lessonId: string,
    title: string,
    subtitle: string,
    duration: string
  ) => {
    const minutes = parseInt(duration.replace(/\D/g, ""), 10) || 15;
    const res = await updateLessonApi(lessonId, {
      title,
      description: subtitle,
      estimated_minutes: minutes,
    });
    if (res.error || !res.data)
      throw new Error(res.error || "La API no confirmó la actualización de la lección");
    setCourses((prev) => ({
      ...prev,
      [currentCourseId]: {
        ...prev[currentCourseId],
        hasPendingDraft:
          prev[currentCourseId]?.status === "published"
            ? true
            : prev[currentCourseId]?.hasPendingDraft,
        lessons: prev[currentCourseId].lessons.map((lesson) =>
          lesson.id === lessonId
            ? {
                ...lesson,
                title: res.data!.title,
                subtitle: res.data!.description || "",
                duration: `${res.data!.estimated_minutes || minutes} min`,
              }
            : lesson
        ),
      },
    }));
    triggerToast("Lección actualizada con éxito");
  };

  const handleDeleteLesson = async (lessonId: string) => {
    const course = courses[currentCourseId];
    if (!course) return;
    if (course.lessons.length <= 1) {
      throw new Error("El curso debe conservar al menos una lección.");
    }

    const res = await deleteLessonApi(lessonId);
    if (res.error || !res.data)
      throw new Error(res.error || "La API no confirmó la eliminación de la lección");

    const remainingLessons = course.lessons.filter((l) => l.id !== lessonId);
    setCourses((prev) => ({
      ...prev,
      [currentCourseId]: {
        ...course,
        hasPendingDraft: course.status === "published" ? true : course.hasPendingDraft,
        lessons: remainingLessons,
      },
    }));

    if (currentLessonId === lessonId) {
      syncSelectedLesson(remainingLessons[0] || null);
    }
    triggerToast("Lección eliminada correctamente");
  };

  const handleLessonCreated = (newLesson: Lesson) => {
    setCourses((prev) => {
      const updated = { ...prev };
      const course = { ...updated[currentCourseId] };
      if (!course) return prev;
      if (course.status === "published") course.hasPendingDraft = true;
      course.lessons = [...course.lessons, newLesson];
      updated[currentCourseId] = course;
      return updated;
    });
    syncSelectedLesson(newLesson);
    triggerToast(`¡Lección "${newLesson.title}" creada con éxito!`);
  };

  const handleSavePrice = async (
    newPrice: number,
    tier?: "free" | "course" | "subscription"
  ) => {
    const finalTier = tier || (newPrice > 0 ? "course" : "free");
    const priceCents = finalTier === "subscription" ? 0 : Math.round(newPrice * 100);

    const res = await updateCourseApi(currentCourseId, {
      access_tier: finalTier,
      price_cents: priceCents,
    });
    if (res.error || !res.data)
      throw new Error(res.error || "La API no confirmó el cambio de precio");
    setCourses((prev) => ({
      ...prev,
      [currentCourseId]: {
        ...prev[currentCourseId],
        hasPendingDraft:
          Boolean(res.data!.has_pending_draft) ||
          (prev[currentCourseId]?.status === "published"
            ? true
            : prev[currentCourseId]?.hasPendingDraft),
        price: finalTier === "subscription" ? 0 : newPrice,
        tier: finalTier,
      },
    }));
    triggerToast(
      finalTier === "subscription"
        ? "Curso incluido en Suscripción Pro Mensual"
        : `Precio actualizado a S/ ${newPrice.toFixed(2)} PEN`
    );
  };

  const handleCourseCreated = async (newApiCourse: ApiCourse) => {
    // 1. Placeholder reactivo inmediato para feedback instantáneo (0 ms en UI)
    const isSubscription = newApiCourse.access_tier === "subscription";
    const placeholderLesson: Lesson = {
      id: `lesson-pending-${Date.now()}`,
      title: "1. Lección Inicial",
      subtitle: "Introducción al curso",
      duration: "10 min",
      tier: isSubscription
        ? "PRO"
        : newApiCourse.price_cents && newApiCourse.price_cents > 0
        ? "PAID"
        : "FREE",
      isPublished: false,
      intro: "Bienvenido a este curso interactivo.",
      sectionTitle: "Vocabulario esencial",
      items: [],
    };

    const createdCourse: Course = {
      id: newApiCourse.id,
      title: newApiCourse.title,
      level: newApiCourse.level,
      categoryId: newApiCourse.category_id,
      categoryName: newApiCourse.category?.name,
      tier: isSubscription
        ? "subscription"
        : newApiCourse.access_tier === "course"
        ? "course"
        : "free",
      price: isSubscription
        ? 0
        : typeof newApiCourse.price_cents === "number"
        ? newApiCourse.price_cents / 100
        : 0,
      currency: "PEN",
      author: newApiCourse.author?.name || userName || "Wordtap",
      ownerType: newApiCourse.owner_type || "platform",
      status: newApiCourse.status || "draft",
      lessons: [placeholderLesson],
    };

    // Actualización inmediata sin congelar el editor
    setCourses((prev) => ({ [newApiCourse.id]: createdCourse, ...prev }));
    setCurrentCourseId(newApiCourse.id);
    syncSelectedLesson(placeholderLesson);
    triggerToast(`¡Curso "${newApiCourse.title}" creado con éxito!`);

    // 2. Persistencia en segundo plano de la lección inicial
    createLessonApi(newApiCourse.id, {
      title: "1. Lección Inicial",
      description: "Introducción al curso",
      sort_order: 1,
    })
      .then(async (lessonRes) => {
        if (lessonRes.data) {
          const persistedLesson: Lesson = {
            ...placeholderLesson,
            id: lessonRes.data.id,
            items: [],
          };

          setCourses((prev) => ({
            ...prev,
            [newApiCourse.id]: {
              ...prev[newApiCourse.id],
              lessons: [persistedLesson],
            },
          }));

          syncSelectedLesson(persistedLesson);
        }
      })
      .catch(() => {});
  };

  return {
    handleCourseCreated,
    handleEditCourse,
    handleDeleteCourse,
    handleSaveLesson,
    handleDeleteLesson,
    handleLessonCreated,
    handleSavePrice,
  };
}
