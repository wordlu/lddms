<script lang="ts" setup>
import { staticFilesUrl } from '@/api_v1/data_source'
</script>
<template>
  <div class="PreProcessDoc navBar">
    <header class="text-header">雷达标定文档</header>
    <div class="doc_video">
      <div class="text-title">雷达标定视频介绍</div>
      <video controls>
        <source :src="`${staticFilesUrl}/statics/cali/cali.mp4`" type="video/mp4" />
      </video>
    </div>
    <div class="doc_video">
      <div class="text-title">示例文件</div>
      <ul>
        <li>
          <a :href="`${staticFilesUrl}/statics/cali/cali_test.csv`">
            <span class="aFont">cali_test.csv</span> </a
          >: 雷达点云文件. 近处目标板坐标为(15,0), 远处目标板坐标为(100,0).
          实际上远处目标板的坐标可以为(15+x,0), 只要 x>0 即可. 因为我们只关心目标板之间向量的方向.
        </li>
      </ul>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.PreProcessDoc {
  width: 100%;
  height: 100%;
  overflow-y: scroll;
  background-color: white;
  padding: 1rem 1.5rem;
  box-sizing: border-box;
}
.doc_video {
  width: 90%;
  ul {
    padding: 1rem 2rem;
  }
  li {
    line-height: 2.3rem;
    list-style-type: circle;
  }
  .aFont {
    color: green;
  }
}
.text-header {
  font-size: 1.8rem;
  height: 3rem;
  line-height: 3rem;
  font-weight: 600;
}
.text-title {
  font-size: 1.5rem;
  height: 3.5rem;
  line-height: 3.5rem;
  margin-top: 1rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}
</style>
