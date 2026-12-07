<script setup lang="ts">
definePageMeta({
  layout: 'home',
  path: '/vidy-dichi/',
})

await navigateTo('/blog/', {
  redirectCode: 301,
})
</script>
