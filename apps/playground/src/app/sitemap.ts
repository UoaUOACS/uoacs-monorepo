import { isProductionUrl, ProductionHostnames } from "@uoacs/shared/robots"
import type { MetadataRoute } from "next"
import { getProjectSitemapEntriesCached } from "@/features/project/project.queries"
import { Routes } from "@/lib/routes"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_PROJECTS_URL

  if (!isProductionUrl(baseUrl, ProductionHostnames.PLAYGROUND)) {
    return []
  }

  const projects = await getProjectSitemapEntriesCached()

  // Profiles are left out, as robots.txt disallows them
  return [
    {
      url: baseUrl,
      lastModified: projects[0]?.updatedAt,
      priority: 1,
    },
    {
      url: `${baseUrl}${Routes.SEARCH}`,
      priority: 0.5,
    },
    ...projects.map((project) => ({
      url: `${baseUrl}${Routes.PROJECTS.ID(project.id)}`,
      lastModified: project.updatedAt,
      priority: 0.8,
    })),
  ]
}
