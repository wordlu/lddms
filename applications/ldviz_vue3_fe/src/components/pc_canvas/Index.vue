<template>
  <!-- 可视化基础场景 -->
  <BasicScene ref="basicScene" @windows-change="canvasChange" />
  <!-- 播放控制器 -->
  <PlayerBar v-if="pcControlStore.showPlayerBar" />
  <!-- 图片播放 -->
  <FilePicture
    v-if="pcControlStore.pictureShow && pcControlStore.pictureSrc"
    :scene-width="sceneWidth"
    :scene-height="sceneHeight" />
</template>

<script setup lang="ts">
import BasicScene from './components/BasicScene.vue'
import PlayerBar from '../common/PlayerBar.vue'
import FilePicture from '../common/FilePicture.vue'
import { usePcControlStore } from '@/store/modules/pc_control'
import { ref, defineExpose, onMounted } from 'vue'
const pcControlStore = usePcControlStore()
const basicScene = ref()
const sceneWidth = ref<number | undefined>(0)
const sceneHeight = ref<number | undefined>(0)
const sceneClear = () => {
  basicScene.value.initScene()
}
defineExpose({
  sceneClear,
})
const canvasChange = () => {
  const dom: HTMLElement | null = document.getElementById('canvas-box')
  sceneWidth.value = dom?.offsetWidth
  sceneHeight.value = dom?.offsetHeight
}
onMounted(() => {
  const dom: HTMLElement | null = document.getElementById('canvas-box')
  sceneWidth.value = dom?.offsetWidth
  sceneHeight.value = dom?.offsetHeight
})
</script>
