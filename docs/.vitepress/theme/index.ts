import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import Breadcrumbs from './components/Breadcrumbs.vue';
import FaqAccordion from './components/FaqAccordion.vue';
import MermaidDiagram from './components/MermaidDiagram.vue';
import ReadingProgress from './components/ReadingProgress.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(ReadingProgress),
      'doc-before': () => h(Breadcrumbs),
    });
  },
  enhanceApp({ app }) {
    app.component('MermaidDiagram', MermaidDiagram);
    app.component('FaqAccordion', FaqAccordion);
  },
};
