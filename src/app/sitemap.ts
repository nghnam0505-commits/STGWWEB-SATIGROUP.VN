import type { MetadataRoute } from 'next'

import { getPayloadClient } from '@/lib/catalog/queries'
import { buildSitemap } from '@/lib/seo/sitemap'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await getPayloadClient(), SITE.url)
}
