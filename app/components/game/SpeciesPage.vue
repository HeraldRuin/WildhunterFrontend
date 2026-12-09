<script setup lang="ts">
import type { HotelAnimalPeriod, OfferItem, SearchAnimal } from '~/types/api'
import type { BreadcrumbItem } from '~/types/breadcrumb'
import type { RouteLocationRaw } from 'vue-router'
import { formatHotelPrice, getHotelPath, normalizeHotelDetail } from '~/utils/hotel'
import { speciesSeoBySlug } from '~/content/species-seo'
import {
  animalAccusative,
  animalBiology,
  animalFallbackImage,
  animalHuntHeading,
  animalSlug,
  speciesRelatedSlugs,
} from '~/utils/game-species'
import {
  DEFAULT_MAP_CENTER,
  offerToMapHotel,
  type BasesMapMarker,
} from '~/utils/map'
import { shouldShowOfferImage } from '~/utils/image'
import { formatApiDate, getDefaultStayCheckIn, getDefaultStayCheckOut } from '~/utils/date'
import {
  buildHotelSearchBody,
  countOffersByReviewRating,
  DEFAULT_SEARCH_FILTERS,
  matchesFoodFilter,
  matchesHuntingMethodsFilter,
  matchesRegionsFilter,
  matchesReviewRatingFilter,
  sortOfferItems,
} from '~/utils/search'

const props = defineProps<{
  animalSlug: string
}>()

const PER_PAGE = 12
const DEFAULT_PRICE_BOUNDS = { min: 0, max: 15000 }

type SpeciesExtra = {
  dates: string
  priceFrom: number | null
  photos: string[]
}

const route = useRoute()
const slug = computed(() => props.animalSlug)
const { animals: animalsApi, hotels: hotelsApi, search: searchApi } = useApi()

const { data: animals } = await useAsyncData(
  'game-species-list',
  () => animalsApi.getAnimalItems(),
  { default: () => [] as SearchAnimal[] },
)

const relatedSlugs = speciesRelatedSlugs(slug.value)
const pageAnimals = (animals.value ?? []).filter(item => relatedSlugs.includes(animalSlug(item.title)))
const pageAnimal = pageAnimals[0] ?? null
const pageAnimalIds = new Set(pageAnimals.map(item => item.id))
const speciesSeo = speciesSeoBySlug[slug.value] ?? null
const pageTitle = slug.value === 'olen'
  ? 'Олень'
  : slug.value === 'kosulya'
    ? 'Косуля'
    : slug.value === 'tur'
      ? 'Тур'
      : (pageAnimal?.title ?? '')

// SEO-страница вида может открываться даже если животного ещё нет в каталоге API.
if (!pageAnimal && !speciesSeo) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Страница не найдена',
    fatal: true,
  })
}

const heading = animalHuntHeading(pageTitle || 'дичь')
const accusative = animalAccusative(pageTitle || 'дичь')
const heroImage = pageAnimal?.image_url?.trim() || animalFallbackImage(pageTitle || slug.value)
const presetAnimalId = pageAnimal ? String(pageAnimal.id) : ''

useHead(() => {
  if (speciesSeo) {
    return {
      titleTemplate: '%s',
      title: speciesSeo.title,
      meta: [
        {
          name: 'description',
          content: speciesSeo.description,
        },
      ],
    }
  }

  return {
    titleTemplate: '%s',
    title: `${heading} | wild-hunter.ru`,
    meta: [
      {
        name: 'description',
        content: `${heading} в России ✔️ Охотхозяйства, даты сезона и цена ✔️ Загонная охота, с подхода и с вышки ✔️ Прозрачные условия бронирования`,
      },
    ],
  }
})

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Главная', to: '/' },
  { label: 'Виды дичи', to: '/vidy-dichi/' },
  { label: heading },
]

