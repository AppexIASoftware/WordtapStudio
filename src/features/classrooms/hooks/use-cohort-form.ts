"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Classroom, COHORT_TAB, CohortTab } from "@/features/classrooms/types";
import { Course } from "@/features/courses/types";
import { getTeacherCoursesApi } from "@/services/api/courses";
import { mapApiLessonToLesson } from "@/features/courses/utils/course-mapper";
import { useTeacherGames } from "@/features/games/hooks/use-teacher-games";

interface UseCohortFormProps {
  initialClassroom?: Classroom | null;
  initialMode?: "create" | "view";
}

export function useCohortForm({
  initialClassroom,
  initialMode = "create",
}: UseCohortFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const isExisting = Boolean(initialClassroom);
  const [isEditing, setIsEditing] = useState<boolean>(initialMode !== "view");
  const [name, setName] = useState(initialClassroom?.name || "");
  const [level, setLevel] = useState(initialClassroom?.level || "B1 Intermediate");
  const [description, setDescription] = useState("");
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>(() => {
    if (initialClassroom?.assignedCourses && initialClassroom.assignedCourses.length > 0) {
      return initialClassroom.assignedCourses;
    }
    return initialClassroom?.courseId ? [initialClassroom.courseId] : [];
  });
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>([]);
  const [selectedGameTypes, setSelectedGameTypes] = useState<string[]>(() => {
    if (initialClassroom?.activeGames && initialClassroom.activeGames.length > 0) {
      return initialClassroom.activeGames;
    }
    return [
      "match",
      "memory",
      "listening",
      "multiple_choice",
      "speed_translation",
      "word_scramble",
    ];
  });
  const [weeklyGoal, setWeeklyGoal] = useState(initialClassroom?.weeklyGoalWords || 50);
  const [autoReinforceEnabled, setAutoReinforceEnabled] = useState(
    Boolean(initialClassroom?.autoReinforce?.enabled)
  );
  const [autoReinforceMinFail, setAutoReinforceMinFail] = useState(
    initialClassroom?.autoReinforce?.minFail ?? 40
  );
  const [autoReinforceCooldownH, setAutoReinforceCooldownH] = useState(
    initialClassroom?.autoReinforce?.cooldownHours ?? 48
  );
  const [autoReinforceGameKey, setAutoReinforceGameKey] = useState(
    initialClassroom?.autoReinforce?.gameKey || "match"
  );
  const resolveTab = (raw: string | null): CohortTab => {
    if (raw === COHORT_TAB.CURRICULUM) return COHORT_TAB.CURRICULUM;
    if (raw === COHORT_TAB.HISTORY) return COHORT_TAB.HISTORY;
    if (raw === COHORT_TAB.STUDENTS) return COHORT_TAB.STUDENTS;
    if (raw === COHORT_TAB.GAMES) return COHORT_TAB.GAMES;
    return COHORT_TAB.GENERAL;
  };
  const [activeTab, setActiveTab] = useState<CohortTab>(
    resolveTab(searchParams.get("tab"))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { customGames } = useTeacherGames();

  const classroomKey = `${initialClassroom?.id ?? ""}:${initialMode ?? ""}`;
  const [prevClassroomKey, setPrevClassroomKey] = useState(classroomKey);
  if (prevClassroomKey !== classroomKey) {
    setPrevClassroomKey(classroomKey);
    if (initialClassroom) {
      setName(initialClassroom.name || "");
      setLevel(initialClassroom.level || "B1 Intermediate");
      const assigned =
        initialClassroom.assignedCourses && initialClassroom.assignedCourses.length > 0
          ? initialClassroom.assignedCourses
          : initialClassroom.courseId
          ? [initialClassroom.courseId]
          : [];
      setSelectedCourseIds(assigned);
      if (initialClassroom.activeGames && initialClassroom.activeGames.length > 0) {
        setSelectedGameTypes(initialClassroom.activeGames);
      }
      setWeeklyGoal(initialClassroom.weeklyGoalWords || 50);
      setAutoReinforceEnabled(Boolean(initialClassroom.autoReinforce?.enabled));
      setAutoReinforceMinFail(initialClassroom.autoReinforce?.minFail ?? 40);
      setAutoReinforceCooldownH(initialClassroom.autoReinforce?.cooldownHours ?? 48);
      setAutoReinforceGameKey(initialClassroom.autoReinforce?.gameKey || "match");
      setIsEditing(initialMode !== "view");
    }
  }

  const tabFromUrl = searchParams.get("tab") || searchParams.get("step");
  const [prevTabFromUrl, setPrevTabFromUrl] = useState(tabFromUrl);
  if (prevTabFromUrl !== tabFromUrl) {
    setPrevTabFromUrl(tabFromUrl);
    if (tabFromUrl) {
      setActiveTab(resolveTab(tabFromUrl));
    }
  }

  const resetScroll = () => {
    if (typeof window === "undefined") return;
    const performReset = () => {
      const topEl = document.getElementById("cohort-workspace-top");
      if (topEl) {
        topEl.scrollIntoView({ behavior: "instant", block: "start" });
      }
      const mainEl = document.querySelector("main");
      if (mainEl) {
        mainEl.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    };

    performReset();
    requestAnimationFrame(performReset);
    setTimeout(performReset, 50);
  };

  const handleTabChange = (tab: CohortTab) => {
    setActiveTab(tab);
    resetScroll();
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    resetScroll();
  }, [activeTab]);

  useEffect(() => {
    async function loadCourses() {
      try {
        const res = await getTeacherCoursesApi();
        if (res.data && res.data.length > 0) {
          const mapped: Course[] = res.data.map((c) => ({
            id: c.id,
            title: c.title,
            level: c.level,
            tier: c.access_tier === "free" ? "free" : "course",
            price: (c.price_cents || 0) / 100,
            currency: "USD",
            author: c.author?.name || "Docente",
            status: c.status,
            isDemo: false,
            lessons: (c.lessons || []).filter((lesson) => lesson.status === "published").map((l) => mapApiLessonToLesson(l)),
          }));
          setAvailableCourses(mapped);
          if (!initialClassroom) {
            const firstPublished = mapped.find((course) => course.status === "published");
            setSelectedCourseIds(firstPublished ? [firstPublished.id] : []);
            setSelectedLessonIds(firstPublished?.lessons?.map((l) => l.id) || []);
          } else {
            const assigned =
              initialClassroom.assignedCourses && initialClassroom.assignedCourses.length > 0
                ? initialClassroom.assignedCourses
                : initialClassroom.courseId
                ? [initialClassroom.courseId]
                : [mapped[0].id];
            const assignedObjs = assigned.flatMap((id) => {
              const course = mapped.find((c) => c.id === id);
              return course ? [course] : [];
            });
            const allLessons = assignedObjs.flatMap((c) => c.lessons?.map((l) => l.id) || []);
            setSelectedLessonIds(initialClassroom.assignedLessons ?? allLessons);
          }
        } else {
          setAvailableCourses([]);
        }
      } catch {
        setAvailableCourses([]);
      }
    }
    loadCourses();
  }, [initialClassroom]);

  const toggleCourse = (id: string) => {
    if (!isEditing) return;
    const course = availableCourses.find((c) => c.id === id);
    if (course?.status !== "published" && !selectedCourseIds.includes(id)) return;
    const courseLessonIds = course?.lessons?.map((l) => l.id) || [];

    setSelectedCourseIds((prev) => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        setSelectedLessonIds((prevLessons) =>
          prevLessons.filter((lId) => !courseLessonIds.includes(lId))
        );
        return prev.filter((c) => c !== id);
      } else {
        setSelectedLessonIds((prevLessons) => [
          ...prevLessons,
          ...courseLessonIds.filter((lId) => !prevLessons.includes(lId)),
        ]);
        return [...prev, id];
      }
    });
  };

  // Per-classroom order: moves a selected course within selectedCourseIds.
  const reorderSelectedCourse = (courseId: string, toIndex: number) => {
    if (!isEditing) return;
    setSelectedCourseIds((prev) => {
      const fromIndex = prev.indexOf(courseId);
      if (fromIndex < 0 || fromIndex === toIndex) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) return prev;
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const toggleLesson = (lessonId: string, courseId: string) => {
    if (!isEditing) return;
    if (availableCourses.find((c) => c.id === courseId)?.status !== "published") return;
    if (!selectedCourseIds.includes(courseId)) {
      setSelectedCourseIds((prev) => [...prev, courseId]);
    }
    setSelectedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const toggleAllLessonsForCourse = (courseId: string) => {
    if (!isEditing) return;
    const course = availableCourses.find((c) => c.id === courseId);
    if (course?.status !== "published") return;
    const courseLessonIds = course?.lessons?.map((l) => l.id) || [];
    const allActive = courseLessonIds.every((id) => selectedLessonIds.includes(id));

    if (allActive) {
      setSelectedLessonIds((prev) => prev.filter((id) => !courseLessonIds.includes(id)));
    } else {
      setSelectedLessonIds((prev) => [
        ...prev,
        ...courseLessonIds.filter((id) => !prev.includes(id)),
      ]);
    }
  };

  const toggleGame = (type: string) => {
    if (!isEditing) return;
    setSelectedGameTypes((prev) =>
      prev.includes(type) ? prev.filter((g) => g !== type) : [...prev, type]
    );
  };

  const handleCancelEdit = () => {
    if (initialClassroom) {
      setName(initialClassroom.name);
      setLevel(initialClassroom.level);
      setWeeklyGoal(initialClassroom.weeklyGoalWords || 50);
      setAutoReinforceEnabled(Boolean(initialClassroom.autoReinforce?.enabled));
      setAutoReinforceMinFail(initialClassroom.autoReinforce?.minFail ?? 40);
      setAutoReinforceCooldownH(initialClassroom.autoReinforce?.cooldownHours ?? 48);
      setAutoReinforceGameKey(initialClassroom.autoReinforce?.gameKey || "match");
      const assigned =
        initialClassroom.assignedCourses && initialClassroom.assignedCourses.length > 0
          ? initialClassroom.assignedCourses
          : initialClassroom.courseId
          ? [initialClassroom.courseId]
          : [];
      setSelectedCourseIds(assigned);
      setSelectedLessonIds(initialClassroom.assignedLessons ?? availableCourses
        .filter((course) => assigned.includes(course.id))
        .flatMap((course) => course.lessons?.map((lesson) => lesson.id) || []));
      if (initialClassroom.activeGames) {
        setSelectedGameTypes(initialClassroom.activeGames);
      }
    }
    setIsEditing(false);
  };

  const levelPrefix = level.substring(0, 2).toUpperCase();
  const simulatedCode = initialClassroom?.code || `WT-${levelPrefix}-9420`;
  const primaryCourse =
    availableCourses.find((c) => c.id === selectedCourseIds[0]) || availableCourses[0];
  // Classroom order follows selectedCourseIds, not the catalog order.
  const selectedCoursesInOrder = selectedCourseIds.flatMap((id) => {
    const course = availableCourses.find((c) => c.id === id);
    return course ? [course] : [];
  });

  return {
    isExisting,
    isEditing,
    setIsEditing,
    name,
    setName,
    level,
    setLevel,
    description,
    setDescription,
    availableCourses,
    selectedCourseIds,
    selectedLessonIds,
    selectedGameTypes,
    customGames,
    weeklyGoal,
    setWeeklyGoal,
    autoReinforceEnabled,
    setAutoReinforceEnabled,
    autoReinforceMinFail,
    setAutoReinforceMinFail,
    autoReinforceCooldownH,
    setAutoReinforceCooldownH,
    autoReinforceGameKey,
    setAutoReinforceGameKey,
    activeTab,
    isSubmitting,
    setIsSubmitting,
    toggleCourse,
    reorderSelectedCourse,
    toggleLesson,
    toggleAllLessonsForCourse,
    toggleGame,
    handleCancelEdit,
    handleTabChange,
    levelPrefix,
    simulatedCode,
    primaryCourse,
    selectedCoursesInOrder,
  };
}
