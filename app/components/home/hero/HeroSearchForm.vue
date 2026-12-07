<script setup lang="ts">
import type { SearchAnimal, SearchLocation } from '~/types/api'
import { formatDisplayDate, parseDisplayDate, startOfDay } from '~/utils/date'
import { pluralizeRu } from '~/utils/pluralize'

const props = withDefaults(defineProps<{
  layout?: 'inline' | 'split'
  loading?: boolean
  presetAnimalId?: string
}>(), {
  layout: 'inline',
  loading: false,
  presetAnimalId: '',
})

const emit = defineEmits<{
  search: [payload: Record<string, string>]
}>()

const route = useRoute()
const { params: basesSearchParams } = useBasesSearchParams()
const { location: locationApi, animals: animalsApi } = useApi()

const maxAdults = 20

function getDefaultCheckIn() {
  return startOfDay(new Date())
}

const stayMinDate = computed(() => getDefaultCheckIn())

function queryString(key: string): string {
  if (route.path === '/bases' || route.path.startsWith('/bases/')) {
    const stored = basesSearchParams.value[key as keyof typeof basesSearchParams.value]
    if (stored) {
      return stored
    }
  }

  const value = route.query[key]
  return Array.isArray(value) ? String(value[0] || '') : String(value || '')
}

function hasSearchQuery() {
  if (route.path === '/bases' || route.path.startsWith('/bases/')) {
    const stored = basesSearchParams.value
    if (stored.location || stored.animal || stored.checkIn || stored.checkOut || stored.guests) {
      return true
    }
  }

  return (
    'location' in route.query
    || 'animal' in route.query
    || 'checkIn' in route.query
    || 'checkOut' in route.query
    || 'guests' in route.query
  )
}

function adultsFromQuery() {
  const count = Number(queryString('guests'))
  if (!Number.isFinite(count) || count < 1) {
    return 1
  }

  return Math.min(maxAdults, Math.floor(count))
}

const location = ref(hasSearchQuery() ? queryString('location') : '')
const animal = ref((hasSearchQuery() ? queryString('animal') : '') || props.presetAnimalId)
const checkIn = ref<Date | null>(
  hasSearchQuery() ? parseDisplayDate(queryString('checkIn')) : null,
)
const checkOut = ref<Date | null>(
  hasSearchQuery() ? parseDisplayDate(queryString('checkOut')) : null,
)
const adultsCount = ref(hasSearchQuery() ? adultsFromQuery() : 1)

function hydrateFromRoute() {
  if (!hasSearchQuery()) {
    return
  }

  location.value = queryString('location')
  animal.value = queryString('animal') || props.presetAnimalId
  checkIn.value = parseDisplayDate(queryString('checkIn'))
  checkOut.value = parseDisplayDate(queryString('checkOut'))
  adultsCount.value = adultsFromQuery()
}

watch(
  () => props.presetAnimalId,
  (id) => {
    if (!queryString('animal') && id) {
      animal.value = id
    }
  },
)

watch(
  () => [
    route.query.location,
    route.query.animal,
    route.query.checkIn,
    route.query.checkOut,
    route.query.guests,
    basesSearchParams.value.location,
    basesSearchParams.value.animal,
    basesSearchParams.value.checkIn,
    basesSearchParams.value.checkOut,
    basesSearchParams.value.guests,
  ],
  () => {
    hydrateFromRoute()
  },
)
const isLocationOpen = ref(false)
const isAnimalOpen = ref(false)
const isGuestsOpen = ref(false)
const isDatesOpen = ref(false)
const activeDatePart = ref<'start' | 'end' | null>(null)
const locationFieldRef = ref<HTMLElement | null>(null)
const locationSearchRef = ref<HTMLInputElement | null>(null)
const animalFieldRef = ref<HTMLElement | null>(null)
const animalSearchRef = ref<HTMLInputElement | null>(null)
const guestsFieldRef = ref<HTMLElement | null>(null)
const adultsInputRef = ref<HTMLInputElement | null>(null)
const datesFieldRef = ref<HTMLElement | null>(null)
const hoveredLocationId = ref<string | null>(null)
const hoveredAnimalId = ref<string | null>(null)
const locationSearchQuery = ref('')
const animalSearchQuery = ref('')

const {
  data: locations,
  pending: locationsLoading,
  refresh: refreshLocations,
} = useAsyncData<SearchLocation[]>(
  'search-locations',
  () => locationApi.getLocationItems(),
  {
    lazy: true,
    default: () => [],
  },
)

