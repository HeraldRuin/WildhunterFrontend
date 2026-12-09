<script setup lang="ts">
const { open: openLoginModal } = useLoginModal()
const { open: openRegisterModal } = useRegisterModal()
const { isAuthenticated } = useAuth()

const route = useRoute()
const menuRef = ref<HTMLElement | null>(null)
const isMenuOpen = ref(false)
const isUsefulOpen = ref(false)
const hoveredKey = ref<string | null>(null)
const isLogoNavigating = ref(false)

const menuItems = [
  { label: 'Для охотников', to: '/hunters/' },
  { label: 'Для охотохозяйств', to: '/hunting-farms/' },
]

const usefulItems = [
  { label: 'Блог', to: '/blog/' },
  { label: 'Базы', to: '/bases/' },
  { label: 'Регионы', to: '/locations/' },
  { label: 'Виды дичи', to: '/vidy-dichi/' },
]

const showNavMenu = computed(() => menuItems.length > 0)

function isCompactViewport() {
  return window.matchMedia('(max-width: 1024px)').matches
}

function onLogoClick() {
  if (!import.meta.client || !isCompactViewport()) return
  if (route.path === '/') return
  isLogoNavigating.value = true
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
  if (!isMenuOpen.value) {
    isUsefulOpen.value = false
  }
}

function toggleUseful() {
  isUsefulOpen.value = !isUsefulOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
  isUsefulOpen.value = false
  hoveredKey.value = null
}

async function openUsefulItem(to: string) {
  closeMenu()
  await navigateTo(to)
}

watch(() => route.fullPath, () => {
  closeMenu()
})

