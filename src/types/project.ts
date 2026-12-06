export interface Project {
  _id: string;
  slug: string;
  name: string;
  description: string;
  /** Why this work was started. */
  origin?: string;
  /** Personal reflections while building it. */
  reflection?: string;
  /** Attribution owed to borrowed assets (licensed models, photos). */
  credit?: string;
  thumbnail?: string;
  images?: string[];
  tech?: {
    name: string;
  }[];
  category?: string;
  projectStatus: "Completed" | "In Progress";
  status: "published" | "draft";
  link?: string;
  repo?: string;
  featured?: boolean;
  downloads?: number;
  year?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ViewMode = "grid" | "list";
export type Category =
  | "All"
  | "Full-Stack"
  | "Frontend"
  | "Backend"
  | "AI/ML"
  | "Mobile"
  | "Productivity";
