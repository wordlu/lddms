<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { usePcControlStore } from '@/store/modules/pc_control'
import SelectHelper from './SelectHelper.vue'
import { setControlAngle, pcSelector } from '@/basic_data/scene_data'
import { setSelectPoints } from '@/basic_data/point_cloud'
import { usePlayerStore } from '@/store/modules/pc_player'
const { t } = useI18n()

interface selOptType {
  name: string
  value: string
  icon: string
}

const pcControlStore = usePcControlStore()
const playerStore = usePlayerStore()

const selOptions: selOptType[] = [
  { name: 'addToArea', value: 'union', icon: 'bi:union' },
  { name: 'subFromArea', value: 'intersection', icon: 'bi:subtract' },
  {
    name: 'intersectArea',
    value: 'difference',
    icon: 'icon-park-solid:intersection',
  },
]

// 选择模式
const selMode = ref<string>(pcControlStore.selMode)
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
  setControlAngle('azimuthal', azimuthal)
  setControlAngle('polar', polar)
}
// 改变方位角
const azimuthalChange = (value: number) => {
  setControlAngle('azimuthal', value)
}

// 改变极角
const polarChange = (value: number) => {
  setControlAngle('polar', value)
}

//隐藏棋盘格
const CheckerboardChange = (value: string) => {
  const flag = value === 'show' ? true : false
  pcControlStore.setCheckerboard(flag)
}
// 改变选择模式
const selModeChange = (value: string) => {
  value === 'select' ? setSelectMode('union') : cancelArea()
  pcControlStore.setSelMode(value)
  // 实时模式下且连接设备的情况下
  if (pcControlStore.isRealTime && pcControlStore.selectDeviceValue) {
    if (value === 'move') {
      // 切换到移动工具时继续订阅数据
      // pcControlStore.subscribeSource()
    } else {
      // 切换到框选工具时,取消订阅
      // pcControlStore.closeDataSource()
    }
  }
  // 切换工具如果正在播放,则锁定当前帧点云
  if (playerStore.isPlay) {
    playerStore.isPlay = false
  }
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
</script>
<template>
  <div>
    <!-- class="demo-tabs" -->
    <el-tabs v-model="pcControlStore.selMode" type="border-card" @tab-change="selModeChange">
      <!-- 移动 -->
      <el-tab-pane name="move">
        <!-- 点云视图切换&角度调整 -->
        <template #label>
          <!-- 移动 -->
          <span class="controller-icon" title="move">
            <Icon icon="bx:move" />
          </span>
        </template>

        <div class="controller-content">
          <!-- xyz轴视图切换,操作为框选视图的模式时,按钮组不可用 -->
          <div class="py-2">
            <el-button circle :disabled="selMode !== 'move'" @click="viewChange('xy')"
              >XY</el-button
            >
            <el-button circle :disabled="selMode !== 'move'" @click="viewChange('xz')"
              >XZ</el-button
            >
            <el-button circle :disabled="selMode !== 'move'" @click="viewChange('yz')"
              >YZ</el-button
            >
            <el-button
              v-if="!pcControlStore.checkerboard"
              circle
              :disabled="selMode !== 'move'"
              @click="CheckerboardChange('show')">
              <Icon icon="clarity:eye-show-line"
            /></el-button>
            <el-button
              v-else
              circle
              :disabled="selMode !== 'move'"
              @click="CheckerboardChange('hidden')">
              <Icon icon="icon-park-outline:preview-close"
            /></el-button>
          </div>
          <!-- 方位角极角调整,操作为框选试图的模式时,调整按钮不可用 -->
          <div class="angle">
            <!-- 轨迹球方位角 -->
            <span>{{ t('common.azimuthal') }}: </span>
            <el-input-number
              v-model="pcControlStore.azimuthal"
              size="small"
              :disabled="selMode !== 'move'"
              :step="1"
              :precision="2"
              :min="-180"
              :max="180"
              @change="azimuthalChange" />
            <!-- 轨迹球极角 -->
            <span class="ml-4">{{ t('common.polar') }}: </span>
            <el-input-number
              v-model="pcControlStore.polar"
              size="small"
              :disabled="selMode !== 'move'"
              :step="1"
              :precision="2"
              :min="-180"
              :max="180"
              @change="polarChange" />
          </div>
        </div>
      </el-tab-pane>
      <!-- 选择 -->
      <el-tab-pane
        name="select"
        :disabled="!(pcControlStore.fileOpened || pcControlStore.dataType)">
        <template #label>
          <span class="controller-icon" title="select">
            <Icon icon="mdi:select" />
          </span>
        </template>
        <!-- 点云选择辅助工具 -->
        <div class="flex mt-3 controller-content">
          <div class="flex">
            <!-- 移动/框选/去除/叠加  v-model="selMode"  @change="selModeChange"-->
            <el-radio-group v-model="selectMode" size="small" @change="setSelectMode">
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
              <!-- :disabled="selMode === 'move'" -->
              <SelectHelper :disabled="selectMode == ''" @apply-select="applySelect" />
              <el-tooltip placement="right-end" :content="t('tools.invertArea')" :show-after="1000">
                <!-- :disabled="selMode === 'move'" -->
                <el-button @click="invertArea">
                  <Icon icon="mdi:select-inverse" />
                </el-button>
              </el-tooltip>
              <el-tooltip placement="right-end" :content="t('tools.cancelArea')" :show-after="1000">
                <!-- :disabled="selMode === 'move'"  -->
                <el-button @click="cancelArea">
                  <Icon icon="ic:baseline-deselect" />
                </el-button>
              </el-tooltip>
            </div>
          </div>

          <div class="btn">
            <!-- 操作按钮 -->
            <slot name="operate-btn" />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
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
.controller-content {
  padding: 1rem;
}
</style>
