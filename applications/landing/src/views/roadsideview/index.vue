<template>
  <div class="roadsideview">
    <!-- <iframe class="iframe-container" src="/pointcloud/roadsidevisualization" frameborder="0"></iframe> -->
    <iframe class="iframe-container" :src="`http://loggertrash/pointcloud/realvisualization?allports=[{%22port%22:10101,%22type%22:%22lidar%22},{%22port%22:10102,%22type%22:%22camera%22},{%22port%22:10105,%22type%22:%22perception%22}]&portarray=${route.query.clear ? '' : '10101,10102,10105'}&cloudpointparams={%22color%22:%2200ffff%22,%22size%22:0.01}`" frameborder="0"></iframe>

  </div>
</template>
<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const route = useRoute()
</script>

<style lang="scss" scoped>
  .roadsideview {
    width: 100%;
    height: 100%;
    padding: 10px 10px 0;
    .iframe-container {
      width: 100%;
      height: 100%;
      border: none;
      border-radius: 10px;
    }
  }
</style>