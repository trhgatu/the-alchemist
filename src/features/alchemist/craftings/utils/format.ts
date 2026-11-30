import { Project } from "@/types";

export const LINK =
  "underline decoration-[#e9dfcc]/30 underline-offset-[6px] hover:decoration-amber-300 hover:text-amber-200 transition-colors";

/** One-line summary: year · category (only displays state if in progress) */
export function projectMeta(project: Project, states?: Record<Project["projectStatus"], string>) {
  const inProgressState =
    project.projectStatus === "In Progress" && states ? states["In Progress"] : undefined;

  return [project.year, project.category, inProgressState].filter(Boolean).join(" · ");
}
