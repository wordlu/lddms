<template>
  <div class="roadsideview">
    <iframe class="iframe-container" src="http://localhost:5173/pointcloud/roadsidevisualization?dataset=jiaoyuanroad/20241128141233&deviceshub=[{%22id%22:%22mainlidar%22,%22type%22:%22lidar%22,%22x%22:205,%22y%22:30},{%22id%22:%22blindlidar%22,%22type%22:%22lidar%22,%22x%22:205,%22y%22:170},{%22id%22:%22vision1%22,%22type%22:%22camera%22,%22x%22:280,%22y%22:94},{%22id%22:%22perception%22,%22type%22:%22perception%22}]&cloudpointparams={%22color%22:%2200ffff%22,%22size%22:0.01}&isCollapsedConfig=true&currentSelectedSensor=[%22mainlidar%22,%22blindlidar%22,%22vision1%22,%22perception%22]" frameborder="0"></iframe>
  </div>
</template>
<script setup>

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