<script lang="ts" setup>
import { ref, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const router = useRouter()
const activeIndex = ref('lidarCaliNew')
const defaultOpen = ref([''])
const handleOpen = (key: string, keyPath: string[]) => {
  activeIndex.value = key
}

watch(
  () => router.currentRoute.value.path,
  (toPath) => {
    const list = toPath.trim().split('/')
    if (list.length == 2) {
      activeIndex.value = list[1]
      // defaultOpen.value = [list[1]]
    } else if (list.length > 2) {
      // defaultOpen.value = [list[1]]
      activeIndex.value = toPath
    }
  },
  { immediate: true, deep: true }
)
const selectMenu = (index: string) => {
  let path = ''
  switch (index) {
    // case 'lidar':
    //   path = sideMenuRadar.path
    //   break
    case 'camera':
      path = cameraCaliMenu.path
      break
    // case 'gps':
    //   path = MenuGPS.path
    //   break
    case 'lidarCaliNew':
      path = MenuLidarCali.path
      break
    // case 'tfTree':
    //   path = MenuTfTree.path
    //   break
    default:
      path = index
      break
  }
  router.replace(path)
}

//
const MenuLidarCali = reactive({
  index: 'lidarCaliNew',
  icon: 'tabler:radar',
  name: t('common.lidar'),
  path: '/ldcalibration/lidar_cali',
  children: [
    {
      index: '/ldcalibration/lidar_cali/lidar',
      name: `${t('common.lidar')}`,
    },
    {
      index: '/ldcalibration/lidar_cali/gps',
      name: t('common.lidar2Gps'),
    },
    {
      index: '/ldcalibration/lidar_cali/cali_graph',
      name: t('caliGraph.title'),
    },
    {
      index: '/ldcalibration/lidar_cali/roi',
      name: 'ROI',
    },
  ],
})

const MenuDoc = reactive({
  index: 'doc',
  icon: 'fluent:document-text-20-regular',
  name: t('common.document'),
  children: [
    {
      index: '/ldcalibration/doc/pcPrepDoc',
      name: t('common.lidar'),
      children: [
        {
          index: '/ldcalibration/doc/pcPrepDoc',
          name: t('common.lidarPreprocess'),
        },
        {
          index: '/ldcalibration/doc/docLidarCali',
          name: t('common.lidarCali'),
        },
        {
          index: '/ldcalibration/doc/docLidarAlign',
          name: t('common.lidarAlign'),
        },
        {
          index: '/ldcalibration/doc/pcLidarGpsDoc',
          name: t('common.lidar2Gps'),
        },
      ],
    },

    {
      index: '/ldcalibration/doc/pcRoiDoc',
      name: 'ROI',
    },
    {
      index: '/ldcalibration/doc/pcCameraCaliDoc',
      name: t('common.cameraCali'),
      children: [
        {
          index: '/ldcalibration/doc/cameraIntrinsic',
          name: t('common.in_param'),
        },
        {
          index: '/ldcalibration/doc/cameraExtrinsic',
          name: t('common.ex_param'),
        },
        {
          index: '/ldcalibration/doc/cameraDatamap',
          name: t('common.dataMap'),
        },
      ],
    },
    {
      index: '/ldcalibration/doc/docDisplay',
      name: t('common.displaySettings'),
    },
  ],
})

// 新相机标定菜单
const cameraCaliMenu = reactive({
  index: 'camera_cali',
  icon: 'mingcute:computer-camera-line',
  name: t('common.camera'),
  path: '/ldcalibration/camera/cali',
  children: [
    {
      // 内参
      index: '/ldcalibration/camera/cali/intrinsic',
      name: t('common.in_param'),
    },
    {
      // 外参
      index: '/ldcalibration/camera/cali/extrinsic',
      name: t('common.ex_param'),
    },
    {
      // 数据映射
      index: '/ldcalibration/camera/cali/data_map',
      name: t('common.dataMap'),
    },
    {
      // 数据映射
      index: '/ldcalibration/camera/cali/feature_map',
      name: t('common.featureMap'),
    },
  ],
})
</script>
<template>
  <div class="menu">
    <el-menu
      class="el-menu-demo"
      mode="horizontal"
      :ellipsis="false"
      :default-active="activeIndex"
      :default-openeds="defaultOpen"
      background-color="#0a1225"
      text-color="#fff"
      @select="selectMenu"
      @open="handleOpen">
      <el-sub-menu index="lidarCaliNew">
        <template #title>
          <span style="margin-right: 10px"><Icon :icon="MenuLidarCali.icon" /></span>
          <span>{{ MenuLidarCali.name }}</span>
        </template>
        <el-menu-item
          v-for="child in MenuLidarCali.children"
          :key="child.index"
          :index="child.index">
          {{ child.name }}
        </el-menu-item>
      </el-sub-menu>
      <el-sub-menu index="camera">
        <template #title>
          <span style="margin-right: 10px"><Icon :icon="cameraCaliMenu.icon" /></span>
          <span>{{ cameraCaliMenu.name }}</span>
        </template>
        <el-menu-item
          v-for="child in cameraCaliMenu.children"
          :key="child.index"
          :index="child.index">
          {{ child.name }}
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="doc">
        <template #title>
          <span style="margin-right: 10px"><Icon :icon="MenuDoc.icon" /></span>
          <span>{{ MenuDoc.name }}</span>
        </template>

        <template v-for="child in MenuDoc.children" :key="child.index">
          <!-- 不存在子菜单 -->
          <el-menu-item v-if="!child.children" :index="child.index">
            {{ child.name }}
          </el-menu-item>
          <!-- 存在子菜单 -->
          <el-sub-menu v-else :index="child.index">
            <template #title>{{ child.name }}</template>
            <el-menu-item
              v-for="child_menu in child.children"
              :key="child_menu.index"
              :index="child_menu.index">
              {{ child_menu.name }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<style lang="scss" scoped>
.menu {
  width: 100%;
  height: 100%;
  background-color: #0a1225;
  box-sizing: border-box;

  :deep(.el-menu) {
    border-bottom: none;
  }
}
</style>
