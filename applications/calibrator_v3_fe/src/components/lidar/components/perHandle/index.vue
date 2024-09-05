<script setup lang="ts">
import { ref, reactive } from 'vue'
import matrix4Area from './matrix4Area.vue'
import { useI18n } from 'vue-i18n'
import { useLidarModule } from '@/store/modules/lidar_module'
import BeatutifyContent from '@/components/components/beatutifyContent.vue'
import { ElMessage } from 'element-plus'
import { matrix4ToTf } from '@/utils/threeControl'

const lidarStore = useLidarModule()
const { t } = useI18n()
// 最大允许上传的点云(k)
const maxPointNumRef = ref(1000)
const activeNames = ref<string[]>(['1', '2', '3'])
//
const lidarPCData = reactive({
  aveData: {
    totalLen: 0,
    x: 0,
    y: 0,
    z: 0,
  },
  alignBeginPcInfo: {
    totalLen: 0,
    x: 0,
    y: 0,
    z: 0,
  },
  alignEndPcInfo: {
    totalLen: 0,
    x: 0,
    y: 0,
    z: 0,
  },
  alignSetInfo: {
    x: 1,
    y: 0,
    z: 0,
  },
  alignResInfo: {
    martrix4Arr: [
      new Array(4).fill(0),
      new Array(4).fill(0),
      new Array(4).fill(0),
      new Array(4).fill(0),
    ],
    martrixTfParams: {
      x: 0,
      y: 0,
      z: 0,
      roll: 0,
      yaw: 0,
      pitch: 0,
    },
  },
  sampleVal: 100,
  // useResampleDisabled: true,
})
const handleChangePreCheckedOpt = (sourceName: string) => {
  // console.log('sourcename', sourceName)
  if (!sourceName || !lidarStore.sourceTableLength) {
    lidarStore.preSourceName = ''
  }
  lidarStore.changePreScenePc(sourceName)
  lidarStore.useResampleDisabled = true
}
//取消选择的选区
const deleteSelect = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  lidarStore.preDeleteSelect()
  lidarPCData.aveData = {
    totalLen: 0,
    x: 0,
    y: 0,
    z: 0,
  }
}
// 计算选择的选区
const calculateSelect = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  const res = lidarStore.preCalculateSelect()
  lidarPCData.aveData =
    res === undefined
      ? {
          totalLen: 0,
          x: 0,
          y: 0,
          z: 0,
        }
      : res
}

const handleCalcuteBegin = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  const res = lidarStore.preCalculateSelect()
  lidarPCData.alignBeginPcInfo = {
    totalLen: res?.totalLen || 0,
    x: Number(res?.x?.toFixed(4) || 0),
    y: Number(res?.y?.toFixed(4) || 0),
    z: Number(res?.z?.toFixed(4) || 0),
  }
  lidarStore.deleteSelection()
}
const handleCalcuteEnd = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  const res = lidarStore.preCalculateSelect()
  lidarPCData.alignEndPcInfo = {
    totalLen: res?.totalLen || 0,
    x: Number(res?.x?.toFixed(4) || 0),
    y: Number(res?.y?.toFixed(4) || 0),
    z: Number(res?.z?.toFixed(4) || 0),
  }
  lidarStore.deleteSelection()
}
//
const handleCalcuteAlignSet = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  } else {
    const res = lidarStore.setCurPcNameNewAlignData(
      lidarPCData.alignBeginPcInfo,
      lidarPCData.alignEndPcInfo,
      lidarPCData.alignSetInfo
    )
    if (!res) return
    lidarPCData.alignResInfo.martrix4Arr = [...res.martrix4Arr]
    lidarPCData.alignResInfo.martrixTfParams = matrix4ToTf([...res.martrix4Arr])
  }
}

//删除未选择的区域
const deleteNoSelect = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  lidarStore.preDeleteNoSelect()
  lidarPCData.aveData = {
    totalLen: 0,
    x: 0,
    y: 0,
    z: 0,
  }
}

//降采样
const resampleClick = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  lidarStore.preResampleAction()
  lidarStore.useResampleDisabled = false
}

//应用降采样
const useResample = () => {
  if (!lidarStore.preCheckedSourceName) {
    ElMessage.error(t('lidar.plzSelFir'))
    return
  }
  lidarStore.preUseResampleAction()
  lidarStore.useResampleDisabled = true
}

const handleCutShape = async () => {
  // const points = [
  //   [12, 23, 33],
  //   [44, 55, 66],
  // ]

  // const data = {
  //   src_points: points,
  //   dest_points:[],
  //   chessboard:{
  //     x:0.39,
  //     y:0.3
  //   }
  // }
  // const calRes =
  await lidarStore.cuttingShapeParams()
  // if (calRes.status !== 200) return
  // const res = await cuttingShape(calRes.data)
  // console.log('res', res)
  // const { inlier_indices } = res
  // if(Array.isArray(inlier_indices)&&inlier_indices.length){

  // } else {
  //   return
  // }
}

