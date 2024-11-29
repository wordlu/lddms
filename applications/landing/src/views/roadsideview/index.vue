<template>
  <div class="roadsideview">
    <iframe class="iframe-container" src="http://localhost:5173/pointcloud/roadsidevisualization" frameborder="0"></iframe>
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