import Vue from 'vue'
import Vuex from 'vuex'
import axios from 'axios'
axios.defaults.withCredentials = true;

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
  },
  getters: {
  },
  mutations: {
  },
  actions: {
    getLangs(){
      axios.get('/langs/dataasset/zh.json').then(res=>{
        console.log(res,'res')
      }).catch((err)=>{
        console.log(err,'err')
      })
    }
  },
  modules: {
  }
})
