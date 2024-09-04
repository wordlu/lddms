<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// onMounted 钩子
onMounted(() => {
  data.lang = localStorage.getItem('lang') || 'zh-CN'
})

// 定义属性
interface Props {
  title: string
}
const props = defineProps<Props>()

// 定义数据
interface Data {
  lang: string
  langOptions: Array<{ value: string; label: string }>
}
const data = reactive<Data>({
  lang: 'zh-CN',
  langOptions: [
    { value: 'zh-CN', label: '中文' },
    { value: 'en', label: 'english' },
  ],
})
// 语言修改
function langChanged(val: string) {
  localStorage.setItem('lang', val)
  router.go(0)
}
</script>

<template>
  <div class="header">
    <!-- logo&标题 -->
    <div class="title">
      <router-link to="/">
        <img src="@/assets/ld_logo.png" alt="logo" />
      </router-link>
      <span>{{ props.title }}</span>
    </div>

    <!-- 右侧操作区域: 点云数据来源操作开关 & 语言切换 -->
    <div class="right-content">
      <!-- 语言切换 -->
      <el-select v-model="data.lang" size="default" @change="langChanged">
        <el-option
          v-for="item in data.langOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value" />
      </el-select>
    </div>
  </div>
</template>

<style scoped lang="scss">
.header {
  display: flex;
  height: 60px;
  justify-content: space-between;
  padding: 0;
  background-color: #373d41;
  color: #fff;
  align-items: center;
  font-size: 20px;

  .title {
    display: flex;
    align-items: center;

    a {
      display: flex;
      align-items: center;
    }

    img {
      height: 50px;
      margin-left: 10px;
    }

    span {
      margin-left: 15px;
    }
  }

  .right-content {
    display: flex;
    align-items: center;

    .el-select {
      margin-right: 10px;
      width: 110px;
    }
  }
}
</style>
