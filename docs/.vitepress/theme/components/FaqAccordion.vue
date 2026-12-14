<script setup lang="ts">
import { computed, ref } from 'vue';

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const props = defineProps<{
  items: FaqItem[];
}>();

const selectedCategory = ref<string>('All');
const openIndices = ref<Set<number>>(new Set([0]));

const categories = computed(() => {
  const unique = new Set(props.items.map((item) => item.category));
  return ['All', ...Array.from(unique)];
});

const filteredItems = computed(() => {
  if (selectedCategory.value === 'All') {
    return props.items;
  }
  return props.items.filter((item) => item.category === selectedCategory.value);
});

function toggleItem(idx: number) {
  const next = new Set(openIndices.value);
  if (next.has(idx)) {
    next.delete(idx);
  } else {
    next.add(idx);
  }
  openIndices.value = next;
}

function expandAll() {
  openIndices.value = new Set(filteredItems.value.map((_, i) => i));
}

function collapseAll() {
  openIndices.value = new Set();
}

function selectCategory(cat: string) {
  selectedCategory.value = cat;
  openIndices.value = new Set([0]);
}
</script>

<template>
  <div class="sv-faq-root">
    <div class="sv-faq-toolbar">
      <div class="sv-faq-filters" role="tablist" aria-label="Filter FAQ by category">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          role="tab"
          :aria-selected="selectedCategory === cat"
          class="sv-faq-tab"
          :class="{ active: selectedCategory === cat }"
          @click="selectCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>

      <div class="sv-faq-actions">
        <button type="button" class="sv-faq-action-btn" @click="expandAll">Expand all</button>
        <button type="button" class="sv-faq-action-btn" @click="collapseAll">Collapse all</button>
      </div>
    </div>

    <div class="sv-faq-list">
      <div
        v-for="(item, index) in filteredItems"
        :key="item.question"
        class="sv-faq-item"
        :class="{ open: openIndices.has(index) }"
      >
        <button
          type="button"
          class="sv-faq-trigger"
          :aria-expanded="openIndices.has(index)"
          :aria-controls="`faq-panel-${index}`"
          @click="toggleItem(index)"
        >
          <span class="sv-faq-question">
            <span class="sv-faq-category">{{ item.category }}</span>
            <span>{{ item.question }}</span>
          </span>
          <span class="sv-faq-chevron" aria-hidden="true">
            {{ openIndices.has(index) ? '−' : '+' }}
          </span>
        </button>

        <div
          v-show="openIndices.has(index)"
          :id="`faq-panel-${index}`"
          class="sv-faq-panel"
        >
          <p>{{ item.answer }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sv-faq-root {
  margin: 1.25rem 0 2rem;
}

.sv-faq-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.sv-faq-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.sv-faq-tab {
  padding: 0.42rem 0.85rem;
  font-size: 0.82rem;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid var(--sv-card-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.sv-faq-tab:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.sv-faq-tab.active {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.sv-faq-actions {
  display: flex;
  gap: 0.5rem;
}

.sv-faq-action-btn {
  padding: 0.35rem 0.65rem;
  font-size: 0.78rem;
  font-weight: 500;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-3);
  background: transparent;
  cursor: pointer;
}

.sv-faq-action-btn:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}

.sv-faq-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sv-faq-item {
  border-radius: 12px;
  border: 1px solid var(--sv-card-border);
  background: var(--sv-card-bg);
  box-shadow: var(--sv-card-shadow);
  overflow: hidden;
  transition: border-color 0.18s ease;
}

.sv-faq-item.open {
  border-color: var(--vp-c-brand-1);
}

.sv-faq-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  text-align: left;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--vp-c-text-1);
}

.sv-faq-question {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.96rem;
  font-weight: 600;
}

.sv-faq-category {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.sv-faq-chevron {
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  flex-shrink: 0;
}

.sv-faq-panel {
  padding: 0 1.25rem 1.1rem;
  border-top: 1px solid var(--vp-c-divider);
}

.sv-faq-panel p {
  margin: 0.85rem 0 0 !important;
  font-size: 0.92rem;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}
</style>