const {
  data: animals,
  pending: animalsLoading,
  refresh: refreshAnimals,
} = useAsyncData<SearchAnimal[]>(
  'search-animals',
  () => animalsApi.getAnimalItems(),
  {
    lazy: true,
    default: () => [],
  },
)

const selectedLocation = computed(() =>
  locations.value?.find(item => String(item.id) === location.value),
)

const locationLabel = computed(() => {
  if (selectedLocation.value) {
    return selectedLocation.value.name
  }

  if (location.value) {
    return locationsLoading.value ? 'Загрузка...' : 'Выбранный регион'
  }

  return 'Куда вы собираетесь?'
})

const filteredLocations = computed(() => {
  const list = locations.value ?? []
  const query = locationSearchQuery.value.trim().toLocaleLowerCase('ru')
  if (!query) {
    return list
  }

  return list.filter(item => item.name.toLocaleLowerCase('ru').includes(query))
})

const selectedAnimal = computed(() =>
  animals.value?.find(item => String(item.id) === animal.value),
)

const animalLabel = computed(() => {
  if (selectedAnimal.value) {
    return selectedAnimal.value.title
  }

  if (animal.value) {
    return animalsLoading.value ? 'Загрузка...' : 'Выбранное животное'
  }

  return 'На кого будет охота?'
})

const filteredAnimals = computed(() => {
  const list = animals.value ?? []
  const query = animalSearchQuery.value.trim().toLocaleLowerCase('ru')
  if (!query) {
    return list
  }

  return list.filter(item => item.title.toLocaleLowerCase('ru').includes(query))
})

function formatHuntersLabel(count: number) {
  return pluralizeRu(count, ['охотник', 'охотника', 'охотников'])
}

const guestsLabel = computed(() => formatHuntersLabel(adultsCount.value))

const checkInLabel = computed(() =>
  checkIn.value ? formatDisplayDate(checkIn.value) : 'Заезд',
)

const checkOutLabel = computed(() =>
  checkOut.value ? formatDisplayDate(checkOut.value) : 'Выезд',
)

const dateRangeLabel = computed(() => {
  if (!checkIn.value) {
    return 'Выберите даты'
  }

  if (!checkOut.value) {
    return checkInLabel.value
  }

  return `${checkInLabel.value} - ${checkOutLabel.value}`
})

const hasCustomDates = computed(() => Boolean(checkIn.value && checkOut.value))

const isAnyDropdownOpen = computed(() =>
  isLocationOpen.value || isAnimalOpen.value || isGuestsOpen.value || isDatesOpen.value,
)

function closeOtherDropdowns(except?: 'location' | 'animal' | 'guests' | 'dates') {
  if (except !== 'location') {
    isLocationOpen.value = false
  }

  if (except !== 'animal') {
    isAnimalOpen.value = false
  }

  if (except !== 'guests') {
    isGuestsOpen.value = false
  }

  if (except !== 'dates') {
    isDatesOpen.value = false
    activeDatePart.value = null
  }
}

function toggleLocationDropdown() {
  if (locationsLoading.value) {
    return
  }

  isLocationOpen.value = !isLocationOpen.value
  closeOtherDropdowns(isLocationOpen.value ? 'location' : undefined)

  if (isLocationOpen.value) {
    locationSearchQuery.value = ''
    void nextTick(() => {
      locationSearchRef.value?.focus()
    })
  }
  else {
    locationSearchQuery.value = ''
    clearLocationHover()
  }
}

function toggleAnimalDropdown() {
  if (animalsLoading.value) {
    return
  }

  isAnimalOpen.value = !isAnimalOpen.value
  closeOtherDropdowns(isAnimalOpen.value ? 'animal' : undefined)

  if (isAnimalOpen.value) {
    animalSearchQuery.value = ''
    void nextTick(() => {
      animalSearchRef.value?.focus()
    })
  }
  else {
    animalSearchQuery.value = ''
    clearAnimalHover()
  }
}

function toggleGuestsDropdown() {
  isGuestsOpen.value = !isGuestsOpen.value
  closeOtherDropdowns(isGuestsOpen.value ? 'guests' : undefined)

  if (isGuestsOpen.value) {
    void nextTick(() => {
      adultsInputRef.value?.focus()
    })
  }
}

function openDatesDropdown() {
  if (isDatesOpen.value) {
    closeDatesDropdown()
    return
  }

  isDatesOpen.value = true
  activeDatePart.value = 'start'
  closeOtherDropdowns('dates')
}

function toggleDatesDropdown() {
  if (isDatesOpen.value) {
    closeDatesDropdown()
    return
  }

  openDatesDropdown()
}

