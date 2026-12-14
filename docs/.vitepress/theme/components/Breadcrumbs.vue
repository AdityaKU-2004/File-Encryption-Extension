<script setup lang="ts">
import { computed } from 'vue';
import { useData, useRoute, withBase } from 'vitepress';

interface Crumb {
  label: string;
  link?: string;
}

const { page, frontmatter, theme } = useData();
const route = useRoute();

const normalizePath = (p: string) => p.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/$/, '') || '/';

const crumbs = computed<Crumb[]>(() => {
  if (frontmatter.value.layout === 'home') return [];

  const current = normalizePath(route.path);
  const sidebar = theme.value.sidebar;
  const trail: Crumb[] = [{ label: 'Home', link: withBase('/') }];

  if (Array.isArray(sidebar)) {
    for (const group of sidebar) {
      if (!Array.isArray(group.items)) continue;
      for (const item of group.items) {
        const target = normalizePath(withBase(item.link || ''));
        if (target === current) {
          if (group.text) {
            trail.push({ label: group.text });
          }
          trail.push({ label: item.text || page.value.title });
          return trail;
        }
      }
    }
  }

  if (page.value.title) {
    trail.push({ label: page.value.title });
  }
  return trail;
});
</script>

<template>
  <nav v-if="crumbs.length > 1" class="sv-breadcrumbs" aria-label="Breadcrumb">
    <template v-for="(crumb, index) in crumbs" :key="crumb.label + index">
      <a v-if="crumb.link && index < crumbs.length - 1" :href="crumb.link">
        {{ crumb.label }}
      </a>
      <span
        v-else
        :class="index === crumbs.length - 1 ? 'sv-breadcrumbs-current' : ''"
        :aria-current="index === crumbs.length - 1 ? 'page' : undefined"
      >
        {{ crumb.label }}
      </span>
      <span v-if="index < crumbs.length - 1" aria-hidden="true">/</span>
    </template>
  </nav>
</template>
