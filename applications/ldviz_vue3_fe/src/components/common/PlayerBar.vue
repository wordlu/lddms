<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
// 主要参考了: https://www.jianshu.com/p/1a3e2cdcd47e
import dateFormat from 'dateformat'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { usePlayerStore } from '@/store/modules/pc_player'
import { setMovingObjectListsCurveFrame } from '@/basic_data/object_cloud'

const { t } = useI18n()
const playerStore = usePlayerStore()

// 播放倍速选项
const speedOpts = [
  { value: 1, label: '1.0x' },
  { value: 2, label: '1.5x' },
  { value: 3, label: '2x' },
]

// 播放器进度条的值
const playPercentage = ref<number>(
  Math.ceil((playerStore.curPlayIdx * 100) / (playerStore.processData.length - 1 || 1)) || 0
)
watch(
  () => playerStore.curPlayIdx,
  (newValue) => {
    const totalWidth = progressBar.value.getBoundingClientRect().width
    const offsetWidth = newValue * perFramePercent.value * totalWidth
    progress.value.style.width = `${offsetWidth}px`
    progressBtn.value.style.left = `${offsetWidth - 15}px`
  }
)

onMounted(() => {
  // 初始化进度条
  const totalWidth = progressBar.value.getBoundingClientRect().width
  const offsetWidth = playerStore.curPlayIdx * perFramePercent.value * totalWidth
  progress.value.style.width = `${offsetWidth}px`
  progressBtn.value.style.left = `${offsetWidth - 15}px`
})

// 结束时间字符串
const endDt = computed(() => {
  return dateFormat(
    playerStore.processData[playerStore.processData.length - 1],
    'yyyy/mm/dd HH:MM:ss.l'
  )
})

// 当前时间
const curDt = computed(() => {
  return dateFormat(playerStore.processData[playerStore.curPlayIdx], 'yyyy/mm/dd HH:MM:ss.l')
})

// 播放&暂停功能
const playClick = () => {
  // 未在播放,获取下一帧点云实现播放点云
  if (!playerStore.isPlay) {
    if (playerStore.curPlayIdx + 1 >= playerStore.processData.length) {
      playerStore.getTargetAction(0)
    } else {
      playerStore.getNextAction()
    }
  }
  playerStore.isPlay = !playerStore.isPlay
}
//倍速展示
const getSpeedLadle = () => {
  for (let item of speedOpts) {
    if (item.value == playerStore.playSpeed) {
      return item.label
    }
  }
}

// 设置倍速
const setPlayerSpeed = (speed: number) => {
  playerStore.playSpeed = speed
  const objCurveMaxFrame = Number(localStorage.getItem('objCurveMaxFrame')) || 20
  setMovingObjectListsCurveFrame(Math.ceil(objCurveMaxFrame / speed))
}

// 设置是否自动播放
const autoPlayChange = (value: boolean) => {
  playerStore.autoPlay = value
}

// 临时记录前一次curPlayIdx,监听playerStore里curPlayIdx变化
let tempPlayIdx = 0

//TODO 监听播放器store变化
playerStore.$subscribe((mutation, state) => {
  // 当变化的值为curPlayIdx时,设置进度条长度
  if (tempPlayIdx !== state.curPlayIdx) {
    playPercentage.value = Math.ceil((state.curPlayIdx * 100) / (state.processData.length - 1 || 1))
    tempPlayIdx = state.curPlayIdx
  }
})

const progressBar = ref()
const progress = ref()
const progressBtn = ref()
// 每一帧对应的百分比
const perFramePercent = computed(() => {
  if (playerStore.processData.length === 0) {
    return 0
  }
  return 1 / (playerStore.processData.length - 1)
})
const progressClick = (e: any) => {
  const rect = progressBar.value.getBoundingClientRect()
  const offsetWidth = e.pageX - rect.left
  playPercentage.value = offsetWidth / rect.width
  // 计算拖拽到第几帧
  let curIdx = Math.round(playPercentage.value / perFramePercent.value)
  if (curIdx === playerStore.processData.length) {
    curIdx = playerStore.processData.length - 1
  }
  playerStore.getTargetAction(curIdx, true)
}
</script>