function onDatesFieldClick(event: MouseEvent) {
  const target = event.target as HTMLElement

  if (target.closest('.hero-search__clear, .hero-search__dates-chevron, .hero-search__dropdown-panel')) {
    return
  }

  if (isDatesOpen.value) {
    closeDatesDropdown()
    return
  }

  openDatesDropdown()
}

function incrementAdults() {
  if (adultsCount.value < maxAdults) {
    adultsCount.value += 1
  }
}

function decrementAdults() {
  if (adultsCount.value > 1) {
    adultsCount.value -= 1
  }
}

function clampAdults(value: number) {
  return Math.min(maxAdults, Math.max(1, Math.floor(value)))
}

function onAdultsInput(event: Event) {
  const target = event.target as HTMLInputElement
  const digits = target.value.replace(/\D/g, '').slice(0, 2)
  target.value = digits
  if (digits === '') {
    return
  }
  const next = Number(digits)
  if (Number.isFinite(next) && next >= 1) {
    adultsCount.value = clampAdults(next)
    target.value = String(adultsCount.value)
  }
}

function onAdultsBlur(event: Event) {
  const target = event.target as HTMLInputElement
  const next = Number(target.value)
  adultsCount.value = Number.isFinite(next) && next >= 1 ? clampAdults(next) : 1
  target.value = String(adultsCount.value)
}

function selectLocation(item: SearchLocation) {
  location.value = String(item.id)
  isLocationOpen.value = false
  locationSearchQuery.value = ''
  clearLocationHover()
}

function selectAnimal(item: SearchAnimal) {
  animal.value = String(item.id)
  isAnimalOpen.value = false
  animalSearchQuery.value = ''
  clearAnimalHover()
}

function clearLocationHover() {
  hoveredLocationId.value = null
}

function clearAnimalHover() {
  hoveredAnimalId.value = null
}

function setLocationHover(id: string | number) {
  hoveredLocationId.value = String(id)
}

function setAnimalHover(id: string | number) {
  hoveredAnimalId.value = String(id)
}

function setLocationHoverFromEvent(event: MouseEvent) {
  const option = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-location-id]')
  hoveredLocationId.value = option?.dataset.locationId ?? null
}

function setAnimalHoverFromEvent(event: MouseEvent) {
  const option = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-animal-id]')
  hoveredAnimalId.value = option?.dataset.animalId ?? null
}

function closeLocationDropdown() {
  isLocationOpen.value = false
  locationSearchQuery.value = ''
  clearLocationHover()
}

function closeAnimalDropdown() {
  isAnimalOpen.value = false
  animalSearchQuery.value = ''
  clearAnimalHover()
}

function closeGuestsDropdown() {
  isGuestsOpen.value = false
}

function closeDatesDropdown() {
  isDatesOpen.value = false
  activeDatePart.value = null
}

function handleDocumentClick(event: MouseEvent) {
  if (!locationFieldRef.value?.contains(event.target as Node)) {
    closeLocationDropdown()
  }

  if (!animalFieldRef.value?.contains(event.target as Node)) {
    closeAnimalDropdown()
  }

  if (!guestsFieldRef.value?.contains(event.target as Node)) {
    closeGuestsDropdown()
  }

  if (!datesFieldRef.value?.contains(event.target as Node)) {
    closeDatesDropdown()
  }
}

function clearLocation(event: MouseEvent) {
  event.stopPropagation()
  location.value = ''
  isLocationOpen.value = false
  locationSearchQuery.value = ''
}

function clearAnimal(event: MouseEvent) {
  event.stopPropagation()
  animal.value = ''
  isAnimalOpen.value = false
  animalSearchQuery.value = ''
}

function clearLocationSearch(event: MouseEvent) {
  event.stopPropagation()
  locationSearchQuery.value = ''
  void nextTick(() => {
    locationSearchRef.value?.focus()
  })
}

function clearAnimalSearch(event: MouseEvent) {
  event.stopPropagation()
  animalSearchQuery.value = ''
  void nextTick(() => {
    animalSearchRef.value?.focus()
  })
}

function clearGuests(event: MouseEvent) {
  event.stopPropagation()
  adultsCount.value = 1
  isGuestsOpen.value = false
}

function clearDates(event: MouseEvent) {
  event.stopPropagation()
  checkIn.value = null
  checkOut.value = null
  closeDatesDropdown()
}

