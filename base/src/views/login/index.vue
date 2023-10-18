<template>
  <div id="Login">
    <commonVue v-if="$keycloak.client_name !== 'ca' && $keycloak.client_name !== 'cx' && $keycloak.client_name !== 'cexun'"/>
    <dmsVue v-else/>
  </div>
</template>

<script>
import commonVue from './components/common.vue'
import dmsVue from './components/dms.vue'
export default {
  components:{
    commonVue , dmsVue
  },
  name: 'Login',
  data() {
    return {

    }
  },
  created(){
    console.log(process.env,'process')
    console.log(process.env.NODE_ENV,'process.ENV')
  },
  mounted() {

  },
  computed: {

  },
  methods: {

  }
}
</script>

<style lang="scss">
#Login{
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
}
</style>
