import type { MetadataRoute } from 'next'

import { buildRobots } from '@/lib/seo/sitemap'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(SITE.url, process.env.ALLOW_INDEXING === 'true')
}
