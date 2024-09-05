<script lang="ts" setup>
import Header from '@/components/layout/Header.vue'

import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
<template>
  <div class="home">
    <Header :title="t('common.ldCali')"></Header>
    <div class="content">
      <!-- 旧版菜单栏放左侧栏 -->
      <!-- <left-side></left-side> -->
      <div class="content_canvas">
        <router-view v-slot="{ Component }" :key="$route.fullPath">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.home {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  .content {
    // width: 100%;
    height: calc(100% - 60px);
    overflow: hidden;
    display: flex;
    &_canvas {
      flex: 1;
      box-sizing: border-box;
      overflow: hidden;
      background-color: white;
    }
  }
}
</style>