<template>
  <div class="player">
    <div class="player">
      <div class="time-range">{{ curDt }}</div>
      <div class="bar-wrapper">
        <div ref="progressBar" class="progress-bar" @click="progressClick">
          <div class="bar-inner">
            <div ref="progress" class="progress" />
            <div ref="progressBtn" class="progress-btn-wrapper">
              <div class="progress-btn" />
            </div>
          </div>
        </div>
      </div>
      <div class="cur-time">{{ endDt }}</div>

      <!-- 按钮区域 -->
      <div class="btns">
        <!-- 倍速播放 -->
        <el-popover popper-class="speed" placement="top" :width="60" trigger="hover">
          <template #reference>
            <span>
              {{ playerStore.playSpeed !== 1 ? getSpeedLadle() : t('tools.doubleSpeed') }}
            </span>
          </template>
          <div class="speed-box">
            <div
              v-for="item in speedOpts"
              :key="item.value"
              class="speed-box-i"
              :class="{ 'is-active': playerStore.playSpeed === item.value }"
              @click="setPlayerSpeed(item.value)">
              {{ item.label }}
            </div>
          </div>
        </el-popover>

        <!-- 上一帧 -->
        <Icon icon="bx:skip-previous-circle" @click="playerStore.getPrevAction" />
        <!-- 播放 -->
        <Icon
          v-show="!playerStore.isPlay"
          icon="ant-design:play-circle-outlined"
          @click="playClick" />
        <!-- 暂停 -->
        <Icon
          v-show="playerStore.isPlay"
          icon="ant-design:pause-circle-outlined"
          @click="playClick" />
        <!-- 下一帧 -->
        <Icon icon="bx:skip-next-circle" @click="playerStore.getNextAction" />
        <!-- 设置 -->
        <el-popover popper-class="speed" placement="top-end" trigger="hover">
          <template #reference>
            <Icon icon="ant-design:setting-outlined" />
          </template>
          <div class="speed-box switch">
            <div>
              <span>{{ t('tools.autoPlay') }}</span>
              <el-switch v-model="playerStore.autoPlay" size="small" @change="autoPlayChange" />
            </div>
            <div>
              <span>{{ t('tools.loopPlay') }}</span>
              <el-switch v-model="playerStore.loopPlay" size="small" />
            </div>
          </div>
        </el-popover>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.player {
  position: absolute;
  bottom: 10px;
  left: 10px;
  right: 10px;
  display: flex;
  background-color: #292828;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #eee;
  border-radius: 10px;
  padding: 0 10px;
  .progress {
    margin: 0 12px;
    flex: 1;
  }
  .bar-wrapper {
    flex: 1;
    margin: 0 12px;
    :deep(.progress-bar) {
      height: 30px;
      cursor: pointer;
      .bar-inner {
        position: relative;
        top: 13px;
        height: 4px;
        background: rgba(238, 229, 255, 1);
        .progress {
          position: absolute;
          height: 100%;
          margin: 0px;
          background-color: #bc99ff;
        }
        .progress-btn-wrapper {
          position: absolute;
          left: -8px;
          top: -13px;
          width: 30px;
          height: 30px;
          .progress-btn {
            position: relative;
            top: 7px;
            left: 7px;
            box-sizing: border-box;
            width: 16px;
            height: 16px;
            border: 3px solid #fff;
            border-radius: 50%;
            background: #bc99ff;
          }
        }
      }
    }
  }
  .btns {
    display: flex;
    align-items: center;
    font-size: 14px;
    width: 136px;
    justify-content: space-between;
    margin-left: 16px;
    padding: 4px 0;
    svg {
      cursor: pointer;
      font-size: 22px;
    }
  }
}
</style>
<style lang="scss">
.el-slider__runway,
.el-slider__bar {
  height: 4px;
}
.el-slider__bar {
  background: #bc99ff;
}
.el-slider__button {
  border-color: #bc99ff;
}
.el-popover.el-popper.speed.is-light {
  // .el-popover.el-popper {
  background: rgba(21, 21, 21, 90%);
  border: none;
  box-shadow: none;
  color: #fff;
  min-width: 0;
  .el-popper__arrow {
    visibility: hidden;
  }
  .speed-box {
    text-align: center;
    &-i {
      padding: 4px 0;
      cursor: pointer;
      &:hover {
        color: #bc99ff;
        background: rgba(12, 12, 12, 90%);
      }
      &.is-active {
        color: #bc99ff;
      }
    }
  }
}
</style>