function submitSearch() {
  emit('search', {
    location: location.value,
    animal: animal.value,
    dates: dateRangeLabel.value,
    checkIn: checkIn.value ? formatDisplayDate(checkIn.value) : '',
    checkOut: checkOut.value ? formatDisplayDate(checkOut.value) : '',
    guests: String(adultsCount.value),
  })
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)

  if (location.value && !locations.value?.length) {
    void refreshLocations()
  }

  if (animal.value && !animals.value?.length) {
    void refreshAnimals()
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<template>
  <form
    class="hero-search"
    :class="{
      'hero-search--split': layout === 'split',
      'hero-search--dropdown-open': isAnyDropdownOpen,
    }"
    @submit.prevent="submitSearch"
  >
    <div class="hero-search__panel">
      <div
        ref="locationFieldRef"
        class="hero-search__field hero-search__field--location"
        :class="{ 'hero-search__field--open': isLocationOpen }"
      >
      <span class="hero-search__label">Регион охоты</span>
      <button
        type="button"
        class="hero-search__control hero-search__dropdown-trigger"
        :class="{ 'hero-search__dropdown-trigger--placeholder': !selectedLocation }"
        :disabled="locationsLoading"
        @click="toggleLocationDropdown"
      >
        <span class="hero-search__dropdown-value">{{ locationLabel }}</span>
      </button>

      <button
        v-if="selectedLocation"
        type="button"
        class="hero-search__clear"
        aria-label="Очистить локацию"
        @click="clearLocation"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <svg v-else class="hero-search__chevron" viewBox="0 0 12 8" aria-hidden="true">
        <path d="M1 2 6 6.5 11 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>

      <div
        v-if="isLocationOpen && locations?.length"
        class="hero-search__dropdown-list hero-search__dropdown-list--with-search"
      >
        <div class="hero-search__dropdown-search">
          <input
            ref="locationSearchRef"
            v-model="locationSearchQuery"
            type="search"
            class="hero-search__dropdown-search-input"
            placeholder="Поиск локации"
            aria-label="Поиск локации"
            autocomplete="off"
            @keydown.enter.prevent
            @keydown.escape.stop="closeLocationDropdown"
          >
          <button
            v-if="locationSearchQuery"
            type="button"
            class="hero-search__dropdown-search-clear"
            aria-label="Очистить поиск"
            @click.stop="clearLocationSearch"
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </button>
        </div>
        <ul
          class="hero-search__dropdown-options hero-search__dropdown-options--limited"
          role="listbox"
          aria-label="Регион охоты"
          @pointerleave="clearLocationHover"
          @mouseleave="clearLocationHover"
          @mousemove="setLocationHoverFromEvent"
          @pointermove="setLocationHoverFromEvent"
        >
          <li v-if="!filteredLocations.length" class="hero-search__dropdown-empty">
            Ничего не найдено
          </li>
          <li v-for="item in filteredLocations" :key="item.id">
            <button
              type="button"
              class="hero-search__dropdown-option"
              :data-location-id="item.id"
              :class="{
                'hero-search__dropdown-option--active': String(item.id) === location,
                'hero-search__dropdown-option--hovered': hoveredLocationId === String(item.id),
              }"
              @pointerenter="setLocationHover(item.id)"
              @pointerdown="setLocationHover(item.id)"
              @click="selectLocation(item)"
            >
              <span class="hero-search__dropdown-option-dot" aria-hidden="true" />
              <span class="hero-search__dropdown-option-label">{{ item.name }}</span>
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div
      ref="animalFieldRef"
      class="hero-search__field hero-search__field--animals"
      :class="{ 'hero-search__field--open': isAnimalOpen }"
    >
      <span class="hero-search__label">Животные</span>
      <button
        type="button"
        class="hero-search__control hero-search__dropdown-trigger"
        :class="{ 'hero-search__dropdown-trigger--placeholder': !selectedAnimal }"
        :disabled="animalsLoading"
        @click="toggleAnimalDropdown"
      >
        <span class="hero-search__dropdown-value">{{ animalLabel }}</span>
      </button>

      <button
        v-if="selectedAnimal"
        type="button"
        class="hero-search__clear"
        aria-label="Очистить животное"
        @click="clearAnimal"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <svg v-else class="hero-search__chevron" viewBox="0 0 12 8" aria-hidden="true">
        <path d="M1 2 6 6.5 11 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>

      <div
        v-if="isAnimalOpen && animals?.length"
        class="hero-search__dropdown-list hero-search__dropdown-list--with-search"
      >
        <div class="hero-search__dropdown-search">
          <input
            ref="animalSearchRef"
            v-model="animalSearchQuery"
            type="search"
            class="hero-search__dropdown-search-input"
            placeholder="Поиск животного"
            aria-label="Поиск животных"
            autocomplete="off"
            @keydown.enter.prevent
            @keydown.escape.stop="closeAnimalDropdown"
          >
          <button
            v-if="animalSearchQuery"
            type="button"
            class="hero-search__dropdown-search-clear"
            aria-label="Очистить поиск"
            @click.stop="clearAnimalSearch"
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </button>
        </div>
        <ul
          class="hero-search__dropdown-options hero-search__dropdown-options--limited"
          role="listbox"
          aria-label="Животные"
          @pointerleave="clearAnimalHover"
          @mouseleave="clearAnimalHover"
          @mousemove="setAnimalHoverFromEvent"
          @pointermove="setAnimalHoverFromEvent"
        >
          <li v-if="!filteredAnimals.length" class="hero-search__dropdown-empty">
            Ничего не найдено
          </li>
          <li v-for="item in filteredAnimals" :key="item.id">
            <button
              type="button"
              class="hero-search__dropdown-option"
              :data-animal-id="item.id"
              :class="{
                'hero-search__dropdown-option--active': String(item.id) === animal,
                'hero-search__dropdown-option--hovered': hoveredAnimalId === String(item.id),
              }"
              @pointerenter="setAnimalHover(item.id)"
              @pointerdown="setAnimalHover(item.id)"
              @click="selectAnimal(item)"
            >
              <span class="hero-search__dropdown-option-dot" aria-hidden="true" />
              <span class="hero-search__dropdown-option-label">{{ item.title }}</span>
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div
      ref="datesFieldRef"
      class="hero-search__field hero-search__field--dates"
      :class="{ 'hero-search__field--open': isDatesOpen }"
      @click="onDatesFieldClick"
    >
      <span class="hero-search__label">Дата поездки</span>
      <div class="hero-search__control hero-search__dates-control">
        <span class="hero-search__date-part">{{ checkInLabel }}</span>
        <span class="hero-search__dates-sep" aria-hidden="true">-</span>
        <span class="hero-search__date-part">{{ checkOutLabel }}</span>
      </div>
      <button
        v-if="hasCustomDates"
        type="button"
        class="hero-search__clear"
        aria-label="Сбросить даты"
        @click="clearDates"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <button
        v-else
        type="button"
        class="hero-search__dates-chevron"
        aria-label="Открыть календарь"
        @click="toggleDatesDropdown"
      >
        <svg class="hero-search__chevron" viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 2 6 6.5 11 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <div v-if="isDatesOpen" class="hero-search__dropdown-panel hero-search__dropdown-panel--calendar">
        <HomeHeroSearchDatePicker
          v-model:start="checkIn"
          v-model:end="checkOut"
          v-model:active-part="activeDatePart"
          :min-date="stayMinDate"
          block-min-date
        />
      </div>
    </div>

    <div
      ref="guestsFieldRef"
      class="hero-search__field hero-search__field--guests"
      :class="{ 'hero-search__field--open': isGuestsOpen }"
    >
      <span class="hero-search__label">Охотники</span>
      <button
        type="button"
        class="hero-search__control hero-search__dropdown-trigger"
        @click="toggleGuestsDropdown"
      >
        <span class="hero-search__dropdown-value">{{ guestsLabel }}</span>
      </button>
      <button
        v-if="adultsCount > 1"
        type="button"
        class="hero-search__clear"
        aria-label="Сбросить количество охотников"
        @click="clearGuests"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <svg v-else class="hero-search__chevron" viewBox="0 0 12 8" aria-hidden="true">
        <path d="M1 2 6 6.5 11 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>

      <div v-if="isGuestsOpen" class="hero-search__dropdown-panel">
        <div class="hero-search__guest-row">
          <span class="hero-search__guest-label">Охотники</span>
          <div class="hero-search__guest-stepper">
            <button
              type="button"
              class="hero-search__guest-btn"
              aria-label="Уменьшить количество охотников"
              :disabled="adultsCount <= 1"
              @click="decrementAdults"
            >
              −
            </button>
            <input
              ref="adultsInputRef"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              class="hero-search__guest-count"
              :value="adultsCount"
              aria-label="Количество охотников"
              @input="onAdultsInput"
              @blur="onAdultsBlur"
              @keydown.enter.prevent="onAdultsBlur"
              @click.stop
            >
            <button
              type="button"
              class="hero-search__guest-btn"
              aria-label="Увеличить количество охотников"
              :disabled="adultsCount >= maxAdults"
              @click="incrementAdults"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>

    <button
      type="submit"
      class="hero-search__submit"
      :class="{ 'hero-search__submit--loading': loading }"
      :disabled="loading"
      :aria-busy="loading"
    >
      <CommonSpinner
        v-if="loading"
        variant="ring"
        :size="22"
        color="var(--wh-white)"
        label="Поиск"
      />
      <span v-else>Найти охоту</span>
    </button>
  </form>
