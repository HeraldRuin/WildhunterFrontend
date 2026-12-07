<script setup lang="ts">
defineProps<{
  accusative: string
  biology: string
  methods: string[]
  dates: string[]
}>()

const included = [
  'Проживание',
  'Питание',
  'Услуги егеря',
  'Оформление разрешений',
]

const separate = [
  'Трансфер',
  'Трофейный сбор',
  'Обработка шкуры',
]
</script>

<template>
  <section class="species-about">
    <div class="container species-about__inner">
      <article>
        <h2>Биология и трофейные качества</h2>
        <p>{{ biology }}</p>
      </article>

      <article>
        <h2>Сроки и способы</h2>
        <p v-if="methods.length">
          В хозяйствах на этой странице охота на {{ accusative }} идёт такими способами: {{ methods.join(', ') }}.
        </p>
        <p v-else>
          Способ охоты — загонная, с подхода, с вышки или другой — указан в карточке хозяйства.
        </p>
        <p v-if="dates.length">
          Открытые периоды, которые хозяйства уже опубликовали: {{ dates.join('; ') }}.
        </p>
        <p v-else>
          Даты сезона зависят от региона и публикуются в карточке охотхозяйства.
        </p>
      </article>

      <article>
        <h2>Что входит в стоимость</h2>
        <p>
          Цена охоты и проживание в карточке хозяйства показаны раздельно. Состав пакета нужно сверять перед бронированием: у разных баз он отличается.
        </p>
        <div class="species-about__columns">
          <div>
            <h3>Обычно входит в организацию</h3>
            <ul>
              <li
                v-for="item in included"
                :key="item"
              >
                {{ item }}
              </li>
            </ul>
          </div>
          <div>
            <h3>Оплачивается отдельно</h3>
            <ul>
              <li
                v-for="item in separate"
                :key="item"
              >
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.species-about {
  padding-block: 48px 8px;
}

.species-about__inner.container {
  display: flex;
  flex-direction: column;
  gap: 36px;
  width: min(100% - 32px, 1240px);
}

.species-about h2 {
  margin: 0 0 12px;
  font-family: "UNCAGE", sans-serif;
  font-size: 28px;
  font-weight: 400;
  line-height: 1.15;
  text-transform: uppercase;
  color: var(--wh-black-text);
}

.species-about h3 {
  margin: 0 0 8px;
  font-family: "Inter", sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: var(--wh-black-text);
}

.species-about p {
  margin: 0 0 12px;
  max-width: 78ch;
  font-family: "Inter", sans-serif;
  font-size: 16px;
  line-height: 1.55;
  color: var(--wh-black-text);
}

.species-about__columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 40px;
}

.species-about ul {
  margin: 0;
  padding-left: 18px;
  font-family: "Inter", sans-serif;
  font-size: 16px;
  line-height: 1.55;
  color: var(--wh-black-text);
}

@media (--wh-mobile) {
  .species-about h2 {
    font-size: 24px;
  }

  .species-about__columns {
    grid-template-columns: 1fr;
  }
}
</style>