function handleDocumentClick(event: MouseEvent) {
  if (!menuRef.value?.contains(event.target as Node)) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<template>
  <header
    ref="menuRef"
    class="hero-header"
    :class="{ 'hero-header--menu-open': isMenuOpen }"
  >
    <div class="hero-header__left">
      <button
        v-if="showNavMenu"
        type="button"
        class="hero-header__burger"
        :class="{ 'hero-header__burger--open': isMenuOpen }"
        :aria-expanded="isMenuOpen"
        aria-haspopup="menu"
        aria-label="Меню"
        @click.stop="toggleMenu"
      >
        <svg class="hero-header__burger-icon" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <rect x="7" y="9" width="20" height="2.4" rx="1.2" fill="currentColor" />
          <rect x="7" y="15.8" width="20" height="2.4" rx="1.2" fill="currentColor" />
          <rect x="7" y="22.6" width="20" height="2.4" rx="1.2" fill="currentColor" />
        </svg>
      </button>
      <NuxtLink
        v-for="item in menuItems"
        :key="item.to"
        :to="item.to"
        class="hero-header__menu hero-header__menu--desktop"
        @click="closeMenu"
      >
        {{ item.label }}
      </NuxtLink>

      <div
        class="hero-header__useful hero-header__menu--desktop"
        :class="{ 'hero-header__useful--open': isUsefulOpen }"
      >
        <button
          type="button"
          class="hero-header__menu hero-header__useful-trigger"
          :aria-expanded="isUsefulOpen"
          aria-haspopup="menu"
          @click.stop="toggleUseful"
        >
          Полезное
          <svg
            class="hero-header__useful-chevron"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            aria-hidden="true"
          >
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <ul
          v-if="isUsefulOpen"
          class="hero-header__useful-list"
          role="menu"
          @mouseleave="hoveredKey = null"
        >
          <li v-for="item in usefulItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="wh-menu-item hero-header__dropdown-item"
              :class="{ 'wh-menu-item--hovered': hoveredKey === item.to }"
              role="menuitem"
              @mouseenter="hoveredKey = item.to"
              @click.prevent="openUsefulItem(item.to)"
            >
              {{ item.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>

    <NuxtLink
      to="/"
      class="hero-header__logo"
      aria-label="WH"
      @click="onLogoClick"
    >
      <CommonAppLogo :width="104" />
    </NuxtLink>

    <div class="hero-header__right">
      <div class="hero-header__socials">
        <LayoutAppSocialLinks variant="header" />
      </div>

      <div class="hero-header__actions">
        <CommonAuthUserMenu class="hero-header__user-menu" />

        <button
          v-if="!isAuthenticated"
          type="button"
          class="hero-header__register hero-header__register--desktop"
          @click="openRegisterModal"
        >
          Регистрация
        </button>

        <button
          v-if="!isAuthenticated"
          type="button"
          class="hero-header__login"
          @click="openLoginModal"
        >
          Вход
        </button>
      </div>
    </div>

    <ul
      v-if="showNavMenu && isMenuOpen"
      class="hero-header__dropdown-list"
      role="menu"
      @mouseleave="hoveredKey = null"
    >
      <li v-for="item in menuItems" :key="item.to">
        <NuxtLink
          :to="item.to"
          class="wh-menu-item hero-header__dropdown-item"
          :class="{ 'wh-menu-item--hovered': hoveredKey === item.label }"
          role="menuitem"
          @mouseenter="hoveredKey = item.label"
          @click="closeMenu"
        >
          {{ item.label }}
        </NuxtLink>
      </li>
      <li>
        <button
          type="button"
          class="wh-menu-item hero-header__dropdown-item hero-header__useful-mobile"
          :class="{ 'wh-menu-item--hovered': hoveredKey === 'useful' }"
          :aria-expanded="isUsefulOpen"
          @mouseenter="hoveredKey = 'useful'"
          @click.stop="toggleUseful"
        >
          Полезное
          <svg
            class="hero-header__useful-chevron"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            aria-hidden="true"
          >
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <ul
          v-if="isUsefulOpen"
          class="hero-header__nested-list"
          role="menu"
        >
          <li v-for="item in usefulItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="wh-menu-item hero-header__dropdown-item hero-header__dropdown-item--nested"
              :class="{ 'wh-menu-item--hovered': hoveredKey === item.to }"
              role="menuitem"
              @mouseenter="hoveredKey = item.to"
              @click.prevent="openUsefulItem(item.to)"
            >
              {{ item.label }}
            </NuxtLink>
          </li>
        </ul>
      </li>
    </ul>
  </header>

  <Teleport to="body">
    <div
      v-if="isLogoNavigating"
      class="hero-header__logo-spinner"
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
</template>

<style scoped>
.hero-header {
  position: relative;
  z-index: 50;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  width: calc(100vw - 160px);
  max-width: none;
  height: 112px;
  padding: 0 24px;
  border-radius: 0 0 12px 12px;
  background: var(--wh-white);
  box-shadow: var(--wh-shadow);
  overflow: visible;
}

.hero-header--menu-open {
  z-index: 60;
}

.hero-header__left,
.hero-header__right {
  display: flex;
  align-items: center;
  gap: 28px;
}

.hero-header__left {
  justify-content: flex-end;
  padding-top: 12px;
  padding-right: 104px;
}

.hero-header__right {
  justify-content: flex-start;
  gap: 16px;
}

.hero-header__actions {
  display: flex;
  align-items: center;
  gap: 28px;
  margin-left: auto;
}

.hero-header__socials {
  flex-shrink: 0;
  margin-top: 12px;
  margin-left: 104px;
}

@media (max-width: 1280px) {
  .hero-header__socials {
    display: none;
  }
}

.hero-header__burger {
  display: none;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--wh-black-text);
  cursor: pointer;
  flex-shrink: 0;
}

.hero-header__burger-icon {
  display: block;
  width: 34px;
  height: 34px;
}

.hero-header__menu {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 10px 0 12px;
  border: none;
  background: transparent;
  color: var(--wh-black-text);
  font: inherit;
  font-size: 18px;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: -0.9px;
  text-decoration: none;
  cursor: pointer;
}

.hero-header__useful {
  position: relative;
  display: inline-flex;
}

.hero-header__useful-trigger {
  gap: 6px;
}

.hero-header__useful-chevron {
  display: block;
  flex-shrink: 0;
  position: relative;
  top: 2px;
  color: var(--wh-orange-500);
  transition: transform 0.2s ease;
}

.hero-header__useful--open .hero-header__useful-chevron,
.hero-header__useful-mobile[aria-expanded='true'] .hero-header__useful-chevron {
  transform: rotate(180deg);
}

.hero-header__useful--open .hero-header__menu::after {
  opacity: 1;
  transform: scaleX(1);
}

.hero-header__useful-list {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  min-width: 180px;
  margin: 0;
  padding: 6px 8px;
  list-style: none;
  border: 1px solid var(--wh-gray);
  border-radius: 14px;
  background: var(--wh-white);
  box-shadow: var(--wh-shadow);
  color: var(--wh-black-text);
}

.hero-header__useful-list li,
.hero-header__nested-list li {
  list-style: none;
}

.hero-header__useful-mobile {
  justify-content: space-between;
  gap: 12px;
}

.hero-header__nested-list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0 0 0 12px;
  list-style: none;
}

.hero-header__menu::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: var(--wh-orange-500);
  opacity: 0;
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.28s ease, opacity 0.28s ease;
  pointer-events: none;
}

