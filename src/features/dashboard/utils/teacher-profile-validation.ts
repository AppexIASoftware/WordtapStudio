// Self-contained on purpose (no .tsx imports) so node:test can import it.
// Keep in sync with MAX_SPECIALTY_LENGTH / parseSpecialtyTags in
// ../components/specialty-tags-input.tsx and the backend limits
// (MaxTeacherBioLength=500, MaxTeacherSpecialtyLength=120).

export const MAX_TEACHER_BIO_LENGTH = 500;
export const MAX_TEACHER_SPECIALTY_LENGTH = 120;

interface TeacherProfileInput {
  specialty: string;
  bio: string;
}

function parseSpecialtyTags(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Single source of truth for teacher profile emptiness/length rules.
 * Returns the first validation error message, or null when saveable.
 * Mirrors the backend UpdateTeacherProfile rules (required + max lengths).
 */
export function validateTeacherProfile({ specialty, bio }: TeacherProfileInput): string | null {
  const trimmedSpecialty = specialty.trim();
  const trimmedBio = bio.trim();

  if (parseSpecialtyTags(trimmedSpecialty).length === 0) {
    return "La especialidad es obligatoria: elegí o escribí al menos una.";
  }
  if (trimmedSpecialty.length > MAX_TEACHER_SPECIALTY_LENGTH) {
    return `La especialidad no puede superar los ${MAX_TEACHER_SPECIALTY_LENGTH} caracteres.`;
  }
  if (!trimmedBio) {
    return "La biografía académica es obligatoria.";
  }
  if (trimmedBio.length > MAX_TEACHER_BIO_LENGTH) {
    return `La biografía académica no puede superar los ${MAX_TEACHER_BIO_LENGTH} caracteres.`;
  }
  return null;
}
