import type { LocationSeoContent } from '~/content/location-seo/types'
import { kabanSpeciesSeo } from './kaban'
import { losSpeciesSeo } from './los'
import { maralSpeciesSeo } from './maral'
import { olenSpeciesSeo } from './olen'

export const speciesSeoBySlug: Record<string, LocationSeoContent> = {
  kaban: kabanSpeciesSeo,
  los: losSpeciesSeo,
  maral: maralSpeciesSeo,
  olen: olenSpeciesSeo,
}
