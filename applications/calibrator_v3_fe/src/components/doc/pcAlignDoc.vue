<script lang="ts" setup>
import { staticFilesUrl } from '@/api_v1/data_source'
const mainList = [
  {
    name: '目标点云文件',
    label: 'dest.csv',
    path: staticFilesUrl + '/statics/pc_align/dest.csv',
  },
  {
    name: '源点云文件',
    label: 'src.csv',
    path: staticFilesUrl + '/statics/pc_align/src.csv',
  },
]
</script>
<template>
  <div class="PreProcessDoc navBar">
    <header class="text-header">雷达配准文档</header>
    <div class="doc_video">
      <div class="text-title">雷达配准视频介绍</div>
      <video controls>
        <source :src="`${staticFilesUrl}/statics/pc_align/pc_align.mov`" type="video/mp4" />
      </video>
    </div>
    <div class="doc_video">
      <div class="text-title">示例文件</div>
      <ul>
        <li v-for="(item, index) in mainList" :key="index">
          <a :href="item.path">
            <span class="aFont">{{ item.label }}</span></a
          >: {{ item.name }}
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