const { data: priceBounds } = useAsyncData(
  'hotel-price-range',
  () => hotelsApi.getPriceRangeBounds(),
  {
    lazy: true,
    default: () => ({ ...DEFAULT_PRICE_BOUNDS }),
  },
)

const { filters, clearPersistedFilters } = usePersistedSearchFilters(
  `species-search-filters-${slug.value}`,
  () => ({
    ...DEFAULT_SEARCH_FILTERS,
    priceMin: DEFAULT_PRICE_BOUNDS.min,
    priceMax: DEFAULT_PRICE_BOUNDS.max,
  }),
)

watch(
  priceBounds,
  (bounds) => {
    if (!bounds) {
      return
    }

    const isDefaultRange = (
      filters.value.priceMin === DEFAULT_PRICE_BOUNDS.min
      && filters.value.priceMax === DEFAULT_PRICE_BOUNDS.max
    )

    if (isDefaultRange) {
      filters.value = {
        ...filters.value,
        priceMin: bounds.min,
        priceMax: bounds.max,
      }
    }
  },
  { immediate: true },
)

const { data: offers, pending: offersPending } = await useAsyncData(
  'species-hotel-offers',
  () => hotelsApi.getHotelOfferItems({ all: true }),
  { default: () => [] as OfferItem[] },
)

const speciesOffers = computed(() => (
  (offers.value ?? []).filter(item => item.animals?.some(animal => pageAnimalIds.has(animal.id)))
))

const speciesOfferKey = computed(() => speciesOffers.value.map(item => item.id).join(','))

function formatIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) {
    return value
  }

  return `${match[3]}.${match[2]}.${match[1]}`
}

function formatPeriods(periods: HotelAnimalPeriod[] | undefined) {
  return (periods ?? [])
    .map(period => `${formatIsoDate(period.start_date)}–${formatIsoDate(period.end_date)}`)
    .join(', ')
}

const { data: extras, pending: extrasPending } = await useAsyncData(
  `species-extras-${slug.value}-${speciesOfferKey.value}`,
  async () => {
    const result: Record<string, SpeciesExtra> = {}

    await Promise.all(speciesOffers.value.map(async (offer) => {
      const empty: SpeciesExtra = { dates: '', priceFrom: null, photos: [] }

      if (!offer.slug || !offer.locationSlug) {
        result[String(offer.id)] = empty
        return
      }

      try {
        const response = await hotelsApi.getHotelDetail(offer.locationSlug, offer.slug)
        const detail = response.success
          ? normalizeHotelDetail(response.data, {
              locationSlug: offer.locationSlug,
              hotelSlug: offer.slug,
            })
          : null
        const animal = detail?.animals.find(item => pageAnimalIds.has(item.id))
        const prices = (animal?.periods ?? [])
          .map(period => period.price)
          .filter(price => price > 0)

        result[String(offer.id)] = {
          dates: formatPeriods(animal?.periods),
          priceFrom: prices.length ? Math.min(...prices) : null,
          photos: (detail?.gallery ?? [])
            .map(image => image.medium || image.large || image.thumb)
            .filter(src => shouldShowOfferImage(src)),
        }
      }
      catch {
        result[String(offer.id)] = empty
      }
    }))

    return result
  },
  {
    default: () => ({}),
  },
)

const amenityKey = computed(() => filters.value.amenities.join(','))

