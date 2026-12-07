<script setup lang="ts">
definePageMeta({
  layout: 'home',
  key: route => route.path,
})

const route = useRoute()
const slug = computed(() => {
  const value = route.params.slug
  return Array.isArray(value) ? value[0] : String(value || '')
})

// Пока открыт только марал; остальные виды дичи отключены.
if (slug.value !== 'maral') {
  throw createError({
    statusCode: 404,
    statusMessage: 'Страница не найдена',
    fatal: true,
  })
}
</script>

<template>
  <GameSpeciesPage :animal-slug="slug" />
</template>
