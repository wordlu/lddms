<template>
  <iframe :src="iframeUrl" frameborder="0" style="width: 100%;height: 100%;"></iframe>
</template>

<script>
export default {
  data(){
    return{
      iframeUrl:'http://127.0.0.1:5174/visualization'
    }
  },
  created(){
    this.iframeUrl += `?dataset=${this.$route.params.dataset}&prefix=${this.$route.params.prefix}`
  }
}
</script>

<style>

</style>