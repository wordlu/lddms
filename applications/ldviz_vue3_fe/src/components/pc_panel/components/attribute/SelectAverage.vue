<template>
  <div class="wrap mt-4">
    <!-- 选择点的平均值-->
    <el-descriptions
      :title="t('common.selectedData')"
      size="small"
      class="mb-6"
      :column="2"
      :border="true">
      <el-descriptions-item
        v-for="item in pointCloudStore.average"
        :key="item.key"
        :label="t(`common.average${item.key}`)">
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
