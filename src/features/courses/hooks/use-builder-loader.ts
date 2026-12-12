"use client";

import { useState, useEffect, useCallback, useRef, Dispatch, SetStateAction } from "react";
import { Course, Lesson } from "@/features/courses/types";
import {
  getTeacherCoursesApi,
  getAdminCoursesApi,
  getTeacherCourseReviewsApi,
  getAdminCourseReviewsApi,
  getCourseLessonsApi,
} from "@/services/api";
import { mapApiLessonToLesson } from "../utils/course-mapper";
import { COURSES_DATA } from "../data/mock-courses";

interface UseBuilderLoaderProps {
  initialCourseId?: string;
  userName?: string;
  scope?: "teacher" | "admin";
  syncSelectedLesson: (lesson: Lesson | null, requestedStepId?: string) => void;
  triggerToast: (msg: string) => void;
}

/** Hook que gestiona la carga de cursos, sincronizacion de resenas y seleccion de curso activo. */
export function useBuilderLoader({
  initialCourseId,
  userName,
  scope = "teacher",
  syncSelectedLesson,
  triggerToast,
}: UseBuilderLoaderProps) {
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [currentCourseId, setCurrentCourseId] = useState(initialCourseId || "");
  const selectedCourseRef = useRef(initialCourseId || "");
  const appliedInitialCourseRef = useRef(initialCourseId);

  const loadCoursesData = useCallback(async () => {
    setIsLoading(true);
    try {
      const fetchCourses = scope === "admin" ? getAdminCoursesApi : getTeacherCoursesApi;
      const fetchReviews = scope === "admin" ? getAdminCourseReviewsApi : getTeacherCourseReviewsApi;
      const [res, reviewsRes] = await Promise.all([
        fetchCourses().catch(() => ({ data: null, error: "Network error" })),
        fetchReviews().catch(() => ({ data: null, error: "Network error" })),
      ]);

      if (res.data && res.data.length > 0) {
        const mapped: Record<string, Course> = {};
        for (const c of res.data) {
          const courseLessons: Lesson[] =
            c.lessons && c.lessons.length > 0
              ? c.lessons.map(mapApiLessonToLesson)
              : [];

          const apiRev = reviewsRes.data?.find((r) => r.course_id === c.id);

          const revStatus = apiRev?.status;
          const feedback = apiRev?.feedback_notes;
          const reviewer = apiRev?.reviewer_admin_id
            ? `Admin (${apiRev.reviewer_admin_id.slice(0, 6)})`
            : undefined;

          mapped[c.id] = {
            id: c.id,
            title: c.title,
            description: c.description,
            level: c.level,
            categoryId: c.category_id,
            categoryName: c.category?.name,
            sourceLang: c.source_lang,
            targetLang: c.target_lang,
            tier:
              c.status === "draft"
                ? "draft"
                : c.access_tier === "subscription"
                ? "subscription"
                : c.access_tier === "course"
                ? "course"
                : "free",
            price:
              c.access_tier === "subscription"
                ? 0
                : typeof c.price_cents === "number"
                ? c.price_cents / 100
                : 20.00,
            currency: "PEN",
            author: c.author?.name || userName || "Prof. Mateo Silva",
            status: c.status,
            sortOrder: c.sort_order,
            ownerType: c.owner_type,
            reviewStatus:
              (revStatus as Course["reviewStatus"]) || (c.status === "in_review" ? "pending" : undefined),
            hasPendingDraft: Boolean(c.has_pending_draft),
            feedbackNotes: feedback || undefined,
            reviewerName: reviewer || undefined,
            lessons: courseLessons,
          };
        }

        setCourses(mapped);

        const urlParams =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search)
            : null;
        const reqId = initialCourseId || urlParams?.get("courseId");
        const defaultCourseId =
          scope === "admin"
            ? res.data.find((c) => c.owner_type === "platform")?.id ?? res.data[0].id
            : res.data[0].id;
        const nextId =
          selectedCourseRef.current && mapped[selectedCourseRef.current]
            ? selectedCourseRef.current
            : reqId && mapped[reqId]
            ? reqId
            : defaultCourseId;

        setCurrentCourseId(nextId);
        selectedCourseRef.current = nextId;

        const activeLessons = mapped[nextId]?.lessons ?? [];
        const reqLesson = activeLessons.find(
          (lesson) => lesson.id === urlParams?.get("lessonId")
        );
        syncSelectedLesson(
          reqLesson || activeLessons[0] || null,
          urlParams?.get("stepId") ?? undefined
        );
      } else {
        const fallback: Record<string, Course> = {};
        for (const [key, val] of Object.entries(COURSES_DATA)) {
          fallback[key] = {
            ...val,
            reviewStatus: val.status === "in_review" ? "pending" : undefined,
          };
        }
        setCourses(fallback);

        const urlParams =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search)
            : null;
        const reqId = initialCourseId || urlParams?.get("courseId");
        const nextId =
          selectedCourseRef.current && fallback[selectedCourseRef.current]
            ? selectedCourseRef.current
            : reqId && fallback[reqId]
            ? reqId
            : Object.keys(fallback)[0] || "";

        setCurrentCourseId(nextId);
        selectedCourseRef.current = nextId;

        const activeLessons = fallback[nextId]?.lessons ?? [];
        const reqLesson = activeLessons.find(
          (lesson) => lesson.id === urlParams?.get("lessonId")
        );
        syncSelectedLesson(
          reqLesson || activeLessons[0] || null,
          urlParams?.get("stepId") ?? undefined
        );
      }
    } catch (err) {
      console.error("Error loading courses data:", err);
      setCourses(COURSES_DATA);
    } finally {
      setIsLoading(false);
    }
  }, [userName, initialCourseId, scope, syncSelectedLesson]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!active) return;
      await loadCoursesData();
    })();
    return () => {
      active = false;
    };
  }, [loadCoursesData]);

  const handleSelectCourse = (id: string) => {
    selectedCourseRef.current = id;
    setCurrentCourseId(id);
    const target = courses[id];
    if (target) {
      if ((!target.lessons || target.lessons.length === 0) && id) {
        getCourseLessonsApi(id).then((lessonsRes) => {
          if (lessonsRes.data && lessonsRes.data.length > 0) {
            const loadedLessons = lessonsRes.data.map(mapApiLessonToLesson);
            setCourses((prev) => ({
              ...prev,
              [id]: { ...prev[id], lessons: loadedLessons },
            }));
            if (selectedCourseRef.current === id) {
              syncSelectedLesson(loadedLessons[0] || null);
            }
          }
        });
      }
      syncSelectedLesson(target.lessons?.[0] || null);
      triggerToast(`Curso activo: ${target.title}`);
    }
  };

  useEffect(() => {
    if (initialCourseId && courses[initialCourseId] && initialCourseId !== appliedInitialCourseRef.current) {
      appliedInitialCourseRef.current = initialCourseId;
      handleSelectCourse(initialCourseId);
    }
  }, [initialCourseId, courses, currentCourseId]);

  return {
    courses,
    setCourses,
    isLoading,
    setIsLoading,
    currentCourseId,
    setCurrentCourseId,
    handleSelectCourse,
    loadCoursesData,
  };
}
