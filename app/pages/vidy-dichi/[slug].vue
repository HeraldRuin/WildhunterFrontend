<script setup lang="ts">
definePageMeta({
  layout: 'home',
})

const route = useRoute()
const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : String(route.params.slug || '')

// Старый URL: /vidy-dichi/maral/ → /ohota-na-marala/
if (slug === 'maral') {
  await navigateTo('/ohota-na-marala/', { redirectCode: 301 })
}
else {
  throw createError({
    statusCode: 404,
    statusMessage: 'Страница не найдена',
    fatal: true,
  })
}
</script>
