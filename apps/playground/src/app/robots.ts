import { FeatureFlags } from "@uoacs/shared"
import { fetchFeatureFlags } from "@uoacs/shared/flags/server"
import { isProductionUrl, ProductionHostnames } from "@uoacs/shared/robots"
import type { MetadataRoute } from "next"
import { connection } from "next/server"

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection()

  if (!isProductionUrl(process.env.NEXT_PUBLIC_PROJECTS_URL, ProductionHostnames.PLAYGROUND)) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    }
  }

  const result = await fetchFeatureFlags(new Headers())
  if (result.status !== "ok" || !result.flags[FeatureFlags.PROJECT_PLAYGROUND]) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    }
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/payload/admin/", "/payload/api/", "/api/", "/profile/"],
      },
    ],
  }
}
