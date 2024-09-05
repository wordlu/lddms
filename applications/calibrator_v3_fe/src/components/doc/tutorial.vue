<script lang="ts" setup>
import { staticFilesUrl, v3StaticFileUrl } from '@/api_v1/data_source'

const props = defineProps({
  // data: Device,
  data: {
    type: Object,
    default: {},
  },
})
</script>
<template>
  <div class="wrap">
    <header class="header">{{ data.name }}文档</header>
    <div v-for="(item, index) in data.videos" :key="index" class="content">
      <div class="title">{{ item.name }}</div>
      <video controls>
        <source :src="`${v3StaticFileUrl}${item.url}`" type="video/mp4" />
      </video>

      <div class="content">
        <div class="title">示例文件</div>
        <ul>
          <li v-for="(file, ind) in item.files" :key="ind">
            <a :href="`${v3StaticFileUrl}${file.url}`">
              <span class="aFont">{{ file.name }}</span>
            </a>
            : {{ file.desc }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.wrap {
  height: 100%;
  overflow-y: scroll;
  background-color: #18314b;
  color: #fff;
  padding: 1rem 1.5rem;
  box-sizing: border-box;
}
.content {
  padding-top: 24px;
  ul {
    padding: 1rem 2rem;
  }
  li {
    line-height: 2.3rem;
    list-style-type: circle;
  }
  .aFont {
    color: #409eff;
  }
}
.header {
  font-size: 1.8rem;
  height: 3rem;
  line-height: 3rem;
  font-weight: 600;
}
.title {
  font-size: 1.5rem;
  height: 3.5rem;
  line-height: 3.5rem;
  margin-top: 1rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}
</style>
