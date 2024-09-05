<script setup lang="ts">
import { ResizeObserver } from '@juggle/resize-observer' //polyfills the ResizeObserver API
import { onMounted } from 'vue'
import {
  scene,
  renderer,
  stats,
  setCamera,
  setControls,
  controls,
  setSelectionHelper,
  setPolygonHelper,
  pcSelector,
  setDivSelectionHelperAbled,
} from '@/basic_data/scene_data'
import { usePcControlStore } from '@/store/modules/pc_control'

const pcControlStore = usePcControlStore()
// 初始化场景
const initScene = async () => {
  const canvasBox: HTMLDivElement | null = document.querySelector('#canvas-box')

  // const { scene, renderer, stats } = sceneData // 场景&渲染器

  if (!canvasBox || !scene || !renderer) return
  const camera = setCamera(canvasBox.clientWidth, canvasBox.clientHeight) // 根据
  renderer.setSize(canvasBox.clientWidth, canvasBox.clientHeight) // 将渲染器的大小设置为窗口的大小
  canvasBox?.appendChild(renderer.domElement) // 将渲染器绑定到指定的DOM元素中

  // 设置轨道控制器
  setControls(camera)

  // 添加状态监视,显示画面渲染时间和帧数
  stats?.dom && canvasBox.appendChild(stats?.dom)

  // 添加点云选择类
  // const selectCss =
  //   'border: 1px solid #55aaff; background-color: rgba(75, 160, 255, 0.3); position: fixed;'
  setSelectionHelper(canvasBox)
  console.log(' pcControlStore.divHelperEnabled', pcControlStore.divHelperEnabled)
  // setDivSelectionHelper(selectCss, pcControlStore.divHelperEnabled)

  // 添加多边形绘制选择类
  setPolygonHelper(canvasBox)

  const abled = pcControlStore.divHelperEnabled
  setDivSelectionHelperAbled(abled)
  // 当窗口改变时, 重新计算渲染器和相机参数
  const ro = new ResizeObserver((entries: any[]) => {
    for (const entry of entries) {
      if (entry.target === canvasBox) {
        const width = entry.target.offsetWidth
        const height = entry.target.offsetHeight
        camera!.aspect = width / height
        camera!.updateProjectionMatrix()
        renderer?.setSize(width, height)
      }
    }
  })
  ro.observe(canvasBox)
}
// 绑定点击事件
const bindClickEvent = () => {
  const disableSel = document.querySelectorAll('.disable-selector')
  disableSel.forEach((item) => {
    item.addEventListener('click', () => {
      if (controls.enableKeys) controls.enableKeys = false
    })
  })
}

// const canvasBoxClickEvent = () => {
//   const canvasBox = document.querySelector('#canvas-box')
//   canvasBox?.addEventListener('click', () => {
//     console.log(222)
//     // @ts-expect-error
//     document.activeElement?.blur()
//   })
// }

// 记录是否按下ctrl建
let pressCtrl = false
const bindCtrlEvent = () => {
  // 当 control 按下时, 总是激活控制球, 并且暂时禁止选择工具
  document.addEventListener('keydown', (e) => {
    if (!pressCtrl && e.key === 'Control') {
      pressCtrl = true
      controls.enabled = true
      setDivSelectionHelperAbled(false)
      pcSelector?.setEnable(false)
    }
  })
  // 当 control 弹起时, 如果是选择工具则禁止控制球并使能选择工具
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Control') {
      if (pcControlStore.selMode !== 'move') {
        controls.enabled = false
        setDivSelectionHelperAbled(true)
        pcSelector?.setEnable(true)
      } else {
        setDivSelectionHelperAbled(false)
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
  if (document.activeElement !== null) {
    ;(document.activeElement as HTMLElement)?.blur()
  }
}
</script>
<template>
  <div id="canvas-box" @click="canvasClick"></div>
</template>

<style lang="scss" scoped>
#canvas-box {
  height: 100%;
  position: relative;
}
</style>
