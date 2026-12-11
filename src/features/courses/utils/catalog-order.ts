import type { ApiCourse } from "@/services/api";

/**
 * Single owner of the public catalog ordering semantics in Studio.
 * Mirrors WordtapAPI FindPublished: free courses first, then paid, then
 * subscription, each by sort_order ascending and created_at ascending.
 */
export const CATALOG_ORDER_GROUPS = [
  { tier: "free", label: "Cursos gratuitos" },
  { tier: "course", label: "Cursos de pago único" },
  { tier: "subscription", label: "Suscripción Pro" },
] as const;

export type CatalogOrderTier = (typeof CATALOG_ORDER_GROUPS)[number]["tier"];
export type GroupedCourses = Record<CatalogOrderTier, ApiCourse[]>;

export const ACCESS_TIER_RANK: Record<string, number> = {
  free: 0,
  course: 1,
  subscription: 2,
};

export function tierOfCourse(course: Pick<ApiCourse, "access_tier">): CatalogOrderTier {
  if (course.access_tier === "subscription") return "subscription";
  if (course.access_tier === "course") return "course";
  return "free";
}

export function byAppCatalogOrder(a: ApiCourse, b: ApiCourse): number {
  return (
    (ACCESS_TIER_RANK[a.access_tier] ?? 3) - (ACCESS_TIER_RANK[b.access_tier] ?? 3) ||
    a.sort_order - b.sort_order ||
    a.created_at.localeCompare(b.created_at)
  );
}

export function groupCourses(courses: ApiCourse[]): GroupedCourses {
  const grouped: GroupedCourses = { free: [], course: [], subscription: [] };
  for (const course of courses) {
    grouped[tierOfCourse(course)].push(course);
  }
  for (const group of CATALOG_ORDER_GROUPS) {
    grouped[group.tier].sort((a, b) => byAppCatalogOrder(a, b) || a.title.localeCompare(b.title));
  }
  return grouped;
}
