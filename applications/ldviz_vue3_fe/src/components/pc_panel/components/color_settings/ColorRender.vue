<template>
  <div class="item-wrap">
    <!-- 颜色维度 -->
    <div class="mt-4 flex">
      <span class="ml-4">{{ t('setting.colorProp') }}</span>
      <el-select
        v-model="colorProp"
        class="mx-2"
        :placeholder="t('setting.colorSelectPlaceHolder')"
        size="small"
        @change="changeColorProp">
        <el-option v-for="item in colorPropOpt" :key="item" :label="item" :value="item" />
        <el-option key="isFixColor" label="fixed" value="fixed" />
      </el-select>

      <!-- 当颜色策略为固定颜色值,设置固定颜色值 -->
      <el-color-picker
        v-if="colorProp === 'fixed'"
        v-model="color"
        size="small"
        @change="changeColor" />
      <!-- 颜色策略不是固定时, 默认自动赋色 -->
      <template v-else>
        <span class="mr-2 ml-4">{{ t('setting.auto') }}</span>
        <el-switch v-model="autoColorRange" style="height: 24px" @change="changeAuto" />
      </template>
    </div>
    <template v-if="colorProp !== 'fixed' && !autoColorRange">
      <div class="mt-4">
        <span class="mr-2 ml-4">{{ t('setting.minVal') }}</span>
        <el-input-number
          v-model="minColorPropVal"
          size="small"
          :disabled="autoColorRange"
          :min="-100"
          :max="maxColorPropVal"
          @change="changeMinColor" />

        <span class="mr-2 ml-8">{{ t('setting.maxVal') }}</span>
        <el-input-number
          v-model="maxColorPropVal"
          size="small"
          :disabled="autoColorRange"
          :min="minColorPropVal"
          :max="100"
          @change="changeMaxColor" />
      </div>
    </template>
    <!-- 修改目标物 物体的颜色 -->
    <el-divider>{{ t('setting.target') }}</el-divider>
    <!--  -->
    <div class="mt-4">
      <span class="mr-2 ml-4">
        {{ t('setting.targetDisplayMethod') }}
      </span>
      <el-select :model-value="displayMethodsRef" @change="changeDisplayMethods">
        <el-option
          v-for="item in visOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value" />
      </el-select>
    </div>
    <!--  -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objTextDisplayMethod') }}</span>
      <el-select
        :model-value="objTextDisplayMethodRef"
        multiple
        collapse-tags
        collapse-tags-tooltip
        :max-collapse-tags="3"
        placeholder="Select"
        @change="handleTextDisplayMethod">
        <el-option
          v-for="item in displayTextOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value" />
      </el-select>
    </div>
    <!-- 文字颜色 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objTextColor') }}</span>
      <el-color-picker :model-value="objTextColorRef" size="small" @change="changeObjTextColor" />
    </div>
    <!-- 修改目标物 物体的大小 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objTextHeight') }}</span>
      <el-input-number
        :model-value="objTextHeightRef"
        size="small"
        :min="0.01"
        :step="0.1"
        :max="10"
        @change="changeObjTextHeight" />
    </div>
    <!-- 修改目标物盒子的透明度 -->
    <!-- 目标框 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objBoxOpc') }}</span>
      <el-input-number
        :model-value="objBoxOpcRef"
        size="small"
        :step="0.1"
        :min="0.1"
        :max="1"
        @change="changeObjBoxOpc" />
    </div>
    <!-- 修改目标物盒子的颜色 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objBoxColor') }}</span>
      <el-color-picker :model-value="objBoxColorRef" size="small" @change="changeObjBoxColor" />
    </div>
    <!-- 目标物线条的显示隐藏 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objCurveLineVisible') }}</span>
      <el-switch :model-value="lineVisible" @change="changeLineVisible" />
    </div>
    <!-- 修改目标物线条的颜色 -->
    <div v-show="lineVisible" class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objCurveLineColor') }}</span>
      <el-color-picker
        :model-value="objCurveLineColorRef"
        size="small"
        @change="changeCurveLineColor" />
    </div>
    <!-- 修改目标物线条的宽度 -->
    <div v-show="lineVisible" class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objCurveLineWidth') }}</span>
      <el-input-number
        :model-value="objCurveLineWidthRef"
        size="small"
        :min="1"
        :max="10"
        @change="changeObjCurveLineWidth" />
    </div>
    <!-- 修改目标物线条渲染最大帧数 -->
    <div v-show="lineVisible" class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.objCurveLineLenth') }}</span>
      <el-input-number
        :model-value="objCurveMaxFrameRef"
        size="small"
        :min="5"
        :max="50"
        @change="changeObjCurveFrame" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, defineEmits } from 'vue'
import { useI18n } from 'vue-i18n'
import { ParamType } from './type'
import { usePointCloudStore } from '@/store/modules/point_cloud'
import {
  setMovingObjectListsCurveFrame,
  setMovingObjectListsCurveLineColor,
  setMovingObjectListsCurveLineWidth,
  setMovingObjectListsDisplayMethods,
  setMovingObjectListsObjBoxColor,
  setMovingObjectListsObjBoxOpc,
  setMovingObjectListsTextColor,
  setMovingObjectListsTextHeight,
  setMovingObjectListsTextDisplayMethod,
  setMovingObjectListsCurveLineVisible,
} from '@/basic_data/object_cloud'
import { usePlayerStore } from '@/store/modules/pc_player'