.hero-header__menu:hover::after {
  opacity: 1;
  transform: scaleX(1);
}

.hero-header__logo {
  justify-self: center;
  align-self: center;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  -webkit-tap-highlight-color: transparent;
  outline: none;
  background: transparent;
}

.hero-header__logo:focus,
.hero-header__logo:active {
  outline: none;
  background: transparent;
  -webkit-tap-highlight-color: transparent;
}

.hero-header__logo :deep(.app-logo) {
  width: 104px !important;
  max-width: 104px !important;
  height: auto !important;
}

.hero-header__user-menu {
  margin-top: 12px;
}

.hero-header__register {
  margin-top: 12px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--wh-orange-500);
  font: inherit;
  font-weight: 500;
  font-size: 18px;
  line-height: 18px;
  opacity: 0.8;
  letter-spacing: -0.9px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.hero-header__register:hover {
  color: var(--wh-orange-600);
}

.hero-header__login {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 126px;
  margin-top: 12px;
  padding: 16px 20px;
  border: none;
  border-radius: var(--wh-radius-lg);
  background: var(--wh-orange-500);
  color: var(--wh-white);
  font: inherit;
  font-size: 18px;
  font-weight: 500;
  line-height: 18px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.hero-header__login:hover {
  background: var(--wh-orange-600);
  transform: var(--wh-button-hover-lift);
}

.hero-header__dropdown-list {
  position: absolute;
  top: calc(100% + 8px);
  left: 12px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  min-width: 220px;
  max-width: calc(100vw - 24px);
  margin: 0;
  padding: 6px 8px;
  list-style: none;
  border: 1px solid var(--wh-gray);
  border-radius: 14px;
  background: var(--wh-white);
  box-shadow: var(--wh-shadow);
  color: var(--wh-black-text);
  pointer-events: auto;
}

.hero-header__dropdown-list li {
  list-style: none;
}

.hero-header__dropdown-item {
  display: flex;
  align-items: center;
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
  letter-spacing: -0.05em;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

@media (--wh-tablet) {
  .hero-header {
    width: calc(100vw - 24px);
    max-width: none;
    gap: 12px;
    height: 100px;
    min-height: 100px;
    padding: 0 16px;
  }

  .hero-header__left {
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }

  .hero-header__menu {
    padding: 0 0 4px;
  }

  .hero-header__right {
    gap: 12px;
  }

  .hero-header__actions {
    gap: 16px;
  }

  .hero-header__logo {
    -webkit-tap-highlight-color: transparent;
    outline: none;
    background: transparent;
  }

  .hero-header__logo :deep(.app-logo) {
    width: 86px !important;
    max-width: 86px !important;
  }
}

@media (--wh-mobile) {
  .hero-header {
    grid-template-columns: 1fr auto 1fr;
    justify-items: stretch;
    gap: 12px;
    width: 100vw;
    max-width: 100vw;
    margin-inline: calc(50% - 50vw);
    height: 86px;
    min-height: 86px;
    padding: 0 12px;
  }

  .hero-header__burger {
    display: inline-flex;
  }

  .hero-header__menu--desktop {
    display: none;
  }

  .hero-header__register--desktop {
    display: none;
  }

  .hero-header__left {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 0;
    padding-top: 0;
    padding-right: 0;
  }

  .hero-header__right {
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }

  .hero-header__actions {
    gap: 16px;
    margin-left: 0;
  }

  .hero-header__logo {
    justify-self: center;
    -webkit-tap-highlight-color: transparent;
    outline: none;
    background: transparent;
  }

  .hero-header__logo :deep(.app-logo) {
    width: 72px !important;
    max-width: 72px !important;
  }

  .hero-header__login {
    width: 96px;
  }
}

.hero-header__logo-spinner {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.55);
}

@media (--wh-desktop) {
  .hero-header__logo-spinner {
    display: none;
  }
}
</style>
