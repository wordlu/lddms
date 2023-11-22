import Vue from 'vue'
import VueI18n from 'vue-i18n'
import store from '../store/index'
 
Vue.use(VueI18n);
 
const messages = {
  en: {},
  zh: {},
  jp: {}
};

const i18n = new VueI18n({
  locale: 'zh', 
  messages
});

await store.actions.getLangs();
 
export default i18n;