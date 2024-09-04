<script setup lang="ts">
import { Axes, MyGrid } from '@/three_controls/basic_three'
import { ResizeObserver } from '@juggle/resize-observer' //polyfills the ResizeObserver API
import { onMounted, defineExpose, defineEmits } from 'vue'
import { usePcControlStore } from '@/store/modules/pc_control'
import {
  scene,
  renderer,
  stats,
  setCamera,
  setControls,
  controls,
  setSelectionHelper,
  pcSelector,
  hiddenArrow,
  showArrow,
  setSceneHelperData,
} from '@/basic_data/scene_data'
const emits = defineEmits(['windowsChange'])
// 初始化场景
const initScene = async () => {
  const canvasBox: HTMLDivElement | null = document.querySelector('#canvas-box')

  if (!canvasBox || !scene || !renderer) return
  const camera = setCamera(canvasBox.clientWidth, canvasBox.clientHeight) // 根据

  renderer.setSize(canvasBox.clientWidth, canvasBox.clientHeight) // 将渲染器的大小设置为窗口的大小
  canvasBox?.appendChild(renderer.domElement) // 将渲染器绑定到指定的DOM元素中

  // 设置轨道控制器
  setControls(camera)

  // 隐藏坐标
  pcControlStore.checkerboard ? hiddenArrow() : showArrow()
  const centerGridHelper = new MyGrid(100, 10)
  // 添加网格
  const gridHelper = new MyGrid()
  scene.add(centerGridHelper)
  scene.add(gridHelper)

  // 棋盘格隐藏展示
  if (pcControlStore.checkerboard) {
    centerGridHelper.hideGridAxes()
    gridHelper.hideGridAxes()
  }
  // 添加坐标轴
  const axes = new Axes(50)
  // 隐藏坐标
  pcControlStore.checkerboard ? scene.remove(axes) : scene.add(axes)

  // 添加状态监视,显示画面渲染时间和帧数
  stats?.dom && canvasBox.appendChild(stats?.dom)

  // 添加点云选择类
  const selectCss =
    'border: 1px solid #55aaff; background-color: rgba(75, 160, 255, 0.3); position: fixed;'
  setSelectionHelper(canvasBox, selectCss)
  setSceneHelperData(gridHelper, centerGridHelper, axes)

  // 当窗口改变时, 重新计算渲染器和相机参数
  const ro = new ResizeObserver((entries: any[]) => {
    for (const entry of entries) {
      if (entry.target === canvasBox) {
        const width = entry.target.offsetWidth
        const height = entry.target.offsetHeight
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer?.setSize(width, height)
        emits('windowsChange')
      }
    }
  })
  ro.observe(canvasBox)
}

const pcControlStore = usePcControlStore()

// 绑定点击事件
const bindClickEvent = () => {
  const disableSel = document.querySelectorAll('.disable-selector')
  disableSel.forEach((item) => {
    item.addEventListener('click', () => {
      if (controls.enableKeys) controls.enableKeys = false
    })
  })
}

// 记录是否按下ctrl建
let pressCtrl = false
const bindCtrlEvent = () => {
  // 当 control 按下时, 总是激活控制球, 并且暂时禁止选择工具
  document.addEventListener('keydown', (e) => {
    if (!pressCtrl && e.key === 'Control') {
      pressCtrl = true
      controls.enabled = true
      pcSelector?.setEnable(false)
    }
  })
  // 当 control 弹起时, 如果是选择工具则禁止控制球并使能选择工具
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Control') {
      if (pcControlStore.selMode !== 'move') {
        controls.enableKeys = false
        pcSelector?.setEnable(true)
      } else {
        pcSelector?.setEnable(false)
      }
      pressCtrl = false
    }
  })
}

onMounted(() => {
  initScene()
  bindClickEvent()
  bindCtrlEvent()
})

const canvasClick = () => {
  if (!controls.enableKeys) controls.enableKeys = true
}
defineExpose({
  initScene,
})
</script>
<template>
  <div id="canvas-box" @click="canvasClick" />
</template>

<style lang="scss" scoped>
#canvas-box {
  height: 100%;
  position: relative;
}
</style>