</template>

<style scoped>
.hero-search {
  display: flex;
  align-items: stretch;
  gap: 2px;
  width: 1416px;
  max-width: 100%;
  margin-inline: auto;
  height: 81px;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}

.hero-search__panel {
  display: flex;
  flex: 1;
  align-items: stretch;
  gap: 2px;
  min-width: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}

.hero-search--split {
  gap: 2px;
  width: 1416px;
  max-width: 100%;
  background: transparent;
  box-shadow: none;
}

.hero-search--split .hero-search__panel {
  gap: 2px;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}

.hero-search--split .hero-search__submit {
  flex: 0 0 148px;
  height: 81px;
  border-radius: var(--wh-radius-lg);
  box-shadow: var(--wh-shadow);
}

.hero-search__field {
  position: relative;
  flex: 1 1 344px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  height: 81px;
  padding: 16px 22px;
  border-radius: var(--wh-radius-lg);
  background: var(--wh-white);
  box-shadow: var(--wh-shadow);
  cursor: pointer;
}

.hero-search__field--location,
.hero-search__field--animals,
.hero-search__field--guests,
.hero-search__field--dates {
  z-index: 2;
}

.hero-search__field--open {
  z-index: 50;
}

.hero-search--dropdown-open .hero-search__field:not(.hero-search__field--open) {
  pointer-events: none;
}

