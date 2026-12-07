import type { LocationSeoContent } from '~/content/location-seo/types'
import { kabanSpeciesSeo } from './kaban'
import { kosulyaSpeciesSeo } from './kosulya'
import { losSpeciesSeo } from './los'
import { maralSpeciesSeo } from './maral'
import { olenSpeciesSeo } from './olen'

export const speciesSeoBySlug: Record<string, LocationSeoContent> = {
  kaban: kabanSpeciesSeo,
  kosulya: kosulyaSpeciesSeo,
  los: losSpeciesSeo,
  maral: maralSpeciesSeo,
  olen: olenSpeciesSeo,
}
