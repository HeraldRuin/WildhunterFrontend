import type { LocationSeoContent } from '~/content/location-seo/types'
import { maralSpeciesSeo } from './maral'

export const speciesSeoBySlug: Record<string, LocationSeoContent> = {
  maral: maralSpeciesSeo,
}
