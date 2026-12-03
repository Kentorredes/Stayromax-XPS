import { setLanguage, getLanguage } from './i18n.js';
import '../site.js';
import '../scene-start.js';

if (import.meta.hot) {
  import.meta.hot.accept();
}

window.StayromaxI18n = { setLanguage, getLanguage };