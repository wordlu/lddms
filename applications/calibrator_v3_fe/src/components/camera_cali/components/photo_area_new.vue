<template>
  <div v-if="cameraCaliStore.imgSrc === ''"></div>
  <div v-else class="container">
    <div
      class="resizable"
      :style="{
        width: boxWidth + 'px',
        height: boxHeight + 'px',
        top: boxTop + 'px',
        left: boxLeft + 'px',
        // cursor: resizeHandleCursor,
      }"
      onselectstart="return false;"
      onselect="document.selection.empty();"
      @mousedown="startResize">
      <img
        :src="cameraCaliStore.imgSrc"
        alt=""
        class="img_class"
        ondragstart="return false;"
        onselectstart="return false;"
        onselect="document.selection.empty();" />
      <div class="resize-handle top-left" @mousedown="startDragResize('top-left')"></div>
      <div class="resize-handle top-right" @mousedown="startDragResize('top-right')"></div>
      <div class="resize-handle bottom-left" @mousedown="startDragResize('bottom-left')"></div>
      <div class="resize-handle bottom-right" @mousedown="startDragResize('bottom-right')"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
const cameraCaliStore = useCameraModuleStore()
const boxWidth = ref<number>(500)
const boxHeight = ref<number>(300)
const boxTop = ref<number>(0)
const boxLeft = ref<number>(0)
const startX = ref<number>(0)
const startY = ref<number>(0)
const resizing = ref<boolean>(false)
const dragResizingCorner = ref<string>('')

const position = reactive({ x: 0, y: 0 })
const isDragging = ref(false)
const initialMousePosition = reactive({ x: 0, y: 0 })

const resizeHandleCursor = computed(() => {
  if (resizing.value) {
    return 'pointer'
  } else {
    return 'auto'
  }
})

const startResize = (event: MouseEvent) => {
  startX.value = event.clientX
  startY.value = event.clientY
  resizing.value = true
  document.addEventListener('mousemove', resize)
  document.addEventListener('mouseup', stopResize)

  //   isDragging.value = true
  //   initialMousePosition.x = event.clientX
  //   initialMousePosition.y = event.clientY
}

const drag = (event: MouseEvent) => {
  if (!isDragging.value) return
  const deltaX = event.clientX - initialMousePosition.x
  const deltaY = event.clientY - initialMousePosition.y
  boxTop.value += deltaX
  boxLeft.value += deltaY
  initialMousePosition.x = event.clientX
  initialMousePosition.y = event.clientY
}

const endDrag = () => {
  isDragging.value = false
}

const resize = (event: MouseEvent) => {
  if (resizing.value) {
    const deltaX = event.clientX - startX.value
    const deltaY = event.clientY - startY.value

    if (dragResizingCorner.value.includes('left')) {
      boxWidth.value -= deltaX
      boxLeft.value += deltaX
    } else if (dragResizingCorner.value.includes('right')) {
      boxWidth.value += deltaX
    }

    if (dragResizingCorner.value.includes('top')) {
      boxHeight.value -= deltaY
      boxTop.value += deltaY
    } else if (dragResizingCorner.value.includes('bottom')) {
      boxHeight.value += deltaY
    }

    startX.value = event.clientX
    startY.value = event.clientY
  }
}
const stopResize = () => {
  resizing.value = false
  dragResizingCorner.value = ''
  document.removeEventListener('mousemove', resize)
  document.removeEventListener('mouseup', stopResize)
}
const startDragResize = (corner: any) => {
  dragResizingCorner.value = corner
  document.addEventListener('mousemove', dragResize)
  document.addEventListener('mouseup', stopDragResize)
}
const dragResize = (event: MouseEvent) => {
  const deltaX = event.clientX - startX.value
  const deltaY = event.clientY - startY.value

  if (dragResizingCorner.value === 'top-left') {
    boxWidth.value -= deltaX
    boxHeight.value -= deltaY
    boxTop.value += deltaY
    boxLeft.value += deltaX
  } else if (dragResizingCorner.value === 'top-right') {
    boxWidth.value += deltaX
    boxHeight.value -= deltaY
    boxTop.value += deltaY
  } else if (dragResizingCorner.value === 'bottom-left') {
    boxWidth.value -= deltaX
    boxHeight.value += deltaY
    boxLeft.value += deltaX
  } else if (dragResizingCorner.value === 'bottom-right') {
    boxWidth.value += deltaX
    boxHeight.value += deltaY
  }

  startX.value = event.clientX
  startY.value = event.clientY
}
const stopDragResize = () => {
  dragResizingCorner.value = ''
  document.removeEventListener('mousemove', dragResize)
  document.removeEventListener('mouseup', stopDragResize)
}
</script>

<style scoped lang="scss">
.container {
  position: relative;
  width: 100%;
  height: 100%;
}

.resizable {
  position: absolute;
  // background-color: #ccc;
  // cursor: {{resizeHandleCursor}};
}

.resize-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: #000;
  // cursor: se-resize;
}

.top-left {
  top: -4px;
  left: -4px;

  cursor: nwse-resize;
}

.top-right {
  top: -4px;
  right: -4px;
  cursor: nesw-resize;
}

.bottom-left {
  bottom: -4px;
  left: -4px;
  cursor: nesw-resize;
}

.bottom-right {
  bottom: -4px;
  right: -4px;
  cursor: nwse-resize;
}

.img_class {
  width: 100%;
}
</style>