const { data: amenityHotelIds, pending: amenityPending } = useAsyncData(
  () => `species-amenity-${slug.value}-${amenityKey.value}`,
  async () => {
    if (!filters.value.amenities.length) {
      return null as number[] | null
    }

    if (!pageAnimal) {
      return [] as number[]
    }

    const bounds = priceBounds.value ?? DEFAULT_PRICE_BOUNDS
    const body = buildHotelSearchBody({
      filters: {
        ...DEFAULT_SEARCH_FILTERS,
        amenities: filters.value.amenities,
        priceMin: bounds.min,
        priceMax: bounds.max,
      },
      priceBounds: bounds,
      animalId: pageAnimal.id,
      checkIn: formatApiDate(getDefaultStayCheckIn()),
      checkOut: formatApiDate(getDefaultStayCheckOut()),
    })

    const first = await searchApi.searchHotels(1, body)

    if (!first.success) {
      return [] as number[]
    }

    const ids = first.data.items.map(item => item.id)
    const lastPage = Math.max(1, first.data.pagination.last_page)

    for (let page = 2; page <= lastPage; page += 1) {
      const response = await searchApi.searchHotels(page, body)

      if (response.success) {
        ids.push(...response.data.items.map(item => item.id))
      }
    }

    return ids
  },
  {
    lazy: true,
    default: () => null as number[] | null,
    watch: [amenityKey],
  },
)

function queryString(key: string) {
  const value = route.query[key]
  return Array.isArray(value) ? String(value[0] || '') : String(value || '')
}

const heroLocationId = computed(() => queryString('location'))

const filteredOffers = computed(() => {
  const amenityIds = filters.value.amenities.length ? new Set(amenityHotelIds.value ?? []) : null

  const filtered = speciesOffers.value.filter((item) => {
    if (item.price < filters.value.priceMin || item.price > filters.value.priceMax) {
      return false
    }

    if (
      filters.value.ratings.length
      && !matchesReviewRatingFilter(item.rating, filters.value.ratings)
    ) {
      return false
    }

    if (!matchesFoodFilter(item.has_food, filters.value.hasMeals)) {
      return false
    }

    if (!matchesRegionsFilter(item.locationId, filters.value.regions)) {
      return false
    }

    if (heroLocationId.value && !matchesRegionsFilter(item.locationId, [heroLocationId.value])) {
      return false
    }

    if (!matchesHuntingMethodsFilter(item.hunting_methods, filters.value.huntingMethods)) {
      return false
    }

    if (amenityIds && !amenityIds.has(item.id)) {
      return false
    }

    return true
  })

  return sortOfferItems(filtered, filters.value.sort)
})

const ratingCounts = computed(() => countOffersByReviewRating(
  speciesOffers.value.filter(item => (
    item.price >= filters.value.priceMin && item.price <= filters.value.priceMax
  )),
))

const currentPage = ref(Number(route.query.page) || 1)
const mobileFiltersOpen = ref(false)
const isSearching = ref(false)
const resultsTopRef = ref<HTMLElement | null>(null)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredOffers.value.length / PER_PAGE)))

const offerItems = computed(() => {
  const page = Math.min(currentPage.value, totalPages.value)
  const start = (page - 1) * PER_PAGE
  return filteredOffers.value.slice(start, start + PER_PAGE)
})

const isResultsLoading = computed(() => (
  offersPending.value
  || (filters.value.amenities.length > 0 && amenityPending.value)
))

watch(filters, () => {
  currentPage.value = 1
}, { deep: true })

watch(totalPages, (pages) => {
  if (currentPage.value > pages) {
    currentPage.value = pages
  }
})

function scrollResultsIntoView() {
  resultsTopRef.value?.scrollIntoView({ block: 'start' })
}

function handlePageChange(page: number) {
  currentPage.value = page
  void nextTick(() => scrollResultsIntoView())
}

function handleFiltersReset() {
  currentPage.value = 1
  clearPersistedFilters({
    ...DEFAULT_SEARCH_FILTERS,
    priceMin: priceBounds.value?.min ?? DEFAULT_PRICE_BOUNDS.min,
    priceMax: priceBounds.value?.max ?? DEFAULT_PRICE_BOUNDS.max,
  })
}

function searchQuery() {
  const query: Record<string, string> = {}

  for (const key of ['checkIn', 'checkOut', 'guests'] as const) {
    const value = queryString(key)
    if (value) {
      query[key] = value
    }
  }

  return query
}