const resetCutShape = () => {
  lidarStore.resetCutShape()
}
const applyCutShape = () => {
  lidarStore.applyCutShape()
}
</script>

<template>
  <div class="setting_area">
    <el-collapse v-model="activeNames">
      <el-collapse-item :title="t('lidar.operation')" name="1">
        <div class="pt-4 pl-4 flex">
          <BeatutifyContent
            :content="t('lidar.dataSource')"
            :more-class="'mt-1'"></BeatutifyContent>
          <el-select
            :model-value="lidarStore.preCheckedSourceName"
            placeholder="Select"
            @change="handleChangePreCheckedOpt">
            <el-option
              v-for="item in lidarStore.perHandleDataSourceOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value" />
          </el-select>
        </div>
        <div class="flex pt-8 pl-4">
          <el-button
            type="primary"
            :disabled="!lidarStore.preCheckedSourceName"
            class="mr-8"
            plain
            @click="calculateSelect"
            >{{ t('lidar.calSel') }}</el-button
          >
          <el-button
            type="primary"
            :disabled="!lidarStore.preCheckedSourceName"
            class="mr-8"
            plain
            @click="deleteSelect"
            >{{ t('lidar.delSel') }}</el-button
          >
          <el-button
            type="primary"
            :disabled="!lidarStore.preCheckedSourceName"
            plain
            @click="deleteNoSelect"
            >{{ t('lidar.delNonsel') }}</el-button
          >
        </div>
      </el-collapse-item>
      <!-- 降采样 -->
      <el-collapse-item :title="t('common.resample')" name="2">
        <div class="flex pt-4 pl-4">
          <span class="mt-1 mr-4">{{ t('common.resample') }} (N/dm<sup>3</sup>)</span>
          <el-input-number
            v-model="lidarStore.preSampleVal"
            :min="1"
            :max="3000"
            :step="5"
            controls-position="right" />
        </div>
        <div class="flex pt-4 pl-4">
          <span class="mt-1">{{ t('common.pointsNum') }}(k)</span>
          <span
            class="mt-1 ml-4"
            :class="lidarStore.getOriginPcNum > maxPointNumRef ? 'danger' : ''"
            >{{ lidarStore.getOriginPcNum }}</span
          >
        </div>
        <div class="flex pt-4 pl-4">
          <span class="mt-1">{{ t('lidar.resampledLength') }}(k)</span>
          <span class="mt-1 ml-4">{{ lidarStore.getResampledNum }}</span>
        </div>
        <div class="flex pt-4 pl-4">
          <el-button type="primary" plain @click="resampleClick">{{
            t('common.resample')
          }}</el-button>
          <el-button
            type="primary"
            plain
            :disabled="lidarStore.useResampleDisabled"
            @click="useResample"
            >{{ t('common.useResample') }}</el-button
          >
        </div>
      </el-collapse-item>
      <!-- 均值信息表 -->
      <el-collapse-item :title="t('lidar.infoTable')" name="3">
        <div class="pl-4 pr-4 pt-4">
          <el-descriptions :column="2" border>
            <el-descriptions-item :label="t('lidar.selectedTotalLen')">
              {{ lidarPCData.aveData.totalLen }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('lidar.xAve')">
              {{ lidarPCData.aveData.x.toFixed(4) }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('lidar.yAve')">
              {{ lidarPCData.aveData.y.toFixed(4) }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('lidar.zAve')">
              {{ lidarPCData.aveData.z.toFixed(4) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </el-collapse-item>
      <!-- 正方向校准 -->
      <el-collapse-item :title="t('lidar.positiveCali')" name="4">
        <div class="pl-4 pr-4 pt-4">
          <el-descriptions :column="1" border>
            <el-descriptions-item :label="t('lidar.startPointSet')">
              <el-button type="primary" @click="handleCalcuteBegin">{{
                t('lidar.calculate')
              }}</el-button>
              <el-descriptions :column="2" border class="mt-2">
                <el-descriptions-item :label="t('lidar.selectedTotalLen')">
                  {{ lidarPCData.alignBeginPcInfo.totalLen }}
                </el-descriptions-item>
                <el-descriptions-item :label="t('lidar.xAve')">
                  {{ lidarPCData.alignBeginPcInfo.x }}
                </el-descriptions-item>
                <el-descriptions-item :label="t('lidar.yAve')">
                  {{ lidarPCData.alignBeginPcInfo.y }}
                </el-descriptions-item>
                <el-descriptions-item :label="t('lidar.zAve')">
                  <el-input-number
                    v-model="lidarPCData.alignBeginPcInfo.z"
                    controls-position="right"
                    size="small" />
                </el-descriptions-item>
              </el-descriptions>
            </el-descriptions-item>
            <el-descriptions-item :label="t('lidar.endPointSet')">
              <el-button type="primary" @click="handleCalcuteEnd">{{
                t('lidar.calculate')
              }}</el-button>
              <el-descriptions :column="2" border class="mt-2">
                <el-descriptions-item :label="t('lidar.selectedTotalLen')">
                  {{ lidarPCData.alignEndPcInfo.totalLen }}
                </el-descriptions-item>
                <el-descriptions-item :label="t('lidar.xAve')">
                  {{ lidarPCData.alignEndPcInfo.x }}
                </el-descriptions-item>
                <el-descriptions-item :label="t('lidar.yAve')">
                  {{ lidarPCData.alignEndPcInfo.y }}
                </el-descriptions-item>
                <el-descriptions-item :label="t('lidar.zAve')">
                  <el-input-number
                    v-model="lidarPCData.alignEndPcInfo.z"
                    controls-position="right"
                    size="small" />
                  <!-- {{ lidarPCData.alignEndPcInfo.z.toFixed(4) }} -->
                </el-descriptions-item>
              </el-descriptions>
            </el-descriptions-item>
            <el-descriptions-item :label="t('lidar.postiveDirectionSet')">
              <el-descriptions :column="1" border class="mt-2">
                <el-descriptions-item label="x">
                  <el-input-number
                    v-model="lidarPCData.alignSetInfo.x"
                    controls-position="right"></el-input-number>
                </el-descriptions-item>
                <el-descriptions-item label="y">
                  <el-input-number
                    v-model="lidarPCData.alignSetInfo.y"
                    controls-position="right"></el-input-number>
                </el-descriptions-item>
                <el-descriptions-item label="z">
                  <el-input-number
                    v-model="lidarPCData.alignSetInfo.z"
                    controls-position="right"></el-input-number>
                </el-descriptions-item>
              </el-descriptions>
              <el-button type="primary" class="mt-2" @click="handleCalcuteAlignSet">{{
                t('lidar.calculate')
              }}</el-button>
            </el-descriptions-item>
            <el-descriptions-item :label="t('common.data')">
              <el-descriptions :column="1" border class="mt-2">
                <el-descriptions-item label="matrix4">
                  <matrix4Area :data="lidarPCData.alignResInfo.martrix4Arr"></matrix4Area>
                </el-descriptions-item>
                <!-- <el-descriptions-item label="tf">
                  <div class="pl-2">
                    <span>x:{{ lidarPCData.alignResInfo.martrixTfParams.x.toFixed(3) }}</span>
                    <span class="pl-10"
                      >y:{{ lidarPCData.alignResInfo.martrixTfParams.y.toFixed(3) }}</span
                    ><span class="pl-10"
                      >z:{{ lidarPCData.alignResInfo.martrixTfParams.z.toFixed(3) }}</span
                    >
                  </div>
                  <div class="pl-2 pt-2">
                    <span>roll:{{ lidarPCData.alignResInfo.martrixTfParams.roll.toFixed(3) }}</span
                    ><span class="pl-4"
                      >pitch:{{ lidarPCData.alignResInfo.martrixTfParams.pitch.toFixed(3) }}</span
                    ><span class="pl-4"
                      >yaw:{{ lidarPCData.alignResInfo.martrixTfParams.yaw.toFixed(3) }}</span
                    >
                  </div>
                </el-descriptions-item> -->
              </el-descriptions>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </el-collapse-item>
      <!-- 裁剪 -->
      <el-collapse-item :title="t('lidar.setCrop')">
        <div class="flex pt-4 pl-4">
          <span class="mt-1">{{ t('lidar.distanceSetting') }}(m)</span>
          <el-input-number
            v-model="lidarStore.cutShapeDistance"
            :min="0.01"
            :max="100"
            controls-position="right" />
        </div>
        <div class="flex pt-4 pl-4">
          <span class="mt-1">{{ t('lidar.calLen') }}</span>
          <el-input-number
            v-model="lidarStore.cutShapeIterations"
            :min="100"
            :max="10000"
            controls-position="right" />
        </div>
        <el-button @click="handleCutShape">{{ t('lidar.preCrop') }}</el-button>

        <el-button @click="applyCutShape">{{ t('lidar.apply') }}</el-button>
        <el-button @click="resetCutShape">{{ t('lidar.reset') }}</el-button>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<style scoped lang="scss">
.setting_area {
  height: 800px;
  overflow-y: scroll;
}
.setting_area::-webkit-scrollbar {
  display: none; //Chorme
}
</style>
