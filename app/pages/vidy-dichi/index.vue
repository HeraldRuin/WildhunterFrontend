<script setup lang="ts">
import type { BreadcrumbItem } from '~/types/breadcrumb'

interface SpeciesCard {
  slug: string
  title: string
  image: string
  to: string
}

definePageMeta({
  layout: 'home',
  path: '/vidy-dichi/',
})

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Главная', to: '/' },
  { label: 'Виды дичи' },
]

useHead({
  title: 'Виды дичи — охота в России',
  meta: [
    {
      name: 'description',
      content: 'Виды дичи для охоты в России: кабан, косуля, лось, марал, олень, тур. Подбор охотхозяйств и условий охоты на Wild Hunter.',
    },
  ],
})

const speciesList: SpeciesCard[] = [
  {
    slug: 'kaban',
    title: 'Охота на кабана',
    image: '/images/blog/okhota-na-kabana.webp',
    to: '/ohota-na-kabana/',
  },
  {
    slug: 'kosulya',
    title: 'Охота на косулю',
    image: '/images/blog/okhota-na-kosulyu.jpg',
    to: '/ohota-na-kosulyu/',
  },
  {
    slug: 'los',
    title: 'Охота на лося',
    image: '/images/blog/okhota-na-losya.jpg',
    to: '/ohota-na-losya/',
  },
  {
    slug: 'maral',
    title: 'Охота на марала',
    image: '/images/blog/okhota-na-marala.jpg',
    to: '/ohota-na-marala/',
  },
  {
    slug: 'olen',
    title: 'Охота на оленя',
    image: '/images/blog/okhota-na-olenya.jpg',
    to: '/ohota-na-olenya/',
  },
  {
    slug: 'tur',
    title: 'Охота на тура',
    image: '/images/blog/okhota-na-tura.jpg',
    to: '/ohota-na-tura/',
  },
]

const isSearching = ref(false)
const isNavigating = ref(false)

async function openSpecies(item: SpeciesCard) {
  if (isNavigating.value) {
    return
  }

  isNavigating.value = true

  try {
    await navigateTo(item.to)
  }
  catch {
    isNavigating.value = false
  }
}

async function handleSearch(payload: Record<string, string>) {
  if (isSearching.value) {
    return
  }

  isSearching.value = true

  try {
    await navigateTo({
      path: '/bases/',
      query: payload,
    })
  }
  catch {
    isSearching.value = false
  }
}
</script>

<template>
  <div class="species-page">
    <section class="species-hero">
      <div class="species-hero__header">
        <HomeHeroHeader />
      </div>
      <div class="species-hero__panel">
        <p class="species-hero__heading">Организуйте охоту с понятными расходами для каждого</p>
        <HomeHeroSearchForm :loading="isSearching" @search="handleSearch" />
      </div>
    </section>

    <div class="species-listing">
      <div class="container species-listing__frame">
        <AppBreadcrumbs
          :items="breadcrumbs"
          class="species-listing__breadcrumbs"
        />

        <div class="species-listing__inner">
          <h1 class="species-listing__title">
            Виды дичи
          </h1>

          <div class="species-listing__grid">
            <article
              v-for="item in speciesList"
              :key="item.slug"
              class="species-card"
            >
              <h2 class="species-card__title">{{ item.title }}</h2>
              <img
                class="species-card__image"
                :src="item.image"
                :alt="item.title"
                width="290"
                height="200"
                loading="lazy"
              >
              <NuxtLink
                class="species-card__button"
                :to="item.to"
                @click.prevent="openSpecies(item)"
              >
                Подробнее
              </NuxtLink>
            </article>
          </div>
        </div>
      </div>
    </div>

    <LayoutAppFooter />

    <Teleport to="body">
      <div
        v-if="isNavigating"
        class="species-page__loading-overlay"
        aria-live="polite"
        aria-busy="true"
      >
        <CommonSpinner
          variant="ring"
          size="lg"
          label="Загрузка"
        />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.species-hero {
  position: relative;
  z-index: 2;
  min-height: 680px;
  background:
    linear-gradient(180deg, rgba(17, 24, 39, 0.08) 0%, rgba(17, 24, 39, 0.18) 100%),
    url('/images/headBlock.webp') center / 100% 100% no-repeat;
  color: var(--wh-white);
}

.species-hero__header {
  position: relative;
  z-index: 30;
  display: flex;
  justify-content: center;
  padding-inline: 12px;
  pointer-events: none;
}

.species-hero__header > * {
  pointer-events: auto;
}

.species-hero__panel {
  position: absolute;
  top: 268px;
  left: 50%;
  z-index: 21;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  width: 1500px;
  max-width: calc(100% - 24px);
  transform: translateX(-50%);
}

.species-hero__heading {
  width: 100%;
  margin: 0;
  text-align: center;
  color: var(--wh-white);
  font-family: 'Manrope', system-ui, sans-serif;
  font-size: 48px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45), 0 4px 18px rgba(0, 0, 0, 0.35);
}

.species-listing {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding-block: 56px 80px;
  background: var(--wh-white);
}

.species-listing__frame.container {
  width: min(100% - 32px, 1800px);
}

.species-listing__inner {
  width: min(100%, 1240px);
  margin-inline: auto;
}

.species-listing__breadcrumbs {
  margin: 0 0 28px 22px;
}

.species-listing__title {
  margin: 0 0 40px;
  font-family: 'UNCAGE', sans-serif;
  font-weight: 400;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -0.03em;
  text-transform: uppercase;
  text-align: center;
  color: var(--wh-black-text);
}

.species-listing__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.species-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 30px 30px;
  background: var(--wh-white);
  border: 1px solid var(--wh-field-border);
  border-radius: var(--wh-radius);
  box-shadow: var(--wh-shadow);
}

.species-card__title {
  margin: 0 0 16px;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.45;
  text-align: center;
  color: var(--wh-black-text);
}

.species-card__image {
  display: block;
  width: 100%;
  height: 200px;
  margin-bottom: 16px;
  object-fit: cover;
}

.species-card__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 48px;
  margin-top: auto;
  padding: 14px 24px;
  border: none;
  border-radius: var(--wh-radius-lg);
  background: var(--wh-orange-500);
  color: var(--wh-white);
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.47;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.species-card__button:hover {
  background: var(--wh-orange-600);
  transform: var(--wh-button-hover-lift);
}

.species-page__loading-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.55);
}

@media (--wh-tablet) {
  .species-hero {
    min-height: 760px;
  }

  .species-hero__panel {
    top: 240px;
    width: 100%;
    max-width: none;
    padding-inline: 12px;
  }

  .species-hero__heading {
    font-size: 32px;
  }

  .species-listing {
    padding-block: 40px 64px;
  }

  .species-listing__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .species-listing__title {
    font-size: 28px;
  }
}

@media (--wh-mobile) {
  .species-hero {
    min-height: 0;
    padding-bottom: 32px;
    background-size: cover;
  }

  .species-hero__panel {
    position: static;
    top: auto;
    width: 100%;
    margin-top: 28px;
    transform: none;
    gap: 20px;
  }

  .species-hero__heading {
    font-size: 26px;
  }

  .species-listing {
    padding-block: 32px 48px;
  }

  .species-listing__title {
    margin-bottom: 24px;
    font-size: 22px;
  }

  .species-listing__grid {
    grid-template-columns: 1fr;
  }

  .species-card {
    padding: 20px;
  }
}
</style>