.hero-search--dropdown-open .hero-search__submit {
  pointer-events: none;
}

.hero-search__field--open .hero-search__dropdown-list,
.hero-search__field--open .hero-search__dropdown-panel {
  z-index: 60;
}

.hero-search__field--location {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.hero-search__field--animals .hero-search__dropdown-list {
  border-radius: 0;
}

.hero-search__field--animals,
.hero-search__field--dates {
  border-radius: 0;
}

.hero-search__field--guests {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.hero-search__field--guests .hero-search__dropdown-panel {
  border-radius: 0 var(--wh-radius-lg) var(--wh-radius-lg) 0;
}

.hero-search__label {
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.2;
  letter-spacing: -0.05em;
  color: #6b6e6b;
}

.hero-search__control {
  display: flex;
  align-items: center;
  min-height: 18px;
  padding-right: 28px;
}

.hero-search__control input,
.hero-search__control select,
.hero-search__dropdown-trigger {
  flex: 1;
  min-width: 0;
  width: 100%;
  padding: 0;
  border: none;
  background: transparent;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.05em;
  color: #1c211c;
  outline: none;
  cursor: pointer;
}

.hero-search__control input:not([readonly]) {
  cursor: text;
}

.hero-search__dropdown-trigger {
  cursor: pointer;
  text-align: left;
}

.hero-search__dropdown-trigger--placeholder .hero-search__dropdown-value {
  color: #1c211c;
}

.hero-search__dropdown-trigger:disabled {
  cursor: not-allowed;
}

.hero-search__dropdown-trigger:disabled .hero-search__dropdown-value {
  color: rgb(28 33 28 / 50%);
}

.hero-search__dropdown-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  color: inherit;
}

.hero-search__dates-control {
  flex: 1;
  gap: 0;
  padding-right: 28px;
}

.hero-search__date-part {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 50%;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.05em;
  color: #1c211c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
}

.hero-search__dates-sep {
  flex-shrink: 0;
  margin: 0 6px;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.05em;
  color: #1c211c;
  opacity: 0.45;
  user-select: none;
  pointer-events: none;
}

.hero-search__dates-chevron {
  position: absolute;
  top: 50%;
  right: 18px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  transform: translateY(-50%);
}

.hero-search__dates-chevron .hero-search__chevron {
  position: static;
  transform: none;
}

.hero-search__field--open .hero-search__dates-chevron .hero-search__chevron {
  transform: rotate(180deg);
}

.hero-search__control input::placeholder {
  color: #1c211c;
  opacity: 1;
}

.hero-search__control select {
  appearance: none;
}

.hero-search__dropdown-list {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 50;
  margin: 0;
  padding: 6px 8px;
  list-style: none;
  border: 1px solid var(--wh-gray);
  border-radius: 14px 0 0 14px;
  background: var(--wh-white);
  color: var(--wh-black-text);
  overflow: hidden;
  pointer-events: auto;
}

.hero-search__dropdown-list--with-search {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
}

.hero-search__dropdown-search {
  position: relative;
  flex-shrink: 0;
}

.hero-search__dropdown-search-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 36px 10px 12px;
  border: 1px solid var(--wh-gray);
  border-radius: 10px;
  background: var(--wh-white);
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.05em;
  color: var(--wh-black-text);
  outline: none;
}

