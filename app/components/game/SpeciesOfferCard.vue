<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { shouldShowOfferImage } from '~/utils/image'

const props = withDefaults(defineProps<{
  title: string
  image: string
  location: string
  rating?: number
  animalTitle: string
  priceLabel: string
  bookTo: RouteLocationRaw | null
}>(), {
  rating: 0,
})

const showImage = computed(() => shouldShowOfferImage(props.image))
const hasAnimal = computed(() => Boolean(props.animalTitle.trim()))
const ratingLabel = computed(() => (
  props.rating > 0 ? props.rating.toFixed(1).replace('.', ',') : ''
))
</script>

<template>
  <article class="species-card">
    <div class="species-card__media">
      <CommonDeferredImage
        v-if="showImage"
        :src="image"
        :alt="title"
      />
      <div
        v-else
        class="species-card__placeholder"
      >
        Фото отсутствует
      </div>
      <div
        v-if="location || rating > 0"
        class="species-card__rating"
      >
        <div
          v-if="rating > 0"
          class="species-card__score-row"
        >
          <span class="species-card__star">★</span>
          <span class="species-card__score">{{ ratingLabel }}</span>
        </div>
        <p
          v-if="location"
          class="species-card__location-badge"
        >
          {{ location }}
        </p>
      </div>
    </div>

    <div class="species-card__body">
      <div class="species-card__row">
        <h3 class="species-card__title">{{ title }}</h3>
        <p
          v-if="priceLabel"
          class="species-card__price"
        >
          {{ priceLabel }}
        </p>
      </div>

      <div class="species-card__animals">
        <template v-if="hasAnimal">
          <span class="species-card__animals-label">Животные для охоты:</span>
          <ul class="species-card__animals-list">
            <li class="species-card__animal-item">
              {{ animalTitle }}
            </li>
          </ul>
        </template>
        <span
          v-else
          class="species-card__animals-empty"
        >
          Сейчас охота недоступна
        </span>
      </div>

      <div class="species-card__actions">
        <NuxtLink
          v-if="bookTo"
          class="btn btn--primary species-card__button"
          :to="bookTo"
        >
          Забронировать
        </NuxtLink>
        <NuxtLink
          class="species-card__contact"
          to="/support/"
        >
          Связаться
        </NuxtLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.species-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--wh-gray-200);
  border-radius: var(--wh-radius);
  background: #fff;
}

.species-card__media {
  position: relative;
  overflow: hidden;
  aspect-ratio: 288 / 210;
  background: var(--wh-gray-100);
}

.species-card__media :deep(img),
.species-card__placeholder {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.species-card__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  color: var(--wh-gray-500);
  font-family: "Inter", sans-serif;
  text-align: center;
}

.species-card__rating {
  position: absolute;
  right: 14px;
  bottom: 14px;
  left: 14px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.species-card__score-row {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
}

.species-card__star {
  color: #f2c100;
  font-size: 0.875rem;
  line-height: 1.3;
  text-shadow: 0 1px 3px rgb(0 0 0 / 35%);
}

.species-card__score {
  font-family: "Inter", system-ui, sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.05em;
  color: #ffffff;
  text-shadow: 0 1px 3px rgb(0 0 0 / 35%);
}

.species-card__location-badge {
  margin: 0;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
  font-family: "Inter", system-ui, sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.2;
  letter-spacing: -0.05em;
  text-align: right;
  color: rgb(255 255 255 / 90%);
  text-shadow: 0 1px 3px rgb(0 0 0 / 35%);
}

.species-card__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 16px 18px;
}

.species-card__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.species-card__title {
  margin: 0;
  font-family: "Inter", sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 130%;
  letter-spacing: -0.05em;
  color: var(--wh-black-text);
}

.species-card__price {
  margin: 0;
  flex-shrink: 0;
  font-family: "Inter", sans-serif;
  font-size: 15px;
  font-weight: 500;
  line-height: 120%;
  letter-spacing: -0.05em;
  color: var(--wh-black-text);
  white-space: nowrap;
}

.species-card__animals {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  overflow: hidden;
}

.species-card__animals-label {
  flex-shrink: 0;
  font-family: "Inter", sans-serif;
  font-size: 12px;
  font-weight: 600;
  line-height: 130%;
  letter-spacing: -0.05em;
  color: var(--wh-orange-500);
  white-space: nowrap;
}

.species-card__animals-list {
  display: contents;
  margin: 0;
  padding: 0;
  list-style: none;
}

.species-card__animal-item {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  min-width: 0;
  padding: 4px 8px;
  border: 1px solid var(--wh-gray-200);
  border-radius: 8px;
  background: var(--wh-white);
  font-family: "Inter", sans-serif;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: var(--wh-black-text);
  white-space: nowrap;
}

.species-card__animals-empty {
  font-family: "Inter", sans-serif;
  font-size: 12px;
  font-weight: 600;
  line-height: 130%;
  letter-spacing: -0.05em;
  color: #e53935;
}

.species-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
}

.species-card__button,
.species-card__contact {
  min-height: 40px;
  padding: 8px 16px;
  font-family: "Inter", sans-serif;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.species-card__contact {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--wh-gray-200);
  border-radius: 999px;
  color: var(--wh-black-text);
  background: #fff;
}

.species-card__contact:hover {
  border-color: var(--wh-orange-500);
  color: var(--wh-orange-text);
}
</style>
