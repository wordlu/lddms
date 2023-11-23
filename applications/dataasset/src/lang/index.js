import Vue from 'vue'
import VueI18n from 'vue-i18n'
import axios from 'axios'
axios.defaults.withCredentials = true;
 
Vue.use(VueI18n);
 
const messages = {
  en: {},
  zh: {
    all:'123'
  },
  jp: {}
};

const i18n = new VueI18n({
  locale: 'en', 
  messages
});

axios.get('/langs/dataasset/zh.json').then(res=>{
  i18n.mergeLocaleMessage('zh', res.data)
}).catch((err)=>{
  console.log(err,'err')
})

axios.get('/langs/common/zh.json').then(res=>{
  i18n.mergeLocaleMessage('zh', res.data)
}).catch((err)=>{
  console.log(err,'err')
})

axios.get('/langs/dataasset/en.json').then(res=>{
  i18n.mergeLocaleMessage('en', res.data)
}).catch((err)=>{
  console.log(err,'err')
})

axios.get('/langs/common/en.json').then(res=>{
  i18n.mergeLocaleMessage('en', res.data)
}).catch((err)=>{
  console.log(err,'err')
})
 
export default i18n;