.hero-search__dropdown-search-input::placeholder {
  color: rgb(28 33 28 / 45%);
}

.hero-search__dropdown-search-input:focus {
  border-color: var(--wh-orange-500);
}

.hero-search__dropdown-search-input::-webkit-search-cancel-button {
  display: none;
}

.hero-search__dropdown-search-clear {
  position: absolute;
  top: 50%;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: transparent;
  color: #1c211c;
  cursor: pointer;
  transform: translateY(-50%);
  transition: opacity 0.15s ease;
}

.hero-search__dropdown-search-clear svg {
  width: 12px;
  height: 12px;
}

.hero-search__dropdown-search-clear:hover {
  opacity: 0.6;
}

.hero-search__dropdown-options {
  margin: 0;
  padding: 0;
  list-style: none;
}

.hero-search__dropdown-options--limited {
  /* 5 видимых пунктов: padding 12+12 + line-height 1.2 * 0.98rem */
  max-height: calc(5 * (24px + 1.2 * 0.98rem));
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.hero-search__dropdown-empty {
  padding: 12px 14px;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.05em;
  color: rgb(28 33 28 / 55%);
}

.hero-search__dropdown-panel {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 20;
  padding: 14px 16px;
  border: 1px solid var(--wh-gray);
  border-radius: 14px;
  background: var(--wh-white);
  color: var(--wh-black-text);
}

.hero-search__dropdown-panel--calendar {
  padding: 18px 20px;
  border-radius: 0;
}

.hero-search__guest-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.hero-search__guest-label {
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.05em;
  color: var(--wh-black-text);
}

.hero-search__guest-stepper {
  display: flex;
  align-items: center;
  gap: 18px;
}

.hero-search__guest-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--wh-black-text);
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 1.25rem;
  font-weight: 400;
  line-height: 1;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.hero-search__guest-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.hero-search__guest-btn:not(:disabled):hover {
  opacity: 0.6;
}

.hero-search__guest-count {
  box-sizing: border-box;
  width: 2.75rem;
  min-width: 2.75rem;
  height: 2rem;
  margin: 0;
  padding: 0 4px;
  border: 1px solid var(--wh-field-border);
  border-radius: 8px;
  appearance: none;
  background: var(--wh-white);
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.05em;
  color: var(--wh-black-text);
  text-align: center;
  cursor: text;
}

.hero-search__guest-count:hover {
  border-color: color-mix(in srgb, var(--wh-black-text) 35%, var(--wh-field-border));
}

.hero-search__guest-count:focus {
  outline: none;
  border-color: var(--wh-orange-500);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--wh-orange-500) 25%, transparent);
}

.hero-search__dropdown-option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border: none;
  border-radius: 10px;
  appearance: none;
  -webkit-appearance: none;
  background-color: transparent;
  color: var(--wh-black-text);
  font: inherit;
  font-size: 0.98rem;
  font-weight: 500;
  line-height: 1.2;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.hero-search__dropdown-option-dot {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: transparent;
}

.hero-search__dropdown-option-label {
  min-width: 0;
}

.hero-search__dropdown-option:hover,
.hero-search__dropdown-option--hovered,
.hero-search__dropdown-option:focus-visible {
  background-color: #e8883a;
  color: #ffffff;
}

.hero-search__dropdown-option--active .hero-search__dropdown-option-dot {
  background-color: #d16510;
}

.hero-search__dropdown-option--active:hover .hero-search__dropdown-option-dot,
.hero-search__dropdown-option--active.hero-search__dropdown-option--hovered .hero-search__dropdown-option-dot,
.hero-search__dropdown-option--active:focus-visible .hero-search__dropdown-option-dot {
  background-color: #ffffff;
}

.hero-search__chevron {
  position: absolute;
  top: 50%;
  right: 22px;
  flex-shrink: 0;
  width: 12px;
  height: 8px;
  color: #1c211c;
  pointer-events: none;
  transform: translateY(-50%);
  transition: transform 0.2s ease;
}

.hero-search__field--open .hero-search__chevron {
  transform: translateY(-50%) rotate(180deg);
}

.hero-search__clear {
  position: absolute;
  top: 50%;
  right: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: transparent;
  color: #1c211c;
  cursor: pointer;
  transform: translateY(-50%);
  transition: opacity 0.15s ease;
}

.hero-search__clear svg {
  width: 12px;
  height: 12px;
}

.hero-search__clear:hover {
  opacity: 0.6;
}

