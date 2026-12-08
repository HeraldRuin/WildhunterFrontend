<script setup lang="ts">
definePageMeta({
  layout: 'home',
})

const route = useRoute()
const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : String(route.params.slug || '')

// Старые URL /vidy-dichi/:slug/ → актуальные /ohota-na-...
const redirects: Record<string, string> = {
  maral: '/ohota-na-marala/',
  kaban: '/ohota-na-kabana/',
  los: '/ohota-na-losya/',
  kosulya: '/ohota-na-kosulyu/',
  'kosulya-evropeyskaya': '/ohota-na-kosulyu/',
  olen: '/ohota-na-olenya/',
  'olen-blagorodnyy': '/ohota-na-olenya/',
  'olen-pyatnistyy': '/ohota-na-olenya/',
  tur: '/ohota-na-tura/',
  'kavkazskiy-tur': '/ohota-na-tura/',
  'dagestanskiy-tur': '/ohota-na-tura/',
}

const target = redirects[slug]
if (target) {
  await navigateTo(target, { redirectCode: 301 })
}
else {
  throw createError({
    statusCode: 404,
    statusMessage: 'Страница не найдена',
    fatal: true,
  })
}
</script>
