<script setup lang="ts">
import { reactive, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useIndexStore } from '@/store/modules'
import TopSide from './TopSide.vue'
import { logout } from '@/api_v1/data_source'
import { setSceneGrid, changeSceneProp } from '@/basic_data/scene_data'
import { changePcProp } from '@/basic_data/point_cloud'

import SetPointSize from '@/components/components/setPointSize.vue'

import { Icon } from '@iconify/vue'

const { t } = useI18n()
const router = useRouter()

const indexStore = useIndexStore()

const isSingle = ref<boolean>() // 控制是否开启单机版

// onMounted 钩子
onMounted(() => {
  data.lang = localStorage.getItem('lang') || 'zh-CN'

  // 根据缓存获取是否是单机版
  const is_single = localStorage.getItem('isSingle') === '1'
  indexStore.isSingle = is_single
  isSingle.value = is_single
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
  // location.reload()
}
//退出
//TODO接口请求未写
const logOut = () => {
  logout().then((res) => {
    if (res.status === 200) {
      sessionStorage.removeItem('sessionId')
      router.push('/login')
    }
  })
}

function changeSingle(val: boolean) {
  indexStore.isSingle = val
  localStorage.setItem('isSingle', val ? '1' : '0')
}

// 根据缓存的可视化参数,设置视图
function handleInitProps(params: any) {
  setSceneGrid(params)
}

// 处理可视化属性改变的事件
function handlePropChange(key: string, value: any) {
  switch (key) {
    case 'configAreaVisible':
      indexStore.configAreaVisible = value
      break
    case 'pointSize':
      changePcProp(key, value)
      break
    default:
      changeSceneProp(key, value)
  }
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
    <!-- new需求 菜单放header -->
    <div class="header_menu_list">
      <TopSide></TopSide>
    </div>

    <!-- <div class="mr-12">
      <el-switch
        v-model="isSingle"
        size="large"
        active-text="单机版"
        inactive-text="网络版"
        @change="changeSingle" />
    </div> -->

    <!-- 可视化调整区域 -->
    <div>
      <el-popover
        placement="bottom"
        :title="t('common.displaySettings')"
        class="mr-8"
        :width="280"
        trigger="click">
        <template #default>
          <SetPointSize
            @init-props="handleInitProps"
            @change-prop="handlePropChange"></SetPointSize>
        </template>
        <template #reference>
          <Icon icon="gis:cube-3d"></Icon>
        </template>
      </el-popover>
    </div>

    <!-- 右侧操作区域: 点云数据来源操作开关 & 语言切换 -->
    <div class="right-content px-4">
      <!-- 显示设置 -->

      <!-- 语言切换 -->
      <el-select v-model="data.lang" size="default" @change="langChanged">
        <el-option
          v-for="item in data.langOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value">
        </el-option>
      </el-select>
      <!-- 退出按钮（新设计文档） -->
      <el-button type="primary" @click="logOut">{{ t('login.logout') }}</el-button>
      <!-- 旧按钮-->
      <!-- <div class="logout_button" @click="logout">{{ t('login.logout') }}</div> -->
    </div>
  </div>
</template>

<style scoped lang="scss">
.header {
  display: flex;
  height: 60px;
  justify-content: space-between;
  padding: 0;
  background-color: #0a1225;
  color: #fff;
  align-items: center;
  font-size: 20px;

  .title {
    padding-left: 1rem;
    display: flex;
    align-items: center;
    margin-right: 60px;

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
  &_menu_list {
    flex: 1;
    height: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: flex-start;
    align-items: center;
  }
  .right-content {
    display: flex;
    align-items: center;
    .el-select {
      margin-right: 10px;
      width: 110px;
    }
    .logout_button {
      font-size: 16px;
      padding: 0.2rem 1rem;
      border: 1px solid gray;
      border-radius: 5px;
      background-color: rgb(0, 115, 255);
      &:hover {
        background-color: #918d8d;
      }
    }
  }
}
</style>
