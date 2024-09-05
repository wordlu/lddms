<template>
  <div class="lower-right" :class="{ collapsed: isCollapsed }">
    <div class="toggle-button" @click="toggleCollapsed">
      <Icon :icon="isCollapsed ? 'ic:twotone-expand-more' : 'ic:twotone-expand-less'"></Icon>
    </div>
    <transition name="fade">
      <div v-show="!isCollapsed" class="content">
        <div class="text-base font-semibold">{{ t('common.pcDisplaySettings') }}</div>
        <div class="mt-4">
          <span class="mr-2 ml-4">{{ t('common.pointSize') }}:</span>
          <el-input-number
            v-model="sizeNum"
            :step="0.01"
            :max="10"
            :min="0.05"
            size="small"
            @change="changePointSize"></el-input-number>
        </div>
        <div class="mt-4">
          <span class="mr-2 ml-4">{{ '坐标轴显示' }}:</span>
          <el-switch />
        </div>
        <div class="mt-4">
          <span class="mr-2 ml-4">{{ '刻度显示' }}:</span>
          <el-switch />
        </div>
        <div class="mt-4">
          <span class="mr-2 ml-4">{{ '坐标轴文字显示' }}:</span>
          <el-switch />
        </div>
        <div class="mt-4">
          <span class="mr-2 ml-4">{{ '坐标轴网格显示' }}:</span>
          <el-switch />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'
import { scenePcs } from '@/basic_data/point_cloud'
import { ref } from 'vue'
const { t } = useI18n()

const sizeNum = ref(0.05)

// 改变pointCloud类的属性
const changePcProps = (prop: string, value: number | boolean) => {
  scenePcs.forEach((item) => {
    item[prop] = value
  })
}
// 改变点云大小
const changePointSize = (value: number) => {
  changePcProps('pointSize', value)
}
//控制展开
const isCollapsed = ref<boolean>(true)

const toggleCollapsed = () => {
  isCollapsed.value = !isCollapsed.value // 切换折叠状态
}
</script>

<style lang="scss" scoped>
.lower-right {
  position: fixed;
  bottom: 3rem;
  right: 0px;
  padding: 10px;
  border-radius: 5px;
  transition: all 0.3s ease;
  background-color: rgba(161, 161, 170, 0.3);
}

.collapsed {
  width: 49px;
  height: 50px;
  overflow: hidden;
}

.toggle-button {
  width: 29px;
  height: 30px;
  background-color: rgba(255, 255, 255, 0.806); /* 使用浅色按钮背景 */
  color: #333; /* 使用深色文字 */
  border: none;
  padding: 5px;
  margin-bottom: 10px;
  border-radius: 3px;
  cursor: pointer;
  background-size: 25px 26px;
  background-repeat: no-repeat;
  background-position: center center;
  margin-bottom: 16px;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
