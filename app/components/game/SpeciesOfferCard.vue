<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { shouldShowOfferImage } from '~/utils/image'

const props = defineProps<{
  title: string
  image: string
  location: string
  animalTitle: string
  methods: string
  dates: string
  priceLabel: string
  bookTo: RouteLocationRaw | null
}>()

const showImage = computed(() => shouldShowOfferImage(props.image))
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
    </div>

    <div class="species-card__body">
      <h3 class="species-card__title">{{ title }}</h3>
      <p
        v-if="location"
        class="species-card__location"
      >
        {{ location }}
      </p>

      <dl class="species-card__facts">
        <div>
          <dt>Дичь</dt>
          <dd>{{ animalTitle }}</dd>
        </div>
        <div>
          <dt>Виды охоты</dt>
          <dd>{{ methods || 'уточняйте в хозяйстве' }}</dd>
        </div>
        <div>
          <dt>Даты сезона</dt>
          <dd>{{ dates }}</dd>
        </div>
      </dl>

      <p class="species-card__price">{{ priceLabel }}</p>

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

.species-card__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 16px 18px;
}

.species-card__title {
  margin: 0;
  font-family: "Inter", sans-serif;
  font-size: 18px;
  font-weight: 650;
  line-height: 1.3;
  color: var(--wh-black-text);
}

.species-card__location {
  margin: -6px 0 0;
  color: var(--wh-gray-600);
  font-family: "Inter", sans-serif;
  font-size: 14px;
}

.species-card__facts {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
}

.species-card__facts div {
  display: grid;
  grid-template-columns: 108px minmax(0, 1fr);
  gap: 8px;
}

.species-card__facts dt {
  margin: 0;
  color: var(--wh-gray-500);
  font-family: "Inter", sans-serif;
  font-size: 14px;
  font-weight: 500;
}

.species-card__facts dd {
  margin: 0;
  color: var(--wh-black-text);
  font-family: "Inter", sans-serif;
  font-size: 14px;
  line-height: 1.4;
}

.species-card__price {
  margin: 0;
  font-family: "Inter", sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: var(--wh-black-text);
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
