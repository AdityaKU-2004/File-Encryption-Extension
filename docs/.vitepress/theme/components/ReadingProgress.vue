<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const progress = ref(0);
let rafId: number | null = null;

function updateProgress() {
  rafId = null;
  const docEl = document.documentElement;
  const scrollTop = window.scrollY || docEl.scrollTop;
  const scrollHeight = docEl.scrollHeight - docEl.clientHeight;
  if (scrollHeight <= 0) {
    progress.value = 0;
    return;
  }
  const ratio = Math.min(1, Math.max(0, scrollTop / scrollHeight));
  progress.value = ratio;
}

function onScroll() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(updateProgress);
}

onMounted(() => {
  updateProgress();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
  }
});
</script>

<template>
  <div class="sv-reading-progress" aria-hidden="true">
    <div
      class="sv-reading-progress-bar"
      :style="{ transform: `scaleX(${progress})` }"
    />
  </div>
</template>
