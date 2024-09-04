<template>
  <div class="color_setting">
    <!-- 显示设置 -->
    <ViewSet :initVal="storageVal" @change="handlePropChange" @view-change="handleViewChange" />
    <ColorRender :initVal="storageVal" @change="handlePropChange" />
  </div>
</template>

<script setup lang="ts">
import { usePointCloudStore } from '@/store/modules/point_cloud'
import ViewSet from './color_settings/ViewSet.vue'
import ColorRender from './color_settings/ColorRender.vue'
import { usePcControlStore } from '@/store/modules/pc_control'
import { pcSelector, targetArrow, switchSceneAxis, switchSceneGrid } from '@/basic_data/scene_data'

const pointCloudStore = usePointCloudStore()
const pcControlStore = usePcControlStore()

const getStorage = () => {
  let storage
  try {
    storage = JSON.parse(localStorage.getItem('system_settings') || '{}')
  } catch {
    storage = {}
  }
  // 设置默认值:固定颜色自动赋色
  if (storage.isFixColor === undefined) storage.isFixColor = true
  if (storage.autoColorRange === undefined) storage.autoColorRange = true
  return storage
}

// 获取localStorage保存的值
const storageVal = getStorage()

// 处理参数改变
const handlePropChange = (props: { [key: string]: string | number | boolean }) => {
  setPropStorage(props)
  if (pcControlStore.selMode !== 'move') {
    pointCloudStore.curPointCloud.updateOriginColors()
    pcSelector?.updateColor()
  }
}

// 处理视图相关的参数变化
const handleViewChange = (props: { [key: string]: any }) => {
  if (props.targetArrowSize) {
    targetArrow?.setLength(props.targetArrowSize)
  }
  if (props.gridShow !== undefined) {
    switchSceneGrid(!props.gridShow)
  }
  if (props.axesShow !== undefined) {
    switchSceneAxis(!props.axesShow)
  }
}

// 改变pointCloud类的属性
const changePcProps = (prop: string, value: number | boolean) => {
  if (!pointCloudStore.curPointCloud) return
  pointCloudStore.curPointCloud[prop] = value
}

// 保存设置到localStorage
const setPropStorage = (params: any) => {
  for (let key in params) {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      storageVal[key] = params[key]
      if (pointCloudStore.curPointCloud && pointCloudStore.curPointCloud[key] !== undefined) {
        changePcProps(key, params[key])
      }
    }
  }
  if (storageVal) {
    localStorage.setItem('system_settings', JSON.stringify(storageVal))
  }
}
</script>

<style scoped lang="scss">
.color_setting {
  height: 100vh;
}
.item-wrap {
  padding: 0 16px;
  .w-50 {
    width: 50%;
  }
  .path {
    align-items: center;
    & > .flex {
      flex: 1;
    }
    .select {
      position: relative;
      .options {
        width: 80%;
      }
    }
  }
}
</style>
