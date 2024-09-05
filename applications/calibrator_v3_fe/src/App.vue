<script setup lang="ts">
import { ElConfigProvider } from 'element-plus'
// import zhCN from 'element-plus/lib/locale/lang/zh-cn'
// import en from 'element-plus/lib/locale/lang/en'

import zhCN from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import { reactive } from 'vue'
import { setBaseUrl } from './utils/http'
import { clearCache } from '@/api_v1/data_source'
const langData = reactive<{ locale: any }>({ locale: zhCN })

const lang = localStorage.getItem('lang') || 'zh-CN'
if (lang === 'en') {
  langData.locale = en
}
const ip = location.hostname || 'localhost'
const port = location.port || 8001
// 配置请求的根路径
setBaseUrl(`http://${ip}:${port}/cali/api/s1/v1/`)

// setBaseUrl(`http://10.86.24.78:10081/cali/api/s1/v1/`)
// setBaseUrl(`http://192.168.198.129:10081/cali/api/s1/v1/`)

// 清除服务端缓存数据
clearCache()
</script>

<template>
  <el-config-provider :locale="langData.locale">
    <router-view></router-view>
  </el-config-provider>
</template>
<style lang="scss">
.navBar::-webkit-scrollbar    //滚动条整体部分
{
  width: 5px;
  height: 10px;
  background-color: #b5b1b1;
}
.navBar::-webkit-scrollbar-track       //scroll轨道背景
{
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  background-color: black;
}
// 滚动条中能上下移动的小块
.navBar::-webkit-scrollbar-thumb {
  border-radius: 10px;
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.3);
  background-color: #b5b1b1;
}
</style>
