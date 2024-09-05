<template>
  <div class="mt-10">
    <el-descriptions :column="1" border>
      <el-descriptions-item :label="t('lidar.algoSelect')">
        <el-select :model-value="methodValue" size="default" @change="handleCaliMethodChange">
          <el-option
            v-for="item in caliMethodOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </el-descriptions-item>
    </el-descriptions>

    <div v-if="lidarMoule.sourceTableLength" class="mt-10">
      <component :is="caliComponets[methodValue]"></component>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import fastAlign from './components/fastAlign.vue'
import normalAlign from './components/normalAlign.vue'
import coarseAlignment from './components/coarseAlignment.vue'
import targetBoardCali from './components/targetBoardCali.vue'
import yawSolver from './components/yawSolver.vue'
import { pcSelector, clearPlane, resetTarget } from '@/basic_data/scene_data'
import { useI18n } from 'vue-i18n'
import { useLidarModule } from '@/store/modules/lidar_module'
import { ElMessage } from 'element-plus'

const { t } = useI18n()
const caliComponets = [targetBoardCali, normalAlign, fastAlign, yawSolver, coarseAlignment]
const methodValue = ref<number>(0)
const lidarMoule = useLidarModule()
const caliMethodOptions = [
  {
    label: t('lidar.targetBoardCali'),
    value: 0,
  },
  {
    label: t('lidar.normalAlign'),
    value: 1,
  },
  {
    label: t('lidar.fastAlign'),
    value: 2,
  },
  // {
  //   label: 'yaw-solver',
  //   value: 3,
  // },
  // {
  //   label: 'coarseAlignment',
  //   value: 4,
  // },
]
const handleCaliMethodChange = (val: number) => {
  if (lidarMoule.getCalidItemsExist) {
    ElMessage.warning(t('lidar.beforedelRemoveCali'))
    return
  }
  methodValue.value = val
  clearPlane()
  resetTarget()
  pcSelector?.clearSelection()
}
</script>
