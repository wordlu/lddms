<template>
  <div class="wrap">
    <!-- 选择点的基本信息 -->
    <el-descriptions :title="t('common.info')" size="small" class="mb-6" :column="2" :border="true">
      <el-descriptions-item :label="t('common.pointNum')">
        {{ pointCloudStore.pointNum }}
      </el-descriptions-item>
      <el-descriptions-item
        v-for="item in pointCloudStore.selPointsInfo"
        :key="item.prop"
        :label="t('common.mean') + item.prop">
        {{ item.value }}
      </el-descriptions-item>
    </el-descriptions>
    <!-- 选择点的外接矩形信息 -->
    <el-descriptions :title="t('common.aabbInfo')" size="small" :column="2" :border="true">
      <el-descriptions-item
        v-for="item in pointCloudStore.selAabbInfo"
        :key="item.key"
        :label="t(`common.${item.key}`) + '(x,y,z)'">
        {{ item.value }}
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePointCloudStore } from '@/store/modules/point_cloud'

const { t } = useI18n()
const pointCloudStore = usePointCloudStore()
</script>

<style lang="scss" scoped>
.wrap {
  padding: 0 12px;
}
</style>