const { t } = useI18n()

const pointCloudStore = usePointCloudStore()
const playerStore = usePlayerStore()

const colorPropOpt = computed(() => {
  return pointCloudStore.curPcFieldList
})

const emits = defineEmits<{
  (e: 'change', params: { [key: string]: string | number | boolean }): void
}>()

const props = defineProps<{
  initVal: ParamType
}>()

const storageParams: any = JSON.parse(localStorage.getItem('movings') || '{}')

const colorProp = ref<string>(props.initVal.isFixColor ? 'fixed' : props.initVal.colorProp) // 颜色属性
const color = ref<string>(props.initVal.color || '#ff0000') // 固定颜色值
const minColorPropVal = ref<number>(props.initVal.minColorPropVal || -100) // 颜色范围最小值
const maxColorPropVal = ref<number>(props.initVal.maxColorPropVal || 100) // 颜色范围最大值
const autoColorRange = ref<boolean>(props.initVal.autoColorRange) // 是否自动赋色

const objCurveLineWidthRef = ref<number>(4)
const objCurveMaxFrameRef = ref<number>(20)
const objCurveLineColorRef = ref<string>('#ff0000')

const objBoxColorRef = ref<string>('#0f0')
const objBoxOpcRef = ref<number>(0.3)

const objTextHeightRef = ref<number>(storageParams.textHeight || 1)
const objTextColorRef = ref<string>('#ff0')
const objTextDisplayMethodRef = ref([1, 2, 3])
const displayMethodsRef = ref<number>(storageParams.displayMethods || 1)
const lineVisible = ref<boolean>(storageParams.curveLineVisible === true ? true : false)

const visOptions = ref<any[]>([
  {
    label: t('setting.targetBox'),
    value: 1,
  },
  {
    label: t('setting.model'),
    value: 2,
  },
  {
    label: t('setting.targetBoxAndModel'),
    value: 3,
  },
])

const displayTextOptions = ref<any[]>([
  {
    label: 'id',
    value: 1,
  },
  {
    label: 'type',
    value: 2,
  },
  {
    label: 'velocity',
    value: 3,
  },
  {
    label: 'x',
    value: 4,
  },
  {
    label: 'y',
    value: 5,
  },
  {
    label: 'z',
    value: 6,
  },
])

const changeDisplayMethods = (val: number) => {
  displayMethodsRef.value = val
  setMovingStorage('displayMethods', val)
  setMovingObjectListsDisplayMethods(val)
}

const handleTextDisplayMethod = (val: number[]) => {
  objTextDisplayMethodRef.value = val
  setMovingObjectListsTextDisplayMethod(val)
}

const changeObjTextColor = (val: any) => {
  objTextColorRef.value = val
  setMovingObjectListsTextColor(val)
}

const changeObjTextHeight = (val: any) => {
  objTextHeightRef.value = val
  setMovingStorage('textHeight', val)
  setMovingObjectListsTextHeight(val)
}

const changeObjBoxOpc = (val: any) => {
  objBoxOpcRef.value = val
  setMovingObjectListsObjBoxOpc(val)
}

const changeObjBoxColor = (val: any) => {
  objBoxColorRef.value = val
  setMovingObjectListsObjBoxColor(val)
}

const changeCurveLineColor = (val: any) => {
  objCurveLineColorRef.value = val
  setMovingObjectListsCurveLineColor(val)
}

const changeObjCurveLineWidth = (val: any) => {
  objCurveLineWidthRef.value = val
  setMovingObjectListsCurveLineWidth(val)
}

const changeObjCurveFrame = (val: any) => {
  objCurveMaxFrameRef.value = val
  localStorage.setItem('objCurveMaxFrame', val)
  const real_value = Math.ceil(val / playerStore.playSpeed)
  setMovingObjectListsCurveFrame(real_value)
}

const changeLineVisible = (val: boolean) => {
  lineVisible.value = val
  setMovingStorage('curveLineVisible', val)
  setMovingObjectListsCurveLineVisible(val)
}

// 设置目标物相关的显示参数，存储至localStorage
function setMovingStorage(key: string, value: any) {
  let _storage: any = localStorage.getItem('movings') || '{}'
  try {
    _storage = JSON.parse(_storage)
    _storage[key] = value
    localStorage.setItem('movings', JSON.stringify(_storage))
  } catch {}
}

// 响应颜色属性改变
const changeColorProp = (value: string) => {
  // 如果选择的是固定颜色,则设置颜色值
  if (value === 'fixed') {
    emits('change', { colorProp: '', isFixColor: true, color: getStorageColor() })
  } else {
    emits('change', { colorProp: value, isFixColor: false })
  }
}
function getStorageColor() {
  let storage
  try {
    storage = JSON.parse(localStorage.getItem('system_settings') || '{}')
    return storage.color || '#FF0000'
  } catch {
    return '#FF0000'
  }
}

// 响应固定颜色值的变化
const changeColor = (value: string) => {
  emits('change', { color: value })
}

// 响应颜色范围变化
const changeMinColor = (value: number) => {
  emits('change', { minColorPropVal: value })
}
const changeMaxColor = (value: number) => {
  emits('change', { maxColorPropVal: value })
}
// 响应是否自动赋色变化
const changeAuto = (value: boolean) => {
  emits('change', { autoColorRange: value })
}
</script>