function bookTo(item: OfferItem): RouteLocationRaw | null {
  if (!item.slug || !item.locationSlug) {
    return null
  }

  return {
    path: getHotelPath(item.locationSlug, item.slug),
    query: searchQuery(),
  }
}

function animalTitleForOffer(item: OfferItem) {
  const match = item.animals?.find(animal => pageAnimalIds.has(animal.id))
  return match?.title?.trim() || ''
}

function priceLabel(item: OfferItem) {
  if (item.price > 0) {
    return `${formatHotelPrice(item.price)} ₽/сутки`
  }

  return ''
}

const mapMarkers = computed<BasesMapMarker[]>(() => (
  filteredOffers.value
    .map(offerToMapHotel)
    .filter(item => item != null)
    .map(item => ({
      id: item.id,
      title: item.title,
      lat: item.lat,
      lng: item.lng,
    }))
))

const mapFitVersion = ref(0)

watch(
  () => mapMarkers.value.map(item => item.id).join(','),
  (ids, previousIds) => {
    if (ids === previousIds) {
      return
    }

    mapFitVersion.value += 1
  },
)

function handleMapOpen(id: number) {
  const hotel = filteredOffers.value.find(item => item.id === id)
  const target = hotel ? bookTo(hotel) : null

  if (target) {
    void navigateTo(target)
  }
}

const knownMethods = computed(() => {
  const titles = new Set<string>()

  for (const offer of speciesOffers.value) {
    for (const method of offer.hunting_methods ?? []) {
      const title = method.title.trim()
      if (title) {
        titles.add(title)
      }
    }
  }

  return [...titles]
})

const knownDates = computed(() => {
  const dates = new Set<string>()

  for (const offer of speciesOffers.value) {
    const label = extras.value?.[String(offer.id)]?.dates
    if (label) {
      dates.add(label)
    }
  }

  return [...dates]
})

const galleryItems = computed(() => {
  const seen = new Set<string>()
  const items: Array<{ src: string, alt: string }> = []

  function push(src: string, alt: string) {
    if (!shouldShowOfferImage(src) || seen.has(src) || items.length >= 8) {
      return
    }

    seen.add(src)
    items.push({ src, alt })
  }

  push(heroImage, heading)

  for (const offer of speciesOffers.value) {
    push(offer.image, offer.title)

    for (const photo of extras.value?.[String(offer.id)]?.photos ?? []) {
      push(photo, offer.title)
    }
  }

  return items
})

const faqItems = computed(() => [
  {
    id: 1,
    question: `Когда можно охотиться на ${accusative}?`,
    lead: 'Сроки задаёт регион и охотпользователь. На странице показаны периоды, которые хозяйства уже опубликовали.',
    bullets: knownDates.value.length
      ? knownDates.value
      : ['Актуальные даты сезона смотрите в карточке охотхозяйства.'],
    schemaText: `Сроки охоты на ${accusative} зависят от региона и хозяйства. Актуальные даты указаны в карточках на странице.`,
  },
  {
    id: 2,
    question: 'Что обычно входит в стоимость?',
    bullets: [
      'Проживание',
      'Питание',
      'Услуги егеря',
      'Оформление разрешений',
    ],
    schemaText: 'В организацию охоты обычно входят проживание, питание, услуги егеря и оформление разрешений. Состав нужно сверять в карточке хозяйства.',
  },
  {
    id: 3,
    question: 'Что оплачивается отдельно?',
    bullets: [
      'Трансфер',
      'Трофейный сбор',
      'Обработка шкуры',
    ],
    schemaText: 'Отдельно оплачиваются трансфер, трофейный сбор и обработка шкуры.',
  },
  {
    id: 4,
    question: `Какие способы охоты на ${accusative} доступны?`,
    lead: knownMethods.value.length
      ? 'В хозяйствах на этой странице указаны такие способы:'
      : 'Способ указан в карточке каждого хозяйства.',
    bullets: knownMethods.value.length
      ? knownMethods.value
      : ['Загонная', 'С подхода', 'С вышки'],
    schemaText: knownMethods.value.length
      ? `Доступные способы охоты на ${accusative}: ${knownMethods.value.join(', ')}.`
      : `Способ охоты на ${accusative} указан в карточке хозяйства.`,
  },
])

