import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getPublicProjects } from "@/features/alchemist/craftings/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/chronicles`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/path`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/craftings`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];

  const craftingRoutes: MetadataRoute.Sitemap = getPublicProjects("en").map((project) => ({
    url: `${baseUrl}/craftings/${project.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...craftingRoutes];
}