.hero-search__submit {
  position: relative;
  z-index: 1;
  flex: 0 0 158px;
  height: 81px;
  border: none;
  border-radius: var(--wh-radius-lg);
  background: var(--wh-orange-500);
  color: var(--wh-white);
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: var(--wh-shadow);
  transition: background 0.15s ease;
}

.hero-search__submit:hover {
  background: var(--wh-orange-600);
}

.hero-search__submit:disabled,
.hero-search__submit--loading {
  cursor: wait;
}

.hero-search__submit:disabled:hover,
.hero-search__submit--loading:hover {
  background: var(--wh-orange-500);
}

@media (max-width: 1197px) {
  .hero-search,
  .hero-search.hero-search--split {
    display: grid;
    grid-template-columns: repeat(10, minmax(0, 1fr));
    column-gap: 2px;
    row-gap: 0;
    width: 100%;
    height: auto;
  }

  .hero-search__panel,
  .hero-search--split .hero-search__panel {
    display: contents;
  }

  .hero-search__field {
    width: auto;
    height: auto;
    min-height: 72px;
  }

  .hero-search__field--location {
    grid-column: 1 / 6;
    grid-row: 1;
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  .hero-search__field--animals {
    grid-column: 6 / 11;
    grid-row: 1;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-top-right-radius: var(--wh-radius-lg);
    border-bottom-right-radius: var(--wh-radius-lg);
  }

  .hero-search__field--animals .hero-search__dropdown-list {
    border-radius: 0 var(--wh-radius-lg) var(--wh-radius-lg) 0;
  }

  .hero-search__field--dates {
    grid-column: 1 / 5;
    grid-row: 2;
    margin-top: 2px;
    border-top-left-radius: var(--wh-radius-lg);
    border-bottom-left-radius: var(--wh-radius-lg);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  .hero-search__field--dates .hero-search__dropdown-panel--calendar {
    border-radius: var(--wh-radius-lg) 0 0 var(--wh-radius-lg);
  }

  .hero-search__field--guests {
    grid-column: 5 / 9;
    grid-row: 2;
    margin-top: 2px;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-top-right-radius: var(--wh-radius-lg);
    border-bottom-right-radius: var(--wh-radius-lg);
  }

  .hero-search__field--guests .hero-search__dropdown-panel {
    border-radius: 0 var(--wh-radius-lg) var(--wh-radius-lg) 0;
  }

  .hero-search__submit,
  .hero-search--split .hero-search__submit {
    grid-column: 9 / 11;
    grid-row: 2;
    width: auto;
    flex: none;
    min-height: 72px;
    height: auto;
    margin-top: 2px;
    border-radius: var(--wh-radius-lg);
  }
}

@media (--wh-mobile) {
  .hero-search,
  .hero-search.hero-search--split {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    column-gap: 2px;
    row-gap: 2px;
    width: 100%;
    height: auto;
  }

  .hero-search__panel,
  .hero-search--split .hero-search__panel {
    display: contents;
  }

  .hero-search__field--location {
    grid-column: 1 / -1;
    grid-row: 1;
    margin-top: 0;
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__field--location .hero-search__dropdown-list {
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__field--animals {
    grid-column: 1 / -1;
    grid-row: 2;
    margin-top: 0;
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__field--animals .hero-search__dropdown-list {
    top: calc(100% + 4px);
    bottom: auto;
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__field--dates {
    grid-column: 1 / -1;
    grid-row: 3;
    margin-top: 0;
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__field--dates .hero-search__dropdown-panel--calendar {
    top: auto;
    bottom: calc(100% + 4px);
    left: 0;
    right: 0;
    width: 100%;
    max-width: none;
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__field--guests {
    grid-column: 1;
    grid-row: 4;
    margin-top: 0;
    border-top-left-radius: var(--wh-radius-lg);
    border-bottom-left-radius: var(--wh-radius-lg);
    border-top-right-radius: var(--wh-radius-lg);
    border-bottom-right-radius: var(--wh-radius-lg);
  }

  .hero-search__field--guests .hero-search__dropdown-panel {
    border-radius: var(--wh-radius-lg);
  }

  .hero-search__submit,
  .hero-search--split .hero-search__submit {
    grid-column: 2;
    grid-row: 4;
    width: auto;
    flex: none;
    min-height: 72px;
    height: auto;
    margin-top: 0;
    border-radius: var(--wh-radius-lg);
  }
}

@media (max-width: 420px) {
  .hero-search__field--guests .hero-search__guest-btn {
    display: none;
  }

  .hero-search__field--guests .hero-search__guest-stepper {
    justify-content: flex-end;
    gap: 0;
  }
}
</style>