async function handleSearch(payload: Record<string, string>) {
  if (isSearching.value) {
    return
  }

  isSearching.value = true

  try {
    const query: Record<string, string> = {}

    for (const key of ['location', 'checkIn', 'checkOut', 'guests'] as const) {
      if (payload[key]) {
        query[key] = payload[key]
      }
    }

    // Пока доступен только марал — не уводим на страницы других видов.
    // const nextAnimalId = payload.animal
    // if (nextAnimalId && nextAnimalId !== String(pageAnimal.id)) {
    //   const target = (animals.value ?? []).find(item => String(item.id) === nextAnimalId)
    //   if (target) {
    //     await navigateTo({
    //       path: animalPagePath(target.title),
    //       query,
    //     })
    //     return
    //   }
    // }

    await navigateTo({ path: route.path, query })
    await nextTick()
    scrollResultsIntoView()
  }
  finally {
    isSearching.value = false
  }
}
</script>

<template>
  <div class="species-page">
    <SearchHero
      :title="heading"
      title-tag="h1"
      :background-image="heroImage"
      :background-alt="heading"
      :preset-animal-id="presetAnimalId"
      scrim
      :loading="isSearching"
      @search="handleSearch"
    />

    <section
      id="species-offers"
      class="species-page__results"
    >
      <div class="container species-page__results-inner">
        <div
          ref="resultsTopRef"
          class="species-page__top"
        >
          <AppBreadcrumbs
            :items="breadcrumbs"
            class="species-page__breadcrumbs"
          />
          <SearchFiltersSortFilter
            v-model="filters.sort"
            class="species-page__sort"
          />
        </div>

        <div class="species-page__toolbar">
          <button
            v-show="!mobileFiltersOpen"
            type="button"
            class="species-page__filters-btn"
            @click="mobileFiltersOpen = true"
          >
            Фильтры
          </button>
          <p class="species-page__count">
            Найдено охотхозяйств: {{ isResultsLoading ? '' : filteredOffers.length }}
          </p>
        </div>

        <div
          class="species-page__layout"
          :class="{ 'species-page__layout--filters-open': mobileFiltersOpen }"
        >
          <SearchFilters
            v-model="filters"
            v-model:mobile-open="mobileFiltersOpen"
            hide-animal-filter
            :price-bound-min="priceBounds?.min ?? DEFAULT_PRICE_BOUNDS.min"
            :price-bound-max="priceBounds?.max ?? DEFAULT_PRICE_BOUNDS.max"
            :rating-counts="ratingCounts"
            @reset="handleFiltersReset"
          />

          <div class="species-page__main">
            <div
              v-show="isResultsLoading"
              class="species-page__state"
            >
              <CommonSpinner
                variant="ring"
                size="lg"
              />
            </div>

            <div
              v-show="!isResultsLoading && !offerItems.length"
              class="species-page__state"
            >
              Сейчас нет охотхозяйств с охотой на {{ accusative }} по выбранным фильтрам.
            </div>

            <div
              v-show="!isResultsLoading && offerItems.length > 0"
              class="species-page__grid"
            >
              <GameSpeciesOfferCard
                v-for="item in offerItems"
                :key="item.id"
                :title="item.title"
                :image="item.image"
                :location="item.location"
                :rating="item.rating"
                :animal-title="animalTitleForOffer(item)"
                :price-label="priceLabel(item)"
                :book-to="bookTo(item)"
              />
            </div>

            <CommonPagination
              v-show="!isResultsLoading && totalPages > 1"
              :current-page="currentPage"
              :total-pages="totalPages"
              @change="handlePageChange"
            />
          </div>
        </div>
      </div>
    </section>

    <section
      v-if="!isResultsLoading && mapMarkers.length"
      class="species-page__map-section"
      aria-label="Карта охотугодий"
    >
      <div class="container">
        <h2 class="species-page__section-title">Карта охотугодий</h2>
      </div>
      <div class="species-page__map">
        <SearchBasesMap
          :lat="DEFAULT_MAP_CENTER.lat"
          :lng="DEFAULT_MAP_CENTER.lng"
          :zoom="DEFAULT_MAP_CENTER.zoom"
          :markers="mapMarkers"
          :fit-version="mapFitVersion"
          @open="handleMapOpen"
        />
      </div>
    </section>

    <div class="species-page__seo">
      <template v-if="speciesSeo">
        <LocationsLocationSeo
          :content="speciesSeo"
          intro-title-tag="h2"
          hide-faq
        />

        <BasesGalleryBlock
          title="Галерея трофеев"
          prefer-items
          :items="galleryItems"
        />

        <BasesFaqBlock :items="speciesSeo.faq" />
      </template>

      <template v-else>
        <GameSpeciesAbout
          :accusative="accusative"
          :biology="animalBiology(pageTitle)"
          :methods="knownMethods"
          :dates="knownDates"
        />

        <BasesGalleryBlock
          title="Галерея трофеев"
          prefer-items
          :items="galleryItems"
        />

        <BasesFaqBlock :items="faqItems" />
      </template>
    </div>

    <LayoutAppFooter />
  </div>
