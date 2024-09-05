<template>
  <div>
    目标板设定
    <el-button></el-button>
  </div>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  // 雷达名称
  lidarName: {
    type: String,
    default: '',
  },
  // 地面板状态
  groudState: {
    type: Boolean,
    default: false,
  },
  lidarType: {
    type: String,
    default: '',
  },
})
// 传递给父组件的方法
const emits = defineEmits<{
  (e: 'setGroundVisible', type: string, name: string, visible: boolean): void
  (e: 'clearGround', type: string, name: string): void
  (e: 'updateGround', type: string, name: string): void
}>()
</script>
