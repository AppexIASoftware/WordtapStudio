"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/auth-context";

interface TeacherProfileDraft {
  key: string;
  specialty: string;
  bio: string;
}

/**
 * Borrador de especialidad y biografía docente. Los setters guardan el valor
 * junto a una clave de origen (alcance + valores base): si el usuario cambia
 * o cambia el alcance, el borrador deja de aplicar y mandan los datos base.
 */
export function useTeacherProfileDraft(scopeKey: string) {
  const { user } = useAuth();
  const baseSpecialty = user.specialty ?? "";
  const baseBio = user.bio ?? "";
  const sourceKey = `${scopeKey}\0${baseSpecialty}\0${baseBio}`;
  const [draft, setDraft] = useState<TeacherProfileDraft | null>(null);

  const specialty = draft?.key === sourceKey ? draft.specialty : baseSpecialty;
  const bio = draft?.key === sourceKey ? draft.bio : baseBio;
  const setSpecialty = (val: string) => setDraft({ key: sourceKey, specialty: val, bio });
  const setBio = (val: string) => setDraft({ key: sourceKey, specialty, bio: val });

  const trimmedSpecialty = specialty.trim();
  const trimmedBio = bio.trim();
  const isDirty =
    trimmedSpecialty !== baseSpecialty.trim() || trimmedBio !== baseBio.trim();

  return {
    specialty,
    bio,
    setSpecialty,
    setBio,
    trimmedSpecialty,
    trimmedBio,
    isDirty,
    sourceKey,
  };
}
