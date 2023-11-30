import Vue from 'vue'
import VueI18n from 'vue-i18n'
import axios from 'axios'
axios.defaults.withCredentials = true;
import Cookies from 'js-cookie'
 
Vue.use(VueI18n);
 
const messages = {
  en: {},
  zh: {},
  jp: {}
};

export function getLanguage() {
  const chooseLanguage = Cookies.get('language')
  if (chooseLanguage) return chooseLanguage
  return 'zh'
}

const i18n = new VueI18n({
  locale: getLanguage(),
  // locale: 'en', 
  messages,
  // silentTranslationWarn: true,
})

mergeLocale('Menu')
mergeLocale('common')
mergeLocale('dataasset')

i18n.locale = getLanguage()

function mergeLocale(project){
  for(let key in messages){
    axios.get(`/langs/${project}/${key}.json`).then(res=>{
      i18n.mergeLocaleMessage(key, res.data)
    }).catch((err)=>{
      console.log(err,'err')
    })
  }
}
 
export default i18n;