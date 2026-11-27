<!-- Pengganti AppButton mobile (ion-button). Variabel CSS-nya sama, jadi gaya panel tetap berlaku. -->
<template>
  <button
    type="button"
    :class="['app-button', `app-button--${variant}`, `app-button--fill-${fill}`, { 'app-button--block': expand }]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'primary' },
  fill: { type: String, default: 'solid' },
  expand: { type: String, default: '' },
  disabled: Boolean,
})
</script>

<style scoped>
.app-button {
  --background: var(--poliland-green);
  --color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--min-height, 44px);
  padding: var(--padding-top, 0) var(--padding-end, 16px) var(--padding-bottom, 0) var(--padding-start, 16px);
  border: 0;
  border-radius: var(--border-radius, var(--radius-control));
  background: var(--background);
  color: var(--color);
  font: 600 14px/1.2 var(--font-primary);
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  transition: transform var(--dur-instant) var(--ease-out);
}

.app-button--block { width: 100%; }
.app-button:not(:disabled):active { transform: scale(0.97); }
.app-button:disabled { cursor: not-allowed; opacity: 0.55; }
.app-button:focus-visible { outline: 3px solid var(--poliland-gold); outline-offset: 2px; }
.app-button--neutral { --background: var(--surface-muted); --color: var(--text-primary); }
.app-button--fill-clear { --background: transparent; }
</style>