</template>

<style scoped>
.species-page {
  background: var(--wh-white);
}

.species-page__results {
  padding: 48px 0 72px;
  scroll-margin-top: 16px;
}

.species-page__results-inner.container {
  display: flex;
  flex-direction: column;
  gap: 28px;
  width: min(100% - 32px, 1800px);
}

.species-page__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.species-page__toolbar {
  display: flex;
  align-items: center;
  justify-content: center;
}

.species-page__filters-btn {
  display: none;
}

.species-page__count {
  margin: 0;
  font-family: "UNCAGE", sans-serif;
  font-size: 32px;
  font-weight: 400;
  line-height: 1.3;
  color: var(--wh-gray-900);
}

.species-page__layout {
  display: grid;
  grid-template-columns: minmax(282px, 334px) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.species-page__main {
  display: flex;
  flex-direction: column;
  gap: 28px;
  min-width: 0;
}

.species-page__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px 20px;
}

.species-page__state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
  color: var(--wh-gray-900);
  font-family: "Inter", sans-serif;
  text-align: center;
}

.species-page__map-section {
  padding-bottom: 48px;
}

.species-page__section-title {
  margin: 0 0 20px;
  font-family: "UNCAGE", sans-serif;
  font-size: 28px;
  font-weight: 400;
  line-height: 1.15;
  text-transform: uppercase;
  color: var(--wh-black-text);
}

.species-page__map {
  width: min(100% - 32px, 1800px);
  height: min(70vh, 560px);
  min-height: 400px;
  margin: 0 auto;
  overflow: hidden;
  border-radius: var(--wh-radius);
}

.species-page__map :deep(.bases-map-wrap),
.species-page__map :deep(.bases-map) {
  border-radius: var(--wh-radius);
}

.species-page__seo {
  background: #f0efec;
}

@media (max-width: 1257px) {
  .species-page__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (--wh-tablet) {
  .species-page__top,
  .species-page__toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .species-page__layout {
    grid-template-columns: 1fr;
  }

  .species-page__filters-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 48px;
    border: none;
    border-radius: 999px;
    background: var(--wh-orange-500);
    color: #fff;
    font-family: "Inter", sans-serif;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .species-page__count {
    font-size: 24px;
    text-align: center;
  }
}

@media (--wh-mobile) {
  .species-page__layout--filters-open .species-page__main {
    display: none;
  }

  .species-page__grid {
    grid-template-columns: 1fr;
  }
}
</style>
