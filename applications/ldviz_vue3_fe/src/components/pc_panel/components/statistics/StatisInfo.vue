<!-- 统计信息 -->
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { genBoundBox, delBoundingBox, togBoxVisible, setBoxParams } from '@/basic_data/region_stat'
import { useRegionStatStore } from '@/store/modules/region_stat'
import { usePlayerStore } from '@/store/modules/pc_player'
import { pcSelector } from '@/basic_data/scene_data'
import PcController from '../attribute/PcController.vue'
import RegionBox from './RegionBox.vue'
import { computed } from 'vue'

import { usePcControlStore } from '@/store/modules/pc_control'

const { t } = useI18n()

const pcControlStore = usePcControlStore()
const regionStatStore = useRegionStatStore()
const playerStore = usePlayerStore()

const emits = defineEmits<{
  (e: 'startStat', regionBoxList: any): void
  (e: 'stopStat'): void
}>()

// eslint-disable-next-line vue/require-prop-types
const props = defineProps(['statResult'])

// let regionBoxIsVis =

const setPointRegionBox = () => {
  const aabb = pcSelector?.getSelectedAabb()
  createRegionBox(aabb)
}

// 创建一个regionBox
const createRegionBox = (aabb) => {
  const newRegion = genBoundBox(aabb)
  regionStatStore.sceneRegionBoxList.push(newRegion)
}

// 修改指定矩形框的尺寸或位置
const setRegionBoxSize = (value: { [key: string]: number }, boxId: string) => {
  const boxIdx: number = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  for (let key in value) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      regionStatStore.sceneRegionBoxList[boxIdx][key] = value[key]
      setBoxParams(boxIdx, key, value[key])
    }
  }
}
// 点击统计按钮
const statisticsClick = () => {
  // 更新统计使用的极值
  regionStatStore.sceneRegionBoxList.forEach((regionBox) => {
    regionBox.xMin = regionBox.x - regionBox.lx / 2
    regionBox.xMax = regionBox.x + regionBox.lx / 2
    regionBox.yMin = regionBox.y - regionBox.ly / 2
    regionBox.yMax = regionBox.y + regionBox.ly / 2
    regionBox.zMin = regionBox.z - regionBox.lz / 2
    regionBox.zMax = regionBox.z + regionBox.lz / 2
  })
  emits('startStat', regionStatStore.sceneRegionBoxList)
}
// 点击结束统计按钮
const stopStatisticsClick = () => {
  emits('stopStat')
}

const regionBoxIsVis = computed(() => {
  return regionStatStore.sceneRegionBoxList.length > 0
})

// 修改名称是否可修改
const changeNametype = (boxId: string) => {
  const boxIndex = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  const targetBox = regionStatStore.sceneRegionBoxList[boxIndex]
  targetBox.isUpdata = !targetBox.isUpdata
}

const changeName = (boxId: string, value: string) => {
  const boxIndex = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  const targetBox = regionStatStore.sceneRegionBoxList[boxIndex]
  targetBox.name = value
}

// 改变框的颜色
const changeColor = (boxId: string, value: string) => {
  const boxIndex = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  const targetBox = regionStatStore.sceneRegionBoxList[boxIndex]
  targetBox.color = value
  // this.sceneRegionBoxList.map((item, index) => {
  //   if (item.id === row.id) {
  //     this.sceneRegionBoxList[index] = row
  // this.setSceneRegionBoxList(this.sceneRegionBoxList)
  // this.setColorChangeAction(index)
  // }
  // })
}

// 设置矩形框统计的可用性
const setStatistics = (boxId: string, value: boolean) => {
  const boxIndex = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  const targetBox = regionStatStore.sceneRegionBoxList[boxIndex]
  targetBox.statistics = value
}

// 修改指定矩形框的可见性
const setVisible = (boxId: string) => {
  const boxIndex = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  const targetBox = regionStatStore.sceneRegionBoxList[boxIndex]
  targetBox.visible = !targetBox.visible
  if (targetBox.visible) {
    togBoxVisible(boxIndex, true)
  } else {
    togBoxVisible(boxIndex, false)
  }
}

// 删除指定矩形选框
const deleteBox = (boxId: string) => {
  const boxIndex = regionStatStore.sceneRegionBoxList.findIndex((item) => item.id === boxId)
  delBoundingBox(boxIndex)
  regionStatStore.sceneRegionBoxList.splice(boxIndex, 1)
}

// 响应起始帧数参数的改变,获取指定帧的点云
const changeIndex = (value: number) => {
  if (value > playerStore.totalFrameNum) {
    value = playerStore.totalFrameNum
  }
  playerStore.getTargetAction(value)
}
</script>
<template>
  <!-- 区域设定 -->
  <p class="title el-descriptions__title">{{ t('setting.regionSetting') }}</p>
  <PcController>
    <template #operate-btn>
      <el-button type="primary" size="small" @click="setPointRegionBox">
        {{ t('setting.createArea') }}
      </el-button>
    </template>
  </PcController>

  <!-- 区域设置 -->
  <RegionBox
    :boxList="regionStatStore.sceneRegionBoxList"
    @set-box-size="setRegionBoxSize"
    @change-nametype="changeNametype"
    @change-name="changeName"
    @change-color="changeColor"
    @set-statistics="setStatistics"
    @delete-box="deleteBox"
    @set-visible="setVisible" />

  <!-- 帧数设置 -->
  <div class="frames">
    <!-- 仅文件模式下可以设置起始帧数 -->
    <div v-if="!pcControlStore.isRealTime && playerStore.totalFrameNum > -1">
      <span class="el-descriptions__label set-w">{{ t('setting.startFrame') }}</span>
      <el-input-number
        v-model="playerStore.curPlayIdx"
        size="small"
        :min="0"
        :max="playerStore.totalFrameNum"
        @change="changeIndex"></el-input-number>
      <span class="ml-1">{{ t('setting.frame') }}</span>
    </div>
    <div class="mt-4">
      <span class="el-descriptions__label">{{ t('setting.countFrames') }}</span>
      <el-input-number v-model="regionStatStore.maxFrameNum" size="small"></el-input-number>
      <span class="ml-1">{{ t('setting.frame') }}</span>
    </div>
  </div>
  <el-divider />

  <div class="title">
    <!-- !statResult.start -->
    <el-button
      v-if="!props.statResult.start"
      type="primary"
      :disabled="!regionBoxIsVis"
      @click="statisticsClick"
      >{{ t('setting.startStat') }}</el-button
    >
    <el-button v-else type="danger" @click="stopStatisticsClick">{{
      t('setting.stopStat')
    }}</el-button>
  </div>
</template>
<style scoped lang="scss">
.title {
  padding: 0 16px;
}

.frames {
  padding: 16px;

  .set-w {
    display: inline-block;
    width: 52px;
  }
}
</style>
