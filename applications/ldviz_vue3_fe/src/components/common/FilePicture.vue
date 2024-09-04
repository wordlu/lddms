<template>
  <div v-if="hideImg" class="open-btn" @click="hideImg = false">
    <el-tooltip effect="dark" :content="t('common.showVideo')">
      <Icon icon="pepicons-pop:expand" />
    </el-tooltip>
  </div>
  <Vue3DraggableResizable
    v-else
    ref="draggable"
    :min-w="300"
    :min-h="180"
    :x="x"
    :y="y"
    :w="w"
    :h="h"
    :active="true"
    :aspect-ratio="true"
    :draggable="true"
    :resizable="true"
    :parent="true"
    :handles="handles">
    <div class="flex top-name">
      <span class="pictureName">
        {{ pcControlStore.pictureName ? pcControlStore.pictureName : '' }}
      </span>
      <Icon icon="ph:minus-bold" class="close" @click="closeImage" />
    </div>
    <img :src="pcControlStore.pictureSrc" style="width: 100%; height: 100%" />
    <div class="pictureFull">
      <span @click="handleFullScreen">
        <Icon v-if="fullScreen" icon="ic:sharp-fullscreen" />
        <Icon v-else icon="ic:sharp-fullscreen-exit" />
      </span>
    </div>
  </Vue3DraggableResizable>
</template>

<script setup lang="ts">
import { usePcControlStore } from '@/store/modules/pc_control'
import { reactive, defineComponent, defineProps, onMounted, ref, watch, nextTick } from 'vue'
import Vue3DraggableResizable from 'vue3-draggable-resizable'
//需引入默认样式
import 'vue3-draggable-resizable/dist/Vue3DraggableResizable.css'
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineComponent({
  components: { Vue3DraggableResizable },
})
const props = defineProps({
  sceneWidth: {
    type: Number,
    default: 0,
  },
  sceneHeight: {
    type: Number,
    default: 0,
  },
})
const pcControlStore = usePcControlStore()
const hideImg = ref<boolean>(false) // 是否隐藏视频播放框
//允许的方向
const handles = reactive(['tl', 'tr', 'bl', 'br'])
const x = ref(0)
const y = ref(0)
const h = ref(180)
const w = ref(300)
const fullScreen = ref(true)
onMounted(() => {
  x.value = props.sceneWidth - 300
  y.value = 0
})
watch(
  () => props.sceneWidth,
  (newNumber, oldNumber) => {
    x.value = newNumber - 300
    y.value = 0
    h.value = 180
    w.value = 300
  },
  { deep: true, immediate: true }
)
const handleFullScreen = () => {
  fullScreen.value = !fullScreen.value
  const space = 5
  if (!fullScreen.value) {
    x.value = space
    y.value = space
    h.value = props.sceneHeight - 50
    w.value = props.sceneWidth - space * 2
  } else {
    pcControlStore.pictureShow = false
    nextTick(() => {
      pcControlStore.pictureShow = true
    })
  }
}

function closeImage() {
  hideImg.value = true
}
</script>

<style lang="scss" scoped>
.file-show {
  position: absolute;
  top: 0px;
  right: 0px;
}
.top-name {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  .pictureName {
    color: greenyellow;
  }
  .close {
    color: #ffffff;
    margin: 0px 8px;
    cursor: pointer;
    font-size: 18px;
  }
}
.pictureFull {
  height: 28px;
  width: 100%;
  font-size: 25px;
  padding: 2px 10px;
  color: azure;
  background-color: rgba(105, 102, 102, 0.5);
  display: flex;
  justify-content: flex-end;
  position: absolute;
  bottom: 0;
  right: 0;
  z-index: 1;
}
.open-btn {
  position: absolute;
  top: 2px;
  right: 6px;
  color: #ffffff;
  cursor: pointer;
  font-size: 20px;
}
</style>
