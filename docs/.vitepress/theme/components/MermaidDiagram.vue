<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const props = defineProps<{
  encodedCode: string;
}>();

const { isDark } = useData();
const containerRef = ref<HTMLElement | null>(null);
const renderError = ref<string | null>(null);
const isRendered = ref(false);

const sourceCode = computed(() => {
  try {
    return decodeURIComponent(props.encodedCode);
  } catch {
    return props.encodedCode;
  }
});

let renderCounter = 0;

async function renderDiagram() {
  if (typeof window === 'undefined' || !containerRef.value) return;
  renderError.value = null;

  try {
    const mermaidMod = await import('mermaid');
    const mermaid = mermaidMod.default;

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: isDark.value ? 'dark' : 'default',
      themeVariables: isDark.value
        ? {
            background: '#080e1a',
            primaryColor: '#0e1628',
            primaryTextColor: '#f1f5f9',
            primaryBorderColor: '#22d3ee',
            lineColor: '#3b82f6',
            secondaryColor: '#0b1220',
            tertiaryColor: '#111c33',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
          }
        : {
            background: '#ffffff',
            primaryColor: '#eff6ff',
            primaryTextColor: '#0f172a',
            primaryBorderColor: '#16a34a',
            lineColor: '#15803d',
            secondaryColor: '#f4f9ff',
            tertiaryColor: '#dbeafe',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
          },
    });

    renderCounter += 1;
    const id = `sv-mermaid-${renderCounter}-${Math.random().toString(36).slice(2, 7)}`;
    const { svg } = await mermaid.render(id, sourceCode.value);

    const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const svgElement = parsed.documentElement;
    if (svgElement && svgElement.nodeName.toLowerCase() === 'svg') {
      const imported = document.importNode(svgElement, true);
      containerRef.value.replaceChildren(imported);
      isRendered.value = true;
    } else {
      renderError.value = 'Unable to parse rendered diagram.';
    }
  } catch (err) {
    renderError.value = err instanceof Error ? err.message : 'Diagram rendering failed.';
  }
}

onMounted(() => {
  renderDiagram();
});

watch(isDark, () => {
  renderDiagram();
});
</script>

<template>
  <div class="sv-mermaid-wrap">
    <div ref="containerRef" class="sv-mermaid-svg" />
    <pre v-if="!isRendered || renderError" class="sv-mermaid-fallback">{{ sourceCode }}</pre>
  </div>
</template>
