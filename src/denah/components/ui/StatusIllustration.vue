<!-- Versi ringkas StatusIllustration mobile, hanya untuk "hasil tidak ditemukan". -->
<template>
  <section class="status-state" role="status">
    <img :src="image" alt="" width="1536" height="1024" decoding="async" />
    <component :is="`h${headingLevel}`">{{ title }}</component>
    <p>{{ description }}</p>
  </section>
</template>

<script setup>
import image from '../../assets/mascot/no-result.webp'

defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  headingLevel: { type: Number, default: 3 },
})
</script>

<style scoped>
.status-state { display: grid; justify-items: center; gap: 4px; padding: 12px; text-align: center; }
.status-state img { width: min(190px, 100%); height: auto; }
.status-state :is(h2, h3, h4) { margin: 0; font-family: var(--font-display); font-size: 17px; font-weight: 650; color: var(--text-primary); }
.status-state p { margin: 0; font-size: 13px; line-height: 1.5; color: var(--text-secondary); }
</style>
