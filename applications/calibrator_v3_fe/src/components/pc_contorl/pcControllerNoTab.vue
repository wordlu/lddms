<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { usePcControlStore } from '@/store/modules/pc_control'
import SelectHelper from './SelectHelper.vue'
import { setControlAngle, pcSelector, polygonHelper } from '@/basic_data/scene_data'
import { setSelectPoints } from '@/basic_data/point_cloud'

const { t } = useI18n()

interface selOptType {
  name: string
  value: string
  icon: string
}

const pcControlStore = usePcControlStore()

const selOptions: selOptType[] = [
  { name: 'move', value: 'move', icon: 'bx:move' },
  { name: 'addToArea', value: 'union', icon: 'bi:union' },
  { name: 'subFromArea', value: 'intersection', icon: 'bi:subtract' },
  {
    name: 'intersectArea',
    value: 'difference',
    icon: 'icon-park-solid:intersection',
  },
]
// 多边形框选选项
const selOptionsPolygon: selOptType[] = [
  { name: 'move', value: 'move', icon: 'bx:move' },
  { name: 'polygon', value: 'polygon', icon: 'la:draw-polygon' },
]

const props = defineProps<{
  isPolygon: boolean
}>()

// 选择模式
// const selMode = ref<string>(pcControlStore.selMode)

// const selMode = computed(() => {
//   return pcControlStore.selMode
// })
const selectMode = ref<string>('')
// 改变视角
const viewChange = (type: string) => {
  let azimuthal = 0,
    polar = 0
  if (type === 'xy') {
    azimuthal = -90
  } else if (type === 'xz') {
    polar = 90
  } else if (type === 'yz') {
    azimuthal = 90
    polar = 90
  }
  // setControlAngle('azimuthal', azimuthal)
  // setControlAngle('polar', polar)
  azimuthalChange(azimuthal)
  polarChange(polar)
}
// 改变方位角
const azimuthalChange = (value: number) => {
  pcControlStore.azimuthal = value
  setControlAngle('azimuthal', value)
}

// 改变极角
const polarChange = (value: number) => {
  pcControlStore.polar = value
  setControlAngle('polar', value)
}

// 改变选择模式
const selModeChange = (value: string) => {
  switch (value) {
    case 'move': // 移动模式
      cancelArea()
      break
    case 'select': // 选择模式
      setSelectMode('union')
      break
    default:
      setSelectMode(value)
  }
  pcControlStore.setSelMode(value)
}
// 选择按钮 添加选区，从选区减去，和选取的交集
const setSelectMode = (value: string) => {
  selectMode.value = value
  pcControlStore.setSelAssist(value)
}

// 反转选区
const invertArea = () => {
  const params: any = pcSelector?.invertSelection()
  setSelectPoints(params)
}

// 取消选区
const cancelArea = () => {
  pcSelector?.clearSelection()
  setSelectPoints()
}

// 应用选择辅助器参数
const applySelect = (params: { prop: string; minVal: number; maxVal: number }) => {
  pcSelector?.selectByPosRange(params.prop, params.minVal, params.maxVal)
}

defineExpose({ azimuthalChange, polarChange, selModeChange, cancelArea })
</script>
<template>
  <div>
    <!-- xyz轴视图切换,操作为框选视图的模式时,按钮组不可用 -->
    <div class="py-2">
      <el-button circle :disabled="pcControlStore.selMode !== 'move'" @click="viewChange('xy')"
        >XY</el-button
      >
      <el-button circle :disabled="pcControlStore.selMode !== 'move'" @click="viewChange('xz')"
        >XZ</el-button
      >
      <el-button circle :disabled="pcControlStore.selMode !== 'move'" @click="viewChange('yz')"
        >YZ</el-button
      >
      <!-- 方位角极角调整,操作为框选试图的模式时,调整按钮不可用 -->
      <span class="angle ml-4">
        <!-- 轨迹球方位角 -->
        <span class="angle-span mr-2">{{ t('common.azimuthal') }}: </span>
        <el-input-number
          :model-value="pcControlStore.azimuthal"
          controls-position="right"
          size="small"
          :disabled="pcControlStore.selMode !== 'move'"
          :step="1"
          :precision="2"
          :min="-180"
          :max="180"
          @change="azimuthalChange"></el-input-number>
        <!-- 轨迹球极角 -->
        <span class="ml-4 angle-span mr-2">{{ t('common.polar') }}: </span>
        <el-input-number
          :model-value="pcControlStore.polar"
          size="small"
          :disabled="pcControlStore.selMode !== 'move'"
          controls-position="right"
          :step="1"
          :precision="2"
          :min="-180"
          :max="180"
          @change="polarChange"></el-input-number>
      </span>
    </div>

    <!-- 点云选择辅助工具 -->
    <div class="flex py-2">
      <!-- 多边形框选显示的按钮：只显示移动和多边形框选 -->
      <div v-if="props.isPolygon" class="flex">
        <el-radio-group v-model="pcControlStore.selMode" size="small" @change="selModeChange">
          <el-tooltip
            v-for="(item, index) in selOptionsPolygon"
            :key="index"
            placement="right-end"
            :content="t(`tools.${item.name}`)"
            :show-after="1000">
            <el-radio-button size="default" :label="item.value">
              <Icon :icon="item.icon" />
            </el-radio-button>
          </el-tooltip>
        </el-radio-group>
      </div>

      <!-- 矩形框选按钮 -->
      <div v-else class="flex">
        <!-- 移动/框选/去除/叠加  v-model="selMode"  @change="selModeChange"-->
        <el-radio-group v-model="pcControlStore.selMode" size="small" @change="selModeChange">
          <el-tooltip
            v-for="(item, index) in selOptions"
            :key="index"
            placement="right-end"
            :content="t(`tools.${item.name}`)"
            :show-after="1000">
            <el-radio-button size="default" :label="item.value">
              <Icon :icon="item.icon" />
            </el-radio-button>
          </el-tooltip>
        </el-radio-group>
        <!-- 辅助/反选/取消 -->
        <div class="select-helper flex">
          <!-- 选择辅助 -->
          <SelectHelper :disabled="pcControlStore.selMode === 'move'" @apply-select="applySelect" />
          <el-tooltip placement="right-end" :content="t('tools.invertArea')" :show-after="1000">
            <el-button :disabled="pcControlStore.selMode === 'move'" @click="invertArea">
              <Icon icon="mdi:select-inverse" />
            </el-button>
          </el-tooltip>
          <el-tooltip placement="right-end" :content="t('tools.cancelArea')" :show-after="1000">
            <el-button :disabled="pcControlStore.selMode === 'move'" @click="cancelArea">
              <Icon icon="ic:baseline-deselect" />
            </el-button>
          </el-tooltip>
        </div>
      </div>
      <div class="btn">
        <!-- 操作按钮 -->
        <slot name="operate-btn"></slot>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.select-helper {
  .el-button + .el-button {
    margin-left: 0;
  }
}

.flex {
  align-items: center;
  justify-content: space-between;
}

.btn {
  float: right;
}

.controller-icon {
  display: inline-block;
  font-size: 1rem;
}

.angle-span {
  color: #fff;
  font-size: 13px;
}
</style>
