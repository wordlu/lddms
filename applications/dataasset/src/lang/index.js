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

  // if has not choose language
  // const language = (navigator.language || navigator.browserLanguage).toLowerCase()
  // const locales = Object.keys(messages)
  // for (const locale of locales) {
  //   if (language.indexOf(locale) > -1) {
  //     return locale
  //   }
  // }
  return 'zh'
}
const i18n = new VueI18n({
  locale: getLanguage(),
  // locale: 'en', 
  messages,
  // silentTranslationWarn: true,
})

// axios.get('/langs/dataasset/zh.json').then(res=>{
//   i18n.mergeLocaleMessage('zh', res.data)
// }).catch((err)=>{
//   console.log(err,'err')
// })

// axios.get('/langs/common/zh.json').then(res=>{
//   i18n.mergeLocaleMessage('zh', res.data)
// }).catch((err)=>{
//   console.log(err,'err')
// })

// axios.get('/langs/dataasset/en.json').then(res=>{
//   i18n.mergeLocaleMessage('en', res.data)
// }).catch((err)=>{
//   console.log(err,'err')
// })

// axios.get('/langs/common/en.json').then(res=>{
//   i18n.mergeLocaleMessage('en', res.data)
// }).catch((err)=>{
//   console.log(err,'err')
// })

mergeLocale('Menu')
mergeLocale('common')
mergeLocale('dataasset')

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