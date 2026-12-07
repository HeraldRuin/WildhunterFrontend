import type { LocationSeoContent } from '~/content/location-seo/types'
import { kabanSpeciesSeo } from './kaban'
import { maralSpeciesSeo } from './maral'
import { olenSpeciesSeo } from './olen'

export const speciesSeoBySlug: Record<string, LocationSeoContent> = {
  kaban: kabanSpeciesSeo,
  maral: maralSpeciesSeo,
  olen: olenSpeciesSeo,
}
