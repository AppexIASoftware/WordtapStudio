"use client";

import { useEffect, useMemo, useState } from "react";
import { getLessonGamesApi, LessonGameDTO } from "@/services/api";
import { lessonGamesMemoryCache } from "../components/builder/journey/journey-generator";
import type { Course } from "../types";

/**
 * Carga los minijuegos vinculados de todas las lecciones del curso.
 * Cachea en memoria por lección (la misma caché que mantiene la pestaña de
 * juegos) y revalida solo las lecciones faltantes. Usado por la ruta del
 * estudiante (Journey) y por el checklist previo a enviar a revisión.
 */
export function useCourseLessonGames(course: Course) {
  const lessonIdsKey = useMemo(
    () => (course.lessons || []).map((l) => l.id).join(","),
    [course.lessons],
  );

  // Inicialización síncrona desde caché en memoria para respuesta instantánea (0ms)
  const [gamesByLesson, setGamesByLesson] = useState<Record<string, LessonGameDTO[]>>(() => {
    const initial: Record<string, LessonGameDTO[]> = {};
    (course.lessons || []).forEach((l) => {
      if (lessonGamesMemoryCache.has(l.id)) {
        initial[l.id] = lessonGamesMemoryCache.get(l.id)!;
      }
    });
    return initial;
  });
  const [isLoadingGames, setIsLoadingGames] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const lessons = course.lessons || [];

    (async () => {
      if (lessons.length === 0) {
        if (isMounted) {
          setGamesByLesson({});
          setIsLoadingGames(false);
        }
        return;
      }

      const missing = lessons.filter((l) => !lessonGamesMemoryCache.has(l.id));
      if (missing.length === 0) {
        const cachedMap: Record<string, LessonGameDTO[]> = {};
        lessons.forEach((l) => {
          cachedMap[l.id] = lessonGamesMemoryCache.get(l.id) || [];
        });
        if (isMounted) {
          setGamesByLesson(cachedMap);
          setIsLoadingGames(false);
        }
        return;
      }

      if (isMounted) setIsLoadingGames(true);
      timeout = setTimeout(() => {
        if (isMounted) setIsLoadingGames(false);
      }, 2500);

      const results = await Promise.all(
        lessons.map(async (lesson) => {
          if (lessonGamesMemoryCache.has(lesson.id)) {
            return { lessonId: lesson.id, games: lessonGamesMemoryCache.get(lesson.id)! };
          }
          try {
            const res = await getLessonGamesApi(lesson.id);
            const games = res.data || [];
            lessonGamesMemoryCache.set(lesson.id, games);
            return { lessonId: lesson.id, games };
          } catch {
            lessonGamesMemoryCache.set(lesson.id, []);
            return { lessonId: lesson.id, games: [] };
          }
        }),
      );
      clearTimeout(timeout);
      if (!isMounted) return;
      const map: Record<string, LessonGameDTO[]> = {};
      results.forEach((r) => {
        map[r.lessonId] = r.games;
      });
      setGamesByLesson(map);
      setIsLoadingGames(false);
    })();

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [course.id, lessonIdsKey]);

  return { gamesByLesson, isLoadingGames };
}
