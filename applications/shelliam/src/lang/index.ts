import { createI18n } from "vue-i18n";
import axios from 'axios'
// import EN from "./en";
// import ZH from "./zh";

const messages = {
  en: {},
  zh: {},
  jp: {}
};

const i18n:any = createI18n({
  locale: "en", // 设置当前语言类型
  legacy: false, // 如果要支持compositionAPI，此项必须设置为false;
  globalInjection: true, // 全局注册$t方法
  messages,
});

mergeLocale('Menu')
mergeLocale('common')
mergeLocale('dmsshell')

function mergeLocale(project:any){
  for(let key in messages){
    axios.get(`/langs/${project}/${key}.json`).then((res:any)=>{
      i18n.global.mergeLocaleMessage(key, res.data)
    }).catch((err:any)=>{
      console.log(err,'err')
    })
  }
}

export default i18n;
